export type ResultStats={homeCorners:number|null;awayCorners:number|null;homeShots:number|null;awayShots:number|null;homeShotsOnTarget:number|null;awayShotsOnTarget:number|null;homeYellow:number|null;awayYellow:number|null;homeRed:number|null;awayRed:number|null;homeFouls:number|null;awayFouls:number|null;homeOffsides:number|null;awayOffsides:number|null};
export type MatchResult={id:string;date:string;home:string;away:string;homeGoals:number;awayGoals:number;league:string;stats:ResultStats};
export type LedgerPick={fixtureId:string;match:string;league:string;selection:string;probability:number;date:string};
export type TicketLedger={id:string;ticketId:string;ticketName:string;generatedAt:string;features?:Record<string,unknown>;picks:LedgerPick[]};
export type PickVerdict="won"|"lost"|"pending";
export function settlePick(pick:LedgerPick,result?:MatchResult):PickVerdict{
 if(!result)return "pending";
 const s=pick.selection.trim().toLowerCase().replace(",",".");
 if(["1","domicile","victoire domicile"].includes(s))return result.homeGoals>result.awayGoals?"won":"lost";
 if(["n","x","nul","match nul"].includes(s))return result.homeGoals===result.awayGoals?"won":"lost";
 if(["2","extérieur","exterieur","victoire extérieur","victoire exterieur"].includes(s))return result.awayGoals>result.homeGoals?"won":"lost";
 if(/pas btts|no btts/.test(s))return result.homeGoals===0||result.awayGoals===0?"won":"lost";
 if(/btts|les deux équipes marquent|les deux equipes marquent/.test(s))return result.homeGoals>0&&result.awayGoals>0?"won":"lost";
 const underGoals=s.match(/(?:under|moins de|-)\s*(\d+(?:\.\d+)?)\s*(?:but|goal)/);
 if(underGoals)return result.homeGoals+result.awayGoals<Number(underGoals[1])?"won":"lost";
 const goals=s.match(/(?:over|plus de|\+)\s*(\d+(?:\.\d+)?)\s*(?:but|goal)/);
 if(goals)return result.homeGoals+result.awayGoals>Number(goals[1])?"won":"lost";
 const corners=s.match(/(?:over|plus de|\+)\s*(\d+(?:\.\d+)?)\s*(?:corner)/);
 if(corners){const total=result.stats.homeCorners!==null&&result.stats.awayCorners!==null?result.stats.homeCorners+result.stats.awayCorners:null;if(total===null)return "pending";return total>Number(corners[1])?"won":"lost";}
 const shots=s.match(/(?:over|plus de|\+)\s*(\d+(?:\.\d+)?)\s*(?:tir)/);
 if(shots){const total=result.stats.homeShots!==null&&result.stats.awayShots!==null?result.stats.homeShots+result.stats.awayShots:null;if(total===null)return "pending";return total>Number(shots[1])?"won":"lost";}
 return "pending";
}
export function settleTicket(ticket:TicketLedger,results:Map<string,MatchResult>){
 const verdicts=ticket.picks.map(p=>settlePick(p,results.get(p.fixtureId)));
 if(verdicts.some(v=>v==="lost"))return "lost" as const;
 if(verdicts.length>0&&verdicts.every(v=>v==="won"))return "won" as const;
 return "pending" as const;
}
