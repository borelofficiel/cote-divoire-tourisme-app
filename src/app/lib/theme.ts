import { useEffect, useState } from 'react';

const KEY = 'cote-divoire-tourisme:theme';

/** Préférence enregistrée, sinon celle de l'appareil. */
export function prefersDark(): boolean {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return saved === 'dark';
  } catch {
    // stockage indisponible
  }
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
}

export function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#16110d' : '#FF8C00');
}

/** Mode sombre partagé par toute l'app, mémorisé d'une visite à l'autre. */
export function useDarkMode(): [boolean, (dark: boolean) => void] {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const sync = () => setDark(document.documentElement.classList.contains('dark'));
    window.addEventListener('cdt-theme', sync);
    return () => window.removeEventListener('cdt-theme', sync);
  }, []);
  const set = (value: boolean) => {
    applyTheme(value);
    try {
      localStorage.setItem(KEY, value ? 'dark' : 'light');
    } catch {
      // le choix vaut pour cette visite
    }
    setDark(value);
    window.dispatchEvent(new Event('cdt-theme'));
  };
  return [dark, set];
}
