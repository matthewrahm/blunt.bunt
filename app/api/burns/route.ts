import { NextResponse } from 'next/server';

// GET /api/burns?address=ACCOUNT_ADDRESS&limit=200
// Attempts to query Solscan PRO API for burn activities on an account.
// Requires env SOLSCAN_API_KEY. Falls back to 0 if unavailable.
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');
    const limit = Math.min(Number(searchParams.get('limit') || 200), 500);
    if (!address) return NextResponse.json({ error: 'Missing address' }, { status: 400 });

    const apiKey = process.env.SOLSCAN_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ burnedAmount: 0, count: 0, note: 'SOLSCAN_API_KEY missing' }, { headers: { 'cache-control': 'no-store' } });
    }

    const url = `https://pro-api.solscan.io/v2.0/account/activities?address=${encodeURIComponent(address)}&activity_type=ACTIVITY_SPL_BURN&limit=${limit}`;
    const res = await fetch(url, {
      headers: {
        accept: 'application/json',
        token: apiKey,
      },
      cache: 'no-store',
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      return NextResponse.json({ error: 'Upstream error', details: text }, { status: 502 });
    }
    const data = await res.json();
    const items: any[] = data?.data ?? data?.items ?? [];
    let burned = 0;
    let count = 0;
    for (const it of items) {
      const type = it?.activity_type || it?.type || '';
      if (String(type).toUpperCase().includes('BURN')) {
        // Try common amount fields
        const amt = it?.amount ?? it?.changeAmount ?? it?.uiAmount ?? 0;
        const n = Number(amt);
        if (!Number.isNaN(n) && Number.isFinite(n)) {
          burned += Math.abs(n);
        }
        count += 1;
      }
    }
    return NextResponse.json({ burnedAmount: burned, count }, { headers: { 'cache-control': 'no-store' } });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Unknown error' }, { status: 500 });
  }
}


