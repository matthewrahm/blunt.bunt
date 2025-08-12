'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';

export default function Home() {
  const CONTRACT_ADDRESS = 'GRubKRCLHRnKpZSkLxgRAB16YS1EkNqtqrLgnKQmbunt';
  const hasContract = CONTRACT_ADDRESS.trim().length > 0;

  const [copyToast, setCopyToast] = useState<{ visible: boolean; message: string; variant: 'success' | 'error' }>({
    visible: false,
    message: '',
    variant: 'success',
  });
  const [isWhitepaperOpen, setIsWhitepaperOpen] = useState(false);
  const [supplyInfo, setSupplyInfo] = useState<{ currentSupply?: number; burned?: number; error?: string } | null>(null);

  const showToast = (message: string, variant: 'success' | 'error' = 'success') => {
    setCopyToast({ visible: true, message, variant });
    window.clearTimeout((showToast as any)._t);
    (showToast as any)._t = window.setTimeout(() => {
      setCopyToast((prev) => ({ ...prev, visible: false }));
    }, 1800);
  };

  const handleTikTokNavClick = () => {
    const tiktokSection = document.getElementById('tiktok');
    if (tiktokSection) {
      tiktokSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.open('https://www.tiktok.com/@1kclubsol', '_blank');
    }
  };

  const handleTwitterClick = () => {
    window.open('https://x.com/1KClubSol', '_blank');
  };

  const handleCommunityClick = () => {
    window.open('https://x.com/i/communities/1955007977682805095/', '_blank');
  };

  const handleWhitepaperClick = () => {
    setIsWhitepaperOpen(true);
  };

  const handleCopyCA = async () => {
    const contractAddress = CONTRACT_ADDRESS;
    try {
      if (!contractAddress) {
        console.warn('No contract address set');
        showToast('Contract address not set', 'error');
        return;
      }
      await navigator.clipboard.writeText(contractAddress);
      console.log('Contract address copied to clipboard');
      // You could add a toast notification here in the future
      showToast('Contract address copied');
    } catch (err) {
      console.error('Failed to copy contract address:', err);
      showToast('Failed to copy', 'error');
    }
  };

  const handleBuyToken = () => {
    if (!hasContract) {
      console.warn('No contract address set');
      return;
    }
    const jupiterUrl = `https://jup.ag/swap/SOL-${CONTRACT_ADDRESS}`;
    window.open(jupiterUrl, '_blank');
    console.log('Buy button clicked - opening Jupiter DEX');
  };

  // Subtle reveal-on-scroll animations for section cards
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>('.reveal-on-scroll'));
    if (elements.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: '0px 0px -10% 0px', threshold: 0.15 }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Fetch supply from API and compute burned relative to 1,000,000 initial
  useEffect(() => {
    const mint = CONTRACT_ADDRESS;
    if (!mint) return;
    const controller = new AbortController();
    fetch(`/api/supply?mint=${encodeURIComponent(mint)}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((d) => {
        if (d?.currentSupply != null) {
          const initial = 1_000_000;
          const burned = Math.max(0, initial - Number(d.currentSupply));
          setSupplyInfo({ currentSupply: Number(d.currentSupply), burned });
        } else if (d?.error) {
          setSupplyInfo({ error: d.error });
        }
      })
      .catch((e) => setSupplyInfo({ error: String(e?.message || e) }));
    return () => controller.abort();
  }, []);

  // (Removed extra pair/burn fetches to match previous behavior)

  return (
    <>
      {/* Expose contract to market script and load it */}
      <script
        dangerouslySetInnerHTML={{
          __html: `window.__TOKEN_CONTRACT__ = '${CONTRACT_ADDRESS}';`,
        }}
      />
      <script src="/market-script.js" defer></script>
      
      {/* Header */}
      <header className="site-header">
        <div className="header-content">
          {/* Logo */}
          <div className="logo-container">
            <Image
              src="/1kclub-trans.png"
              alt="1K Club"
              width={120}
              height={40}
              className="logo"
            />
          </div>
          
          {/* Navigation Buttons */}
          <div className="nav-buttons">
            <button className="nav-button tiktok-nav-button" aria-label="TikTok" onClick={handleTikTokNavClick}>
              <i className="fab fa-tiktok button-icon" aria-hidden="true"></i>
            </button>
            <button className="nav-button twitter-button" aria-label="Twitter" onClick={handleTwitterClick}>
              <i className="fab fa-twitter button-icon" aria-hidden="true"></i>
            </button>
            <button className="nav-button community-nav-button" aria-label="Community" title="Community" onClick={handleCommunityClick}>
              <i className="fas fa-user-group button-icon" aria-hidden="true"></i>
            </button>
            <button className="nav-button whitepaper-button" aria-label="Whitepaper" onClick={handleWhitepaperClick}>
              <i className="fas fa-file-lines button-icon" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </header>

      <main className="page-container">
        {/* Hero Section with Spline */}
        <section className="hero-section">
          <div className="loading-overlay">
            <div className="loading-text">1K</div>
          </div>

          {/* Slogan Badge */}
          <div className="slogan-badge" aria-label="Slogan 1K equals one thousand dollars">
            <i className="fas fa-bolt" aria-hidden="true"></i>
            <span className="slogan-text">1K = $1,000+</span>
          </div>
          
          <div className="spline-embed">
            <iframe
              src="https://my.spline.design/tvatimedoor-sO73kjoJrDAxFMgMrpgJRmYW/"
              frameBorder="0"
              width="100%"
              height="100%"
              allowFullScreen
            onLoad={() => {
              const overlay = document.querySelector('.loading-overlay');
              if (overlay) {
                (overlay as HTMLElement).style.display = 'none';
              }
            }}
          />
          </div>
          
          {/* Hero Action Buttons */}
          <div className="hero-action-buttons">
            <button className="buy-button" onClick={handleBuyToken}>
              Buy Token
            </button>
            <button className="ca-button" onClick={handleCopyCA}>
              <span className="ca-text">{hasContract ? CONTRACT_ADDRESS : 'Contract: TBA'}</span>
              <i className="fas fa-copy copy-icon" aria-hidden="true"></i>
            </button>
          </div>

          {/* Copy toast */}
          <div
            className={`toast ${copyToast.variant} ${copyToast.visible ? 'show' : ''}`}
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            <i className={`fas ${copyToast.variant === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'}`} aria-hidden="true"></i>
            <span className="toast-message">{copyToast.message}</span>
          </div>
        </section>

        {/* Live Price & Market Cap Section */}
        <section id="live-price" className="market-section">
          <div className="section-content">
            <h2 className="section-title">Live Price & Market Cap</h2>
            <div className="market-content">
              <div className="market-card reveal-on-scroll">
                <div className="market-header">
                  <span className="live-dot" aria-hidden="true"></span>
                  <span className="live-text">Live Data</span>
                  <span className="market-updated" id="market-updated">—</span>
                </div>
                <div className="market-row">
                  <div className="market-item">
                    <div className="market-icon"><i className="fas fa-dollar-sign"></i></div>
                    <div className="market-meta">
                      <p className="market-label">Price (USD)</p>
                        <p className="market-value price-value" id="price-usd">—</p>
                    </div>
                  </div>
                  <div className="market-item">
                    <div className="market-icon"><i className="fas fa-coins"></i></div>
                    <div className="market-meta">
                      <p className="market-label">Market Cap</p>
                      <p className="market-value" id="market-cap">N/A</p>
                    </div>
                  </div>
                </div>

                <div className="market-stats">
                  <div className="stat-pill">
                    <span className="stat-label">24h Change</span>
                    <span className="stat-value" id="change-24h">—</span>
                  </div>
                  <div className="stat-pill">
                    <span className="stat-label">24h Volume</span>
                    <span className="stat-value" id="volume-24h">—</span>
                  </div>
                  <div className="stat-pill">
                    <span className="stat-label">Liquidity</span>
                    <span className="stat-value" id="liquidity-usd">—</span>
                  </div>
                  <div className="stat-pill">
                    <span className="stat-label">Fees 24h</span>
                    <span className="stat-value" id="fees-24h">—</span>
                  </div>
                </div>

                <div className="market-cta">
                    <a
                      href={hasContract ? `https://jup.ag/swap/SOL-${CONTRACT_ADDRESS}` : '#'}
                      onClick={(e) => {
                        if (!hasContract) e.preventDefault();
                      }}
                      target="_blank"
                      className="btn-cta primary"
                      aria-disabled={!hasContract}
                      title={hasContract ? 'Buy on Jup.ag' : 'Contract TBA'}
                    >
                    <i className="fas fa-bolt"></i> Buy on Jup.ag
                  </a>
                    <a
                      href={hasContract ? `https://dexscreener.com/solana/${CONTRACT_ADDRESS}` : '#'}
                      onClick={(e) => {
                        if (!hasContract) e.preventDefault();
                      }}
                      target="_blank"
                      className="btn-cta"
                      aria-disabled={!hasContract}
                      title={hasContract ? 'View on Dexscreener' : 'Contract TBA'}
                    >
                    <i className="fas fa-chart-line"></i> View on Dexscreener
                  </a>
                </div>

                  <p className="market-note" id="market-note">{hasContract ? 'Updates every 5 min' : 'Token address not set'}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Join Our Community Section (moved up) */}
        <section id="community" className="community">
          <div className="section-content">
            <h2 className="section-title">Join Our Community</h2>
            <div className="community-content">
              <div className="community-card reveal-on-scroll">
                <div className="community-icon">
                  <i className="fab fa-twitter"></i>
                </div>
                <h3 className="community-heading">Join the 1K Community</h3>
                <p className="community-description">Follow us on X for project updates, announcements, and community discussions.</p>
                <div className="community-stats">
                  <div className="stat-item">
                    <span className="stat-number">24/7</span>
                    <span className="stat-label">Support</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-number">Daily</span>
                    <span className="stat-label">Updates</span>
                  </div>
                </div>
                <a href="https://x.com/i/communities/1955007977682805095/" target="_blank" className="community-button">
                  <i className="fab fa-twitter"></i> Join Our Twitter Community
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* TikTok Section */}
        <section id="tiktok" className="tiktok">
          <div className="section-content">
            <h2 className="section-title">TikTok</h2>
            <div className="tiktok-content">
              <div className="tiktok-card reveal-on-scroll">
                <div className="tiktok-icon" aria-hidden="true">
                  <i className="fab fa-tiktok"></i>
                </div>
                <h3 className="tiktok-heading">Follow 1K on TikTok</h3>
                <p className="tiktok-description">Catch short clips, highlights, and updates. Support the movement by following our official TikTok.</p>
                <div className="tiktok-stats">
                  <div className="stat-item">
                    <span className="stat-number">Daily</span>
                    <span className="stat-label">Clips</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-number">Short</span>
                    <span className="stat-label">Updates</span>
                  </div>
                </div>
                <a href="https://www.tiktok.com/@1kclubsol" target="_blank" className="tiktok-cta-button" rel="noopener noreferrer">
                  <i className="fab fa-tiktok"></i> Follow on TikTok
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Total Amount Burned Section (replaces locked supply) */}
        <section id="locked-supply" className="locked-supply">
          <div className="section-content">
            <h2 className="section-title">Total Amount Burned</h2>
            <div className="locked-supply-content">
              <div className="locked-supply-card reveal-on-scroll">
                <div className="locked-supply-header">
                  <div className="locked-supply-icon">
                    <i className="fas fa-fire"></i>
                  </div>
                  <div className="locked-supply-title">
                    <h3>Total Burned</h3>
                    <p>Initial deflationary burn at launch</p>
                  </div>
                </div>

                <div className="locked-supply-value-container">
                  <p className="locked-supply-label">Cumulative Burned:</p>
                  <p className="locked-supply-amount">
                    <strong>{supplyInfo?.burned != null ? supplyInfo.burned.toLocaleString() : '400,000'}</strong> 1K
                  </p>
                  <p className="vault-balance-line">
                    Supply {supplyInfo?.currentSupply != null ? `currently ${supplyInfo.currentSupply.toLocaleString()}` : 'reduced from 1,000,000 to 600,000'}
                  </p>
                  <p className="locked-supply-highlight">40% initial burn executed</p>
                </div>

                <div className="locked-supply-benefits">
                  <div className="benefit-item">
                    <i className="fas fa-fire"></i>
                    <span>Deflationary</span>
                  </div>
                  <div className="benefit-item">
                    <i className="fas fa-balance-scale"></i>
                    <span>Reduced Supply</span>
                  </div>
                  <div className="benefit-item">
                    <i className="fas fa-chart-line"></i>
                    <span>Value Focus</span>
                  </div>
                </div>

                <p className="locked-supply-description">Transparent burn mechanism aligned with 1K tokenomics.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Tokenomics Section (moved down) */}
        <section className="content-section tokenomics-section">
          <div className="section-content">
            <h2 className="section-title">Tokenomics</h2>
            <div className="section-body">
              <div className="tokenomics-paragraph reveal-on-scroll">
                <p className="tokenomics-text">
                  Our revolutionary <strong className="highlight">5% fee structure</strong> creates unprecedented value through mathematical precision. When volume reaches <strong className="highlight">$1 million, $50,000 gets burned</strong>. At <strong className="highlight">$10 million volume, $500,000 burns</strong>, and at <strong className="highlight">$100 million, $5 million disappears</strong> forever. <strong className="highlight">No major launchpad has ever</strong> used high fees from their own token to fuel growth - we're pioneering this <strong className="highlight">industry-first approach</strong> that creates unprecedented value. With only <strong className="highlight">1 million total supply</strong> and our <strong className="highlight">immediate 40% burn</strong> reducing it to <strong className="highlight">600,000 tokens</strong>, scarcity becomes the driving force behind exponential value creation. This deflationary mechanism ensures that every transaction strengthens the ecosystem while rewarding long-term holders with increasing token value.
                </p>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* Whitepaper Modal */}
      {isWhitepaperOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true" onClick={() => setIsWhitepaperOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">1K Whitepaper Snapshot</h3>
              <button className="modal-close" aria-label="Close" onClick={() => setIsWhitepaperOpen(false)}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="modal-content">
              <p><strong>$1K isn’t just another burn token — it’s every burn token you’ve ever seen, on steroids.</strong> Every top-tier launchpad token to date has bowed to two unbreakable rules: start with 10 million+ supply and give just a 0.15–1% fee back to creators.</p>
              <p><strong>Not us. Not this time.</strong> Partnering with @buntfun, we shatter both.</p>
              <p><strong>We’re rewriting the script.</strong> With just 1 million tokens in total supply, we’ll be 1000x scarcer than the norm. $1K will move into cents, even tens-of-cents, on day one. This signals our token’s premium value and sparks FOMO immediately.</p>
              <p>We’re also implementing a <strong>5% transaction tax</strong>: initially 80% will go towards <strong>burns</strong> and 20% to <strong>marketing</strong>. Just after launch, we’re buying and burning <strong>18 SOL</strong> worth of tokens, wiping ~<strong>40%</strong> of the supply instantly, leaving only <strong>600,000</strong> tokens in circulation. This supply destruction will only compound as tokens continue to vanish with every transaction.</p>
              <p>Since the creator rewards are <strong>flexible</strong> — once <strong>$100,000</strong> is secured for marketing, the remaining 20% will be reallocated to <strong>increase the burn rate</strong> and further strengthen the liquidity pool, enhancing stability and ensuring a safer investment.</p>
              <p>If we were to hit <strong>$10 million</strong> in trading volume on day 1, <strong>$400,000</strong> worth of tokens will be destroyed, hitting our marketing goal immediately, providing $1K with the momentum it needs to thrive.</p>
              <p><strong>Our vision is clear:</strong> while most memecoins pray to even touch a penny, we’re gunning for <strong>$1,000+ per token</strong>. Scarcity will rise, demand will compound, and $1K will become the most extreme supply shock event in memecoin history. This is the crypto equivalent of the GameStop short squeeze.</p>
              <p><em>This is not a pump. This is not a trend. This is the $1K Token.</em></p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
