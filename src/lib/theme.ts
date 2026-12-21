export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'portfolio_theme';

export function getInitialTheme(): Theme {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.dataset.theme;
    if (attr === 'dark' || attr === 'light') return attr;
  }
  return 'light';
}

function applyThemeDom(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle('dark', theme === 'dark');
  try {
    localStorage.setItem(STORAGE_KEY, theme);
    document.cookie = `${STORAGE_KEY}=${theme}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // Ignore storage restrictions
  }
}

export function switchThemeSmoothly(nextTheme: Theme) {
  const root = document.documentElement;
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) {
    applyThemeDom(nextTheme);
    return;
  }

  const docWithVT = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };

  if (typeof docWithVT.startViewTransition === 'function') {
    root.classList.add('theme-vt-active');
    const transition = docWithVT.startViewTransition(() => {
      applyThemeDom(nextTheme);
    });
    transition.finished.finally(() => {
      root.classList.remove('theme-vt-active');
    });
    return;
  }

  root.classList.add('theme-transitioning');
  applyThemeDom(nextTheme);
  window.setTimeout(() => {
    root.classList.remove('theme-transitioning');
  }, 300);
}
