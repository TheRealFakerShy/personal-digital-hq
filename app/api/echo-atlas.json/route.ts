import { echoExpeditions, echoHeight, echoWidth, generateEchoChart } from "@/lib/echo-atlas";
export const dynamic = "force-static";
export function GET() {
  return Response.json({ version: 1, fictional: true, width: echoWidth, height: echoHeight, rules: { sonarRange: 4, sonarSupplyCost: 2, initialCharges: 6, moveSupplyCost: 1, extraMoveScoreCost: 4, sonarScoreCost: 12, rescueScoreCost: 100 }, expeditions: echoExpeditions.map(item => ({ ...item, chart: generateEchoChart(item.seed) })) });
}
