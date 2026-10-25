import {handleHqRequest,type HqEnv,type HqKV} from '../../../server/hq-service';
// Makers KV may be injected as a global binding; configuration flags remain in context.env.
declare const LJL_HQ:HqKV|undefined;
export function onRequest({request,env={}}:{request:Request;env?:HqEnv}){
 const kv=env.LJL_HQ??(typeof LJL_HQ==='undefined'?undefined:LJL_HQ);
 return handleHqRequest(request,{...env,LJL_HQ:kv});
}
