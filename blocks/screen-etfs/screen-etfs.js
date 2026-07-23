// Sample data for standalone/preview mode.
// In production, data comes dynamically from bridge.toolResult.
const SAMPLE_DATA = [
  { name: 'Vanguard S&P 500 ETF (VOO)', description: 'Tracks the S&P 500 Index of large-cap U.S. stocks; $983.8B in assets under management.', price: '0.03% expense ratio', category: 'Large Cap Blend Equities', issuer: 'Vanguard', asset_class: 'Equity' },
  { name: 'iShares Core S&P 500 ETF (IVV)', description: 'Core S&P 500 exposure to large-cap U.S. equities; $872.8B in assets under management.', price: '0.03% expense ratio', category: 'Large Cap Blend Equities', issuer: 'iShares', asset_class: 'Equity' },
  { name: 'SPDR S&P 500 ETF (SPY)', description: 'The original and most liquid S&P 500 tracker; $784.9B in assets and heavy daily trading volume.', price: '0.09% expense ratio', category: 'Large Cap Blend Equities', issuer: 'State Street', asset_class: 'Equity' },
  { name: 'Vanguard Total Stock Market ETF (VTI)', description: 'Broad exposure to the entire U.S. equity market; $659.3B in assets under management.', price: '0.03% expense ratio', category: 'Large Cap Blend Equities', issuer: 'Vanguard', asset_class: 'Equity' },
  { name: 'Invesco QQQ Trust Series I (QQQ)', description: 'Tracks the NASDAQ-100 Index with a tilt toward large-cap technology; $461.0B in assets under management.', price: '0.18% expense ratio', category: 'Large Cap Growth Equities', issuer: 'Invesco', asset_class: 'Equity' },
  { name: 'Vanguard FTSE Developed Markets ETF (VEA)', description: 'Exposure to developed international equity markets outside the U.S.; $224.5B in assets.', price: 'Low-cost expense ratio', category: 'Foreign Large Blend Equities', issuer: 'Vanguard', asset_class: 'Equity' },
  { name: 'Vanguard Growth ETF (VUG)', description: 'Large-cap U.S. growth stocks; $220.1B in assets under management.', price: 'Low-cost expense ratio', category: 'Large Cap Growth Equities', issuer: 'Vanguard', asset_class: 'Equity' },
  { name: 'Vanguard Value ETF (VTV)', description: 'Large-cap U.S. value stocks; $184.9B in assets under management.', price: 'Low-cost expense ratio', category: 'Large Cap Value Equities', issuer: 'Vanguard', asset_class: 'Equity' },
  { name: 'Vanguard Total Bond Market ETF (BND)', description: 'Broad exposure to U.S. investment-grade bonds; $161.1B in assets under management.', price: 'Low-cost expense ratio', category: 'Total Bond Market', issuer: 'Vanguard', asset_class: 'Bond' },
  { name: 'iShares Core U.S. Aggregate Bond ETF (AGG)', description: 'Tracks the broad U.S. investment-grade bond market; $138.3B in assets under management.', price: 'Low-cost expense ratio', category: 'Total Bond Market', issuer: 'iShares', asset_class: 'Bond' },
];

// Brand palette from BuildWidgetRequest.
const PALETTE = ['#46338a', '#2b333f'];
function getThemedCardBg(palette) {
  if (!palette || !palette[0]) return null;
  let hex = palette[0].replace('#', '');
  if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  if (hex.length !== 6) return null;
  let [r, g, b] = [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
  if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
  const lum = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
  const relLum = (rr, gg, bb) => 0.2126 * lum(rr) + 0.7152 * lum(gg) + 0.0722 * lum(bb);
  if (relLum(r, g, b) <= 0.12) return { bg: `#${hex}`, fg: '#ffffff' };
  let lo = 0, hi = 1;
  for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (relLum(Math.round(r * m), Math.round(g * m), Math.round(b * m)) > 0.12) hi = m; else lo = m; }
  const dr = Math.round(r * lo), dg = Math.round(g * lo), db = Math.round(b * lo);
  return { bg: `#${dr.toString(16).padStart(2, '0')}${dg.toString(16).padStart(2, '0')}${db.toString(16).padStart(2, '0')}`, fg: '#ffffff' };
}
const theme = getThemedCardBg(PALETTE);

const HEADER_COLORS = ['#46338a', '#2b333f', '#5b47a8', '#37426b', '#6d4fbf', '#2f3a4d'];

function initials(name) {
  const m = name && name.match(/\(([^)]+)\)/);
  if (m) return m[1];
  return (name || '').split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase();
}

export default async function decorate(block, bridge) {
  let items;

  if (bridge) {
    bridge.applyHostStyles();
    const isPreview = bridge.hostContext?.preview === true;
    if (isPreview) {
      items = SAMPLE_DATA;
    } else {
      const _result = await bridge.toolResult;
      const structuredContent = _result?.structuredContent || _result;
      // structuredContent.etfs — bare array outputSchema; key derived from actionName "screen_etfs"
      items = structuredContent?.etfs || [];
    }
  } else {
    items = SAMPLE_DATA;
  }

  block.textContent = '';
  renderItems(block, items, bridge);

  if (bridge) {
    bridge.reportSize(block.offsetWidth, block.offsetHeight);
    let resizeTimer;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => bridge.reportSize(block.offsetWidth, block.offsetHeight), 150);
    });
    ro.observe(block);
  }
}

function renderItems(block, items, bridge) {
  const wrapper = document.createElement('div');
  wrapper.className = 'etf-carousel-wrapper';

  const row = document.createElement('div');
  row.className = 'etf-carousel';

  (items || []).slice(0, 10).forEach((item, i) => {
    const card = document.createElement('div');
    card.className = 'etf-card';

    const header = document.createElement('div');
    header.className = 'etf-card-header';
    header.style.backgroundColor = HEADER_COLORS[i % HEADER_COLORS.length];

    const ticker = document.createElement('span');
    ticker.className = 'etf-ticker';
    ticker.textContent = initials(item.name);
    header.appendChild(ticker);

    if (item.issuer) {
      const iss = document.createElement('span');
      iss.className = 'etf-issuer';
      iss.textContent = item.issuer;
      header.appendChild(iss);
    }
    card.appendChild(header);

    const info = document.createElement('div');
    info.className = 'etf-info';
    info.style.cssText = `background:${theme?.bg ?? '#1a1a1a'};color:${theme?.fg ?? '#fff'}`;

    const title = document.createElement('h3');
    title.className = 'etf-name';
    title.textContent = item.name;
    info.appendChild(title);

    if (item.category) {
      const badge = document.createElement('span');
      badge.className = 'etf-badge';
      badge.textContent = item.category;
      info.appendChild(badge);
    }

    if (item.price) {
      const price = document.createElement('div');
      price.className = 'etf-price';
      price.textContent = item.price;
      info.appendChild(price);
    }

    if (item.description) {
      const desc = document.createElement('p');
      desc.className = 'etf-desc';
      desc.textContent = item.description;
      info.appendChild(desc);
    }

    const btn = document.createElement('button');
    btn.className = 'etf-cta';
    btn.type = 'button';
    btn.textContent = 'View ETF';
    if (bridge) {
      btn.addEventListener('click', () => {
        bridge.sendMessage(`Tell me more about ${item.name}`);
      });
    }
    info.appendChild(btn);

    card.appendChild(info);
    row.appendChild(card);
  });

  const fade = document.createElement('div');
  fade.className = 'etf-fade';
  fade.style.cssText = `position:absolute;top:0;right:0;height:100%;width:60px;background:linear-gradient(to right,transparent,${theme?.bg ?? '#1a1a1a'}cc);pointer-events:none;border-radius:0 10px 10px 0;`;

  const mkArrow = (dir) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `etf-arrow etf-arrow-${dir}`;
    b.setAttribute('aria-label', dir === 'left' ? 'Scroll left' : 'Scroll right');
    b.textContent = dir === 'left' ? '◀' : '▶';
    b.addEventListener('click', () => {
      const delta = (row.querySelector('.etf-card')?.offsetWidth || 210) + 16;
      row.scrollBy({ left: dir === 'left' ? -delta : delta, behavior: 'smooth' });
    });
    return b;
  };
  const leftArrow = mkArrow('left');
  const rightArrow = mkArrow('right');

  const updateArrows = () => {
    const maxScroll = row.scrollWidth - row.clientWidth - 1;
    leftArrow.style.display = row.scrollLeft <= 0 ? 'none' : 'flex';
    rightArrow.style.display = row.scrollLeft >= maxScroll ? 'none' : 'flex';
  };
  row.addEventListener('scroll', updateArrows);

  wrapper.appendChild(row);
  wrapper.appendChild(fade);
  wrapper.appendChild(leftArrow);
  wrapper.appendChild(rightArrow);
  block.appendChild(wrapper);

  requestAnimationFrame(updateArrows);
}
