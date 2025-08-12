import { NextResponse } from 'next/server';

// Server-side proxy for Dexscreener to avoid browser CORS issues
// GET /api/price?token=TOKEN_MINT
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');
    if (!token) return NextResponse.json({ error: 'Missing token' }, { status: 400 });

    const url = `https://api.dexscreener.com/latest/dex/tokens/${encodeURIComponent(token)}`;
    const res = await fetch(url, { headers: { 'accept': 'application/json' }, cache: 'no-store' });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      return NextResponse.json({ error: 'Upstream error', details: text }, { status: 502 });
    }
    const data = await res.json();
    return NextResponse.json(data, { headers: { 'cache-control': 'no-store' } });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Unknown error' }, { status: 500 });
  }
}


