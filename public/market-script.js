/**
 * 1K Club Website JavaScript
 * Adds interactivity and live data functionality
 */

document.addEventListener("DOMContentLoaded", function() {
    // — Live Price & Market Cap —
    const priceEl = document.getElementById("price-usd");
    const marketCapEl = document.getElementById("market-cap");
    const changeEl = document.getElementById("change-24h");
    const volumeEl = document.getElementById("volume-24h");
    const liquidityEl = document.getElementById("liquidity-usd");
    const feesEl = document.getElementById("fees-24h");
    const marketUpdatedEl = document.getElementById("market-updated");
    const marketNoteEl = document.getElementById("market-note");

    // Read token address if provided by the app
    const TOKEN = typeof window !== 'undefined' ? (window.__TOKEN_CONTRACT__ || '') : '';
    const DEXSCREENER_URL = TOKEN
        ? `https://api.dexscreener.com/latest/dex/tokens/${TOKEN}`
        : '';

    // Set this if/when you know your circulating supply (number of tokens in circulation)
    let circulatingSupply = null; // leave null to show FDV

    function formatUSD(value) {
        try {
            return new Intl.NumberFormat(undefined, { 
                style: "currency", 
                currency: "USD", 
                maximumFractionDigits: 6 
            }).format(value);
        } catch (_) {
            return `$${Number(value).toLocaleString()}`;
        }
    }

    function formatUSDCompact(value) {
        try {
            return new Intl.NumberFormat(undefined, { 
                style: "currency", 
                currency: "USD", 
                notation: "compact", 
                maximumFractionDigits: 2 
            }).format(value);
        } catch (_) {
            const n = Number(value);
            const abs = Math.abs(n);
            if (abs >= 1e9) return `$${(n/1e9).toFixed(2)}B`;
            if (abs >= 1e6) return `$${(n/1e6).toFixed(2)}M`;
            if (abs >= 1e3) return `$${(n/1e3).toFixed(2)}K`;
            return `$${n.toLocaleString()}`;
        }
    }

    function updateMarketCap(price, fdv) {
        if (!marketCapEl) return;
        
        if (circulatingSupply != null && price != null) {
            const mc = price * circulatingSupply;
            marketCapEl.textContent = formatUSDCompact(mc);
            if (marketNoteEl) marketNoteEl.textContent = "Market cap uses configured circulating supply";
            return;
        }
        
        if (fdv != null) {
            marketCapEl.textContent = formatUSDCompact(fdv);
            if (marketNoteEl) marketNoteEl.textContent = "Market cap uses FDV from Dexscreener";
            return;
        }
        
        marketCapEl.textContent = "N/A";
        if (marketNoteEl) marketNoteEl.textContent = "Set circulating supply in script or rely on FDV";
    }

    async function fetchPrice() {
        if (!TOKEN || !DEXSCREENER_URL) {
            if (priceEl) priceEl.textContent = '—';
            if (marketCapEl) marketCapEl.textContent = 'N/A';
            if (changeEl) changeEl.textContent = '—';
            if (volumeEl) volumeEl.textContent = '—';
            if (liquidityEl) liquidityEl.textContent = '—';
            if (feesEl) feesEl.textContent = '—';
            if (marketNoteEl) marketNoteEl.textContent = 'Token address not set';
            return;
        }
        const directUrl = `/api/price?token=${encodeURIComponent(TOKEN)}`;
        const proxyUrl = directUrl; // serverless proxy removes need for external CORS proxy
        
        try {
            // Call server-side proxy (avoids browser CORS)
            const res = await fetch(directUrl, { cache: 'no-store' });
            if (!res.ok) throw new Error("Price API error");
            const data = await res.json();
            
            // Dexscreener shape: { pairs: [ { priceUsd, fdv, liquidity, ... } ] }
            const pair = data?.pairs?.[0];
            if (!pair) throw new Error("No pair data found");
            
            const price = pair.priceUsd ? Number(pair.priceUsd) : null;
            const fdv = pair.fdv ? Number(pair.fdv) : null;
            const change24h = pair.priceChange?.h24 ?? null;
            const volume24h = pair.volume?.h24 ?? pair.volume24h ?? null;
            const liquidityUsd = pair.liquidity?.usd ?? null;
            
            if (price != null) {
                if (priceEl) priceEl.textContent = formatUSD(price);
                updateMarketCap(price, fdv);
                
                if (marketNoteEl) marketNoteEl.textContent = "Updates every 5 min";
                
                if (changeEl && change24h != null) {
                    const sign = change24h > 0 ? "+" : "";
                    const txt = `${sign}${Number(change24h).toFixed(2)}%`;
                    changeEl.textContent = txt;
                    changeEl.style.color = change24h >= 0 ? "#16a34a" : "#dc2626";
                }
                
                if (volumeEl && volume24h != null) {
                    volumeEl.textContent = formatUSDCompact(volume24h);
                }
                
                if (liquidityEl && liquidityUsd != null) {
                    liquidityEl.textContent = formatUSDCompact(liquidityUsd);
                }
                
                // Override fees with Meteora-sourced 24h fees when available
                try {
                    const meteoraPair = 'BsAHGvWj12NdtddZo6ErZTTgZk6cjjTAU4qz9eX8HVjE';
                    const feesRes = await fetch(`/api/fees?pair=${meteoraPair}`, { cache: 'no-store' });
                    if (feesRes.ok) {
                        const feesData = await feesRes.json();
                        const f = feesData?.fees24h;
                        if (feesEl && f != null) {
                            feesEl.textContent = formatUSDCompact(Number(f));
                        } else if (feesEl && volume24h != null) {
                            // Fallback: calibrate to Meteora snapshot so Dex 24h volume × rate == shown 24h Fee
                            // Calibrated rate ≈ 6.94116%
                            const FEES_RATE = 0.0694116;
                            const fallback = Number(volume24h) * FEES_RATE;
                            feesEl.textContent = formatUSDCompact(fallback);
                        }
                    }
                } catch (_) {
                    if (feesEl && volume24h != null) {
                        const FEES_RATE = 0.0694116;
                        const fallback = Number(volume24h) * FEES_RATE;
                        feesEl.textContent = formatUSDCompact(fallback);
                    }
                }
                
                return;
            }
            
            if (priceEl) priceEl.textContent = "N/A";
            
        } catch (err) {
            console.warn("Primary fetch failed, retrying…", err);
            
            try {
                const res2 = await fetch(proxyUrl, { cache: 'no-store' });
                if (!res2.ok) throw new Error("Proxy request failed");
                const data2 = await res2.json();
                
                const pair2 = data2?.pairs?.[0];
                if (!pair2) throw new Error("No pair data found in proxy response");
                
                const price2 = pair2.priceUsd ? Number(pair2.priceUsd) : null;
                const fdv2 = pair2.fdv ? Number(pair2.fdv) : null;
                
                if (price2 != null) {
                    if (priceEl) priceEl.textContent = formatUSD(price2);
                    updateMarketCap(price2, fdv2);
                    if (marketNoteEl) marketNoteEl.textContent = "Using proxy (updates every 5 min)";
                    return;
                }
                
                if (priceEl) priceEl.textContent = "N/A";
                
            } catch (proxyErr) {
                console.error("Failed to fetch price:", proxyErr);
                if (priceEl) priceEl.textContent = "Error";
                if (marketNoteEl) marketNoteEl.textContent = "Price feed unavailable";
            }
        }
    }

    function setUpdated(ts) {
        if (!marketUpdatedEl) return;
        const d = new Date(ts);
        const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        marketUpdatedEl.textContent = `Updated ${time}`;
    }

    async function safeFetchPrice() {
        await fetchPrice();
        setUpdated(Date.now());
    }

    // — Live Locked Supply —
    const lockedEl = document.getElementById("locked-supply-value");
    const vaultBalanceEl = document.getElementById("vault-balance");

    // Temporary hardcoded locked supply - replace with real data when available
    if (lockedEl) lockedEl.textContent = "Loading...";
    if (vaultBalanceEl) vaultBalanceEl.textContent = "—";

    // Initialize price fetching
    safeFetchPrice();
    
    // Refresh every 5 minutes
    setInterval(safeFetchPrice, 5 * 60 * 1000);
    
    console.log("1K Club market data script loaded successfully");
});
