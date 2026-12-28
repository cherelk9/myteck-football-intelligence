import { NextResponse } from "next/server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Source={folder:string;league:string;country:string};
type Row=Record<string,string>;
type Match={id:string;date:string;time:string;home:string;away:string;homeGoals:number;awayGoals:number;stats:Row};
type Team={name:string;league:string;country:string;played:number;wins:number;draws:number;losses:number;scored:number;conceded:number;corners:number;shots:number;shotsOnTarget:number;cards:number;cornersPlayed:number;shotsPlayed:number;targetPlayed:number;cardsPlayed:number;recent:string[];elo:number};
const SOURCES:Source[]=[
{folder:"ENG_1_premier-league",league:"Premier League",country:"Angleterre"},{folder:"ENG_2_championship",league:"Championship",country:"Angleterre"},
{folder:"ESP_1_la-liga",league:"La Liga",country:"Espagne"},{folder:"GER_1_bundesliga",league:"Bundesliga",country:"Allemagne"},
{folder:"ITA_1_serie-a",league:"Serie A",country:"Italie"},{folder:"FRA_1_ligue-1",league:"Ligue 1",country:"France"},
{folder:"FRA_2_ligue-2",league:"Ligue 2",country:"France"},{folder:"UEFA_1_champions-league",league:"Ligue des champions",country:"Europe"},
{folder:"UEFA_1_europa-league",league:"Ligue Europa",country:"Europe"},{folder:"POR_1_primeira-liga",league:"Primeira Liga",country:"Portugal"},
{folder:"NED_1_eredivisie",league:"Eredivisie",country:"Pays-Bas"},{folder:"TUR_1_super-lig",league:"Süper Lig",country:"Turquie"},
{folder:"NGA_1_npfl",league:"Nigeria Premier League",country:"Nigeria"},{folder:"GHA_1_premier-league",league:"Ghana Premier League",country:"Ghana"},
{folder:"RSA_1_premiership",league:"South African Premiership",country:"Afrique du Sud"},{folder:"MAR_1_botola-pro",league:"Botola Pro",country:"Maroc"},
{folder:"ALG_1_ligue-1",league:"Ligue 1",country:"Algérie"},{folder:"EGY_1_premier-league",league:"Premier League",country:"Égypte"}];
const BASE="https://raw.githubusercontent.com/oladeeayo/open-matchday/master/data",SEASON="2627",TTL=30*60*1000;
const host=globalThis as typeof globalThis&{__myteckIntel?:{until:number;data:unknown}};
function split(line:string){const a:string[]=[];let v="",q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'&&line[i+1]==='"'&&q){v+='"';i++;}else if(c==='"')q=!q;else if(c===","&&!q){a.push(v);v="";}else v+=c;}a.push(v);return a;}
function csv(text:string):Row[]{const lines=text.replace(/^\uFEFF/,"").split(/\r?\n/).filter(Boolean);if(lines.length<2)return[];const h=split(lines[0]);return lines.slice(1).map(line=>{const cells=split(line),r:Row={};h.forEach((key,i)=>r[key]=cells[i]??"");return r;});}
const num=(v:string)=>{const n=Number(v);return Number.isFinite(n)?n:0;};
const optionalNum=(v?:string)=>v&&v.trim()!==""&&Number.isFinite(Number(v))?Number(v):null;
function poisson(k:number,l:number){let f=1;for(let i=2;i<=k;i++)f*=i;return Math.exp(-l)*Math.pow(l,k)/f;}
function probabilities(h:number,a:number){let home=0,draw=0,away=0,over=0,btts=0;for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){const p=poisson(i,h)*poisson(j,a);if(i>j)home+=p;else if(i===j)draw+=p;else away+=p;if(i+j>=3)over+=p;if(i>0&&j>0)btts+=p;}const total=home+draw+away||1;return{home:home/total,draw:draw/total,away:away/total,over,btts};}
async function fetchSource(s:Source){const [results,fixtures,odds]=await Promise.all([
fetch(`${BASE}/${s.folder}/results_${SEASON}.csv`,{next:{revalidate:21600},signal:AbortSignal.timeout(9000)}),
fetch(`${BASE}/${s.folder}/fixtures_${SEASON}.csv`,{next:{revalidate:21600},signal:AbortSignal.timeout(9000)}),
fetch(`${BASE}/${s.folder}/odds_fixtures_${SEASON}.csv`,{next:{revalidate:21600},signal:AbortSignal.timeout(9000)}).catch(()=>null)]);
if(!results.ok)throw new Error("RESULTS_"+results.status);
const played=csv(await results.text()).filter(r=>r.date&&r.home&&r.away&&r.ft_home!==""&&r.ft_away!=="");
const upcoming=fixtures.ok?csv(await fixtures.text()):[];
const oddsRows=odds&&odds.ok?csv(await odds.text()):[];
return{s,played,upcoming,oddsRows};}
async function build(){
const collected=await Promise.allSettled(SOURCES.map(fetchSource));const packs=collected.flatMap(x=>x.status==="fulfilled"?[x.value]:[]);
if(!packs.length)throw new Error("NO_HISTORICAL_DATA");
const now=new Date(),teams=new Map<string,Team>(),matches:Match[]=[],fixtures:{id:string;date:string;time:string;home:string;away:string;league:string;country:string;odds:{home:number|null;draw:number|null;away:number|null;over25:number|null;btts:number|null;books:number;updatedAt:string|null};prediction:{homeWin:number;draw:number;awayWin:number;over25:number;btts:number;expectedGoalsHome:number;expectedGoalsAway:number;method:string;sampleMatches:number}}[]=[];
const team=(name:string,source:Source)=>{const key=source.folder+"|"+name;let t=teams.get(key);if(!t){t={name,league:source.league,country:source.country,played:0,wins:0,draws:0,losses:0,scored:0,conceded:0,corners:0,shots:0,shotsOnTarget:0,cards:0,cornersPlayed:0,shotsPlayed:0,targetPlayed:0,cardsPlayed:0,recent:[],elo:1500};teams.set(key,t);}return t;};
let completed=0,statRows=0;
for(const pack of packs){const ordered=[...pack.played].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));const leagueMatches:Match[]=[];
for(const r of ordered){const hg=num(r.ft_home),ag=num(r.ft_away),home=team(r.home,pack.s),away=team(r.away,pack.s);const expected=1/(1+Math.pow(10,-(home.elo+55-away.elo)/400));const score=hg>ag?1:hg===ag?.5:0;const delta=24*(score-expected);home.elo+=delta;away.elo-=delta;
for(const [t,gf,ga,prefix] of [[home,hg,ag,"home"],[away,ag,hg,"away"]] as const){t.played++;t.scored+=gf;t.conceded+=ga;if(gf>ga){t.wins++;t.recent.push("W");}else if(gf===ga){t.draws++;t.recent.push("D");}else{t.losses++;t.recent.push("L");}t.recent=t.recent.slice(-5);if(r[prefix+"_corners"]!==""){t.corners+=num(r[prefix+"_corners"]);t.cornersPlayed++;statRows++;}if(r[prefix+"_shots"]!==""){t.shots+=num(r[prefix+"_shots"]);t.shotsPlayed++;statRows++;}if(r[prefix+"_target"]!==""){t.shotsOnTarget+=num(r[prefix+"_target"]);t.targetPlayed++;statRows++;}if(r[prefix+"_yellow"]!==""||r[prefix+"_red"]!==""){t.cards+=num(r[prefix+"_yellow"])+num(r[prefix+"_red"]);t.cardsPlayed++;statRows++;}}
const m={id:pack.s.folder+"|"+r.date+"|"+r.home+"|"+r.away,date:r.date,time:r.time,home:r.home,away:r.away,homeGoals:hg,awayGoals:ag,stats:r};matches.push(m);leagueMatches.push(m);completed++;}
const upcoming=pack.upcoming.filter(r=>r.date&&r.home&&r.away&&Date.parse(r.date+"T23:59:59")>=now.getTime()&&Date.parse(r.date)<=now.getTime()+45*86400000);
const oddsMap=new Map(pack.oddsRows.map(o=>[o.date+"|"+o.home+"|"+o.away,o]));
for(const r of upcoming){const h=team(r.home,pack.s),a=team(r.away,pack.s);if(h.played<2||a.played<2)continue;const hRate=h.played?h.scored/h.played:1.25,aCon=a.played?a.conceded/a.played:1.25,aRate=a.played?a.scored/a.played:1.1,hCon=h.played?h.conceded/h.played:1.1;const leagueHome=leagueMatches.length?leagueMatches.reduce((s,m)=>s+m.homeGoals,0)/leagueMatches.length:1.35,leagueAway=leagueMatches.length?leagueMatches.reduce((s,m)=>s+m.awayGoals,0)/leagueMatches.length:1.1;
const hl=Math.max(.2,Math.min(4.2,0.45*leagueHome+0.3*hRate+0.25*aCon)),al=Math.max(.2,Math.min(4.2,0.45*leagueAway+0.3*aRate+0.25*hCon));
const p=probabilities(hl,al),elo=1/(1+Math.pow(10,-(h.elo+55-a.elo)/400));const draw=p.draw,homeWin=(1-draw)*(0.65*elo+0.35*p.home)/(0.65*elo+0.35*p.home+0.65*(1-elo)+0.35*p.away);const awayWin=1-draw-homeWin;
const odd=oddsMap.get(r.date+"|"+r.home+"|"+r.away);fixtures.push({id:pack.s.folder+"|"+r.date+"|"+r.home+"|"+r.away,date:r.date,time:r.time||"",home:r.home,away:r.away,league:pack.s.league,country:pack.s.country,odds:{home:optionalNum(odd?.home_odds),draw:optionalNum(odd?.draw_odds),away:optionalNum(odd?.away_odds),over25:optionalNum(odd?.over25),btts:optionalNum(odd?.btts_yes),books:num(odd?.n_books||""),updatedAt:odd?.update_utc||null},prediction:{homeWin:Number((homeWin*100).toFixed(1)),draw:Number((draw*100).toFixed(1)),awayWin:Number((awayWin*100).toFixed(1)),over25:Number((p.over*100).toFixed(1)),btts:Number((p.btts*100).toFixed(1)),expectedGoalsHome:Number(hl.toFixed(2)),expectedGoalsAway:Number(al.toFixed(2)),method:"Elo + Poisson + forme/statistiques de saison",sampleMatches:h.played+a.played}});}
}
fixtures.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
const summary=[...teams.values()].map(t=>({name:t.name,league:t.league,country:t.country,played:t.played,wins:t.wins,draws:t.draws,losses:t.losses,goalsFor:t.scored,goalsAgainst:t.conceded,form:t.recent.join(""),avgCorners:t.cornersPlayed?Number((t.corners/t.cornersPlayed).toFixed(1)):null,avgShots:t.shotsPlayed?Number((t.shots/t.shotsPlayed).toFixed(1)):null,avgShotsOnTarget:t.targetPlayed?Number((t.shotsOnTarget/t.targetPlayed).toFixed(1)):null,avgCards:t.cardsPlayed?Number((t.cards/t.cardsPlayed).toFixed(1)):null,elo:Math.round(t.elo)})).sort((a,b)=>b.elo-a.elo);
const picks=(type:string)=>fixtures.map(f=>{const p=f.prediction,o=f.odds;const choices=type==="draw"?[{label:"N",v:p.draw,odd:o.draw}]:type==="goals"?[{label:"+2,5 buts",v:p.over25,odd:o.over25}]:type==="mixed"?[{label:"1",v:p.homeWin,odd:o.home},{label:"N",v:p.draw,odd:o.draw},{label:"2",v:p.awayWin,odd:o.away},{label:"+2,5 buts",v:p.over25,odd:o.over25},{label:"BTTS",v:p.btts,odd:o.btts}]:[{label:"1",v:p.homeWin,odd:o.home},{label:"N",v:p.draw,odd:o.draw},{label:"2",v:p.awayWin,odd:o.away}];const best=choices.sort((a,b)=>b.v-a.v)[0];return{fixtureId:f.id,match:f.home+" – "+f.away,league:f.league,selection:best.label,probability:best.v,odds:best.odd,date:f.date};}).filter(x=>x.probability>= (type==="draw"?28:type==="mixed"?55:50)).sort((a,b)=>b.probability-a.probability).slice(0,8);
const makeTicket=(id:string,name:string,description:string,selected:any[])=>({id,name,description,picks:selected,totalOdds:selected.length&&selected.every(x=>typeof x.odds==="number"&&x.odds>1)?Number(selected.reduce((v,x)=>v*x.odds,1).toFixed(2)):null});const tickets=[makeTicket("prudent","Prudent","Sélections 1N2 les plus probables · modèle de base",picks("1x2").slice(0,5)),makeTicket("balanced","Équilibré","Sélections diversifiées · seuil de probabilité modéré",picks("1x2").slice(2,8)),makeTicket("draws","Match nul","Rencontres où le modèle estime un nul plausible",picks("draw").slice(0,5)),makeTicket("mixed","Mixte","Combinaison des issues 1N2, buts et les deux équipes marquent",picks("mixed").slice(0,6)),makeTicket("goals","Buts","Marché plus de 2,5 buts · estimation Poisson",picks("goals").slice(0,5))].filter(t=>t.picks.length>0);
return{generatedAt:now.toISOString(),provider:"open-matchday",sourceCount:packs.length,sourceTotal:SOURCES.length,completedMatches:completed,teams:summary,fixtures:fixtures.slice(0,100),tickets,coverage:{teams:teams.size,competitions:packs.length,completedMatches:completed,statRows},model:{name:"Elo + Poisson + statistiques de saison",status:"BASELINE_AUTOMATIQUE_NON_CERTIFIE",trainedCatBoost:false,validation:"Aucune validation walk-forward certifiée. Probabilités indicatives."}};}
export async function GET(){try{const now=Date.now(),cached=host.__myteckIntel;if(cached&&cached.until>now)return NextResponse.json({...cached.data as object,cached:true});const data=await build();host.__myteckIntel={until:now+TTL,data};return NextResponse.json({...data,cached:false});}catch(e){return NextResponse.json({ok:false,error:e instanceof Error?e.message:"INTELLIGENCE_UNAVAILABLE",message:"Les données historiques ne sont pas disponibles actuellement."},{status:503});}}
