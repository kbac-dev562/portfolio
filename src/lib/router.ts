import { useEffect, useState } from 'react';

const BASE = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

function stripBase(fullPath: string): string {
  if (BASE && fullPath.startsWith(BASE)) {
    const rest = fullPath.slice(BASE.length);
    return rest.startsWith('/') ? rest : `/${rest}`;
  }
  return fullPath || '/';
}

function withBase(route: string): string {
  const normalized = route.startsWith('/') ? route : `/${route}`;
  return BASE ? `${BASE}${normalized}` : normalized;
}

export function usePathname() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? stripBase(window.location.pathname) : '/',
  );

  useEffect(() => {
    const onPopState = () => setPathname(stripBase(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (to: string) => {
    const normalized = to.startsWith('/') ? to : `/${to}`;
    const targetUrl = withBase(normalized);
    if (normalized === pathname) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.history.pushState({}, '', targetUrl);
    setPathname(normalized);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  return { pathname, navigate };
}
