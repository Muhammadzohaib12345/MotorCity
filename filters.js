/* ============================================================
   FILTERS JS — Direct Purchase page
   ============================================================ */

/* Price dual range slider */
function initDualRange(id) {
  const wrap = document.getElementById(id);
  if (!wrap) return;
  const min = wrap.querySelector('.r-min');
  const max = wrap.querySelector('.r-max');
  const minLabel = wrap.querySelector('.r-min-label');
  const maxLabel = wrap.querySelector('.r-max-label');

  function update() {
    const vMin = Number(min.value);
    const vMax = Number(max.value);
    if (vMin >= vMax) {
      if (event && event.target === min) min.value = vMax - 1;
      else max.value = vMin + 1;
    }
    if (minLabel) minLabel.textContent = Number(min.value).toLocaleString();
    if (maxLabel) maxLabel.textContent = Number(max.value).toLocaleString();
  }
  min?.addEventListener('input', update);
  max?.addEventListener('input', update);
  update();
}

/* Filter pill toggles */
function initFilterPills() {
  document.querySelectorAll('.pill-group').forEach(group => {
    const multi = group.dataset.multi === 'true';
    group.querySelectorAll('.pill').forEach(pill => {
      pill.addEventListener('click', () => {
        if (!multi) {
          group.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
        }
        pill.classList.toggle('active');
      });
    });
  });
}

/* Color swatch toggles */
function initColorSwatches() {
  document.querySelectorAll('.color-swatches').forEach(group => {
    group.querySelectorAll('.color-swatch').forEach(sw => {
      sw.addEventListener('click', () => sw.classList.toggle('active'));
    });
  });
}

/* Read ?cat=xxx query */
function applyInitialFilter() {
  const params = new URLSearchParams(location.search);
  const cat = params.get('cat');
  if (cat) {
    document.querySelectorAll(`[data-cat-value="${cat}"]`).forEach(el => {
      el.classList.add('active');
    });
  }
}

/* Client-side sort */
function initSort() {
  const sort = document.getElementById('sortSelect');
  const grid = document.getElementById('resultsGrid');
  if (!sort || !grid) return;
  sort.addEventListener('change', () => {
    const cards = Array.from(grid.children);
    const mode = sort.value;
    cards.sort((a, b) => {
      const pa = Number(a.dataset.price || 0);
      const pb = Number(b.dataset.price || 0);
      if (mode === 'price_low') return pa - pb;
      if (mode === 'price_high') return pb - pa;
      return Number(a.dataset.id || 0) - Number(b.dataset.id || 0);
    });
    cards.forEach(c => grid.appendChild(c));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initDualRange('priceRange');
  initDualRange('yearRange');
  initDualRange('mileageRange');
  initDualRange('paymentRange');
  initFilterPills();
  initColorSwatches();
  applyInitialFilter();
  initSort();
});
