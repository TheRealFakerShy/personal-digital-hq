import { balancedCarbonCentsPerKg, battery, capacities, defaultSetup, gridStudies, intervalHours, solarScales } from "@/lib/microgrid-studies";

export const dynamic = "force-static";

export function GET() {
  return Response.json({
    version: 1,
    fictional: true,
    intervalHours,
    units: { demand: "kWh", solar: "kWh", importCap: "kWh per interval", priceCents: "hundredths per kWh", carbonGrams: "g CO2 per kWh" },
    battery,
    capacities,
    solarScales,
    defaults: { ...defaultSetup, reserve: true },
    balancedCarbonCentsPerKg,
    studies: gridStudies,
  });
}
