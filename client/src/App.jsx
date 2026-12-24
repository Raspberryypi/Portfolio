import { useState, useEffect } from 'react';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Terminal from './components/Terminal';
import Window from './components/Window';
import Launcher from './components/Launcher';
import ContactForm from './components/ContactForm';
import Resume from './components/Resume';

const apps = [
  { id: 'terminal', label: 'Terminal', icon: '>_' },
  { id: 'about', label: 'About me', icon: '👤' },
  { id: 'projects', label: 'Projects', icon: '📁' },
  { id: 'contact', label: 'Contact', icon: '✉️' },
  { id: 'resume', label: 'Résumé', icon: '📑' },
  { id: 'readme', label: 'Read me', icon: '📄' },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
];

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [dark, setDark] = useState(true);
  const [windows, setWindows] = useState({}); // open windows: { id: { min, max, z } }
  const [launcher, setLauncher] = useState(false); // is Show Apps open?
  const [wallpaper, setWallpaper] = useState('');

  // The next z number puts a window in front of all others
  const top = (all) => Math.max(0, ...Object.values(all).map((w) => w.z)) + 1;

  // Open, restore or bring to the front
  const openApp = (id) => {
    setLauncher(false);
    setWindows((all) => ({ ...all, [id]: { max: false, ...all[id], min: false, z: top(all) } }));
  };

  const change = (id, patch) =>
    setWindows((all) => ({ ...all, [id]: { ...all[id], ...patch } }));

  const close = (id) =>
    setWindows(({ [id]: removed, ...rest }) => rest);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    fetch('/api/portfolio')
      .then((res) => {
        if (!res.ok) throw new Error('Server answered ' + res.status);
        return res.json();
      })
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  // Update the clock; the returned function stops the timer
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, [dark]);

  if (error) return <p>Could not load: {error}. Is the server running?</p>;
  if (!data) return <p>Loading...</p>;

  const toggleTheme = () => setDark((d) => !d);
  const toggleFullscreen = () =>
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.();

  const content = {
    terminal: <Terminal data={data} toggleTheme={toggleTheme} openApp={openApp} />,
    about: <><Hero name={data.name} role={data.role} /><About skills={data.skills} /></>,
    projects: <Projects projects={data.projects} />,
    readme: (
      <>
        <h2>Welcome</h2>
        <p>This portfolio works like a desktop. Open apps from the dock or Show Apps, drag their windows, and type help in the Terminal.</p>
      </>
    ),
    settings: (
      <>
        <h2>Wallpaper</h2>
        <div className="chips">
          <button onClick={() => setWallpaper('')}>Ubuntu</button>
          <button onClick={() => setWallpaper('linear-gradient(135deg, #0f2027, #2c5364)')}>Ocean</button>
          <button onClick={() => setWallpaper('linear-gradient(135deg, #0b3d2e, #3a7d44)')}>Forest</button>
        </div>
        <div className="chips"><button onClick={toggleTheme}>Switch light or dark</button></div>
      </>
    ),
    resume: <Resume />,
    contact: <ContactForm contact={data.contact} />,
  };

  return (
    <div className="desktop">
      <div className="topbar">
        <button onClick={toggleFullscreen}>Fullscreen</button>
        <span>{now.toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</span>
        <button onClick={toggleTheme}>{dark ? 'Light' : 'Dark'}</button>
      </div>

      <nav className="dock">
        {apps.filter((a, i) => i < 5 || windows[a.id]).map((a) => (
          <button key={a.id} title={a.label} aria-label={a.label}
            aria-pressed={!!windows[a.id]} onClick={() => openApp(a.id)}>
            {a.icon}
          </button>
        ))}
        <button className="show-apps" title="Show Apps" aria-label="Show Apps"
          aria-pressed={launcher} onClick={() => setLauncher(!launcher)}>⠿</button>
      </nav>

      <main className="screen" style={{ background: wallpaper }}>
        {launcher && <Launcher apps={apps} onOpen={openApp} onClose={() => setLauncher(false)} />}
        {/* Minimized windows stay mounted; closed ones are removed */}
        {apps.map((a, i) => windows[a.id] && (
          <Window key={a.id} title={a.label} state={windows[a.id]}
            start={{ x: 24 + i * 40, y: 24 + i * 32 }}
            onFocus={() => change(a.id, { z: top(windows) })}
            onMinimize={(e) => { e.stopPropagation(); change(a.id, { min: true }); }}
            onMaximize={() => change(a.id, { max: !windows[a.id].max })}
            onClose={() => close(a.id)}>
            {content[a.id]}
          </Window>
        ))}
      </main>
    </div>
  );
}
