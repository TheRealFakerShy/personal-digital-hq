import { communityServer } from "@/lib/community";
const configured = process.env.NEXT_PUBLIC_WALINE_SERVER_URL?.trim() || "";
export const commentServer = communityServer(configured);
if (configured && !commentServer) throw new Error("NEXT_PUBLIC_WALINE_SERVER_URL must be a public HTTPS service URL without credentials, query or fragment.");
