import { NextResponse } from "next/server";
import { getIntelligenceData } from "@/lib/football-intelligence";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await getIntelligenceData());
  } catch (error) {
    return NextResponse.json({
      ok: false,
      error: error instanceof Error ? error.message : "INTELLIGENCE_UNAVAILABLE",
      message: "Les données historiques ne sont pas disponibles actuellement."
    }, { status: 503 });
  }
}
