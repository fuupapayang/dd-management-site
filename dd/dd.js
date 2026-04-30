/**
 * D&D Management — KOKUYO-style Animation Engine
 * Hero carousel + step-in animations + revenue counter
 */
(function () {
  'use strict';

  const body = document.body;
  const toggleOn = document.getElementById('toggle-on');
  const toggleOff = document.getElementById('toggle-off');
  let motionEnabled = true;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) disableMotion();
  toggleOn?.addEventListener('click', enableMotion);
  toggleOff?.addEventListener('click', disableMotion);

  function enableMotion() {
    motionEnabled = true;
    body.classList.remove('no-motion');
    toggleOn?.classList.add('active');
    toggleOff?.classList.remove('active');
    observeStepIns();
    heroCarousel.start();
  }
  function disableMotion() {
    motionEnabled = false;
    body.classList.add('no-motion');
    toggleOff?.classList.add('active');
    toggleOn?.classList.remove('active');
    heroCarousel.stop();
  }

  // ===== HERO CAROUSEL =====
  const heroCarousel = (() => {
    const slides = document.querySelectorAll('.hero-slide');
    const pageDisplay = document.getElementById('hero-page-current');
    const progressBar = document.getElementById('hero-progress-bar');
    const prevBtn = document.getElementById('hero-prev');
    const nextBtn = document.getElementById('hero-next');

    const DURATION = 7000;
    const TRANSITION = 1200;
    let current = 0, autoTimer = null, progTimer = null, progStart = 0, transitioning = false;

    function init() {
      if (!slides.length) return;
      slides.forEach(s => { if (s.dataset.bg && s.dataset.bg !== 'transparent') s.style.background = s.dataset.bg; });
      activate(0, false);
      prevBtn?.addEventListener('click', () => go('prev'));
      nextBtn?.addEventListener('click', () => go('next'));
      start();
    }

    function activate(idx, anim = true) {
      if (transitioning && anim) return;
      const prev = current;
      current = idx;
      if (pageDisplay) pageDisplay.textContent = current + 1;

      if (!anim) {
        slides.forEach((s, i) => { s.classList.remove('active', 'exiting'); if (i === current) s.classList.add('active'); });
        startProgress();
        return;
      }
      transitioning = true;
      slides[prev].classList.remove('active');
      slides[prev].classList.add('exiting');
      slides[current].classList.add('active');
      setTimeout(() => { slides[prev].classList.remove('exiting'); transitioning = false; startProgress(); }, TRANSITION);
    }

    function go(dir) {
      if (transitioning) return;
      resetProgress();
      activate(dir === 'next' ? (current + 1) % slides.length : (current - 1 + slides.length) % slides.length, true);
    }

    function startProgress() {
      resetProgress();
      if (!motionEnabled) return;
      progStart = Date.now();
      progTimer = requestAnimationFrame(updateProg);
      autoTimer = setTimeout(() => go('next'), DURATION);
    }
    function updateProg() {
      if (!progressBar) return;
      const pct = Math.min(((Date.now() - progStart) / DURATION) * 100, 100);
      progressBar.style.width = pct + '%';
      if (pct < 100) progTimer = requestAnimationFrame(updateProg);
    }
    function resetProgress() {
      clearTimeout(autoTimer);
      cancelAnimationFrame(progTimer);
      if (progressBar) progressBar.style.width = '0%';
    }
    function start() { startProgress(); }
    function stop() { resetProgress(); }

    init();
    return { start, stop };
  })();

  // ===== STEP-IN =====
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('step-in-active'); observer.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

  function observeStepIns() {
    document.querySelectorAll('.step-in-prepared:not(.step-in-active)').forEach(el => observer.observe(el));
  }
  observeStepIns();

  // ===== HEADER SCROLL =====
  const header = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    header.style.boxShadow = window.scrollY > 100 ? '0 2px 20px rgba(0,0,0,0.15)' : 'none';
  }, { passive: true });

  // ===== COLORTIP STAGGER =====
  document.querySelectorAll('.card-colortip').forEach(tip => {
    tip.querySelectorAll('span').forEach((s, i) => { s.style.transitionDelay = `${i * 0.05}s`; });
  });

  // ===== REVENUE COUNTER =====
  const revenueEl = document.getElementById('revenue-counter');
  if (revenueEl) {
    const target = parseInt(revenueEl.textContent);
    let counted = false;
    const countObserver = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting && !counted) {
          counted = true;
          let start = 0;
          const duration = 2000;
          const startTime = Date.now();
          function tick() {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            revenueEl.textContent = Math.round(eased * target);
            if (progress < 1) requestAnimationFrame(tick);
          }
          tick();
          countObserver.unobserve(e.target);
        }
      });
    }, { threshold: 0.3 });
    countObserver.observe(revenueEl);
  }
})();
