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

const preferenceKey = 'smogshift-locality';
function savedLocality() {
  try {
    const saved = JSON.parse(localStorage.getItem(preferenceKey) ?? 'null');
    if (
      saved &&
      saved.expiresAt > Date.now() &&
      saved.expiresAt <= Date.now() + 7 * 86_400_000 &&
      localities.some((item) => item.id === saved.id)
    )
      return saved.id as string;
    localStorage.removeItem(preferenceKey);
  } catch {
    /* Device storage is optional. */
  }
  return '';
}

const features = [
  {
    route: '/outdoor',
    title: 'Plan time outside',
    description: 'Find mapped places for your chosen activity.',
    action: 'Plan an outing',
    image: park,
    mobileImage: parkMobile,
  },
  {
    route: '/home-air',
    title: 'Breathe easier at home',
    description: 'Practical steps for everyday household activities.',
    action: 'See today’s steps',
    image: kitchen,
    mobileImage: kitchenMobile,
  },
  {
    route: '/community',
    title: 'Clean up your street',
    description: 'Practical actions and an editable community advisory.',
    action: 'Start a plan',
    image: community,
    mobileImage: communityMobile,
  },
];

function App() {
  const [route, setRoute] = useState(window.location.pathname);
  const [locality, setLocality] = useState(savedLocality);
  const priorRoute = useRef(route);
  useEffect(() => {
    if (priorRoute.current !== route) {
      const screen = document.querySelector('main>div:not([hidden])');
      const heading =
        screen?.querySelector<HTMLElement>('h1') ??
        document.querySelector<HTMLElement>('main>section h1');
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
      priorRoute.current = route;
    }
  }, [route]);
  const [locationMessage, setLocationMessage] = useState('');
  const [resetVersion, setResetVersion] = useState(0);
  const locationSequence = useRef(0);
  const locationOptions = useRef<HTMLDetailsElement>(null);
  function closeLocationOptions() {
    if (locationOptions.current) locationOptions.current.open = false;
    document.getElementById('locality')?.focus({ preventScroll: true });
  }
  function chooseLocality(id: string) {
    setLocality(id);
    try {
      if (id)
        localStorage.setItem(
          preferenceKey,
          JSON.stringify({ id, expiresAt: Date.now() + 7 * 86_400_000 }),
        );
      else localStorage.removeItem(preferenceKey);
    } catch {
      /* In-tab selection remains usable. */
    }
  }
  function locate() {
    closeLocationOptions();
    const attempt = ++locationSequence.current;
    if (!navigator.geolocation) {
      setLocationMessage('Device location is unavailable. Choose a Mumbai area manually.');
      return;
    }
    setLocationMessage('Waiting for device permission. Precise coordinates stay in this tab.');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (attempt !== locationSequence.current) return;
        const { latitude, longitude } = position.coords;
        if (
          !Number.isFinite(latitude) ||
          !Number.isFinite(longitude) ||
          latitude < 18.89 ||
          latitude > 19.15 ||
          longitude < 72.79 ||
          longitude > 72.9
        ) {
          setLocationMessage('Outside the supported Mumbai area. Choose an area manually.');
          return;
        }
        const nearest = [...localities].sort(
          (a, b) =>
            (a.latitude - latitude) ** 2 +
            ((a.longitude - longitude) * Math.cos((latitude * Math.PI) / 180)) ** 2 -
            ((b.latitude - latitude) ** 2 +
              ((b.longitude - longitude) * Math.cos((latitude * Math.PI) / 180)) ** 2),
        )[0];
        chooseLocality(nearest.id);
        setLocationMessage(
          `Suggested area: ${nearest.name}. You can change it. No air check was started.`,
        );
      },
      () => {
        if (attempt === locationSequence.current)
          setLocationMessage('Device location was not available. Choose a Mumbai area manually.');
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 0 },
    );
  }
  function reset() {
    closeLocationOptions();
    locationSequence.current++;
    chooseLocality('');
    setResetVersion((value) => value + 1);
    setLocationMessage('Device choices cleared. Usage limits still apply.');
    void fetch('/api/reset', { method: 'POST' }).catch(() => {});
  }
  const [health, setHealth] = useState('Check the local database connection when you are ready.');
  useEffect(() => {
    const change = () => setRoute(window.location.pathname);
    window.addEventListener('popstate', change);
    return () => window.removeEventListener('popstate', change);
  }, []);
  function navigate(event: React.MouseEvent<HTMLAnchorElement>, path: string) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0)
      return;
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
      const body = await response.json();
      setHealth(`Local database connected. External APIs are ${body.externalApis}.`);
    } catch {
      setHealth('Local database unavailable. Start the Worker and apply local migrations.');
    }
  }
  return (
    <div className="app">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header>
        <a
          href="/"
          className="wordmark"
          aria-label="SmogShift home"
          onClick={(event) => navigate(event, '/')}
        >
          smog<span>shift</span>
        </a>
        <div className="location-controls">
          <label className="location">
            <span>Location</span>
            <select
              id="locality"
              value={locality}
              onChange={(event) => {
                locationSequence.current++;
                chooseLocality(event.target.value);
                setLocationMessage(
                  'Area updated. It will be used when you request advice or a plan.',
                );
              }}
            >
              <option value="">Choose area</option>
              {localities.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <details
            className="location-actions"
            ref={locationOptions}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget))
                event.currentTarget.open = false;
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault();
                closeLocationOptions();
              }
            }}
          >
            <summary aria-label="More location options" title="Location options">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
                <circle cx="5" cy="12" r="1.6" />
                <circle cx="12" cy="12" r="1.6" />
                <circle cx="19" cy="12" r="1.6" />
              </svg>
            </summary>
            <div className="location-menu">
              <button type="button" onClick={locate}>
                Use device location
              </button>
              <button type="button" onClick={reset}>
                Reset device choices
              </button>
            </div>
          </details>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <p className="location-message" role="status">
          {locationMessage}
        </p>
        {route !== '/' && (
          <a href="/" className="back" onClick={(event) => navigate(event, '/')}>
            ← Back to home
          </a>
        )}
        <div hidden={route !== '/'}>
          <section className="intro">
            <div>
              <p className="tagline">Better decisions. Cleaner surroundings.</p>
              <h1>
                What would you like
                <br />
                to do today?
              </h1>
              <p className="lead">
                Make a practical plan for your day, your home or your community.
              </p>
            </div>
            <AirPanel locality={locality} resetVersion={resetVersion} />
          </section>
          <section className="features" aria-label="Choose a feature">
            {features.map((feature) => (
              <a
                className="feature-card"
                href={feature.route}
                key={feature.route}
                aria-labelledby={'feature-title-' + feature.route.slice(1)}
                aria-describedby={'feature-description-' + feature.route.slice(1)}
                onClick={(event) => navigate(event, feature.route)}
              >
                <picture>
                  <source media="(max-width:680px)" srcSet={feature.mobileImage} />
                  <img src={feature.image} alt="" width="380" height="190" />
                </picture>
                <div className="card-body">
                  <h2 id={'feature-title-' + feature.route.slice(1)}>{feature.title}</h2>
                  <p id={'feature-description-' + feature.route.slice(1)}>{feature.description}</p>
                  <span className="card-arrow" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      width="22"
                      height="22"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      focusable="false"
                    >
                      <path d="M6 18 18 6M6 6h12v12" />
                    </svg>
                  </span>
                </div>
              </a>
            ))}
          </section>
        </div>
        <div hidden={route !== '/community'}>
          <Community resetVersion={resetVersion} />
        </div>
        <div hidden={route !== '/home-air'}>
          <HomeAdvisor resetVersion={resetVersion} locality={locality} />
        </div>
        <div hidden={route !== '/outdoor'}>
          <Outdoor resetVersion={resetVersion} locality={locality} />
        </div>
        {!['/', '/community', '/home-air', '/outdoor'].includes(route) && (
          <section>
            <h1>Page not found</h1>
            <p>Choose a feature from Home to continue.</p>
          </section>
        )}
        {import.meta.env.DEV && (
          <details className="local-status">
            <summary>Local development status</summary>
            <p role="status">{health}</p>
            <button type="button" onClick={checkDatabase}>
              Check database connection
            </button>
          </details>
        )}
      </main>
      <footer>SmogShift · Mumbai working prototype</footer>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
