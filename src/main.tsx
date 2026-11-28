import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import park from '../docs/design/assets/outdoor-park-desktop.svg';
import kitchen from '../docs/design/assets/home-kitchen-desktop.svg';
import community from '../docs/design/assets/community-noticeboard-desktop.svg';
import './style.css';

const features = [
  { route: '/outdoor', title: 'Plan time outside', description: 'Find nearby places and consider a better time to go.', action: 'Plan an outing', image: park },
  { route: '/home-air', title: 'Breathe easier at home', description: 'Practical steps for airing out, cooking, cleaning and purifier use.', action: 'See today’s steps', image: kitchen },
  { route: '/community', title: 'Clean up your street', description: 'Turn a local concern into a plan and an advisory you can edit and share.', action: 'Start a plan', image: community }
];

function App() {
  const [route, setRoute] = useState(window.location.pathname);
  const [locality, setLocality] = useState('');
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
      setHealth('Local database connected. External APIs are disabled.');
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
        <select value={locality} onChange={event => setLocality(event.target.value)}>
          <option value="">Choose Mumbai area</option>
          <option>Bandra West</option><option>Andheri West</option><option>Dadar</option><option>Colaba</option>
        </select>
      </label>
    </header>
    <main id="main">
      {route !== '/' && <a href="/" className="back" onClick={event => navigate(event, '/')}>← Back to home</a>}
      {route === '/' ? <>
        <section className="intro">
          <div><p className="tagline">Better decisions. Cleaner surroundings.</p><h1>What would you like<br />to do today?</h1><p className="lead">Make a practical plan for your day, your home or your community.</p></div>
          <aside className="air" aria-label="Environmental information">
            <h2>Your local air</h2>
            <div className="evidence"><span className="observation" aria-hidden="true" /><div><strong>Station observation</strong><p>Current measurement unavailable.</p></div></div>
            <div className="evidence"><span className="forecast" aria-hidden="true" /><div><strong>Regional forecast</strong><p>Forecast integration is awaiting validation.</p></div></div>
            <p className="muted">Sources and timestamps will accompany verified data.</p>
          </aside>
        </section>
        <section className="features" aria-label="Choose a feature">{features.map(feature => <article key={feature.route}>
          <img src={feature.image} alt="" />
          <div className="card-body"><h2>{feature.title}</h2><p>{feature.description}</p><a className="primary" href={feature.route} onClick={event => navigate(event, feature.route)}>{feature.action}<span aria-hidden="true">↗</span></a></div>
        </article>)}</section>
      </> : selected ? <section className="feature-intro"><img src={selected.image} alt="" /><h1>{selected.title}</h1><p>This journey is being implemented. Recommendations are not available yet.</p></section> : <section><h1>Page not found</h1><p>Choose a feature from Home to continue.</p></section>}
      <details className="local-status"><summary>Local development status</summary><p role="status">{health}</p><button type="button" onClick={checkDatabase}>Check database connection</button></details>
    </main>
    <footer>SmogShift · Mumbai working prototype</footer>
  </div>;
}

createRoot(document.getElementById('root')!).render(<App />);
