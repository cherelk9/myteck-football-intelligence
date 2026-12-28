import { NextResponse } from "next/server";
import { getLiveMatches, getUpcomingFixtures } from "@/lib/football-provider";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [calendarResult, liveResult] = await Promise.allSettled([
      getUpcomingFixtures(),
      getLiveMatches(),
    ]);
    if (calendarResult.status === "rejected") throw calendarResult.reason;
    const data = calendarResult.value;
    const liveMatches = liveResult.status === "fulfilled" ? liveResult.value : [];
    return NextResponse.json({
      ok: true,
      ...data,
      liveMatches,
      liveProvider: "SportScore",
      liveFeedStatus: liveResult.status === "fulfilled" ? "available" : "temporarily_unavailable_or_stale",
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
      liveMatches: [],
      provider: "open-matchday",
    }, { status: 502 });
  }
}
