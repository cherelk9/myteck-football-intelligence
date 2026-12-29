export type ProviderFixture = { id:number; kickoff:string; timeKnown:boolean; status:string; league:string; country:string; home:{id:number;name:string;logo:string|null}; away:{id:number;name:string;logo:string|null}; goals:{home:number|null;away:number|null} };
type LeagueSource={folder:string;league:string;country:string};
type CacheEntry={expiresAt:number;data:ProviderFixture[];successfulSources:number};
const SOURCES:LeagueSource[]=[
{folder:"ENG_1_premier-league",league:"Premier League anglaise",country:"Angleterre"},
{folder:"ENG_2_championship",league:"Championship",country:"Angleterre"},
{folder:"ESP_1_la-liga",league:"La Liga",country:"Espagne"},
{folder:"GER_1_bundesliga",league:"Bundesliga",country:"Allemagne"},
{folder:"ITA_1_serie-a",league:"Serie A",country:"Italie"},
{folder:"FRA_1_ligue-1",league:"Ligue 1",country:"France"},
{folder:"FRA_2_ligue-2",league:"Ligue 2",country:"France"},
{folder:"UEFA_1_champions-league",league:"Ligue des champions",country:"Europe"},
{folder:"UEFA_1_europa-league",league:"Ligue Europa",country:"Europe"},
{folder:"POR_1_primeira-liga",league:"Primeira Liga",country:"Portugal"},
{folder:"NED_1_eredivisie",league:"Eredivisie",country:"Pays-Bas"},
{folder:"TUR_1_super-lig",league:"Süper Lig",country:"Turquie"},
{folder:"NGA_1_npfl",league:"Nigeria Premier League",country:"Nigeria"},
{folder:"GHA_1_premier-league",league:"Ghana Premier League",country:"Ghana"},
{folder:"RSA_1_premiership",league:"South African Premiership",country:"Afrique du Sud"},
{folder:"MAR_1_botola-pro",league:"Botola Pro",country:"Maroc"},
{folder:"ALG_1_ligue-1",league:"Ligue 1",country:"Algérie"},
{folder:"EGY_1_premier-league",league:"Premier League égyptienne",country:"Égypte"}];
const cacheHost=globalThis as typeof globalThis&{__myteckOpenFixtures?:CacheEntry};
const TTL=30*60*1000,SEASON="2627",BASE="https://raw.githubusercontent.com/oladeeayo/open-matchday/master/data";
function csvLine(line:string):string[]{const out:string[]=[];let cell="",quoted=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'&&line[i+1]==='"'&&quoted){cell+='"';i++;}else if(c==='"')quoted=!quoted;else if(c===","&&!quoted){out.push(cell);cell="";}else cell+=c;}out.push(cell);return out;}
function stableId(s:string):number{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;}
function parse(csv:string,source:LeagueSource,now:number):ProviderFixture[]{const lines=csv.replace(/^\uFEFF/,"").split(/\r?\n/).filter(Boolean);if(lines.length<2)return[];const heads=csvLine(lines[0]).map(x=>x.trim().toLowerCase());const ix=(name:string)=>heads.indexOf(name);const di=ix("date"),ti=ix("time"),hi=ix("home"),ai=ix("away");if([di,ti,hi,ai].some(x=>x<0))return[];const out:ProviderFixture[]=[];for(const line of lines.slice(1)){const row=csvLine(line),date=row[di]?.trim(),time=row[ti]?.trim(),home=row[hi]?.trim(),away=row[ai]?.trim();if(!date||!home||!away||!/^\d{4}-\d{2}-\d{2}$/.test(date))continue;const timeKnown=/^\d{2}:\d{2}$/.test(time||"");const kickoff=timeKnown?`${date}T${time}:00+01:00`:`${date}T00:00:00+01:00`;const ts=Date.parse(kickoff);if(!Number.isFinite(ts)||ts<now-2*60*60*1000||ts>now+180*24*60*60*1000)continue;out.push({id:stableId(`${source.folder}|${date}|${home}|${away}`),kickoff,timeKnown,status:"NS",league:source.league,country:source.country,home:{id:0,name:home,logo:null},away:{id:0,name:away,logo:null},goals:{home:null,away:null}});}return out;}
async function fetchLeague(source:LeagueSource,now:number):Promise<ProviderFixture[]>{const response=await fetch(`${BASE}/${source.folder}/fixtures_${SEASON}.csv`,{headers:{"User-Agent":"Myteck-Football-Intelligence/1.0"},next:{revalidate:1800},signal:AbortSignal.timeout(9000)});if(!response.ok)throw new Error("SOURCE_HTTP_"+response.status);return parse(await response.text(),source,now);}
export async function getUpcomingFixtures(force=false):Promise<{fixtures:ProviderFixture[];cached:boolean;remaining:string|null;provider:string;successfulSources:number;totalSources:number}>{const now=Date.now(),cached=cacheHost.__myteckOpenFixtures;if(!force&&cached&&cached.expiresAt>now)return{fixtures:cached.data,cached:true,remaining:null,provider:"open-matchday",successfulSources:cached.successfulSources,totalSources:SOURCES.length};const collected:ProviderFixture[]=[];let cursor=0,successfulSources=0;const worker=async()=>{while(cursor<SOURCES.length){const source=SOURCES[cursor++];try{collected.push(...await fetchLeague(source,now));successfulSources++;}catch{/* tolerate partial provider outages */}}};await Promise.all(Array.from({length:6},()=>worker()));if(!successfulSources)throw new Error("ALL_FOOTBALL_SOURCES_UNAVAILABLE");const unique=new Map<string,ProviderFixture>();for(const f of collected){const key=`${f.kickoff.slice(0,10)}|${f.home.name.toLowerCase()}|${f.away.name.toLowerCase()}`;if(!unique.has(key))unique.set(key,f);}const fixtures=[...unique.values()].sort((a,b)=>Date.parse(a.kickoff)-Date.parse(b.kickoff));cacheHost.__myteckOpenFixtures={expiresAt:now+TTL,data:fixtures,successfulSources};return{fixtures,cached:false,remaining:null,provider:"open-matchday",successfulSources,totalSources:SOURCES.length};}

type SportScoreTeam=string|{name?:string;display_name?:string;logo?:string;id?:number|string};
type SportScoreMatch={id?:string|number;match_id?:string|number;home?:SportScoreTeam;away?:SportScoreTeam;home_name?:string;away_name?:string;home_logo?:string;away_logo?:string;home_score?:string|number;away_score?:string|number;home_score_text?:string;away_score_text?:string;status?:string;status_text?:string;status_detail?:string;time?:string;date?:string;kickoff?:string;kickoff_utc?:string;competition?:string|{name?:string};league_name?:string};
type SportScorePayload={updated?:string;matches?:SportScoreMatch[]};
type LiveCache={expiresAt:number;data:ProviderFixture[]};
const liveCacheHost=globalThis as typeof globalThis&{__myteckSportScoreLive?:LiveCache};
export async function getLiveMatches(force=false):Promise<ProviderFixture[]>{
 const now=Date.now(),cached=liveCacheHost.__myteckSportScoreLive;
 if(!force&&cached&&cached.expiresAt>now)return cached.data;
 const response=await fetch("https://sportscore.com/api/widget/matches/?sport=football&limit=50&src=myteck-football-intelligence",{
  headers:{"User-Agent":"Myteck-Football-Intelligence/1.0"},
  next:{revalidate:60},
  signal:AbortSignal.timeout(7000),
 });
 if(!response.ok)throw new Error("SPORTSCORE_HTTP_"+response.status);
 const payload=await response.json() as SportScorePayload;
 const updated=payload.updated?Date.parse(payload.updated):NaN;
 if(!Number.isFinite(updated)||now-updated>15*60*1000||updated>now+2*60*1000)throw new Error("SPORTSCORE_STALE_DATA");
 const nameOf=(value:SportScoreTeam|undefined,fallback?:string)=>typeof value==="string"?value:value?.name||value?.display_name||fallback||"";
 const scoreOf=(value:string|number|undefined,text?:string)=>{if(value!==undefined&&value!==null&&String(value)!=="")return Number(value);const parsed=Number((text||"").match(/\d+/)?.[0]);return Number.isFinite(parsed)?parsed:null;};
 const live=(payload.matches||[]).flatMap((match):ProviderFixture[]=>{
  const status=(match.status||"").toLowerCase(),label=(match.status_text||match.status_detail||"").toLowerCase();
  const active=/live|in.?play|ongoing|half|1st|2nd|extra|penalt/.test(status+" "+label);
  const finished=/finish|full.?time|ended|after.?penalt|cancel/.test(status+" "+label);
  const kickoff=match.kickoff_utc||match.kickoff||match.date||match.time;
  const home=nameOf(match.home,match.home_name),away=nameOf(match.away,match.away_name);
  if(!active||finished||!kickoff||!home||!away)return[];
  const timestamp=Date.parse(kickoff);
  if(!Number.isFinite(timestamp)||timestamp<now-4*60*60*1000||timestamp>now+2*60*60*1000)return[];
  const id=stableId("sportscore|"+(match.id||match.match_id||kickoff)+"|"+home+"|"+away);
  const hs=scoreOf(match.home_score,match.home_score_text),as=scoreOf(match.away_score,match.away_score_text);
  const comp=typeof match.competition==="string"?match.competition:match.competition?.name;
  const homeLogo=typeof match.home==="object"?match.home.logo:match.home_logo;
  const awayLogo=typeof match.away==="object"?match.away.logo:match.away_logo;
  return[{id,kickoff,timeKnown:true,status:match.status_text||match.status_detail||match.status||"En direct",league:comp||match.league_name||"Football",country:"",home:{id:0,name:home,logo:homeLogo||match.home_logo||null},away:{id:0,name:away,logo:awayLogo||match.away_logo||null},goals:{home:hs,away:as}}];
 });
 liveCacheHost.__myteckSportScoreLive={expiresAt:now+60*1000,data:live};
 return live;
}
