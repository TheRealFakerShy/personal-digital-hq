import {ApexRoomService,apexAgentHandler,type ApexAgentContext} from "../../server/apex-room-service";

// Makers Agents routes each Makers-Conversation-Id to one active session instance.
// Deliberately no KV, Blob, model, sandbox, SDK, permanent process or interval.
const service=new ApexRoomService();
export function onRequest(context:ApexAgentContext){return apexAgentHandler(service,context);}
