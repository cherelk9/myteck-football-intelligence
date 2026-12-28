export type ProviderFixture = { id:number; kickoff:string; status:string; league:string; country:string; home:{id:number;name:string;logo:string|null}; away:{id:number;name:string;logo:string|null}; goals:{home:number|null;away:number|null} };
type ApiFixture={fixture?:{id?:number;date?:string;status?:{short?:string}};league?:{name?:string;country?:string};teams?:{home?:{id?:number;name?:string;logo?:string|null};away?:{id?:number;name?:string;logo?:string|null}};goals?:{home?:number|null;away?:number|null}};
type CacheEntry={expiresAt:number;data:ProviderFixture[];remaining:string|null};
const cacheHost=globalThis as typeof globalThis&{__myteckFixturesCache?:CacheEntry};
const TTL=20*60*1000;
export async function getUpcomingFixtures(force=false):Promise<{fixtures:ProviderFixture[];cached:boolean;remaining:string|null;provider:string}>{
 const now=Date.now();const cached=cacheHost.__myteckFixturesCache;
 if(!force&&cached&&cached.expiresAt>now)return {fixtures:cached.data,cached:true,remaining:cached.remaining,provider:"API-Football"};
 const key=process.env.APISPORTS_KEY;if(!key)throw new Error("API_KEY_MISSING");
 const response=await fetch("https://v3.football.api-sports.io/fixtures?next=50&timezone=Africa%2FDouala",{headers:{"x-apisports-key":key},cache:"no-store",signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw new Error("FOOTBALL_PROVIDER_HTTP_"+response.status);
 const payload=await response.json() as {response?:ApiFixture[];errors?:unknown};
 if(payload.errors&&Object.keys(payload.errors as object).length)throw new Error("FOOTBALL_PROVIDER_REJECTED");
 const fixtures=(payload.response||[]).flatMap((item):ProviderFixture[]=>{const id=item.fixture?.id,kickoff=item.fixture?.date,home=item.teams?.home,away=item.teams?.away;if(!id||!kickoff||!home?.name||!away?.name)return [];return [{id,kickoff,status:item.fixture?.status?.short||"NS",league:item.league?.name||"Compétition inconnue",country:item.league?.country||"",home:{id:home.id||0,name:home.name,logo:home.logo||null},away:{id:away.id||0,name:away.name,logo:away.logo||null},goals:{home:item.goals?.home??null,away:item.goals?.away??null}}];});
 const remaining=response.headers.get("x-ratelimit-requests-remaining");cacheHost.__myteckFixturesCache={expiresAt:now+TTL,data:fixtures,remaining};return {fixtures,cached:false,remaining,provider:"API-Football"};
}
