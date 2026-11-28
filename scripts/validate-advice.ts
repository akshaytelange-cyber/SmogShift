import {hasLivePairHeadroom} from './live-headroom.ts';
import { readFileSync,writeFileSync } from 'node:fs';
import { Miniflare,convertV4MiniflareOptions } from 'miniflare';
import {createWorker} from '../src/worker.ts';
const feature=process.argv.find(value=>value.startsWith('--feature='))?.split('=')[1];if(!process.argv.includes('--live')||!['home','outdoor'].includes(feature??''))throw new Error('Use --live --feature=home or outdoor for one protected request');
const config=readFileSync('.dev.vars','utf8'),value=(name:string)=>config.split(/\r?\n/).find(line=>line.startsWith(name+'='))?.slice(name.length+1).trim()??'';
// Reuse the existing live validation session; never create a replacement to evade quota.
const cookie=readFileSync('.wrangler/community-validation-cookie','utf8');
const path='.scratch/smogshift-mvp/evidence/'+feature+'-live.json';try{if(JSON.parse(readFileSync(path,'utf8')).result?.generation==='ai')throw new Error('This live case already succeeded; review its evidence instead of repeating it');}catch(error){if(error instanceof Error&&error.message.startsWith('This live'))throw error;}
const runtime=new Miniflare({...convertV4MiniflareOptions({workers:[{modules:true,script:'export default {fetch(){return new Response("validation host");}}',compatibilityDate:'2026-11-28',d1Databases:['DB']}]}),resourcePersistencePath:'.wrangler/gemini-validation'});
try{const DB=await runtime.getD1Database('DB');if(!await hasLivePairHeadroom(DB,cookie)){console.log('Deferred: fewer than two session requests available. No provider dispatch attempted.');}else{await DB.prepare("UPDATE app_settings SET value='true' WHERE key='external_api_enabled'").run();try{
 const providerDiagnostics:Array<Record<string,unknown>>=[];
 const worker=createWorker({gemini:{model:value('GEMINI_MODEL'),apiKey:value('GEMINI_API_KEY'),prepare(){throw new Error('Consumer must prepare');},transport:async(url,init)=>{const response=await fetch(url,init);providerDiagnostics.push({stage:String(url).endsWith(':countTokens')?'count':'generate',httpStatus:response.status});return response;}}}),env={DB,SESSION_SECRET:value('SESSION_SECRET'),EXTERNAL_API_ENABLED:'true',GEMINI_API_KEY:value('GEMINI_API_KEY'),GEMINI_MODEL:value('GEMINI_MODEL')},origin='https://local-validation.smogshift.test';
 const input=feature==='home'?{activity:'cooking',locality:'bandra-west',equipment:['outdoor-exhaust']}:{activity:'family-outing',locality:'bandra-west',radiusKm:5,mode:'walking'};
 const response=await worker.fetch(new Request(origin+'/api/'+(feature==='home'?'home-advice':'outdoor'),{method:'POST',headers:{Origin:origin,Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify({submissionId:crypto.randomUUID(),input})}),env);
 const result=await response.json();writeFileSync(path,JSON.stringify({checkedAt:new Date().toISOString(),syntheticPersonalContext:true,httpStatus:response.status,providerDiagnostics,...result},null,2)+'\n');console.log(feature,response.status,result.result?.generation,result.result?.aiStatus,result.result?.environment?.status);
 }finally{await DB.prepare("UPDATE app_settings SET value='false' WHERE key='external_api_enabled'").run();}}}finally{await runtime.dispose();}
