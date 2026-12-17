import { useCallback, useEffect, useState } from 'react';
import { normalizeAdminPath } from '../shared/validation';

export const HIDDEN_ADMIN_ROUTE: string = normalizeAdminPath(
  import.meta.env.VITE_ADMIN_PATH as string | undefined,
);

function normalizePathname(p: string): string {
  if (!p || p === '/') return '/';
  return p.replace(/\/+$/, '') || '/';
}

export function scrollToHashTarget(hashId: string): void {
  const cleanId = hashId.replace(/^#/, '');
  if (!cleanId || cleanId === 'home') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = document.getElementById(cleanId);
  if (el) {
    const headerOffset = 80;
    const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }
}

export function useSpaRoute() {
  const [pathname, setPathname] = useState<string>(() =>
    normalizePathname(window.location.pathname || '/'),
  );
  const [activeHash, setActiveHash] = useState<string>(() => window.location.hash || '');

  useEffect(() => {
    const onPopState = () => {
      setPathname(normalizePathname(window.location.pathname || '/'));
      setActiveHash(window.location.hash || '');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    if (!to) return;
    if (to.startsWith('#')) {
      setActiveHash(to);
      if (window.location.pathname !== '/') {
        window.history.pushState({}, '', `/${to}`);
        setPathname('/');
        window.setTimeout(() => scrollToHashTarget(to), 120);
      } else {
        window.history.replaceState({}, '', `/${to}`);
        scrollToHashTarget(to);
      }
      return;
    }

    const [pathPart, hashPart] = to.split('#');
    const targetPath = pathPart || '/';
    const targetHash = hashPart ? `#${hashPart}` : '';

    if (targetPath === window.location.pathname && targetHash) {
      setActiveHash(targetHash);
      window.history.replaceState({}, '', `${targetPath}${targetHash}`);
      scrollToHashTarget(targetHash);
      return;
    }

    if (targetPath === window.location.pathname && !targetHash) {
      setActiveHash('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    window.history.pushState({}, '', `${targetPath}${targetHash}`);
    setPathname(targetPath);
    setActiveHash(targetHash);

    if (targetHash) {
      window.setTimeout(() => scrollToHashTarget(targetHash), 140);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  return { pathname, activeHash, navigate };
}
