
type Source={folder:string;league:string;country:string};
type Row=Record<string,string>;
type Price={market:string;scope:string;line:number|null;selection:string;odds:number;bookmaker:string};
type CouponPick={fixtureId:string;match:string;league:string;selection:string;probability:number;odds:number|null;bookmaker:string|null;bookmakerPrices:Price[];date:string;marketProbability:number|null;edge:number|null};
type MarketPrice={market:string;scope:string;line:number|null;selection:string;odds:number;bookmaker:string};
type Match={id:string;date:string;time:string;home:string;away:string;homeGoals:number;awayGoals:number;stats:Row};
type Team={name:string;league:string;country:string;played:number;wins:number;draws:number;losses:number;scored:number;conceded:number;corners:number;shots:number;shotsOnTarget:number;cards:number;fouls:number;offsides:number;possession:number;passes:number;saves:number;blockedShots:number;cornersPlayed:number;shotsPlayed:number;targetPlayed:number;cardsPlayed:number;foulsPlayed:number;offsidesPlayed:number;possessionPlayed:number;passesPlayed:number;savesPlayed:number;blockedShotsPlayed:number;recent:string[];elo:number};
const SOURCES:Source[]=[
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
const ODDS_FOLDERS=new Set<string>([
"ALG_1_ligue-1",
"CRC_1_primera-division",
"CYP_1_first-division",
"EGY_1_premier-league",
"ENG_1_premier-league",
"ENG_2_championship",
"ENG_3_league-one",
"ENG_4_league-two",
"ENG_5_national-league",
"ENG_6_national-league-north",
"ENG_6_national-league-south",
"ENG_7_isthmian-league-premier",
"ENG_7_southern-league-premier-central",
"ENG_7_southern-league-premier-south",
"ENG_CUP_efl-trophy",
"ENG_U21_professional-development-league",
"ESP_1_la-liga",
"ESP_CUP_copa-del-rey",
"FRA_1_ligue-1",
"FRA_2_ligue-2",
"GHA_1_premier-league",
"HKG_1_premier-league",
"IRQ_1_stars-league",
"ITA_1_serie-a",
"ITA_3_serie-c-group-a",
"JAM_1_premier-league",
"JOR_1_premier-league",
"KUW_1_premier-league",
"MAR_1_botola-pro",
"POR_2_liga-portugal-2",
"POR_3_liga-3",
"POR_CUP_taca-de-portugal",
"SCO_1_premiership",
"SCO_2_championship",
"SCO_3_league-one",
"SCO_4_league-two",
"TAN_1_ligi-kuu-bara",
"THA_1_thai-league-1",
"UAE_1_uae-league",
"WAL_1_cymru-premier",
"WAL_2_cymru-north",
"WAL_3_cymru-south"
]);
const BASE="https://raw.githubusercontent.com/oladeeayo/open-matchday/master/data",SEASON="2627",TTL=30*60*1000;
const host=globalThis as typeof globalThis&{__myteckIntel?:{until:number;data:unknown};__myteckIntelPromise?:Promise<unknown>};
function split(line:string){const a:string[]=[];let v="",q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'&&line[i+1]==='"'&&q){v+='"';i++;}else if(c==='"')q=!q;else if(c===","&&!q){a.push(v);v="";}else v+=c;}a.push(v);return a;}
function csv(text:string):Row[]{const lines=text.replace(/^\uFEFF/,"").split(/\r?\n/).filter(Boolean);if(lines.length<2)return[];const h=split(lines[0]);return lines.slice(1).map(line=>{const cells=split(line),r:Row={};h.forEach((key,i)=>r[key]=cells[i]??"");return r;});}
const num=(v:string)=>{const n=Number(v);return Number.isFinite(n)?n:0;};
const optionalNum=(v?:string)=>v&&v.trim()!==""&&Number.isFinite(Number(v))?Number(v):null;
function poisson(k:number,l:number){let f=1;for(let i=2;i<=k;i++)f*=i;return Math.exp(-l)*Math.pow(l,k)/f;}
function probabilities(h:number,a:number){let home=0,draw=0,away=0,over=0,btts=0;for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){const p=poisson(i,h)*poisson(j,a);if(i>j)home+=p;else if(i===j)draw+=p;else away+=p;if(i+j>=3)over+=p;if(i>0&&j>0)btts+=p;}const total=home+draw+away||1;return{home:home/total,draw:draw/total,away:away/total,over,btts};}
async function fetchSource(s:Source){const withOdds=ODDS_FOLDERS.has(s.folder);const [results,fixtures,odds,odds1x2,marketOdds]=await Promise.all([
fetch(`${BASE}/${s.folder}/results_${SEASON}.csv`,{next:{revalidate:21600},signal:AbortSignal.timeout(9000)}),
fetch(`${BASE}/${s.folder}/fixtures_${SEASON}.csv`,{next:{revalidate:21600},signal:AbortSignal.timeout(9000)}).catch(()=>null),
withOdds?fetch(`${BASE}/${s.folder}/odds_fixtures_${SEASON}.csv`,{next:{revalidate:21600},signal:AbortSignal.timeout(9000)}).catch(()=>null):Promise.resolve(null),
withOdds?fetch(`${BASE}/${s.folder}/odds_1x2_${SEASON}.csv`,{next:{revalidate:21600},signal:AbortSignal.timeout(9000)}).catch(()=>null):Promise.resolve(null),
withOdds?fetch(`${BASE}/${s.folder}/odds_markets_${SEASON}.csv`,{next:{revalidate:21600},signal:AbortSignal.timeout(9000)}).catch(()=>null):Promise.resolve(null)]);
if(!results.ok)throw new Error("RESULTS_"+results.status);
const played=csv(await results.text()).filter(r=>r.date&&r.home&&r.away&&r.ft_home!==""&&r.ft_away!=="");
const upcoming=fixtures&&fixtures.ok?csv(await fixtures.text()):[];
const oddsRows=odds&&odds.ok?csv(await odds.text()):[];
const odds1x2Rows=odds1x2&&odds1x2.ok?csv(await odds1x2.text()):[];
const marketRows=marketOdds&&marketOdds.ok?csv(await marketOdds.text()):[];
return{s,played,upcoming,oddsRows,odds1x2Rows,marketRows};}
async function build(){
let successfulSources=0;
const now=new Date(),teams=new Map<string,Team>(),matches:Match[]=[],fixtures:{id:string;date:string;time:string;home:string;away:string;league:string;country:string;odds:{home:number|null;draw:number|null;away:number|null;over25:number|null;btts:number|null;books:number;updatedAt:string|null;homeBookmaker:string|null;drawBookmaker:string|null;awayBookmaker:string|null;over25Bookmaker:string|null;bttsBookmaker:string|null;marketPrices:MarketPrice[];bookmakerPrices:Price[]};prediction:{available:boolean;homeWin:number|null;draw:number|null;awayWin:number|null;over25:number|null;btts:number|null;expectedGoalsHome:number|null;expectedGoalsAway:number|null;method:string;sampleMatches:number}}[]=[];
const team=(name:string,source:Source)=>{const key=source.folder+"|"+name;let t=teams.get(key);if(!t){t={name,league:source.league,country:source.country,played:0,wins:0,draws:0,losses:0,scored:0,conceded:0,corners:0,shots:0,shotsOnTarget:0,cards:0,fouls:0,offsides:0,possession:0,passes:0,saves:0,blockedShots:0,cornersPlayed:0,shotsPlayed:0,targetPlayed:0,cardsPlayed:0,foulsPlayed:0,offsidesPlayed:0,possessionPlayed:0,passesPlayed:0,savesPlayed:0,blockedShotsPlayed:0,recent:[],elo:1500};teams.set(key,t);}return t;};
let completed=0,statRows=0;
let sourceCursor=0;const sourceWorker=async()=>{while(sourceCursor<SOURCES.length){const source=SOURCES[sourceCursor++];try{const pack=await fetchSource(source);successfulSources++;const ordered=[...pack.played].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));const leagueMatches:Match[]=[];
for(const r of ordered){const hg=num(r.ft_home),ag=num(r.ft_away),home=team(r.home,pack.s),away=team(r.away,pack.s);const expected=1/(1+Math.pow(10,-(home.elo+55-away.elo)/400));const score=hg>ag?1:hg===ag?.5:0;const delta=24*(score-expected);home.elo+=delta;away.elo-=delta;
for(const [t,gf,ga,prefix] of [[home,hg,ag,"home"],[away,ag,hg,"away"]] as const){t.played++;t.scored+=gf;t.conceded+=ga;if(gf>ga){t.wins++;t.recent.push("W");}else if(gf===ga){t.draws++;t.recent.push("D");}else{t.losses++;t.recent.push("L");}t.recent=t.recent.slice(-5);if(r[prefix+"_corners"]!==""){t.corners+=num(r[prefix+"_corners"]);t.cornersPlayed++;statRows++;}if(r[prefix+"_shots"]!==""){t.shots+=num(r[prefix+"_shots"]);t.shotsPlayed++;statRows++;}if(r[prefix+"_target"]!==""){t.shotsOnTarget+=num(r[prefix+"_target"]);t.targetPlayed++;statRows++;}if(r[prefix+"_yellow"]!==""||r[prefix+"_red"]!==""){t.cards+=num(r[prefix+"_yellow"])+num(r[prefix+"_red"]);t.cardsPlayed++;statRows++;}if(r[prefix+"_fouls"]!==""){t.fouls+=num(r[prefix+"_fouls"]);t.foulsPlayed++;statRows++;}if(r[prefix+"_offsides"]!==""){t.offsides+=num(r[prefix+"_offsides"]);t.offsidesPlayed++;statRows++;}if(r[prefix+"_possession"]!==""){t.possession+=num(r[prefix+"_possession"]);t.possessionPlayed++;statRows++;}if(r[prefix+"_passes"]!==""){t.passes+=num(r[prefix+"_passes"]);t.passesPlayed++;statRows++;}if(r[prefix+"_saves"]!==""){t.saves+=num(r[prefix+"_saves"]);t.savesPlayed++;statRows++;}if(r[prefix+"_blocked_shots"]!==""){t.blockedShots+=num(r[prefix+"_blocked_shots"]);t.blockedShotsPlayed++;statRows++;}}
const m={id:pack.s.folder+"|"+r.date+"|"+r.home+"|"+r.away,date:r.date,time:r.time,home:r.home,away:r.away,homeGoals:hg,awayGoals:ag,stats:{home_corners:r.home_corners,away_corners:r.away_corners,home_shots:r.home_shots,away_shots:r.away_shots,home_target:r.home_target,away_target:r.away_target,home_yellow:r.home_yellow,away_yellow:r.away_yellow,home_red:r.home_red,away_red:r.away_red,home_fouls:r.home_fouls,away_fouls:r.away_fouls,home_offsides:r.home_offsides,away_offsides:r.away_offsides}};matches.push(m);leagueMatches.push(m);completed++;}
const upcoming=pack.upcoming.filter(r=>r.date&&r.home&&r.away&&Date.parse(r.date+"T23:59:59")>=now.getTime()&&Date.parse(r.date)<=now.getTime()+180*86400000);
const oddsMap=new Map(pack.oddsRows.map(o=>[o.date+"|"+o.home+"|"+o.away,o]));
const oddsByEvent=new Map<string,Row[]>();for(const row of pack.odds1x2Rows){const key=row.event_id||"";if(key){const rows=oddsByEvent.get(key)||[];rows.push(row);oddsByEvent.set(key,rows);}}
const bookmakerMarketsByEvent=new Map<string,Price[]>();const marketsByEvent=new Map<string,Map<string,MarketPrice>>();for(const row of pack.marketRows){const event=row.event_id||"",price=optionalNum(row.odds),line=optionalNum(row.line);if(!event||price===null||price<=1||!row.market||!row.selection)continue;const allPrices=bookmakerMarketsByEvent.get(event)||[];allPrices.push({market:row.market,scope:row.scope||"full_time",line,selection:row.selection,odds:price,bookmaker:row.bookmaker||"Bookmaker non précisé"});bookmakerMarketsByEvent.set(event,allPrices);const key=[row.market,row.scope||"full_time",row.line||"",row.selection].join("|");let grouped=marketsByEvent.get(event);if(!grouped){grouped=new Map();marketsByEvent.set(event,grouped);}const previous=grouped.get(key);if(!previous||price>previous.odds)grouped.set(key,{market:row.market,scope:row.scope||"full_time",line,selection:row.selection,odds:price,bookmaker:row.bookmaker||"Bookmaker non précisé"});}
for(const r of upcoming){const h=team(r.home,pack.s),a=team(r.away,pack.s);if(h.played<2||a.played<2){fixtures.push({id:pack.s.folder+"|"+r.date+"|"+r.home+"|"+r.away,date:r.date,time:r.time||"",home:r.home,away:r.away,league:pack.s.league,country:pack.s.country,odds:{home:null,draw:null,away:null,over25:null,btts:null,books:0,updatedAt:null,homeBookmaker:null,drawBookmaker:null,awayBookmaker:null,over25Bookmaker:null,bttsBookmaker:null,marketPrices:[],bookmakerPrices:[]},prediction:{available:false,homeWin:null,draw:null,awayWin:null,over25:null,btts:null,expectedGoalsHome:null,expectedGoalsAway:null,method:"Historique insuffisant",sampleMatches:h.played+a.played}});continue;}const hRate=h.played?h.scored/h.played:1.25,aCon=a.played?a.conceded/a.played:1.25,aRate=a.played?a.scored/a.played:1.1,hCon=h.played?h.conceded/h.played:1.1;const leagueHome=leagueMatches.length?leagueMatches.reduce((s,m)=>s+m.homeGoals,0)/leagueMatches.length:1.35,leagueAway=leagueMatches.length?leagueMatches.reduce((s,m)=>s+m.awayGoals,0)/leagueMatches.length:1.1;
const hl=Math.max(.2,Math.min(4.2,0.45*leagueHome+0.3*hRate+0.25*aCon)),al=Math.max(.2,Math.min(4.2,0.45*leagueAway+0.3*aRate+0.25*hCon));
const p=probabilities(hl,al),elo=1/(1+Math.pow(10,-(h.elo+55-a.elo)/400));const draw=p.draw,homeWin=(1-draw)*(0.65*elo+0.35*p.home)/(0.65*elo+0.35*p.home+0.65*(1-elo)+0.35*p.away);const awayWin=1-draw-homeWin;
const odd=oddsMap.get(r.date+"|"+r.home+"|"+r.away),eventRows=odd?.event_id?oddsByEvent.get(odd.event_id)||[]:[],best=(field:"home"|"draw"|"away")=>{let value:number|null=null,bookmaker:string|null=null;for(const row of eventRows){const price=optionalNum(row[field]);if(price!==null&&price>1&&(value===null||price>value)){value=price;bookmaker=row.bookmaker||null;}}return{value:value??optionalNum(odd?.[field+"_odds"]),bookmaker};},homeOdd=best("home"),drawOdd=best("draw"),awayOdd=best("away"),marketPrices=odd?.event_id?[...(marketsByEvent.get(odd.event_id)?.values()||[])].sort((a,b)=>a.market.localeCompare(b.market)||a.scope.localeCompare(b.scope)||((a.line??0)-(b.line??0))||a.selection.localeCompare(b.selection)):[],bestMarket=(market:string,scope:string,line:number,selection:string)=>marketPrices.find(x=>x.market===market&&x.scope===scope&&x.line===line&&x.selection===selection);const overOdd=bestMarket("over_under","full_time",2.5,"over"),bttsOdd=bestMarket("both_teams_to_score","full_time",null as unknown as number,"yes"),bookmakerPrices=odd?.event_id?[...eventRows.flatMap(row=>[["home",row.home],["draw",row.draw],["away",row.away]].flatMap(([selection,value])=>{const price=optionalNum(String(value??""));return price!==null&&price>1?[{market:"home_draw_away",scope:"full_time",line:null,selection:String(selection),odds:price,bookmaker:row.bookmaker||"Bookmaker non précisé"}]:[]})),...(bookmakerMarketsByEvent.get(odd.event_id)||[]).filter(x=>(x.market==="over_under"&&x.scope==="full_time"&&x.line===2.5&&x.selection==="over")||(x.market==="both_teams_to_score"&&x.scope==="full_time"&&x.selection==="yes"))]:[];fixtures.push({id:pack.s.folder+"|"+r.date+"|"+r.home+"|"+r.away,date:r.date,time:r.time||"",home:r.home,away:r.away,league:pack.s.league,country:pack.s.country,odds:{home:homeOdd.value,draw:drawOdd.value,away:awayOdd.value,over25:overOdd?.odds??optionalNum(odd?.over25),btts:bttsOdd?.odds??optionalNum(odd?.btts_yes),books:Math.max(num(odd?.n_books||""),new Set(eventRows.map(x=>x.bookmaker).filter(Boolean)).size),updatedAt:odd?.update_utc||null,homeBookmaker:homeOdd.bookmaker,drawBookmaker:drawOdd.bookmaker,awayBookmaker:awayOdd.bookmaker,over25Bookmaker:overOdd?.bookmaker||null,bttsBookmaker:bttsOdd?.bookmaker||null,marketPrices,bookmakerPrices},prediction:{available:true,homeWin:Number((homeWin*100).toFixed(1)),draw:Number((draw*100).toFixed(1)),awayWin:Number((awayWin*100).toFixed(1)),over25:Number((p.over*100).toFixed(1)),btts:Number((p.btts*100).toFixed(1)),expectedGoalsHome:Number(hl.toFixed(2)),expectedGoalsAway:Number(al.toFixed(2)),method:"Elo + Poisson + forme/statistiques de saison",sampleMatches:h.played+a.played}});}
}catch{/* Keep other competitions alive when one source is down. */}}};await Promise.all(Array.from({length:6},()=>sourceWorker()));
if(!successfulSources)throw new Error("NO_HISTORICAL_DATA");
fixtures.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
const summary=[...teams.values()].map(t=>({name:t.name,league:t.league,country:t.country,played:t.played,wins:t.wins,draws:t.draws,losses:t.losses,goalsFor:t.scored,goalsAgainst:t.conceded,form:t.recent.join(""),avgCorners:t.cornersPlayed?Number((t.corners/t.cornersPlayed).toFixed(1)):null,avgShots:t.shotsPlayed?Number((t.shots/t.shotsPlayed).toFixed(1)):null,avgShotsOnTarget:t.targetPlayed?Number((t.shotsOnTarget/t.targetPlayed).toFixed(1)):null,avgCards:t.cardsPlayed?Number((t.cards/t.cardsPlayed).toFixed(1)):null,avgFouls:t.foulsPlayed?Number((t.fouls/t.foulsPlayed).toFixed(1)):null,avgOffsides:t.offsidesPlayed?Number((t.offsides/t.offsidesPlayed).toFixed(1)):null,avgPossession:t.possessionPlayed?Number((t.possession/t.possessionPlayed).toFixed(1)):null,avgPasses:t.passesPlayed?Math.round(t.passes/t.passesPlayed):null,avgSaves:t.savesPlayed?Number((t.saves/t.savesPlayed).toFixed(1)):null,avgBlockedShots:t.blockedShotsPlayed?Number((t.blockedShots/t.blockedShotsPlayed).toFixed(1)):null,cornersSamples:t.cornersPlayed,shotsSamples:t.shotsPlayed,shotsOnTargetSamples:t.targetPlayed,cardsSamples:t.cardsPlayed,foulsSamples:t.foulsPlayed,offsidesSamples:t.offsidesPlayed,elo:Math.round(t.elo)})).sort((a,b)=>b.elo-a.elo);
const picks=(type:string)=>{
 const priority=(f:typeof fixtures[number])=>{
  const leagues=["Ligue des champions","Premier League anglaise","La Liga","Serie A","Bundesliga","Ligue 1 française","Ligue Europa"];
  const teams=[f.home,f.away].map(n=>n.toLowerCase());
  const famous=["manchester city","man city","manchester united","man utd","liverpool","arsenal","chelsea","tottenham","real madrid","barcelona","atletico madrid","atlético de madrid","bayern","borussia dortmund","paris saint-germain","psg","juventus","internazionale","inter","milan","napoli","roma","ajax","benfica","sporting","porto"];
  const leagueIndex=leagues.indexOf(f.league);
  return (leagueIndex>=0?(leagues.length-leagueIndex)*3:0)+(teams.filter(n=>famous.some(t=>n.includes(t)||t.includes(n))).length*12);
 };
 const candidates=fixtures.flatMap(f=>{
  if(!f.prediction.available||f.prediction.homeWin===null||f.prediction.draw===null||f.prediction.awayWin===null||f.prediction.over25===null||f.prediction.btts===null)return [];
  const p=f.prediction,o=f.odds;
  const homeWin=p.homeWin as number,draw=p.draw as number,awayWin=p.awayWin as number,over25=p.over25 as number,btts=p.btts as number;
  const prices=(market:string,selection:string,line:number|null)=>f.odds.bookmakerPrices.filter(x=>x.market===market&&x.scope==="full_time"&&x.selection===selection&&x.line===line);
  const choices=type==="draw"
   ?[{label:"N",v:draw,odd:o.draw,bookmaker:o.drawBookmaker,prices:prices("home_draw_away","draw",null)}]
   :type==="goals"
   ?[{label:"+2,5 buts",v:over25,odd:o.over25,bookmaker:o.over25Bookmaker,prices:prices("over_under","over",2.5)}]
   :type==="mixed"
   ?[{label:"1",v:homeWin,odd:o.home,bookmaker:o.homeBookmaker,prices:prices("home_draw_away","home",null)},{label:"N",v:draw,odd:o.draw,bookmaker:o.drawBookmaker,prices:prices("home_draw_away","draw",null)},{label:"2",v:awayWin,odd:o.away,bookmaker:o.awayBookmaker,prices:prices("home_draw_away","away",null)},{label:"+2,5 buts",v:over25,odd:o.over25,bookmaker:o.over25Bookmaker,prices:prices("over_under","over",2.5)},{label:"BTTS",v:btts,odd:o.btts,bookmaker:o.bttsBookmaker,prices:prices("both_teams_to_score","yes",null)}]
   :[{label:"1",v:homeWin,odd:o.home,bookmaker:o.homeBookmaker,prices:prices("home_draw_away","home",null)},{label:"N",v:draw,odd:o.draw,bookmaker:o.drawBookmaker,prices:prices("home_draw_away","draw",null)},{label:"2",v:awayWin,odd:o.away,bookmaker:o.awayBookmaker,prices:prices("home_draw_away","away",null)}];
  const best=choices.sort((a,b)=>b.v-a.v)[0];
  let marketProbability:number|null=null;
  if(["1","N","2"].includes(best.label)){
   const byBook=new Map<string,Map<string,number>>();
   for(const price of o.bookmakerPrices.filter(x=>x.market==="home_draw_away"&&x.scope==="full_time"&&x.odds>1)){
    const row=byBook.get(price.bookmaker)||new Map<string,number>();row.set(price.selection,price.odds);byBook.set(price.bookmaker,row);
   }
   const probabilities:number[]=[];
   for(const row of byBook.values()){
    const h=row.get("home"),d=row.get("draw"),a=row.get("away");
    if(h&&d&&a){const ih=1/h,id=1/d,ia=1/a,total=ih+id+ia;const key=best.label==="1"?"home":best.label==="N"?"draw":"away";probabilities.push((key==="home"?ih:key==="draw"?id:ia)/total);}
   }
   if(probabilities.length)marketProbability=probabilities.reduce((sum,value)=>sum+value,0)/probabilities.length*100;
  }
  const edge=marketProbability===null?null:best.v-marketProbability;
  return[{fixtureId:f.id,match:f.home+" – "+f.away,league:f.league,selection:best.label,probability:best.v,odds:best.odd,bookmaker:best.bookmaker??null,bookmakerPrices:best.prices,date:f.date,marketProbability,edge,priority:priority(f)}];
 });
 return candidates.filter(x=>{
  if(type==="featured")return ["1","N","2"].includes(x.selection)&&x.probability>=55&&x.priority>=12;
  if(type==="safe")return ["1","N","2"].includes(x.selection)&&x.probability>=64&&x.marketProbability!==null&&x.marketProbability>=55&&(x.edge??-99)>=1;
  if(type==="balanced")return ["1","N","2"].includes(x.selection)&&x.probability>=58&&x.marketProbability!==null&&(x.edge??-99)>=0;
  if(type==="draw")return x.probability>=30;
  if(type==="mixed")return x.probability>=60;
  if(type==="goals")return x.probability>=60;
  return x.probability>=55;
 }).sort((a,b)=>type==="featured"?b.priority-a.priority||b.probability-a.probability:(b.probability+(b.edge??0)*0.25)-(a.probability+(a.edge??0)*0.25));
};
const makeTicket=(id:string,name:string,description:string,selected:CouponPick[])=>{const common=selected.length?selected[0].bookmakerPrices.map(x=>x.bookmaker).filter(book=>selected.every(p=>p.bookmakerPrices.some(x=>x.bookmaker===book))):[];const chosen=common.map(book=>({book,prices:selected.map(p=>p.bookmakerPrices.find(x=>x.bookmaker===book)!.odds)})).sort((a,b)=>b.prices.reduce((x,y)=>x*y,1)-a.prices.reduce((x,y)=>x*y,1))[0];const picks=chosen?selected.map((p,i)=>({...p,odds:chosen.prices[i],bookmaker:chosen.book})):selected;return{id,name,description,picks,totalOdds:chosen?Number(chosen.prices.reduce((v,x)=>v*x,1).toFixed(2)):null,bookmaker:chosen?.book||null};};const tickets=[makeTicket("featured","Grandes affiches","Matchs populaires et grands clubs · choix 1X2 selon les probabilités du modèle, sans exiger de cote bookmaker",picks("featured").slice(0,6)),makeTicket("prudent","Prudent · filtre renforcé","Probabilité modèle ≥64 %, consensus bookmaker ≥55 % et écart modèle-marché positif · 4 matchs maximum",picks("safe").filter(x=>x.priority>=18).slice(0,4)),makeTicket("balanced","Équilibré · valeur contrôlée","Sélections 1X2 avec probabilité modèle ≥58 % et signal de marché disponible",picks("balanced").filter(x=>x.priority>=18).slice(0,5)),makeTicket("draws","Match nul · exploratoire","Hypothèses de match nul à examiner séparément · non classées sûres",picks("draw").slice(0,4)),makeTicket("mixed","Mixte · exploratoire","Comparaison 1X2, buts et BTTS · marchés différents, risque accru",picks("mixed").slice(0,4)),makeTicket("goals","Buts · exploratoire","Marché plus de 2,5 buts selon Poisson · non calibré",picks("goals").slice(0,4))].filter(t=>t.picks.length>0);
const results=matches.slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(-900).map(m=>({id:m.id,date:m.date,home:m.home,away:m.away,homeGoals:m.homeGoals,awayGoals:m.awayGoals,league:SOURCES.find(s=>s.folder===m.id.split("|")[0])?.league||"",stats:{homeCorners:optionalNum(m.stats.home_corners),awayCorners:optionalNum(m.stats.away_corners),homeShots:optionalNum(m.stats.home_shots),awayShots:optionalNum(m.stats.away_shots),homeShotsOnTarget:optionalNum(m.stats.home_target),awayShotsOnTarget:optionalNum(m.stats.away_target),homeYellow:optionalNum(m.stats.home_yellow),awayYellow:optionalNum(m.stats.away_yellow),homeRed:optionalNum(m.stats.home_red),awayRed:optionalNum(m.stats.away_red),homeFouls:optionalNum(m.stats.home_fouls),awayFouls:optionalNum(m.stats.away_fouls),homeOffsides:optionalNum(m.stats.home_offsides),awayOffsides:optionalNum(m.stats.away_offsides)}}));
return{generatedAt:now.toISOString(),provider:"open-matchday",sourceCount:successfulSources,sourceTotal:SOURCES.length,completedMatches:completed,teams:summary,fixtures,results,tickets,coverage:{teams:teams.size,competitions:successfulSources,completedMatches:completed,statRows},model:{name:"Elo + Poisson + statistiques de saison",status:"BASELINE_AUTOMATIQUE_NON_CERTIFIE",trainedCatBoost:false,validation:"Aucune validation walk-forward certifiée. Probabilités indicatives."}};}
export async function getIntelligenceData(){
 const now=Date.now();
 const cached=host.__myteckIntel;
 if(cached&&cached.until>now)return {...cached.data as Awaited<ReturnType<typeof build>>,cached:true};
 if(host.__myteckIntelPromise)return await host.__myteckIntelPromise as Awaited<ReturnType<typeof build>> & {cached:boolean};

 const task=(async()=>{
   // Reuse a persisted snapshot after Render sleeps/restarts. If storage is
   // unavailable or its budget is exhausted, continue from source data.
   const {readFootballSnapshot}=await import("@/lib/supabase-storage");
   const persisted=await readFootballSnapshot<Awaited<ReturnType<typeof build>>>("app:intelligence:v1");
   if(persisted){
     host.__myteckIntel={until:Date.now()+TTL,data:persisted};
     return {...persisted,cached:true};
   }
   const data=await build();
   host.__myteckIntel={until:Date.now()+TTL,data};
   return {...data,cached:false};
 })();
 host.__myteckIntelPromise=task;
 try{return await task;}finally{host.__myteckIntelPromise=undefined;}
}
