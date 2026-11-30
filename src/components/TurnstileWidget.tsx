'use client';
import { useEffect, useRef } from 'react';

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string | undefined;
  remove: (id: string) => void;
};
declare global {
  interface Window { turnstile?: TurnstileApi & { reset: (el?: Element | string) => void } }
}

// Loads Cloudflare's script once, however many forms the page has
let loading: Promise<TurnstileApi> | null = null;
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true;
      s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error('turnstile')));
      s.onerror = () => { loading = null; reject(new Error('turnstile')); };
      document.head.append(s);
    });
  }
  return loading;
}

// The widget itself. "interaction-only" keeps it invisible for most visitors: it only appears when
// Cloudflare wants the visitor to tick a box. Forms read and refresh its token (main.js, ActionForm).
export default function TurnstileWidget({ siteKey, theme }: { siteKey: string; theme: 'light' | 'dark' | 'auto' }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let id: string | undefined;
    let cancelled = false;
    loadTurnstile()
      .then((t) => {
        if (cancelled || !ref.current) return;
        id = t.render(ref.current, { sitekey: siteKey, theme, size: 'flexible', appearance: 'interaction-only', 'refresh-expired': 'auto' });
      })
      .catch(() => { /* the server will ask the visitor to try again */ });
    return () => {
      cancelled = true;
      if (id && window.turnstile) window.turnstile.remove(id);
    };
  }, [siteKey, theme]);
  return <div ref={ref} className="cf-turnstile" style={{ maxWidth: '100%', minWidth: 0 }} />;
}
