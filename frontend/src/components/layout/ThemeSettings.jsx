import { useEffect, useState } from 'react';
import { FiSun, FiX } from 'react-icons/fi';
import './ThemeSettings.css';

export const CORE_THEMES = [
  { id: 'white', label: 'Arctic White', accent: '#f0f2f5', light: '#ffffff', dim: '#aeb8c4', hue: 215 },
  { id: 'cyan', label: 'Electric Cyan', accent: '#00d9e8', light: '#a8faff', dim: '#0097a5', hue: 184 },
  { id: 'mint', label: 'Neon Mint', accent: '#00e6a2', light: '#aaffdf', dim: '#009c70', hue: 158 },
  { id: 'yellow', label: 'Signal Yellow', accent: '#ffe000', light: '#fff5a8', dim: '#b49b00', hue: 52 },
  { id: 'red', label: 'Crimson', accent: '#ed1744', light: '#ffc6d2', dim: '#b91638', hue: 347 },
  { id: 'violet', label: 'Ultraviolet', accent: '#8875ff', light: '#d2caff', dim: '#5c4bc7', hue: 249 },
];

const getStored = (key, fallback) => {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
};

const ThemeSettings = () => {
  const [open, setOpen] = useState(false);
  const [themeId, setThemeId] = useState(() => getStored('adnan-core-theme', 'red'));
  const [tier, setTier] = useState(() => getStored('adnan-performance-tier', 'high'));
  const activeTheme = CORE_THEMES.find(({ id }) => id === themeId) || CORE_THEMES[4];

  useEffect(() => {
    const theme = activeTheme;
    const root = document.documentElement;
    root.dataset.coreTheme = theme.id;
    root.style.setProperty('--theme-accent', theme.accent);
    root.style.setProperty('--theme-accent-light', theme.light);
    root.style.setProperty('--theme-accent-dim', theme.dim);
    root.style.setProperty('--theme-accent-hue', theme.hue);
    try { localStorage.setItem('adnan-core-theme', theme.id); } catch { /* Storage can be unavailable in private contexts. */ }
    window.dispatchEvent(new CustomEvent('portfolio-theme-change', { detail: theme }));
  }, [activeTheme]);

  useEffect(() => {
    document.documentElement.dataset.performanceTier = tier;
    try { localStorage.setItem('adnan-performance-tier', tier); } catch { /* Storage can be unavailable in private contexts. */ }
    window.dispatchEvent(new CustomEvent('portfolio-performance-change', { detail: tier }));
  }, [tier]);

  useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  return (
    <>
      <button className="theme-settings-trigger" type="button" aria-label={open ? 'Close theme settings' : 'Open theme settings'} aria-expanded={open} aria-controls="theme-settings-panel" onClick={() => setOpen((value) => !value)}>
        {open ? <FiX /> : <FiSun />}
      </button>
      {open && <>
        <button className="theme-settings-scrim" type="button" aria-label="Close theme settings" onClick={() => setOpen(false)} />
        <aside className="theme-settings-panel" id="theme-settings-panel" aria-label="System theme settings">
          <header className="theme-settings-panel__header">
            <div><strong>SYSTEM</strong><span>GLOBAL CONFIG</span></div>
            <button type="button" onClick={() => setOpen(false)}>SET</button>
          </header>

          <section className="theme-settings-section" aria-labelledby="core-theme-label">
            <div className="theme-settings-section__heading"><span id="core-theme-label">[01] CORE THEME</span><small>V_1.0</small></div>
            <div className="theme-settings-swatches" role="group" aria-label="Choose accent theme">
              {CORE_THEMES.map((theme) => <button key={theme.id} type="button" className={themeId === theme.id ? 'is-active' : ''} style={{ '--swatch': theme.accent }} aria-label={theme.label} aria-pressed={themeId === theme.id} title={theme.label} onClick={() => setThemeId(theme.id)}><i /></button>)}
            </div>
          </section>

          <section className="theme-settings-section" aria-labelledby="performance-label">
            <div className="theme-settings-section__heading"><span id="performance-label">[02] PERFORMANCE TIER</span><small>PARTICLES</small></div>
            <div className="theme-settings-tiers" role="group" aria-label="Particle performance tier">
              {[['high', 'High'], ['med', 'Medium'], ['saver', 'Saver']].map(([id, label]) => <button key={id} type="button" className={tier === id ? 'is-active' : ''} aria-pressed={tier === id} onClick={() => setTier(id)}>{label}</button>)}
            </div>
          </section>

          <footer className="theme-settings-panel__footer"><i /> SYSTEM ACTIVE</footer>
        </aside>
      </>}
    </>
  );
};

export default ThemeSettings;
