// Sample data for standalone/preview mode.
// In production, data comes dynamically from bridge.toolResult.
const SAMPLE_DATA = [
  { name: 'Vanguard S&P 500 ETF (VOO)', description: 'Tracks the S&P 500 Index of large-cap U.S. stocks; $983.8B in assets under management.', price: '0.03% expense ratio', category: 'Large Cap Blend Equities', issuer: 'Vanguard', asset_class: 'Equity' },
  { name: 'iShares Core S&P 500 ETF (IVV)', description: 'Core S&P 500 exposure to large-cap U.S. equities; $872.8B in assets under management.', price: '0.03% expense ratio', category: 'Large Cap Blend Equities', issuer: 'iShares', asset_class: 'Equity' },
  { name: 'SPDR S&P 500 ETF (SPY)', description: 'The original and most liquid S&P 500 tracker; $784.9B in assets and heavy daily trading volume.', price: '0.09% expense ratio', category: 'Large Cap Blend Equities', issuer: 'State Street', asset_class: 'Equity' },
  { name: 'Invesco QQQ Trust Series I (QQQ)', description: 'Tracks the NASDAQ-100 Index with a tilt toward large-cap technology; $461.0B in assets under management.', price: '0.18% expense ratio', category: 'Large Cap Growth Equities', issuer: 'Invesco', asset_class: 'Equity' },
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

// Extract a short ticker label (text inside parentheses) or fall back to the symbol/name.
function shortLabel(row) {
  if (row.symbol) return row.symbol;
  const m = (row.name || '').match(/\(([^)]+)\)/);
  if (m) return m[1];
  return row.name || '—';
}

// Pull AUM out of the description if there is no explicit field.
function deriveAum(row) {
  if (row.aum) return row.aum;
  const m = (row.description || '').match(/\$[\d.]+[BMT]?/);
  return m ? m[0] : '—';
}

function deriveExpense(row) {
  if (row.expense_ratio) return row.expense_ratio;
  return row.price || '—';
}

// Build the metric rows shown down the left column.
const METRICS = [
  { label: 'Expense Ratio', get: (r) => deriveExpense(r) },
  { label: 'AUM', get: (r) => deriveAum(r) },
  { label: 'YTD Return', get: (r) => r.ytd_return || '—' },
  { label: 'Category', get: (r) => r.category || '—' },
  { label: 'Issuer', get: (r) => r.issuer || '—' },
  { label: 'Asset Class', get: (r) => r.asset_class || '—' },
];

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
      items = structuredContent?.comparison || [];
    }
  } else {
    items = SAMPLE_DATA;
  }

  block.textContent = '';
  renderComparison(block, items, bridge);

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

function renderComparison(block, items, bridge) {
  const wrap = document.createElement('div');
  wrap.className = 'compare-etfs-wrap';

  if (!items || items.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'compare-etfs-empty';
    empty.textContent = 'No ETFs to compare yet.';
    wrap.appendChild(empty);
    block.appendChild(wrap);
    return;
  }

  const scroll = document.createElement('div');
  scroll.className = 'compare-etfs-scroll';

  const table = document.createElement('table');
  table.className = 'compare-etfs-table';

  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  const corner = document.createElement('th');
  corner.className = 'compare-etfs-corner';
  corner.textContent = 'Metric';
  corner.style.cssText = `background:${theme?.bg ?? '#1a1a1a'};color:${theme?.fg ?? '#fff'};`;
  headRow.appendChild(corner);

  items.forEach((row) => {
    const th = document.createElement('th');
    th.textContent = shortLabel(row);
    th.style.cssText = `background:${theme?.bg ?? '#1a1a1a'};color:${theme?.fg ?? '#fff'};`;
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  METRICS.forEach((metric) => {
    const tr = document.createElement('tr');
    const labelCell = document.createElement('th');
    labelCell.className = 'compare-etfs-metric';
    labelCell.textContent = metric.label;
    tr.appendChild(labelCell);
    items.forEach((row) => {
      const td = document.createElement('td');
      td.textContent = metric.get(row);
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);

  scroll.appendChild(table);
  wrap.appendChild(scroll);

  const cta = document.createElement('button');
  cta.className = 'compare-etfs-cta';
  cta.type = 'button';
  cta.textContent = 'Run Comparison';
  if (bridge) {
    cta.addEventListener('click', () => {
      const labels = items.map((r) => shortLabel(r)).join(', ');
      bridge.sendMessage(`Compare these ETFs in more detail: ${labels}`);
    });
  }
  wrap.appendChild(cta);

  block.appendChild(wrap);
}
