/* ============================================================
   AUCTION JS — 4-cell countdown timers, sidebar + filter panels,
   bidding, gallery keyboard nav, modal Escape-to-close
   ============================================================ */

/* ---------- helpers ---------- */
function pad2(n) { return (n < 10 ? '0' : '') + n; }

/* ---------- 4-cell countdown timers ----------
   Each [data-countdown] starts with data-ends-ms = duration in ms from now.
   On init we convert to absolute endsAt. Renders 4 .timer-cell elements. */
function initCountdowns() {
  const timers = document.querySelectorAll('[data-countdown]');
  if (!timers.length) return;

  const labels = {
    en: ['Days', 'Hours', 'Min', 'Sec'],
    ar: ['أيام', 'ساعات', 'دقائق', 'ثواني']
  };
  const lang = document.documentElement.getAttribute('lang') === 'ar' ? 'ar' : 'en';
  const lbl = labels[lang];

  timers.forEach(el => {
    if (!el.dataset.endsAt) {
      const dur = Number(el.dataset.endsMs || 0);
      el.dataset.endsAt = String(Date.now() + dur);
    }
    el.innerHTML = ''
      + `<div class="timer-cell"><span class="num">00</span><span class="lbl">${lbl[0]}</span></div>`
      + `<div class="timer-cell"><span class="num">00</span><span class="lbl">${lbl[1]}</span></div>`
      + `<div class="timer-cell"><span class="num">00</span><span class="lbl">${lbl[2]}</span></div>`
      + `<div class="timer-cell"><span class="num">00</span><span class="lbl">${lbl[3]}</span></div>`;
  });

  function tick() {
    timers.forEach(el => {
      const endsAt = Number(el.dataset.endsAt);
      const diff = endsAt - Date.now();
      const cells = el.querySelectorAll('.timer-cell .num');
      if (cells.length !== 4) return;

      if (diff <= 0) {
        cells.forEach(c => c.textContent = '00');
        el.classList.add('ended');
        return;
      }
      const s = Math.floor(diff / 1000);
      const d = Math.floor(s / 86400);
      const h = Math.floor((s % 86400) / 3600);
      const m = Math.floor((s % 3600) / 60);
      const sec = s % 60;
      cells[0].textContent = pad2(d);
      cells[1].textContent = pad2(h);
      cells[2].textContent = pad2(m);
      cells[3].textContent = pad2(sec);
    });
  }
  tick();
  setInterval(tick, 1000);
}

/* ---------- Right sidebar filter (auction list page) ---------- */
function initSidebarFilter() {
  const list = document.getElementById('sidebarFilters');
  if (!list) return;

  const items = list.querySelectorAll('.sidebar-filter-item');
  const cards = document.querySelectorAll('.auction-big-card[data-status]');

  items.forEach(btn => {
    btn.addEventListener('click', () => {
      items.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;

      let shown = 0;
      cards.forEach(card => {
        const match = !f || f === 'all' || card.dataset.status === f;
        card.style.display = match ? '' : 'none';
        if (match) shown++;
      });

      let empty = document.getElementById('auctionEmpty');
      const grid = document.querySelector('.auction-cards-grid');
      if (shown === 0 && grid) {
        if (!empty) {
          empty = document.createElement('div');
          empty.id = 'auctionEmpty';
          empty.style.cssText = 'grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--muted);font-size:15px;';
          empty.textContent = 'No auctions match this filter.';
          grid.appendChild(empty);
        }
        empty.style.display = '';
      } else if (empty) {
        empty.style.display = 'none';
      }
    });
  });
}

/* ---------- Auction-car page: search + condition + km filters ---------- */
function initAuctionCarFilters() {
  const search = document.getElementById('auctionCarSearch');
  const cards = document.querySelectorAll('.auction-car-grid .auc-car');
  if (!cards.length) return;

  const condBoxes = document.querySelectorAll('.condition-item input[type=checkbox]');
  const kmMin = document.getElementById('auctionMileageMin');
  const kmMax = document.getElementById('auctionMileageMax');
  const kmMinOut = document.getElementById('auctionMileageMinVal');
  const kmMaxOut = document.getElementById('auctionMileageMaxVal');
  const kmFill = document.getElementById('auctionMileageFill');

  // Pre-compute km for each card from its meta text (e.g. "200,244 km")
  cards.forEach(card => {
    const meta = card.querySelector('.auc-car-meta')?.textContent || '';
    const kmMatch = meta.match(/([\d,]+)\s*km/i);
    const km = kmMatch ? Number(kmMatch[1].replace(/,/g, '')) : 0;
    card.dataset.km = String(km);
  });

  function updateRangeFill() {
    if (!kmFill || !kmMin || !kmMax) return;
    const lo = Number(kmMin.value), hi = Number(kmMax.value);
    const max = Number(kmMin.max || 300000);
    kmFill.style.left = (lo / max * 100) + '%';
    kmFill.style.right = (100 - hi / max * 100) + '%';
  }

  function applyFilters() {
    const q = (search?.value || '').trim().toLowerCase();
    const activeConds = Array.from(condBoxes)
      .filter(b => b.checked)
      .map(b => (b.nextElementSibling?.textContent || '').trim().toLowerCase());
    const lo = Number(kmMin?.value || 0);
    const hi = Number(kmMax?.value || 999999);

    cards.forEach(card => {
      const name = (card.querySelector('.auc-car-name')?.textContent || '').toLowerCase();
      const make = (card.dataset.make || '').toLowerCase();
      const cond = (card.dataset.condition || '').toLowerCase();
      const km = Number(card.dataset.km || 0);
      const stock = (card.href || '').toLowerCase();

      const matchText = !q || name.includes(q) || make.includes(q) || stock.includes(q);
      const matchCond = activeConds.length === 0 || activeConds.includes(cond);
      const matchKm = km >= lo && km <= hi;

      card.style.display = (matchText && matchCond && matchKm) ? '' : 'none';
    });
  }

  search?.addEventListener('input', applyFilters);
  condBoxes.forEach(b => b.addEventListener('change', applyFilters));

  [kmMin, kmMax].forEach(inp => inp?.addEventListener('input', () => {
    // Prevent min from exceeding max
    if (kmMin && kmMax && Number(kmMin.value) > Number(kmMax.value)) {
      if (inp === kmMin) kmMin.value = kmMax.value;
      else kmMax.value = kmMin.value;
    }
    if (kmMinOut && kmMin) kmMinOut.textContent = Number(kmMin.value).toLocaleString();
    if (kmMaxOut && kmMax) kmMaxOut.textContent = Number(kmMax.value).toLocaleString();
    updateRangeFill();
    applyFilters();
  }));

  updateRangeFill();
}

/* ---------- Bid form (auction-car-detail page) ---------- */
function initBidForm() {
  const btn = document.getElementById('placeBidBtn');
  const input = document.getElementById('bidInput');
  const minEl = document.getElementById('bidMin');
  const currentEl = document.getElementById('currentBid');
  if (!btn || !input) return;

  btn.addEventListener('click', () => {
    const val = Number(input.value);
    const min = Number(minEl?.textContent.replace(/[^\d]/g, '') || 0);
    if (!val || val < min) {
      input.style.borderColor = 'var(--accent)';
      input.focus();
      btn.textContent = 'Bid too low';
      setTimeout(() => { btn.textContent = 'Place Bid'; input.style.borderColor = ''; }, 1500);
      return;
    }
    btn.textContent = 'Bid Placed ✓';
    btn.style.background = 'var(--green)';
    btn.disabled = true;
    if (currentEl) currentEl.textContent = 'SAR ' + val.toLocaleString();
    input.value = '';
    setTimeout(() => {
      btn.textContent = 'Place Bid';
      btn.style.background = '';
      btn.disabled = false;
    }, 2500);
  });

  input.addEventListener('keydown', e => { if (e.key === 'Enter') btn.click(); });
}

/* ---------- Keyboard handlers: Escape closes modal; arrows for gallery ---------- */
function initKeyboardHandlers() {
  document.addEventListener('keydown', e => {
    const modal = document.getElementById('inspectionModal');
    const modalOpen = modal && modal.classList.contains('open');

    if (e.key === 'Escape' && modalOpen) {
      modal.classList.remove('open');
      document.body.style.overflow = '';
      return;
    }
    if (modalOpen) return;

    const prev = document.getElementById('galleryPrev');
    const next = document.getElementById('galleryNext');
    if (!prev || !next) return;
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    if (e.key === 'ArrowLeft') prev.click();
    else if (e.key === 'ArrowRight') next.click();
  });
}

/* ---------- Init ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initCountdowns();
  initSidebarFilter();
  initAuctionCarFilters();
  initBidForm();
  initKeyboardHandlers();
});
