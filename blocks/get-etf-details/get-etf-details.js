// Sample data for standalone/preview mode.
// In production, data comes dynamically from bridge.toolResult.
const SAMPLE_DATA = {
  name: 'Vanguard S&P 500 ETF (VOO)',
  description: 'Tracks the S&P 500 Index of large-cap U.S. stocks; $983.8B in assets under management.',
  price: '0.03% expense ratio',
  category: 'Large Cap Blend Equities',
  issuer: 'Vanguard',
  asset_class: 'Equity',
};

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
  let lo = 0; let hi = 1;
  for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (relLum(Math.round(r * m), Math.round(g * m), Math.round(b * m)) > 0.12) hi = m; else lo = m; }
  const dr = Math.round(r * lo); const dg = Math.round(g * lo); const db = Math.round(b * lo);
  return { bg: `#${dr.toString(16).padStart(2, '0')}${dg.toString(16).padStart(2, '0')}${db.toString(16).padStart(2, '0')}`, fg: '#ffffff' };
}
const theme = getThemedCardBg(PALETTE);
const BANNER = PALETTE[0] || '#46338a';
const CTA_BG = PALETTE[1] || '#2b333f';

function ctaTextColor(hex) {
  let h = (hex || '').replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  if (h.length !== 6) return '#ffffff';
  const r = parseInt(h.slice(0, 2), 16); const g = parseInt(h.slice(2, 4), 16); const b = parseInt(h.slice(4, 6), 16);
  const l = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return l > 0.6 ? '#1a1a1a' : '#ffffff';
}

export default async function decorate(block, bridge) {
  let item;

  if (bridge) {
    bridge.applyHostStyles();
    const isPreview = bridge.hostContext?.preview === true;
    if (isPreview) {
      item = SAMPLE_DATA;
    } else {
      // Detail concept — structuredContent IS the item (flat). No wrapper key.
      const _result = await bridge.toolResult;
      item = (_result?.structuredContent || _result) || {};
    }
  } else {
    item = SAMPLE_DATA;
  }

  block.textContent = '';
  renderDetail(block, item, bridge);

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

function renderDetail(block, item, bridge) {
  const card = document.createElement('div');
  card.className = 'etf-card';

  const banner = document.createElement('div');
  banner.className = 'etf-banner';
  banner.style.background = BANNER;
  const symbol = document.createElement('span');
  symbol.className = 'etf-banner-symbol';
  const match = (item.name || '').match(/\(([^)]+)\)\s*$/);
  symbol.textContent = match ? match[1] : (item.symbol || 'ETF');
  banner.appendChild(symbol);
  card.appendChild(banner);

  const content = document.createElement('div');
  content.className = 'etf-content';
  content.style.cssText = `background:${theme?.bg ?? '#1a1a1a'};color:${theme?.fg ?? '#fff'}`;

  const title = document.createElement('h3');
  title.className = 'etf-name';
  title.textContent = item.name || '';
  content.appendChild(title);

  const labels = document.createElement('div');
  labels.className = 'etf-labels';
  if (item.issuer) {
    const issuer = document.createElement('span');
    issuer.className = 'etf-issuer';
    issuer.textContent = item.issuer;
    labels.appendChild(issuer);
  }
  if (item.category) {
    const cat = document.createElement('span');
    cat.className = 'etf-category';
    cat.textContent = item.category;
    labels.appendChild(cat);
  }
  content.appendChild(labels);

  if (item.price) {
    const price = document.createElement('div');
    price.className = 'etf-price';
    price.textContent = item.price;
    content.appendChild(price);
  }

  if (item.description) {
    const desc = document.createElement('p');
    desc.className = 'etf-desc';
    desc.textContent = item.description;
    content.appendChild(desc);
  }

  const btn = document.createElement('button');
  btn.className = 'etf-cta';
  btn.type = 'button';
  btn.textContent = 'View Full Profile';
  btn.style.cssText = `background:${CTA_BG};color:${ctaTextColor(CTA_BG)}`;
  if (bridge) {
    btn.addEventListener('click', () => {
      bridge.sendMessage(`Tell me more about ${item.name || 'this ETF'}`);
    });
  }
  content.appendChild(btn);

  card.appendChild(content);
  block.appendChild(card);
}
