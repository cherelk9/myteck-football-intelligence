import { NextResponse } from "next/server";
import { getIntelligenceData } from "@/lib/football-intelligence";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(){
 try{
  const data=await getIntelligenceData() as {generatedAt:string;results?:unknown[];completedMatches:number};
  return NextResponse.json({ok:true,generatedAt:data.generatedAt,completedMatches:data.completedMatches,results:data.results||[],provider:"open-matchday"});
 }catch(error){
  return NextResponse.json({ok:false,message:"Les résultats historiques ne sont pas disponibles pour le moment.",results:[],error:error instanceof Error?error.message:"RESULTS_UNAVAILABLE"},{status:503});
 }
}
