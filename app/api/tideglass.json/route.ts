import {conditions,lures,school,shores,tides,tidePath} from "@/lib/tideglass";

export const dynamic="force-static";
export function GET(){
  return Response.json({
    version:1,type:"fictional",path:tidePath,shores,tides,lures,
    species:school.map((item,id)=>({id,...item,...conditions(id),setup:"#cast="+id}))
  });
}
