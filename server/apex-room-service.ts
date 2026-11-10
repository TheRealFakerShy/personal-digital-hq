import {APEX_STEP,apexAi,apexColours,apexName,createApex,noApexInput,stepApex,validApexSetup,type ApexInput,type ApexRace,type ApexSetup} from "../lib/apex-circuit";

import {beginApexReplay,recordApexStep,type ApexReplay} from "../lib/apex-replay";

export const roomCodePattern=/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/;
const tokenPattern=/^[a-f0-9]{32}$/;
type Member={id:string;token:string;name:string;ready:boolean;seen:number;inputAt:number;sequence:number;input:ApexInput;left:boolean};
type Room={code:string;members:Member[];host:string;setup:ApexSetup;race:ApexRace|null;tape:ApexReplay|null;paused:boolean;clock:number;remainder:number;revision:number;updated:number;created:number;epoch:string};
export type RoomPlayer={id:string;name:string;ready:boolean;connected:boolean;autopilot:boolean;slot:number;colour:string};
export type RoomSnapshot={v:2;code:string;epoch:string;revision:number;ack:number;you:string;host:string;players:RoomPlayer[];setup:ApexSetup;race:ApexRace|null;paused:boolean;serverTime:number;replay?:ApexReplay};
export type RoomCommand={v:2;action:"create"|"join"|"sync"|"ready"|"start"|"settings"|"pause"|"rematch"|"leave"|"replay";code:string;token:string;name?:string;ready?:boolean;paused?:boolean;sequence?:number;input?:ApexInput;setup?:ApexSetup};
export class RoomError extends Error {constructor(public code:string,public status=400){super(code);}}
const online=(m:Member,now:number)=>!m.left&&now-m.seen<6000;
export class ApexRoomService {
  private rooms=new Map<string,Room>();
  constructor(private now=()=>Date.now(),private random=()=>crypto.randomUUID()){}
  private prune(now:number){for(const [key,room] of this.rooms)if(now-room.updated>240000||now-room.created>18000000)this.rooms.delete(key);}
  private advance(room:Room,now:number){
    if(room.race&&room.race.phase!=="finished"&&!room.paused){
      // A request advances the room to wall time; no resident interval is required.
      // At most two seconds are replayed after a complete room outage.
      room.remainder+=Math.min(2,Math.max(0,(now-room.clock)/1000));
      while(room.remainder+1e-10>=APEX_STEP){const at=now-room.remainder*1000,inputs:Record<string,ApexInput>={};
        room.members.forEach((m,i)=>{inputs[`car-${i}`]=m.left||at-m.seen>5000?apexAi(room.race!,room.race!.cars[i]):at-m.inputAt>700?{gas:false,brake:true,boost:false}:m.input;});
        const previous=room.race;room.race=stepApex(previous,inputs);if(room.tape)recordApexStep(room.tape,previous,room.race,inputs);room.remainder-=APEX_STEP;if(room.race.phase==="finished"){room.remainder=0;break;}
      }
    }
    room.clock=now;
    if(!room.members.some(m=>m.id===room.host&&online(m,now))){const next=room.members.find(m=>online(m,now));if(next)room.host=next.id;}
    if(!room.race){room.members=room.members.filter(m=>!m.left&&now-m.seen<45000);}
  }
  execute(raw:unknown):RoomSnapshot {
    if(!raw||typeof raw!=="object"||JSON.stringify(raw).length>5000)throw new RoomError("invalid-request");
    const c=raw as RoomCommand;
    if(c.v!==2||!roomCodePattern.test(c.code)||!tokenPattern.test(c.token)||!["create","join","sync","ready","start","settings","pause","rematch","leave","replay"].includes(c.action))throw new RoomError("invalid-request");
    const now=this.now();this.prune(now);let room=this.rooms.get(c.code);
    if(c.action==="create"&&!room){
      if(this.rooms.size>=64)throw new RoomError("busy",429);
      if(!c.setup||!validApexSetup(c.setup))throw new RoomError("invalid-settings");
      room={code:c.code,members:[],host:"",setup:{...c.setup,mode:"online",humans:2},race:null,tape:null,paused:false,clock:now,remainder:0,revision:0,updated:now,created:now,epoch:this.random()};this.rooms.set(c.code,room);
    }
    if(!room)throw new RoomError("room-ended",404);
    this.advance(room,now);
    let member=room.members.find(m=>m.token===c.token&&!m.left);
    if(c.action==="create"&&room.members.length&&!member)throw new RoomError("code-taken",409);
    if(c.action==="join"||c.action==="create"){
      if(!member){if(room.race)throw new RoomError("race-started",409);if(room.members.length>=6)throw new RoomError("room-full",409);
        if(typeof c.name!=="string"||!c.name.trim()||c.name.length>40)throw new RoomError("invalid-name");
        member={id:this.random(),token:c.token,name:apexName(c.name),ready:false,seen:now,inputAt:now,sequence:-1,input:noApexInput(),left:false};room.members.push(member);if(!room.host||!room.members.some(m=>m.id===room!.host))room.host=member.id;
      }
    }
    if(!member)throw new RoomError("join-again",401);
    member.seen=now;room.updated=now;
    if(!room.members.some(m=>m.id===room!.host&&online(m,now)))room.host=member.id;
    const owner=room.host===member.id;
    if(c.action==="sync"&&c.input!==undefined){
      if(!Number.isSafeInteger(c.sequence)||c.sequence!<0||!c.input||!["gas","brake","boost"].every(k=>typeof c.input![k as keyof ApexInput]==="boolean"))throw new RoomError("invalid-input");
      if(c.sequence!>member.sequence){member.sequence=c.sequence!;member.input={gas:c.input.gas,brake:c.input.brake,boost:c.input.boost};member.inputAt=now;}
    }
    if(c.action==="ready"){if(room.race)throw new RoomError("race-started",409);if(typeof c.ready!=="boolean")throw new RoomError("invalid-request");member.ready=c.ready;}
    if(c.action==="settings"){
      if(!owner)throw new RoomError("host-only",403);if(room.race)throw new RoomError("race-started",409);if(!c.setup||!validApexSetup(c.setup))throw new RoomError("invalid-settings");room.setup={...c.setup,mode:"online",humans:Math.max(2,room.members.length)};room.members.forEach(m=>m.ready=false);
    }
    if(c.action==="start"){
      if(!owner)throw new RoomError("host-only",403);if(room.race)throw new RoomError("race-started",409);
      if(room.members.length<2||room.members.some(m=>!m.ready||!online(m,now)))throw new RoomError("not-ready",409);
      room.setup={...room.setup,mode:"online",humans:room.members.length};room.race=createApex(room.setup,Math.floor(Math.random()*6));room.members.forEach((m,i)=>{room!.race!.cars[i].name=m.name;m.input=noApexInput();m.inputAt=now;});room.tape=beginApexReplay(room.race,"room");room.clock=now;room.remainder=0;
    }
    if(c.action==="pause"){if(!owner)throw new RoomError("host-only",403);if(typeof c.paused!=="boolean"||!room.race)throw new RoomError("invalid-request");room.paused=c.paused;room.remainder=0;room.members.forEach(m=>{m.input=noApexInput();m.inputAt=now;});}
    if(c.action==="rematch"){if(!owner)throw new RoomError("host-only",403);if(room.race?.phase!=="finished")throw new RoomError("race-active",409);room.race=null;room.tape=null;room.paused=false;room.members=room.members.filter(m=>!m.left&&online(m,now));room.members.forEach(m=>{m.ready=false;m.input=noApexInput();});}
    if(c.action==="leave"){member.left=true;member.ready=false;member.input=noApexInput();const next=room.members.find(m=>!m.left);if(owner&&next)room.host=next.id;}
    if(c.action==="replay"&&room.race?.phase!=="finished")throw new RoomError("race-active",409);
    room.revision++;
    return {v:2,code:room.code,epoch:room.epoch,revision:room.revision,ack:member.sequence,you:member.id,host:room.host,players:room.members.filter(m=>!m.left||room!.race).map(m=>{const slot=room!.members.indexOf(m);return {id:m.id,name:m.name,ready:m.ready,connected:online(m,now),autopilot:!!room!.race&&(m.left||now-m.seen>5000),slot,colour:room!.race?.cars[slot].colour||apexColours[slot]};}),setup:room.setup,race:room.race,paused:room.paused,serverTime:now,...(c.action==="replay"&&room.tape?{replay:room.tape}:{})};
  }
}

export type ApexAgentContext={conversation_id?:string;request:{method?:string;body?:unknown;headers?:Record<string,string|undefined>}};
export function apexAgentHandler(service:ApexRoomService,context:ApexAgentContext){
  const headers={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store, max-age=0","X-Content-Type-Options":"nosniff"};
  if(context.request.method?.toUpperCase()!=="POST")return new Response(JSON.stringify({error:"method"}),{status:405,headers:{...headers,Allow:"POST"}});
  try{const body=typeof context.request.body==="string"?JSON.parse(context.request.body):context.request.body,c=body as RoomCommand;
    if(!c||context.conversation_id!==`apex2-${c.code}`)throw new RoomError("invalid-room-route");
    return new Response(JSON.stringify(service.execute(body)),{headers});
  }catch(e){const error=e instanceof RoomError?e:new RoomError("invalid-request");return new Response(JSON.stringify({error:error.code}),{status:error.status,headers:error.status===429?{...headers,"Retry-After":"2"}:headers});}
}
