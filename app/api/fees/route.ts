import { NextResponse } from 'next/server';

// GET /api/fees?pair=PAIR_ADDRESS
// Scrapes 24h fees from the Meteora pair page. Returns { fees24h: number|null }
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const pair = searchParams.get('pair');
    if (!pair) return NextResponse.json({ error: 'Missing pair' }, { status: 400 });

    const meteoraUrl = `https://www.meteora.ag/dammv2/${encodeURIComponent(pair)}?referrer=portfolio`;
    const res = await fetch(meteoraUrl, {
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; 1k-site/1.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome Safari',
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      cache: 'no-store',
    });
    const html = await res.text();

    // 1) Try to parse __NEXT_DATA__ JSON (common on Next.js sites)
    let fees24h: number | null = null;
    try {
      const nextDataMatch = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
      if (nextDataMatch && nextDataMatch[1]) {
        const json = JSON.parse(nextDataMatch[1]);
        // Search recursively for a key that looks like 24h fees
        const stack: any[] = [json];
        while (stack.length) {
          const node = stack.pop();
          if (!node) continue;
          if (typeof node === 'object') {
            for (const [k, v] of Object.entries(node)) {
              if (typeof v === 'object') stack.push(v);
              if (typeof v === 'string' || typeof v === 'number') {
                const key = String(k).toLowerCase();
                const valStr = String(v);
                if (/fee/.test(key) && /24/.test(key)) {
                  const parsed = parseCurrencyLike(valStr);
                  if (parsed != null) { fees24h = parsed; break; }
                }
                // Sometimes the value contains a formatted currency string
                if (/24/.test(key) && /fee/.test(valStr.toLowerCase())) {
                  const parsed = parseCurrencyLike(valStr);
                  if (parsed != null) { fees24h = parsed; break; }
                }
              }
            }
          }
          if (fees24h != null) break;
        }
      }
    } catch {}

    // 2) Heuristic regex near specific labels (fallback)
    if (fees24h == null) {
      const windowSlice = html.slice(0, 400000);
      const labelRegexes = [
        /24\s*h\s*fees[^\d$]*([$]?\s*\d[\d,\.]*\s*[MKmk]?)/i,
        /fees\s*\(24\s*h\)[^\d$]*([$]?\s*\d[\d,\.]*\s*[MKmk]?)/i,
        /fees[^\d$]*([$]?\s*\d[\d,\.]*\s*[MKmk]?)[^\n]*24\s*h/i,
      ];
      for (const rgx of labelRegexes) {
        const m = windowSlice.match(rgx);
        if (m && m[1]) {
          const parsed = parseCurrencyLike(m[1]);
          if (parsed != null) { fees24h = parsed; break; }
        }
      }
    }

    return NextResponse.json({ fees24h: fees24h ?? null }, { headers: { 'cache-control': 'no-store' } });
  } catch (e: any) {
    return NextResponse.json({ fees24h: null, error: e?.message || 'Unknown error' }, { status: 200 });
  }
}

function parseCurrencyLike(input: string): number | null {
  try {
    let raw = String(input).trim();
    // strip currency symbol and spaces
    raw = raw.replace(/[$,\s]/g, '');
    let mult = 1;
    if (/m$/i.test(raw)) { mult = 1_000_000; raw = raw.replace(/m$/i, ''); }
    if (/k$/i.test(raw)) { mult = 1_000; raw = raw.replace(/k$/i, ''); }
    const n = Number(raw);
    return Number.isFinite(n) ? n * mult : null;
  } catch { return null; }
}


