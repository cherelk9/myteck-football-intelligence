export type ProviderFixture = { id:number; kickoff:string; timeKnown:boolean; status:string; league:string; country:string; home:{id:number;name:string;logo:string|null}; away:{id:number;name:string;logo:string|null}; goals:{home:number|null;away:number|null} };
type LeagueSource={folder:string;league:string;country:string};
type CacheEntry={expiresAt:number;data:ProviderFixture[];successfulSources:number};
const SOURCES:LeagueSource[]=[
{folder:"ENG_1_premier-league",league:"Premier League anglaise",country:"Angleterre"},
{folder:"ESP_1_la-liga",league:"La Liga",country:"Espagne"},
{folder:"GER_1_bundesliga",league:"Bundesliga",country:"Allemagne"},
{folder:"ITA_1_serie-a",league:"Serie A",country:"Italie"},
{folder:"FRA_1_ligue-1",league:"Ligue 1 française",country:"France"},
{folder:"UEFA_1_champions-league",league:"Ligue des champions",country:"Europe"},
{folder:"UEFA_1_europa-league",league:"Ligue Europa",country:"Europe"},
{folder:"UEFA_1_conference-league",league:"Ligue Conférence",country:"Europe"},
{folder:"ENG_CUP_efl-cup",league:"EFL Cup (Carabao Cup)",country:"Angleterre"},
{folder:"ENG_CUP_fa-cup",league:"FA Cup",country:"Angleterre"},
{folder:"ESP_CUP_copa-del-rey",league:"Copa del Rey",country:"Espagne"},
{folder:"ITA_CUP_coppa-italia",league:"Coppa Italia",country:"Italie"},
{folder:"GER_CUP_dfb-pokal",league:"DFB-Pokal",country:"Allemagne"},
{folder:"NED_CUP_knvb-beker",league:"KNVB Beker",country:"Pays-Bas"},
{folder:"POR_CUP_taca-de-portugal",league:"Taça de Portugal",country:"Portugal"},
{folder:"SCO_CUP_scottish-cup",league:"Scottish Cup",country:"Écosse"},
{folder:"SCO_CUP_league-cup",league:"Scottish League Cup",country:"Écosse"},
{folder:"AUT_CUP_ofb-cup",league:"OFB Cup",country:"Autriche"},
{folder:"SUI_CUP_swiss-cup",league:"Swiss Cup",country:"Suisse"},
{folder:"FRA_CUP_coupe-de-france",league:"Coupe de France",country:"France"},
{folder:"ENG_CUP_fa-trophy",league:"FA Trophy",country:"Angleterre"},
{folder:"ENG_CUP_efl-trophy",league:"EFL Trophy",country:"Angleterre"},
{folder:"ITA_CUP_supercoppa",league:"Supercoppa Italiana",country:"Italie"},
{folder:"ENG_2_championship",league:"EFL Championship",country:"Angleterre"},
{folder:"ENG_3_league-one",league:"EFL League One",country:"Angleterre"},
{folder:"ENG_4_league-two",league:"EFL League Two",country:"Angleterre"},
{folder:"ENG_5_national-league",league:"National League",country:"Angleterre"},
{folder:"ENG_6_national-league-north",league:"National League North",country:"Angleterre"},
{folder:"ENG_6_national-league-south",league:"National League South",country:"Angleterre"},
{folder:"ENG_7_northern-premier-league",league:"Northern Premier League",country:"Angleterre"},
{folder:"SCO_1_premiership",league:"Scottish Premiership",country:"Écosse"},
{folder:"SCO_2_championship",league:"Scottish Championship",country:"Écosse"},
{folder:"SCO_3_league-one",league:"Scottish League One",country:"Écosse"},
{folder:"SCO_4_league-two",league:"Scottish League Two",country:"Écosse"},
{folder:"GER_2_2-bundesliga",league:"2. Bundesliga",country:"Allemagne"},
{folder:"GER_3_3-liga",league:"3. Liga",country:"Allemagne"},
{folder:"POR_1_primeira-liga",league:"Primeira Liga",country:"Portugal"},
{folder:"NED_1_eredivisie",league:"Eredivisie",country:"Pays-Bas"},
{folder:"BEL_1_pro-league",league:"Belgian Pro League",country:"Belgique"},
{folder:"TUR_1_super-lig",league:"Süper Lig",country:"Turquie"},
{folder:"GRE_1_super-league",league:"Super League Greece",country:"Grèce"},
{folder:"SUI_1_super-league",league:"Swiss Super League",country:"Suisse"},
{folder:"AUT_1_bundesliga",league:"Austrian Bundesliga",country:"Autriche"},
{folder:"DEN_1_superliga",league:"Danish Superliga",country:"Danemark"},
{folder:"SWE_1_allsvenskan",league:"Allsvenskan",country:"Suède"},
{folder:"NOR_1_eliteserien",league:"Eliteserien",country:"Norvège"},
{folder:"ROU_1_liga-1",league:"Liga I",country:"Roumanie"},
{folder:"RUS_1_premier-liga",league:"Russian Premier Liga",country:"Russie"},
{folder:"IRE_2_first-division",league:"League of Ireland First Division",country:"Irlande"},
{folder:"IRE_3_national-league",league:"League of Ireland National League",country:"Irlande"},
{folder:"POL_1_ekstraklasa",league:"Ekstraklasa",country:"Pologne"},
{folder:"POL_2_division-1",league:"I Liga",country:"Pologne"},
{folder:"POL_3_division-2",league:"II Liga",country:"Pologne"},
{folder:"BEL_U21_pro-league",league:"Pro League U21",country:"Belgique"},
{folder:"WAL_1_cymru-premier",league:"Cymru Premier",country:"Pays de Galles"},
{folder:"WAL_2_cymru-north",league:"Cymru North",country:"Pays de Galles"},
{folder:"WAL_3_cymru-south",league:"Cymru South",country:"Pays de Galles"},
{folder:"CRO_1_hnl",league:"HNL",country:"Croatie"},
{folder:"CZE_1_chance-liga",league:"Chance Liga",country:"Tchéquie"},
{folder:"UKR_1_premier-league",league:"Ukrainian Premier League",country:"Ukraine"},
{folder:"CYP_1_first-division",league:"Cyprus League",country:"Chypre"},
{folder:"SVK_1_nike-liga",league:"Nike Liga",country:"Slovaquie"},
{folder:"SVN_1_prva-liga",league:"Prva Liga",country:"Slovénie"},
{folder:"FIN_1_veikkausliiga",league:"Veikkausliiga",country:"Finlande"},
{folder:"KAZ_1_premier-league",league:"Kazakhstan Premier League",country:"Kazakhstan"},
{folder:"ESP_2_segunda-division",league:"Segunda División",country:"Espagne"},
{folder:"ITA_2_serie-b",league:"Serie B",country:"Italie"},
{folder:"FRA_2_ligue-2",league:"Ligue 2",country:"France"},
{folder:"NED_2_eerste-divisie",league:"Eerste Divisie",country:"Pays-Bas"},
{folder:"BRA_1_serie-a",league:"Brasileirão Série A",country:"Brésil"},
{folder:"BRA_2_serie-b",league:"Série B",country:"Brésil"},
{folder:"ARG_1_liga-profesional",league:"Liga Profesional",country:"Argentine"},
{folder:"ARG_2_primera-nacional",league:"Primera Nacional",country:"Argentine"},
{folder:"MEX_1_liga-mx",league:"Liga MX",country:"Mexique"},
{folder:"MEX_2_liga-expansion",league:"Liga de Expansión MX",country:"Mexique"},
{folder:"USA_1_mls",league:"Major League Soccer",country:"États-Unis"},
{folder:"JPN_1_j1-league",league:"J1 League",country:"Japon"},
{folder:"AUS_1_a-league",league:"A-Leagues",country:"Australie"},
{folder:"CHN_1_super-league",league:"Chinese Super League",country:"Chine"},
{folder:"SAU_1_pro-league",league:"Saudi Pro League",country:"Arabie saoudite"},
{folder:"USA_2_usl-championship",league:"USL Championship",country:"États-Unis"},
{folder:"COL_1_primera-a",league:"Categoría Primera A",country:"Colombie"},
{folder:"CHI_1_primera-division",league:"Primera División · Chili",country:"Chili"},
{folder:"RSA_1_premiership",league:"South African Premiership",country:"Afrique du Sud"},
{folder:"IND_1_super-league",league:"Indian Super League",country:"Inde"},
{folder:"IRE_1_premier-division",league:"League of Ireland Premier Division",country:"Irlande"},
{folder:"ISL_1_besta-deild-karla",league:"Besta deild karla",country:"Islande"},
{folder:"HUN_1_nb-i",league:"Nemzeti Bajnokság I",country:"Hongrie"},
{folder:"BUL_1_efbet-liga",league:"efbet Liga",country:"Bulgarie"},
{folder:"MKD_1_1-mfl",league:"1. MFL",country:"Macédoine du Nord"},
{folder:"GRE_2_super-league-2",league:"Super League 2",country:"Grèce"},
{folder:"TUR_2_1-lig",league:"1. Lig",country:"Turquie"},
{folder:"POR_2_liga-portugal-2",league:"Liga Portugal 2",country:"Portugal"},
{folder:"BEL_2_challenger-pro-league",league:"Challenger Pro League",country:"Belgique"},
{folder:"EGY_1_premier-league",league:"Premier League égyptienne",country:"Égypte"},
{folder:"MAR_1_botola-pro",league:"Botola Pro",country:"Maroc"},
{folder:"KOR_1_k-league-1",league:"K League 1",country:"Corée du Sud"},
{folder:"THA_1_thai-league-1",league:"Thai League 1",country:"Thaïlande"},
{folder:"IDN_1_liga-1",league:"Liga 1 · Indonésie",country:"Indonésie"},
{folder:"BOL_1_division-profesional",league:"División Profesional",country:"Bolivia"},
{folder:"ENG_U21_premier-league-2",league:"Premier League 2",country:"Angleterre"},
{folder:"ENG_U21_professional-development-league",league:"Professional Development League",country:"Angleterre"},
{folder:"USA_3_usl-league-two",league:"USL League Two",country:"États-Unis"},
{folder:"ISR_1_premier-league",league:"Israeli Premier League",country:"Israël"},
{folder:"HKG_1_premier-league",league:"Hong Kong Premier League",country:"Hong Kong"},
{folder:"FRA_3_ligue-3",league:"Ligue 3 (National 1)",country:"France"},
{folder:"ESP_3_primera-federacion-group-1",league:"Primera Federación Group 1",country:"Espagne"},
{folder:"ESP_3_primera-federacion-group-2",league:"Primera Federación Group 2",country:"Espagne"},
{folder:"ESP_4_segunda-federacion-group-1",league:"Segunda Federación Group 1",country:"Espagne"},
{folder:"ESP_4_segunda-federacion-group-2",league:"Segunda Federación Group 2",country:"Espagne"},
{folder:"ESP_4_segunda-federacion-group-3",league:"Segunda Federación Group 3",country:"Espagne"},
{folder:"ESP_4_segunda-federacion-group-4",league:"Segunda Federación Group 4",country:"Espagne"},
{folder:"ESP_4_segunda-federacion-group-5",league:"Segunda Federación Group 5",country:"Espagne"},
{folder:"ITA_3_serie-c-group-a",league:"Serie C Group A",country:"Italie"},
{folder:"ITA_3_serie-c-group-b",league:"Serie C Group B",country:"Italie"},
{folder:"ENG_7_southern-league-premier-south",league:"Southern League Premier South",country:"Angleterre"},
{folder:"ENG_7_southern-league-premier-central",league:"Southern League Premier Central",country:"Angleterre"},
{folder:"ENG_7_isthmian-league-premier",league:"Isthmian League Premier Division",country:"Angleterre"},
{folder:"POR_3_campeonato-de-portugal-group-a",league:"Campeonato de Portugal Group A",country:"Portugal"},
{folder:"POR_3_campeonato-de-portugal-group-b",league:"Campeonato de Portugal Group B",country:"Portugal"},
{folder:"POR_3_campeonato-de-portugal-group-c",league:"Campeonato de Portugal Group C",country:"Portugal"},
{folder:"POR_3_campeonato-de-portugal-group-d",league:"Campeonato de Portugal Group D",country:"Portugal"},
{folder:"GRE_3_gamma-ethniki-group-1",league:"Gamma Ethniki Group 1",country:"Grèce"},
{folder:"GRE_3_gamma-ethniki-group-2",league:"Gamma Ethniki Group 2",country:"Grèce"},
{folder:"GRE_3_gamma-ethniki-group-3",league:"Gamma Ethniki Group 3",country:"Grèce"},
{folder:"GRE_3_gamma-ethniki-group-4",league:"Gamma Ethniki Group 4",country:"Grèce"},
{folder:"GRE_3_gamma-ethniki-group-5",league:"Gamma Ethniki Group 5",country:"Grèce"},
{folder:"GRE_3_gamma-ethniki-group-6",league:"Gamma Ethniki Group 6",country:"Grèce"},
{folder:"GRE_3_gamma-ethniki-group-7",league:"Gamma Ethniki Group 7",country:"Grèce"},
{folder:"GRE_3_gamma-ethniki-group-8",league:"Gamma Ethniki Group 8",country:"Grèce"},
{folder:"GRE_3_gamma-ethniki-group-9",league:"Gamma Ethniki Group 9",country:"Grèce"},
{folder:"GRE_3_gamma-ethniki-group-10",league:"Gamma Ethniki Group 10",country:"Grèce"},
{folder:"NGA_1_npfl",league:"Nigeria Premier League",country:"Nigeria"},
{folder:"GHA_1_premier-league",league:"Ghana Premier League",country:"Ghana"},
{folder:"PER_1_liga-1",league:"Liga 1 · Pérou",country:"Pérou"},
{folder:"UAE_1_uae-league",league:"UAE Pro League",country:"Émirats arabes unis"},
{folder:"IRQ_1_stars-league",league:"Iraq Stars League",country:"Irak"},
{folder:"JOR_1_premier-league",league:"Jordan Premier League",country:"Jordanie"},
{folder:"KUW_1_premier-league",league:"Kuwait Premier League",country:"Koweït"},
{folder:"BHR_1_premier-league",league:"Bahrain Premier League",country:"Bahreïn"},
{folder:"TAN_1_ligi-kuu-bara",league:"Ligi Kuu Bara",country:"Tanzanie"},
{folder:"BIH_1_wwin-liga",league:"WWin Liga BiH",country:"Bosnie-Herzégovine"},
{folder:"CRC_1_primera-division",league:"Primera División · Costa Rica",country:"Costa Rica"},
{folder:"JAM_1_premier-league",league:"Jamaica Premier League",country:"Jamaïque"},
{folder:"ECU_1_liga-pro",league:"LigaPro Serie A",country:"Équateur"},
{folder:"ALB_1_abissnet-superiore",league:"Abissnet Superiore",country:"Albanie"},
{folder:"ITA_3_serie-c-group-c",league:"Serie C Group C",country:"Italie"},
{folder:"POR_3_liga-3",league:"Liga 3",country:"Portugal"},
{folder:"UEFA_CUP_nations-league",league:"UEFA Nations League",country:"Europe"},
{folder:"ALG_1_ligue-1",league:"Ligue 1 algérienne",country:"Algérie"}
];
const cacheHost=globalThis as typeof globalThis&{__myteckOpenFixtures?:CacheEntry};
const TTL=10*60*1000,SEASON="2627",BASE="https://raw.githubusercontent.com/oladeeayo/open-matchday/master/data";
function csvLine(line:string):string[]{const out:string[]=[];let cell="",quoted=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'&&line[i+1]==='"'&&quoted){cell+='"';i++;}else if(c==='"')quoted=!quoted;else if(c===","&&!quoted){out.push(cell);cell="";}else cell+=c;}out.push(cell);return out;}
function stableId(s:string):number{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;}
function parse(csv:string,source:LeagueSource,now:number):ProviderFixture[]{const lines=csv.replace(/^\uFEFF/,"").split(/\r?\n/).filter(Boolean);if(lines.length<2)return[];const heads=csvLine(lines[0]).map(x=>x.trim().toLowerCase());const ix=(name:string)=>heads.indexOf(name);const di=ix("date"),ti=ix("time"),hi=ix("home"),ai=ix("away");if([di,ti,hi,ai].some(x=>x<0))return[];const out:ProviderFixture[]=[];for(const line of lines.slice(1)){const row=csvLine(line),date=row[di]?.trim(),time=row[ti]?.trim(),home=row[hi]?.trim(),away=row[ai]?.trim();if(!date||!home||!away||!/^\d{4}-\d{2}-\d{2}$/.test(date))continue;const timeKnown=/^\d{2}:\d{2}$/.test(time||"");const kickoff=timeKnown?`${date}T${time}:00+01:00`:`${date}T00:00:00+01:00`;const ts=Date.parse(kickoff);if(!Number.isFinite(ts)||ts<now-2*60*60*1000||ts>now+180*24*60*60*1000)continue;out.push({id:stableId(`${source.folder}|${date}|${home}|${away}`),kickoff,timeKnown,status:"NS",league:source.league,country:source.country,home:{id:0,name:home,logo:null},away:{id:0,name:away,logo:null},goals:{home:null,away:null}});}return out;}
async function fetchLeague(source:LeagueSource,now:number):Promise<ProviderFixture[]>{const response=await fetch(`${BASE}/${source.folder}/fixtures_${SEASON}.csv`,{headers:{"User-Agent":"Myteck-Football-Intelligence/1.0"},next:{revalidate:1800},signal:AbortSignal.timeout(9000)});if(!response.ok)throw new Error("SOURCE_HTTP_"+response.status);return parse(await response.text(),source,now);}
export async function getUpcomingFixtures(force=false):Promise<{fixtures:ProviderFixture[];cached:boolean;remaining:string|null;provider:string;successfulSources:number;totalSources:number}>{const now=Date.now(),cached=cacheHost.__myteckOpenFixtures;if(!force&&cached&&cached.expiresAt>now)return{fixtures:cached.data,cached:true,remaining:null,provider:"open-matchday",successfulSources:cached.successfulSources,totalSources:SOURCES.length};const collected:ProviderFixture[]=[];let cursor=0,successfulSources=0;const worker=async()=>{while(cursor<SOURCES.length){const source=SOURCES[cursor++];try{collected.push(...await fetchLeague(source,now));successfulSources++;}catch{/* tolerate partial provider outages */}}};await Promise.all(Array.from({length:12},()=>worker()));if(!successfulSources)throw new Error("ALL_FOOTBALL_SOURCES_UNAVAILABLE");const unique=new Map<string,ProviderFixture>();for(const f of collected){const key=`${f.kickoff.slice(0,10)}|${f.league}|${f.home.name.toLowerCase()}|${f.away.name.toLowerCase()}`;if(!unique.has(key))unique.set(key,f);}const fixtures=[...unique.values()].sort((a,b)=>Date.parse(a.kickoff)-Date.parse(b.kickoff));cacheHost.__myteckOpenFixtures={expiresAt:now+TTL,data:fixtures,successfulSources};return{fixtures,cached:false,remaining:null,provider:"open-matchday",successfulSources,totalSources:SOURCES.length};}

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
