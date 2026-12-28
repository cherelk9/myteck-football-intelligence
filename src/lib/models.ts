export type MatchInputs = { home: string; away: string; homeElo: number; awayElo: number; homeScored: number; homeConceded: number; awayScored: number; awayConceded: number; };
export type ModelOutput = { homeWin: number; draw: number; awayWin: number; homeGoals: number; awayGoals: number; over25: number; under25: number; btts: number; };
const clamp = (v:number,min:number,max:number) => Math.min(max,Math.max(min,v));
const factorial = (n:number) => { let x=1; for(let i=2;i<=n;i++) x*=i; return x; };
const poisson = (k:number,lambda:number) => Math.exp(-lambda)*Math.pow(lambda,k)/factorial(k);
export function predictMatch(input:MatchInputs):ModelOutput {
  const homeElo=clamp(input.homeElo,500,3000), awayElo=clamp(input.awayElo,500,3000);
  const eloHome=1/(1+Math.pow(10,-((homeElo+55)-awayElo)/400));
  const homeLambda=clamp((input.homeScored+input.awayConceded)/2,0.15,4.5);
  const awayLambda=clamp((input.awayScored+input.homeConceded)/2,0.15,4.5);
  let h=0,d=0,a=0,over=0,btts=0;
  for(let i=0;i<=8;i++) for(let j=0;j<=8;j++) {
    const p=poisson(i,homeLambda)*poisson(j,awayLambda);
    if(i>j) h+=p; else if(i===j) d+=p; else a+=p;
    if(i+j>=3) over+=p;
    if(i>0&&j>0) btts+=p;
  }
  const total=h+d+a || 1;
  const poissonHome=h/total, poissonDraw=d/total, poissonAway=a/total;
  // Elo is blended with the independent goal model; draw probability remains goal-model driven.
  const blendedHome=0.65*eloHome+0.35*poissonHome;
  const blendedAway=0.65*(1-eloHome)+0.35*poissonAway;
  const decisive=blendedHome+blendedAway || 1;
  const draw=clamp(poissonDraw,0,1);
  const remaining=1-draw;
  const homeWin=remaining*blendedHome/decisive;
  return {homeWin:homeWin*100,draw:draw*100,awayWin:(100-homeWin*100-draw*100),homeGoals:homeLambda,awayGoals:awayLambda,over25:over*100,under25:(1-over)*100,btts:btts*100};
}
