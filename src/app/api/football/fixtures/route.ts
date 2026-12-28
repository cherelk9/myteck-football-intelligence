import { NextResponse } from "next/server";
import { getUpcomingFixtures } from "@/lib/football-provider";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getUpcomingFixtures();
    return NextResponse.json({
      ok: true,
      ...data,
      generatedAt: new Date().toISOString(),
      modelStatus: "WAITING_FOR_VERIFIED_HISTORICAL_FEATURES",
    });
  } catch (error) {
    const code = error instanceof Error ? error.message : "UNKNOWN";
    return NextResponse.json({
      ok: false,
      code,
      message: "Les sources gratuites de calendrier sont temporairement indisponibles. Le cache local reste conservé.",
      fixtures: [],
      provider: "open-matchday",
    }, { status: 502 });
  }
}
