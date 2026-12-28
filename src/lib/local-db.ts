export type SavedAnalysis = { id:string; createdAt:number; home:string; away:string; output:{homeWin:number;draw:number;awayWin:number;homeGoals:number;awayGoals:number;over25:number;under25:number;btts:number}; };
const DB_NAME="myteck-football-local"; const DB_VERSION=1; const STORE="analyses";
function openDb():Promise<IDBDatabase>{
  return new Promise((resolve,reject)=>{
    if(typeof indexedDB==="undefined"){reject(new Error("IndexedDB indisponible sur ce navigateur"));return;}
    const request=indexedDB.open(DB_NAME,DB_VERSION);
    request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains(STORE)){const store=db.createObjectStore(STORE,{keyPath:"id"});store.createIndex("createdAt","createdAt");}};
    request.onsuccess=()=>resolve(request.result); request.onerror=()=>reject(request.error||new Error("Ouverture de la base impossible"));
  });
}
export async function saveAnalysis(item:SavedAnalysis):Promise<void>{const db=await openDb();await new Promise<void>((resolve,reject)=>{const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).put(item);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});db.close();}
export async function listAnalyses():Promise<SavedAnalysis[]>{const db=await openDb();const items=await new Promise<SavedAnalysis[]>((resolve,reject)=>{const req=db.transaction(STORE,"readonly").objectStore(STORE).getAll();req.onsuccess=()=>resolve(req.result as SavedAnalysis[]);req.onerror=()=>reject(req.error);});db.close();return items.sort((a,b)=>b.createdAt-a.createdAt);}
export async function clearAnalyses():Promise<void>{const db=await openDb();await new Promise<void>((resolve,reject)=>{const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).clear();tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});db.close();}
