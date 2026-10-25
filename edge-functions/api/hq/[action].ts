import {handleHqRequest,type HqEnv} from '../../../server/hq-service';
export function onRequest({request,env}:{request:Request;env:HqEnv}){return handleHqRequest(request,env);}
