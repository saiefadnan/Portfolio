export const CORE_THEMES = [
  { id: 'white', label: 'Arctic White', accent: '#f0f2f5', light: '#ffffff', dim: '#aeb8c4', hue: 215 },
  { id: 'cyan', label: 'Electric Cyan', accent: '#00d9e8', light: '#a8faff', dim: '#0097a5', hue: 184 },
  { id: 'mint', label: 'Neon Mint', accent: '#00e6a2', light: '#aaffdf', dim: '#009c70', hue: 158 },
  { id: 'yellow', label: 'Signal Yellow', accent: '#ffe000', light: '#fff5a8', dim: '#b49b00', hue: 52 },
  { id: 'red', label: 'Crimson', accent: '#ed1744', light: '#ffc6d2', dim: '#b91638', hue: 347 },
  { id: 'violet', label: 'Ultraviolet', accent: '#8875ff', light: '#d2caff', dim: '#5c4bc7', hue: 249 },
];

export const DEFAULT_CORE_THEME = CORE_THEMES[4];

export function findCoreTheme(themeId) {
  return CORE_THEMES.find(({ id }) => id === themeId) || DEFAULT_CORE_THEME;
}

export function getStoredCoreThemeId(fallback = DEFAULT_CORE_THEME.id) {
  try {
    return localStorage.getItem('adnan-core-theme') || fallback;
  } catch {
    return fallback;
  }
}

export function getActiveCoreTheme() {
  if (typeof document !== 'undefined' && document.documentElement.dataset.coreTheme) {
    return findCoreTheme(document.documentElement.dataset.coreTheme);
  }
  return findCoreTheme(getStoredCoreThemeId());
}
