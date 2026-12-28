import {NextResponse} from "next/server";
import {getUpcomingFixtures} from "@/lib/football-provider";
export const runtime="nodejs";export const dynamic="force-dynamic";
export async function GET(){try{const data=await getUpcomingFixtures();return NextResponse.json({ok:true,...data,generatedAt:new Date().toISOString(),modelStatus:"WAITING_FOR_HISTORICAL_FEATURES"});}catch(error){const message=error instanceof Error?error.message:"UNKNOWN";if(message==="API_KEY_MISSING")return NextResponse.json({ok:false,code:message,message:"La clé gratuite API-Football doit être configurée côté serveur.",fixtures:[]},{status:503});return NextResponse.json({ok:false,code:message,message:"Le fournisseur football est temporairement indisponible. Le cache local reste conservé.",fixtures:[]},{status:502});}}
