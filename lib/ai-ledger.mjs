// Internal version ledger. Reuses mw_settings; never creates tables or touches platform APIs.
import crypto from 'node:crypto';
export const canonical=v=>JSON.stringify(v&&typeof v==='object'?(Array.isArray(v)?v.map(x=>JSON.parse(canonical(x))):Object.fromEntries(Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>[k,JSON.parse(canonical(v[k]))]))):v??null);
export const sha=v=>crypto.createHash('sha256').update(typeof v==='string'?v:canonical(v)).digest('hex');
export const fail=(message,status=400)=>{throw Object.assign(Error(message),{status});};
export class AiLedger{
 constructor(pool){this.pool=pool;}
 async latest(key,db=this.pool){if(!db)fail('记录数据库不可用',503);return (await db.query("SELECT payload FROM mw_settings WHERE id LIKE 'ai-v1:%' AND payload->>'key'=$1 ORDER BY (payload->>'revision')::bigint DESC LIMIT 1",[key])).rows[0]?.payload||null;}
 async list(prefix){if(!this.pool)fail('记录数据库不可用',503);return(await this.pool.query("SELECT DISTINCT ON (payload->>'key') payload FROM mw_settings WHERE id LIKE 'ai-v1:%' AND left(payload->>'key',length($1::text))=$1 ORDER BY payload->>'key',(payload->>'revision')::bigint DESC",[prefix])).rows.map(x=>x.payload);}
 async withLock(key,action){if(!this.pool)fail('记录数据库不可用',503);const db=await this.pool.connect();try{await db.query('BEGIN');const lock=await db.query('SELECT pg_try_advisory_xact_lock(hashtext($1)) AS locked',['ai-config-lock:'+key]);if(!lock.rows[0]?.locked)fail('同一通道正在保存，请稍后刷新',409);const result=await action();await db.query('COMMIT');return result;}catch(e){await db.query('ROLLBACK');throw e;}finally{db.release();}}
 async append(key,value,actor,expected=null){
  if(!/^[a-zA-Z0-9_:.-]{1,220}$/.test(key))fail('记录标识无效');
  const db=await this.pool.connect();let commitIssued=false;try{await db.query('BEGIN');await db.query('SELECT pg_advisory_xact_lock(hashtext($1))',['ai-v1:'+key]);const old=await this.latest(key,db);if((old?.hash||null)!==expected)fail('记录已更新，请重新读取后操作',409);
   const record={key,value,actor,revision:(old?.revision||0)+1,previousHash:expected,createdAt:new Date().toISOString()};record.hash=sha(record);await db.query('INSERT INTO mw_settings(id,payload) VALUES($1,$2)',['ai-v1:'+key+':'+record.hash,record]);const back=(await db.query('SELECT payload FROM mw_settings WHERE id=$1',['ai-v1:'+key+':'+record.hash])).rows[0]?.payload;if(canonical(back)!==canonical(record))fail('记录保存回读未通过',503);commitIssued=true;await db.query('COMMIT');return record;
  }catch(e){try{await db.query('ROLLBACK');}catch{}if(commitIssued)e.commitUnknown=true;throw e;}finally{db.release();}
 }
}
// Test/preview only. Production factory never substitutes this when PostgreSQL fails.
export class MemoryAiLedger{
 constructor(){this.rows=[];}
 async latest(key){return this.rows.filter(x=>x.key===key).at(-1)||null;}
 async list(prefix){return [...new Map(this.rows.filter(x=>x.key.startsWith(prefix)).map(x=>[x.key,x])).values()];}
 async withLock(key,action){this.locks??=new Set();if(this.locks.has(key))fail('同一通道正在保存',409);this.locks.add(key);try{return await action();}finally{this.locks.delete(key);}}
 async append(key,value,actor,expected=null){const old=this.rows.filter(x=>x.key===key).at(-1)||null;if((old?.hash||null)!==expected)fail('记录已更新',409);const r={key,value:structuredClone(value),actor,revision:(old?.revision||0)+1,previousHash:expected,createdAt:new Date().toISOString()};r.hash=sha(r);this.rows.push(r);return structuredClone(r);}
}
