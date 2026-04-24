/* ============================================================
   MOTORSCITY — MAIN JS
   Shared across all pages: nav, language, slider, testimonials, FAQ
   ============================================================ */

/* ---------- Language Toggle ---------- */
function applyLanguage(lang) {
  if (!I18N[lang]) return;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  localStorage.setItem('motorscity_lang', lang);

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (I18N[lang][key]) {
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = I18N[lang][key];
      } else {
        el.textContent = I18N[lang][key];
      }
    }
  });
  // update toggle label
  document.querySelectorAll('.lang-toggle .active-lang').forEach(el => {
    el.textContent = lang.toUpperCase();
  });
  document.querySelectorAll('.lang-toggle .inactive-lang').forEach(el => {
    el.textContent = lang === 'en' ? 'AR' : 'EN';
  });
}

function initLangToggle() {
  const savedLang = localStorage.getItem('motorscity_lang') || 'en';
  applyLanguage(savedLang);

  document.querySelectorAll('.lang-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const current = localStorage.getItem('motorscity_lang') || 'en';
      applyLanguage(current === 'en' ? 'ar' : 'en');
    });
  });
}

/* ---------- Mobile Nav Toggle ---------- */
function initMobileNav() {
  const toggle = document.querySelector('.menu-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.toggle('open'));
  }
}

/* ---------- Profile Menu ---------- */
function initProfileMenu() {
  const btn = document.querySelector('#profileBtn');
  const menu = document.querySelector('#profileMenu');
  if (!btn || !menu) return;

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    menu.classList.toggle('open');
  });
  document.addEventListener('click', () => menu.classList.remove('open'));
  menu.addEventListener('click', (e) => e.stopPropagation());
}

/* ---------- Hero Slider (homepage) ---------- */
function initHeroSlider() {
  const slider = document.querySelector('#heroSlider');
  if (!slider) return;

  const slides = slider.querySelectorAll('.slide');
  const dotsWrap = slider.querySelector('.slide-dots');
  const prevBtn = slider.querySelector('.slide-prev');
  const nextBtn = slider.querySelector('.slide-next');
  let current = 0;
  let auto;

  // create dots
  if (dotsWrap) {
    slides.forEach((_, i) => {
      const d = document.createElement('span');
      if (i === 0) d.classList.add('active');
      d.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(d);
    });
  }
  const dots = dotsWrap ? dotsWrap.querySelectorAll('span') : [];

  function goTo(i) {
    slides[current].classList.remove('active');
    if (dots[current]) dots[current].classList.remove('active');
    current = (i + slides.length) % slides.length;
    slides[current].classList.add('active');
    if (dots[current]) dots[current].classList.add('active');
    restart();
  }
  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }
  function restart() {
    clearInterval(auto);
    auto = setInterval(next, 6000);
  }

  prevBtn?.addEventListener('click', prev);
  nextBtn?.addEventListener('click', next);

  // keyboard support
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  });

  // touch swipe
  let sx = 0;
  slider.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  slider.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx;
    if (dx > 50) prev(); else if (dx < -50) next();
  });

  restart();
}

/* ---------- Testimonial Slider ---------- */
function initTestimonials() {
  const tm = document.querySelector('#testimonialSlider');
  if (!tm) return;
  const track = tm.querySelector('.tm-track');
  const slides = tm.querySelectorAll('.tm-slide');
  const prev = tm.querySelector('.tm-prev');
  const next = tm.querySelector('.tm-next');
  let i = 0;

  function show(idx) {
    i = (idx + slides.length) % slides.length;
    track.style.transform = `translateX(-${i * 100}%)`;
  }
  prev?.addEventListener('click', () => show(i - 1));
  next?.addEventListener('click', () => show(i + 1));
  setInterval(() => show(i + 1), 7000);
}

/* ---------- FAQ Accordion ---------- */
function initFAQ() {
  document.querySelectorAll('.faq-item').forEach(item => {
    item.querySelector('.faq-q')?.addEventListener('click', () => {
      item.classList.toggle('open');
    });
  });
}

/* ---------- Search bar category tabs ---------- */
function initSearchTabs() {
  document.querySelectorAll('.search-tabs').forEach(group => {
    group.querySelectorAll('.search-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        group.querySelectorAll('.search-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
      });
    });
  });

  // Search button → redirect to direct purchase
  document.querySelectorAll('.search-submit').forEach(btn => {
    btn.addEventListener('click', () => {
      const active = document.querySelector('.search-tabs .search-tab.active');
      const cat = active ? active.dataset.cat : 'new';
      window.location.href = `direct-purchase.html?cat=${cat}`;
    });
  });
}

/* ---------- Favorite heart toggle ---------- */
function initFavorites() {
  document.querySelectorAll('.fav').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      btn.classList.toggle('active');
      btn.innerHTML = btn.classList.contains('active')
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7-4.5-9.3-9.1C.9 8.3 3.2 4.5 7 4.5c2 0 3.5 1 5 3 1.5-2 3-3 5-3 3.8 0 6.1 3.8 4.3 7.4C19 16.5 12 21 12 21z"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>';
    });
  });
}

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initLangToggle();
  initMobileNav();
  initProfileMenu();
  initHeroSlider();
  initTestimonials();
  initFAQ();
  initSearchTabs();
  initFavorites();
});
