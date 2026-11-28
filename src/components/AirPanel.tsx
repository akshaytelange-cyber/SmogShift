import { useEffect, useRef, useState } from 'react';
import { localities } from '../domain/localities.ts';
import type { AirEvidence } from '../server/environment.ts';

function time(value:string) {
  return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'}).format(new Date(value))+' IST';
}

export function AirPanel({locality,resetVersion}:{locality:string;resetVersion:number}) {
  const [evidence,setEvidence]=useState<AirEvidence|null>(null);
  const [loading,setLoading]=useState(false);
  const [clock,setClock]=useState(Date.now);
  const [message,setMessage]=useState('Choose an area, then check when you want fresh information.');
  const busy=useRef(false);const sequence=useRef(0);const controller=useRef<AbortController|null>(null);
  useEffect(()=>{const timer=window.setInterval(()=>setClock(Date.now()),60_000);return()=>window.clearInterval(timer);},[]);
  useEffect(()=>{
    sequence.current++;controller.current?.abort();busy.current=false;setLoading(false);setEvidence(null);
    setMessage('Choose an area, then check when you want fresh information.');
  },[resetVersion]);
  async function check() {
    if(!locality || busy.current)return;
    busy.current=true;setLoading(true);setMessage('Checking regional information…');
    const attempt=++sequence.current;const submitted=locality;controller.current=new AbortController();
    try {
      const session=await fetch('/api/session',{method:'POST',signal:controller.current.signal});
      if(!session.ok)throw new Error('unavailable');
      const response=await fetch('/api/air',{method:'POST',signal:controller.current.signal,
        headers:{'Content-Type':'application/json'},body:JSON.stringify({submissionId:crypto.randomUUID(),input:{locality:submitted}})});
      if(attempt!==sequence.current)return;
      if(!response.ok){setMessage(response.status===429?'The information limit has been reached. Your choices are kept; try again later.':'Local air information is unavailable. Your choices are kept; you can still explore every feature.');return;}
      const body=await response.json();
      if(attempt!==sequence.current)return;
      setEvidence(body.result);
      setMessage(body.result.forecast.status==='stale'||Date.now()-Date.parse(body.result.forecast.retrievedAt)>3*3_600_000
        ?'Showing older regional evidence. Check again when fresh information is available.':'Regional forecast loaded. Station measurements remain unavailable.');
    } catch {
      if(attempt===sequence.current)setMessage('Could not load local air information. Your choices are kept.');
    } finally {if(attempt===sequence.current){busy.current=false;setLoading(false);}}
  }
  const area=localities.find(item=>item.id===evidence?.locality)?.name;
  const age=evidence?Math.max(0,clock-Date.parse(evidence.forecast.retrievedAt)):0;
  const stale=evidence?.forecast.status==='stale'||age>3*3_600_000;
  const expired=age>86_400_000;
  const sample=evidence?.forecast.samples.find(item=>Date.parse(item.time)>=clock && item.value!==null)
    ?? evidence?.forecast.samples.filter(item=>item.value!==null).at(-1);
  return <aside className="air" aria-label="Environmental information">
    <h2>Your local air</h2>
    {evidence && <p className="evidence-context"><strong>{area}{evidence.locality!==locality?' · previous selection':''}</strong></p>}
    <div className="evidence"><span className="observation" aria-hidden="true"/><div><strong>Station observation</strong><p>Station measurements unavailable. No measured AQI is supplied.</p></div></div>
    <div className="evidence"><span className="forecast" aria-hidden="true"/><div><strong>Regional forecast</strong>
      {evidence && sample && !expired ? <><p><strong>Modeled PM2.5: {String(sample.value)} {evidence.forecast.unit}</strong></p><p>Sample: {time(sample.time)}</p><p>{stale?'Stale evidence · ':''}CAMS global · approximately 45 km grid</p><p>Retrieved {time(evidence.forecast.retrievedAt)}</p></> : <p>{expired?'Earlier evidence is over a day old. Check again for usable information.':'Check for available model estimates. This is separate from a station measurement.'}</p>}
    </div></div>
    {evidence && <details><summary>Sources and forecast limits</summary>
      <p>Retrieved {time(evidence.forecast.retrievedAt)}. Valid sample range: {time(evidence.forecast.validFrom)} to {time(evidence.forecast.validUntil)}.</p>
      <p>Instantaneous model estimates. Hourly output may be interpolated from three-hour model data. Comparative time windows are unavailable.</p>
      <p>No park-specific or indoor AQI. These estimates do not establish safe exposure.</p>
      <p>The selected area uses a checked map anchor, not your precise position or a station location.</p>
      <p>Data: <a href={evidence.forecast.sourceUrl} target="_blank" rel="noreferrer">Open-Meteo</a> / <a href={evidence.forecast.attributionUrl} target="_blank" rel="noreferrer">Copernicus CAMS</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>.</p>
    </details>}
    <p role="status">{message}</p>
    <button type="button" className="air-check" disabled={!locality||loading} onClick={check}>{loading?'Checking…':'Check local air'}</button>
  </aside>;
}
