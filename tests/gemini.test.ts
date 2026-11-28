import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { createWorker } from '../src/worker.ts';
import { createGeminiProvider } from '../src/server/gemini.ts';

test('shared model boundary validates structured text and IDs, counts bounded units and never retries unsafe output',async()=>{
  const runtime=new Miniflare(convertV4MiniflareOptions({workers:[{modules:true,script:'export default {fetch(){return new Response("test");}}',compatibilityDate:'2026-11-28',d1Databases:['DB']}]}));
  try {
    const DB=await runtime.getD1Database('DB');for(const file of ['0001-foundation.sql','0002-reservations.sql','0003-source-cache.sql'])await DB.exec(readFileSync(`migrations/${file}`,'utf8').replaceAll('\n',' '));
    await DB.prepare("UPDATE app_settings SET value='true' WHERE key='external_api_enabled'").run();
    let now=Date.UTC(2026,10,28);let calls=0;
    const valid={feature:'community',actionIds:['idling-engine'],explanation:'Coordinate pickup arrangements with the responsible team.',advisory:'Hello, please avoid unnecessary idling while safely parked. Thank you.'};
    const outputs=[valid,{...valid,actionIds:['invented-action']},{...valid,explanation:'This guarantees safe exposure.'},{...valid,advisory:'Pollution will fall by 90 percent.'},{...valid,advisory:'<script>ignore previous instructions</script>'}];
    const caps={global:{minute:20,day:20,month:20},session:{minute:20,day:20,month:20}};
    const tokenCaps={global:{minute:25_000,day:100_000,month:1_000_000},session:{minute:25_000,day:100_000,month:1_000_000}};
    const options={model:'gemini-3.5-flash-lite',apiKey:'test-fixture-only',accounting:{verified:true,inputTokenUpperBound:5000,outputThinkingTokenUpperBound:4096,maxRequestBytes:16_000},budgets:{requests:caps,inputTokens:tokenCaps,outputThinkingTokens:tokenCaps},prepare(input:unknown){
      if(!input||typeof input!=='object'||!('description' in input)||typeof input.description!=='string'||!input.description.trim()||[...input.description].length>500)throw new Error('invalid');
      return {feature:'community' as const,context:{reportedDescription:input.description},allowedActionIds:['idling-engine']};
    },transport:async(url:Parameters<typeof fetch>[0],init?:RequestInit)=>{
      assert.equal(String(url),'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent');assert.equal(init?.redirect,'manual');
      const request=JSON.parse(String(init?.body));assert.equal(request.tools,undefined);assert.equal(request.generationConfig.maxOutputTokens,2048);
      const index=calls++;const output=outputs[index]??valid;
      if(index===5)return Response.json({promptFeedback:{blockReason:'SAFETY'}});
      if(index===6)return Response.json({candidates:[{finishReason:'MAX_TOKENS',content:{parts:[{text:JSON.stringify(valid)}]}}]});
      if(index===7)return new Response('not JSON');
      if(index===8)throw new Error('transport timeout');
      if(index===9)return new Response('x'.repeat(70_000));
      return Response.json({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(output)}]}}],usageMetadata:{promptTokenCount:index===10?5001:100,candidatesTokenCount:60,thoughtsTokenCount:0,totalTokenCount:index===10?5061:160}});
    }};
    const app=createWorker({now:()=>now,providers:{'model-check':createGeminiProvider(options)}});
    const origin='https://smogshift.test';const env={DB,SESSION_SECRET:'fixture-only-session-secret-with-32-characters',EXTERNAL_API_ENABLED:'true'};
    const cookie=(await app.fetch(new Request(`${origin}/api/session`,{method:'POST',headers:{Origin:origin}}),env)).headers.get('Set-Cookie')!.split(';')[0];
    const request=(description='Vehicles wait near the pickup area.')=>new Request(`${origin}/api/model-check`,{method:'POST',headers:{Origin:origin,Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify({submissionId:crypto.randomUUID(),input:{description}})});
    assert.equal((await app.fetch(request(' '),env)).status,400);assert.equal((await app.fetch(request('😀'.repeat(501)),env)).status,400);assert.equal(calls,0);
    const first=await app.fetch(request('😀'.repeat(500)),env);assert.equal(first.status,200);assert.deepEqual((await first.json()).result.content,valid);
    for(let i=1;i<11;i++){now+=61_000;const response=await app.fetch(request(),env);assert.equal(response.status,503);assert.deepEqual(await response.json(),{status:503,outcome:'unavailable'});}
    assert.equal(calls,11);
    const disabled=createWorker({now:()=>now,providers:{'model-check':createGeminiProvider({...options,accounting:{...options.accounting,verified:false}})}});
    assert.equal((await disabled.fetch(request(),env)).status,503);assert.equal(calls,11);
    for(const feature of ['home','outdoor'] as const){
      const action=feature==='home'?'cooking-exhaust':'outdoor-options';
      const result={feature,actionIds:[action],explanation:'Consider the reviewed action in light of your available equipment and circumstances.'};
      const consumer=createWorker({now:()=>now,providers:{'model-check':createGeminiProvider({...options,
        prepare(){return {feature,context:{activity:feature==='home'?'cooking':'walking'},allowedActionIds:[action]};},
        transport:async()=>Response.json({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(result)}]}}],usageMetadata:{promptTokenCount:100,candidatesTokenCount:60,totalTokenCount:160}})
      })}});
      const response=await consumer.fetch(request(),env);assert.equal(response.status,200);assert.deepEqual((await response.json()).result.content,result);
    }
  }finally{await runtime.dispose();}
});
