import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.ts';
const origin='https://smogshift.test';const env={SESSION_SECRET:'fixture-community-secret-with-at-least-32-characters',EXTERNAL_API_ENABLED:'false'};
test('Community validates normalized Unicode and returns labeled sourced guidance while AI is disabled',async()=>{
 const cookie=(await worker.fetch(new Request(origin+'/api/session',{method:'POST',headers:{Origin:origin}}),env)).headers.get('Set-Cookie')!.split(';')[0];
 const send=(description:string,scenario='vehicle-idling')=>worker.fetch(new Request(origin+'/api/community',{method:'POST',headers:{Origin:origin,Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify({submissionId:crypto.randomUUID(),input:{scenario,description,role:'resident'}})}),env);
 assert.equal((await send(' ')).status,400);assert.equal((await send('😀'.repeat(501))).status,400);assert.equal((await send('valid','unknown')).status,400);
 for(const scenario of ['construction-dust','waste-burning','vehicle-idling','cleaning-dust']){const response=await send('😀'.repeat(499)+'\r\n',scenario);assert.equal(response.status,200);const body=await response.json();assert.equal(body.outcome,'partial');assert.equal(body.result.generation,'general-guidance');assert.ok(body.result.guidance.actions.length>0);assert.equal(body.result.input.description.endsWith('\n'),true);}
});
