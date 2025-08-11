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

  const showToast = (message: string, variant: 'success' | 'error' = 'success') => {
    setCopyToast({ visible: true, message, variant });
    window.clearTimeout((showToast as any)._t);
    (showToast as any)._t = window.setTimeout(() => {
      setCopyToast((prev) => ({ ...prev, visible: false }));
    }, 1800);
  };

  const handleTwitterClick = () => {
    window.open('https://x.com/1KClubSol', '_blank');
  };

  const handleCommunityClick = () => {
    window.open('https://x.com/i/communities/1955007977682805095/', '_blank');
  };

  const handleWhitepaperClick = () => {
    // Placeholder - will add link later
    console.log('Whitepaper clicked');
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
                <h3 className="community-heading">1K+ Members and Growing!</h3>
                <p className="community-description">Join our vibrant Twitter community to stay updated on the latest 1K Club news, updates, and connect with fellow time travelers.</p>
                <div className="community-stats">
                  <div className="stat-item">
                    <span className="stat-number">1K+</span>
                    <span className="stat-label">Members</span>
                  </div>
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

        {/* Total Locked Supply Section (moved up) */}
        <section id="locked-supply" className="locked-supply">
          <div className="section-content">
            <h2 className="section-title">Total Locked Supply</h2>
            <div className="locked-supply-content">
              <a href={`https://app.streamflow.finance/token-dashboard/solana/mainnet/GRubKRCLHRnKpZSkLxgRAB16YS1EkNqtqrLgnKQmbunt?type=lock`} target="_blank" className="locked-supply-link">
                <div className="locked-supply-card reveal-on-scroll">
                  <div className="locked-supply-header">
                    <div className="locked-supply-icon">
                      <i className="fas fa-lock"></i>
                    </div>
                    <div className="locked-supply-title">
                      <h3>Treasury Vault Security</h3>
                      <p>Forever locked, forever growing</p>
                    </div>
                  </div>
                  
                  <div className="locked-supply-value-container">
                    <p className="locked-supply-label">Current Locked Supply:</p>
                    <p className="locked-supply-amount"><strong id="locked-supply-value">Loading…</strong></p>
                    <p className="vault-balance-line">Vault Balance: <span id="vault-balance">—</span> 1K</p>
                    <p className="locked-supply-highlight">A remarkable achievement in token security!</p>
                  </div>
                  
                  <div className="locked-supply-benefits">
                    <div className="benefit-item">
                      <i className="fas fa-shield-alt"></i>
                      <span>Enhanced Security</span>
                    </div>
                    <div className="benefit-item">
                      <i className="fas fa-chart-line"></i>
                      <span>Increased Value</span>
                    </div>
                    <div className="benefit-item">
                      <i className="fas fa-fire"></i>
                      <span>Reduced Supply</span>
                    </div>
                  </div>
                  
                  <p className="locked-supply-description">Tokens permanently locked in the Treasury Vault</p>
                  
                  <div className="locked-supply-note">
                    <i className="fas fa-info-circle"></i>
                    <p>Every transaction contributes to our locked supply, automatically strengthening the floor price.</p>
                  </div>
                  
                  <div className="view-details">View Detailed Analytics <i className="fas fa-external-link-alt"></i></div>
                </div>
              </a>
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

        {/* About Section */}
        <section className="content-section about-section">
          <div className="section-content">
            <h2 className="section-title">About</h2>
            <div className="section-body">
              <div className="about-content reveal-on-scroll">
                <div className="about-text">
                  <h3 className="about-subtitle">The 1K Club Experience</h3>
                  <p className="about-description">
                    Step through the TVA Time Door and join a real community with proven results. Our experienced team 
                    has built a stable foundation with committed investors and strategic partnerships, ensuring zero chance 
                    of instant collapse. We've already proven our capabilities by taking Squeeze 1.0 to 1.6 million.
                  </p>
                </div>
                <div className="about-features">
                  <div className="feature-item">
                    <h4 className="feature-title">Real Community</h4>
                    <p className="feature-description">Genuine community backing with 25 committed long-term investors</p>
                  </div>
                  <div className="feature-item">
                    <h4 className="feature-title">Proven Success</h4>
                    <p className="feature-description">Team achieved 1.6M with Squeeze 1.0 using revolutionary efficiency</p>
                  </div>
                  <div className="feature-item">
                    <h4 className="feature-title">Strategic Stability</h4>
                    <p className="feature-description">Partnership with #3 global launchpad ensures sustained growth</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
