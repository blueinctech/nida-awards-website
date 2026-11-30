import { turnstileSiteKey } from '@/lib/server/turnstile';
import TurnstileWidget from './TurnstileWidget';

// Cloudflare Turnstile check. Place it inside a <form>, just above the submit button: it adds the
// hidden `cf-turnstile-response` field that the server checks (src/lib/server/turnstile.ts).
// Renders nothing when TURNSTILE_SITE_KEY is not set.
export default function Turnstile({ theme = 'light' }: { theme?: 'light' | 'dark' | 'auto' }) {
  const siteKey = turnstileSiteKey();
  return siteKey ? <TurnstileWidget siteKey={siteKey} theme={theme} /> : null;
}
