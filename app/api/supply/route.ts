import { NextResponse } from 'next/server';

// GET /api/supply?mint=TOKEN_MINT&initial=1000000
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const mint = searchParams.get('mint') || process.env.NEXT_PUBLIC_TOKEN_MINT;
    const rpcUrl = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com';
    if (!mint) {
      return NextResponse.json({ error: 'Missing mint' }, { status: 400 });
    }

    const rpcBody = {
      jsonrpc: '2.0',
      id: 1,
      method: 'getTokenSupply',
      params: [mint],
    };

    const rpcRes = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(rpcBody),
      // 7s timeout-ish via AbortController if needed (keep simple here)
    });

    if (!rpcRes.ok) {
      const text = await rpcRes.text().catch(() => '');
      return NextResponse.json({ error: 'RPC error', details: text }, { status: 502 });
    }

    const data = await rpcRes.json();
    const value = data?.result?.value;
    if (!value || typeof value.amount !== 'string' || typeof value.decimals !== 'number') {
      return NextResponse.json({ error: 'Unexpected RPC response', details: data }, { status: 500 });
    }

    const decimals: number = value.decimals;
    const amountRaw: string = value.amount; // string integer in base units
    // Convert to human unit safely
    const divisor = Math.pow(10, decimals);
    const currentSupply = Number(amountRaw) / divisor;

    return NextResponse.json({
      mint,
      decimals,
      amountRaw,
      currentSupply,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Unknown error' }, { status: 500 });
  }
}


