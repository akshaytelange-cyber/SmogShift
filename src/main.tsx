/// <reference types="vite/client" />
import { Outdoor } from './components/Outdoor.tsx';
import { HomeAdvisor } from './components/HomeAdvisor.tsx';
import { Community } from './components/Community.tsx';
import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import park from '../docs/design/assets/outdoor-park-desktop.svg';
import kitchen from '../docs/design/assets/home-kitchen-desktop.svg';
import community from '../docs/design/assets/community-noticeboard-desktop.svg';
import parkMobile from '../docs/design/assets/outdoor-park-mobile.svg';
import kitchenMobile from '../docs/design/assets/home-kitchen-mobile.svg';
import communityMobile from '../docs/design/assets/community-noticeboard-mobile.svg';
import './style.css';
import { localities } from './domain/localities.ts';
import { AirPanel } from './components/AirPanel.tsx';

const preferenceKey='smogshift-locality';
function savedLocality() {
  try {
    const saved=JSON.parse(localStorage.getItem(preferenceKey)??'null');
    if(saved && saved.expiresAt>Date.now() && saved.expiresAt<=Date.now()+7*86_400_000 && localities.some(item=>item.id===saved.id))return saved.id as string;
    localStorage.removeItem(preferenceKey);
  }catch { /* Device storage is optional. */ }
  return '';
}

const features = [
  { route: '/outdoor', title: 'Plan time outside', description: 'Find nearby places and consider a better time to go.', action: 'Plan an outing', image: park, mobileImage:parkMobile },
  { route: '/home-air', title: 'Breathe easier at home', description: 'Practical steps for airing out, cooking, cleaning and purifier use.', action: 'See today’s steps', image: kitchen, mobileImage:kitchenMobile },
  { route: '/community', title: 'Clean up your street', description: 'Turn a local concern into a plan and an advisory you can edit and share.', action: 'Start a plan', image: community, mobileImage:communityMobile }
];

function App() {
  const [route, setRoute] = useState(window.location.pathname);
  const [locality, setLocality] = useState(savedLocality);
  const priorRoute=useRef(route);
  useEffect(()=>{if(priorRoute.current!==route){document.getElementById('main')?.focus({preventScroll:true});priorRoute.current=route;}},[route]);
  const [locationMessage,setLocationMessage]=useState('');
  const [resetVersion,setResetVersion]=useState(0);
  const locationSequence=useRef(0);
  function chooseLocality(id:string) {
    setLocality(id);
    try {if(id)localStorage.setItem(preferenceKey,JSON.stringify({id,expiresAt:Date.now()+7*86_400_000}));else localStorage.removeItem(preferenceKey);}catch { /* In-tab selection remains usable. */ }
  }
  function locate() {
    const attempt=++locationSequence.current;
    if(!navigator.geolocation){setLocationMessage('Device location is unavailable. Choose a Mumbai area manually.');return;}
    setLocationMessage('Waiting for device permission. Precise coordinates stay in this tab.');
    navigator.geolocation.getCurrentPosition(position=>{
      if(attempt!==locationSequence.current)return;
      const {latitude,longitude}=position.coords;
      if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||latitude<18.89||latitude>19.15||longitude<72.79||longitude>72.90){setLocationMessage('Outside the supported Mumbai area. Choose an area manually.');return;}
      const nearest=[...localities].sort((a,b)=>(a.latitude-latitude)**2+((a.longitude-longitude)*Math.cos(latitude*Math.PI/180))**2-((b.latitude-latitude)**2+((b.longitude-longitude)*Math.cos(latitude*Math.PI/180))**2))[0];
      chooseLocality(nearest.id);setLocationMessage(`Suggested area: ${nearest.name}. You can change it. No air check was started.`);
    },()=>{if(attempt===locationSequence.current)setLocationMessage('Device location was not available. Choose a Mumbai area manually.');},{enableHighAccuracy:false,timeout:10_000,maximumAge:0});
  }
  function reset() {
    locationSequence.current++;
    chooseLocality('');setResetVersion(value=>value+1);setLocationMessage('Device choices cleared. Usage limits still apply.');
    void fetch('/api/reset',{method:'POST'}).catch(()=>{});
  }
  const [health, setHealth] = useState('Check the local database connection when you are ready.');
  useEffect(() => {
    const change = () => setRoute(window.location.pathname);
    window.addEventListener('popstate', change);
    return () => window.removeEventListener('popstate', change);
  }, []);
  function navigate(event: React.MouseEvent<HTMLAnchorElement>, path: string) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    window.history.pushState({}, '', path);
    setRoute(path);
    window.scrollTo(0, 0);
  }
  async function checkDatabase() {
    setHealth('Checking local database…');
    try {
      const response = await fetch('/api/health');
      if (!response.ok) throw new Error('unavailable');
      const body=await response.json();setHealth(`Local database connected. External APIs are ${body.externalApis}.`);
    } catch {
      setHealth('Local database unavailable. Start the Worker and apply local migrations.');
    }
  }
  const selected = features.find(feature => feature.route === route);
  return <div className="app">
    <a className="skip" href="#main">Skip to content</a>
    <header>
      <a href="/" className="wordmark" aria-label="SmogShift home" onClick={event => navigate(event, '/')}>smog<span>shift</span></a>
      <label className="location"><span>Location</span>
        <select value={locality} onChange={event => {locationSequence.current++;chooseLocality(event.target.value);setLocationMessage('Area updated. It will be used when you request advice or a plan.');}}>
          <option value="">Choose Mumbai area</option>
          {localities.map(item=><option value={item.id} key={item.id}>{item.name}</option>)}
        </select>
      </label>
    </header>
    <main id="main" tabIndex={-1}>
      <div className="location-tools"><details><summary>Location options</summary><div className="button-row"><button type="button" onClick={locate}>Use device location</button><button type="button" onClick={reset}>Reset device choices</button></div></details><p role="status">{locationMessage}</p></div>
      {route !== '/' && <a href="/" className="back" onClick={event => navigate(event, '/')}>← Back to home</a>}
      <div hidden={route!=='/'}>
        <section className="intro">
          <div><p className="tagline">Better decisions. Cleaner surroundings.</p><h1>What would you like<br />to do today?</h1><p className="lead">Make a practical plan for your day, your home or your community.</p></div>
          <AirPanel locality={locality} resetVersion={resetVersion}/>
        </section>
        <section className="features" aria-label="Choose a feature">{features.map(feature => <article key={feature.route}>
          <picture><source media="(max-width:680px)" srcSet={feature.mobileImage}/><img src={feature.image} alt="" width="380" height="190"/></picture>
          <div className="card-body"><h2>{feature.title}</h2><p>{feature.description}</p><a className="primary" href={feature.route} onClick={event => navigate(event, feature.route)}>{feature.action}<span aria-hidden="true">↗</span></a></div>
        </article>)}</section>
      </div>
      <div hidden={route!=='/community'}><Community resetVersion={resetVersion}/></div>
      <div hidden={route!=='/home-air'}><HomeAdvisor resetVersion={resetVersion} locality={locality}/></div>
      <div hidden={route!=='/outdoor'}><Outdoor resetVersion={resetVersion} locality={locality}/></div>
      {route!=='/' && route!=='/community' && route!=='/home-air' && route!=='/outdoor' && (selected ? <section className="feature-intro"><img src={selected.image} alt="" /><h1>{selected.title}</h1><p>This journey is being implemented. Recommendations are not available yet.</p></section> : <section><h1>Page not found</h1><p>Choose a feature from Home to continue.</p></section>)}
      {import.meta.env.DEV&&<details className="local-status"><summary>Local development status</summary><p role="status">{health}</p><button type="button" onClick={checkDatabase}>Check database connection</button></details>}
    </main>
    <footer>SmogShift · Mumbai working prototype</footer>
  </div>;
}

createRoot(document.getElementById('root')!).render(<App />);

