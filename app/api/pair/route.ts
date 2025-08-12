import { NextResponse } from 'next/server';

// GET /api/pair?pair=PAIR_ADDRESS
// Proxies Dexscreener pair details for Solana and returns liquidity USD and basic info
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const pair = searchParams.get('pair');
    if (!pair) return NextResponse.json({ error: 'Missing pair' }, { status: 400 });
    const url = `https://api.dexscreener.com/latest/dex/pairs/solana/${encodeURIComponent(pair)}`;
    const res = await fetch(url, { headers: { accept: 'application/json' }, cache: 'no-store' });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      return NextResponse.json({ error: 'Upstream error', details: text }, { status: 502 });
    }
    const data = await res.json();
    const p = data?.pair ?? data?.pairs?.[0] ?? null;
    const liquidityUsd = p?.liquidity?.usd ?? null;
    return NextResponse.json({ liquidityUsd, raw: p ?? data }, { headers: { 'cache-control': 'no-store' } });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Unknown error' }, { status: 500 });
  }
}


