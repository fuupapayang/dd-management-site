/**
 * KOKUYO-style Animation Engine
 * - Hero carousel with clip-path inset reveal transitions
 * - Intersection Observer step-in animations
 * - Motion toggle (accessibility)
 * - News tab switching
 */

(function () {
  'use strict';

  // ===== MOTION TOGGLE =====
  const body = document.body;
  const toggleOn = document.getElementById('toggle-on');
  const toggleOff = document.getElementById('toggle-off');
  let motionEnabled = true;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    disableMotion();
  }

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

  // ===== HERO CAROUSEL (clip-path inset reveal) =====
  const heroCarousel = (() => {
    const slides = document.querySelectorAll('.hero-slide');
    const pageDisplay = document.getElementById('hero-page-current');
    const progressBar = document.getElementById('hero-progress-bar');
    const prevBtn = document.getElementById('hero-prev');
    const nextBtn = document.getElementById('hero-next');

    const SLIDE_DURATION = 6000; // ms per slide
    const TRANSITION_DURATION = 1200; // must match CSS transition
    let currentIndex = 0;
    let autoplayTimer = null;
    let progressTimer = null;
    let progressStart = 0;
    let isTransitioning = false;

    function init() {
      if (slides.length === 0) return;

      // Set background colors from data-bg
      slides.forEach((slide) => {
        const bg = slide.dataset.bg;
        if (bg) slide.style.background = bg;
      });

      // Activate first slide
      activateSlide(0, false);

      // Nav buttons
      prevBtn?.addEventListener('click', () => goTo('prev'));
      nextBtn?.addEventListener('click', () => goTo('next'));

      // Start autoplay
      start();
    }

    function activateSlide(index, animate = true) {
      if (isTransitioning && animate) return;

      const prevIndex = currentIndex;
      currentIndex = index;

      // Update pagination
      if (pageDisplay) pageDisplay.textContent = currentIndex + 1;

      if (!animate) {
        // Initial load — no animation
        slides.forEach((s, i) => {
          s.classList.remove('active', 'exiting');
          if (i === currentIndex) s.classList.add('active');
        });
        startProgress();
        return;
      }

      isTransitioning = true;

      // Current slide becomes "exiting" (stays visible behind)
      slides[prevIndex].classList.remove('active');
      slides[prevIndex].classList.add('exiting');

      // New slide becomes active (clip-path reveals from top)
      slides[currentIndex].classList.add('active');

      // After transition completes
      setTimeout(() => {
        slides[prevIndex].classList.remove('exiting');
        isTransitioning = false;
        startProgress();
      }, TRANSITION_DURATION);
    }

    function goTo(direction) {
      if (isTransitioning) return;

      resetProgress();

      let nextIndex;
      if (direction === 'next') {
        nextIndex = (currentIndex + 1) % slides.length;
      } else {
        nextIndex = (currentIndex - 1 + slides.length) % slides.length;
      }

      activateSlide(nextIndex, true);
    }

    function startProgress() {
      resetProgress();
      if (!motionEnabled) return;

      progressStart = Date.now();
      progressTimer = requestAnimationFrame(updateProgress);

      autoplayTimer = setTimeout(() => {
        goTo('next');
      }, SLIDE_DURATION);
    }

    function updateProgress() {
      if (!progressBar) return;
      const elapsed = Date.now() - progressStart;
      const pct = Math.min((elapsed / SLIDE_DURATION) * 100, 100);
      progressBar.style.width = pct + '%';

      if (pct < 100) {
        progressTimer = requestAnimationFrame(updateProgress);
      }
    }

    function resetProgress() {
      clearTimeout(autoplayTimer);
      cancelAnimationFrame(progressTimer);
      if (progressBar) progressBar.style.width = '0%';
    }

    function start() {
      startProgress();
    }

    function stop() {
      resetProgress();
    }

    // Initialize
    init();

    return { start, stop };
  })();

  // ===== INTERSECTION OBSERVER: STEP-IN ANIMATIONS =====
  const stepInObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('step-in-active');
          stepInObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px',
    }
  );

  function observeStepIns() {
    document.querySelectorAll('.step-in-prepared:not(.step-in-active)').forEach((el) => {
      stepInObserver.observe(el);
    });
  }

  observeStepIns();

  // ===== NEWS TABS =====
  const newsTabs = document.querySelectorAll('.news-tab');
  newsTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      newsTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
    });
  });

  // ===== HEADER SCROLL EFFECT =====
  const header = document.querySelector('.site-header');
  window.addEventListener(
    'scroll',
    () => {
      if (window.scrollY > 100) {
        header.style.boxShadow = '0 2px 20px rgba(0,0,0,0.08)';
      } else {
        header.style.boxShadow = 'none';
      }
    },
    { passive: true }
  );

  // ===== STAGGER COLORTIP ANIMATION =====
  document.querySelectorAll('.card-colortip').forEach((tip) => {
    const spans = tip.querySelectorAll('span');
    spans.forEach((span, i) => {
      span.style.transitionDelay = `${i * 0.05}s`;
    });
  });
})();
