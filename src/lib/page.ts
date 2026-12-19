import 'server-only';
import dns from 'node:dns/promises';
import net from 'node:net';

// Reads the text of a job advert from a link. Firecrawl does it when its key is set; otherwise a plain, guarded fetch.
const privateIp = (ip: string) => net.isIPv6(ip)
  ? /^(::1?$|fc|fd|fe80|::ffff:(10|127|169\.254|192\.168|172\.(1[6-9]|2\d|3[01]))\.)/i.test(ip)
  : /^(0|10|127|169\.254|192\.168|172\.(1[6-9]|2\d|3[01])|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7]))\./.test(ip);

async function safe(u: URL) {
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
  if (u.username || u.password || (u.port && !['80', '443'].includes(u.port))) return false;
  try { const all = await dns.lookup(u.hostname, { all: true }); return all.length > 0 && all.every(a => !privateIp(a.address)); } catch { return false; }
}
const strip = (html: string) => html
  .replace(/<(script|style|noscript|svg|nav|footer|header)[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<br\s*\/?>|<\/(p|div|li|h\d|tr)>/gi, '\n').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"')
  .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n\n').trim();

export async function pageText(raw: string): Promise<{ text: string; error?: string }> {
  let u: URL; try { u = new URL(raw); } catch { return { text: '', error: 'That link does not look right.' }; }
  const key = (process.env.FIRECRAWL_API_KEY ?? '').trim().replace(/^Bearer\s+/i, '');
  if (key) {
    try {
      const r = await fetch('https://api.firecrawl.dev/v2/scrape', { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: u.toString(), formats: ['markdown'], onlyMainContent: true }), signal: AbortSignal.timeout(45_000) });
      const j = await r.json() as any; const md = j?.data?.markdown as string | undefined;
      if (md && md.length > 200) return { text: md.slice(0, 40000) };
    } catch { /* fall back to a plain fetch */ }
  }
  try {
    for (let hop = 0; hop < 4; hop++) {
      if (!(await safe(u))) return { text: '', error: 'We cannot open that link. Copy the job advert text and paste it instead.' };
      const r = await fetch(u, { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0 (compatible; JobFinderBot/1.0; +https://jobfinder.aifundi.io)', Accept: 'text/html' }, signal: AbortSignal.timeout(15_000) });
      if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { u = new URL(r.headers.get('location')!, u); continue; }
      if (!r.ok) break;
      const html = (await r.text()).slice(0, 2_000_000), text = strip(html);
      if (text.length > 300) return { text: text.slice(0, 40000) };
      break;
    }
  } catch { /* handled below */ }
  return { text: '', error: 'That site would not let us read the advert (many job sites need a login). Copy the advert text and paste it instead.' };
}
