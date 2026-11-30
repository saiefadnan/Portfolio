import { useEffect, useLayoutEffect, useState } from 'react';
import { FiSun, FiX } from 'react-icons/fi';
import { CORE_THEMES, findCoreTheme } from '../../data/themes';
import { audioEngine } from '../../utils/audioEngine';
import './ThemeSettings.css';

const getStored = (key, fallback) => {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
};

const ThemeSettings = () => {
  const [open, setOpen] = useState(false);
  const [themeId, setThemeId] = useState(() => getStored('adnan-core-theme', 'red'));
  const [tier, setTier] = useState(() => getStored('adnan-performance-tier', 'high'));
  const activeTheme = findCoreTheme(themeId);

  useLayoutEffect(() => {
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
      <button className="theme-settings-trigger" type="button" aria-label={open ? 'Close theme settings' : 'Open theme settings'} aria-expanded={open} aria-controls="theme-settings-panel" onClick={() => { audioEngine.playClick(); setOpen((value) => !value); }}>
        {open ? <FiX /> : <FiSun />}
      </button>
      {open && <>
        <button className="theme-settings-scrim" type="button" aria-label="Close theme settings" onClick={() => setOpen(false)} />
        <aside className="theme-settings-panel" id="theme-settings-panel" aria-label="System theme settings">
          <header className="theme-settings-panel__header">
            <div><strong>SYSTEM</strong><span>GLOBAL CONFIG</span></div>
            <button type="button" onClick={() => { audioEngine.playClick(); setThemeId('red'); setTier('high'); }}>RESET</button>
          </header>

          <section className="theme-settings-section" aria-labelledby="core-theme-label">
            <div className="theme-settings-section__heading"><span id="core-theme-label">[01] CORE THEME</span><small>V_1.0</small></div>
            <div className="theme-settings-swatches" role="group" aria-label="Choose accent theme">
              {CORE_THEMES.map((theme) => <button key={theme.id} type="button" className={themeId === theme.id ? 'is-active' : ''} style={{ '--swatch': theme.accent }} aria-label={theme.label} aria-pressed={themeId === theme.id} title={theme.label} onClick={() => { audioEngine.playClick(); setThemeId(theme.id); }}><i /></button>)}
            </div>
          </section>

          <section className="theme-settings-section" aria-labelledby="performance-label">
            <div className="theme-settings-section__heading"><span id="performance-label">[02] PERFORMANCE TIER</span><small>PARTICLES</small></div>
            <div className="theme-settings-tiers" role="group" aria-label="Particle performance tier">
              {[['high', 'High'], ['med', 'Medium'], ['saver', 'Saver']].map(([id, label]) => <button key={id} type="button" className={tier === id ? 'is-active' : ''} aria-pressed={tier === id} onClick={() => { audioEngine.playClick(); setTier(id); }}>{label}</button>)}
            </div>
          </section>

          <footer className="theme-settings-panel__footer"><i /> SYSTEM ACTIVE</footer>
        </aside>
      </>}
    </>
  );
};

export default ThemeSettings;
