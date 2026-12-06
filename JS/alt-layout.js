/* QUALITY.LOG — interactions for the alternative layout */
(function () {
  'use strict';

  /* Preloader: type out the fake test run, then slide the curtain up */
  const preloader = document.getElementById('preloader');
  const lines = document.querySelectorAll('.pre-line');
  const delays = [50, 180, 310, 440, 570]; // irregular timings for a realistic vibe

  lines.forEach(function (line, i) {
    setTimeout(function () { line.classList.add('show'); }, delays[i] || (130 * (i + 1)));
  });

  setTimeout(function () {
    preloader.classList.add('done');
    setTimeout(function () { preloader.remove(); }, 300);
  }, 1300);

  /* Reveal-on-scroll */
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(function (el) { observer.observe(el); });

  /* Glass header on scroll */
  const siteHeader = document.getElementById('siteHeader');
  function updateHeaderScroll() {
    siteHeader.classList.toggle('scrolled', window.scrollY > 40);
  }
  if (siteHeader) {
    updateHeaderScroll();
    window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  }

  /* Local time in the footer bar */
  const clock = document.getElementById('localTime');
  function tick() {
    const now = new Date();
    clock.textContent = 'LOCAL ' + now.toLocaleTimeString('en-GB');
  }
  if (clock) { tick(); setInterval(tick, 1000); }

  /* --- i18n Language Switcher --- */
  const langBtns = document.querySelectorAll('.lang-btn');
  const i18nElements = document.querySelectorAll('[data-i18n]');
  const mainContent = document.getElementById('top');
  const siteNav = document.querySelector('.site-nav');
  let isAnimating = false;

  function applyLanguage(lang) {
    if (!window.translations || !window.translations[lang]) return;

    // Update elements
    i18nElements.forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (window.translations[lang][key]) {
        el.innerHTML = window.translations[lang][key];
      }
    });

    // Update active button state
    langBtns.forEach(btn => {
      if (btn.getAttribute('data-lang') === lang) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Save preference
    localStorage.setItem('flog_lang', lang);
  }

  function setLanguageWithAnimation(lang) {
    const currentLang = localStorage.getItem('flog_lang') || 'en';
    if (currentLang === lang || isAnimating) return;
    
    isAnimating = true;
    
    // Add transition and fade out to the whole main content and nav
    mainContent.classList.add('i18n-transition', 'i18n-fade-out');
    if (siteNav) siteNav.classList.add('i18n-transition', 'i18n-fade-out');

    // Wait for fade out to complete (400ms)
    setTimeout(() => {
      applyLanguage(lang);
      
      // Remove fade out to trigger fade in
      mainContent.classList.remove('i18n-fade-out');
      if (siteNav) siteNav.classList.remove('i18n-fade-out');

      // Cleanup transition class after fade in completes
      setTimeout(() => {
        mainContent.classList.remove('i18n-transition');
        if (siteNav) siteNav.classList.remove('i18n-transition');
        isAnimating = false;
      }, 400);

    }, 400);
  }

  // Bind click events
  langBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const lang = btn.getAttribute('data-lang');
      setLanguageWithAnimation(lang);
    });
  });

  // Load initial language (without animation)
  const savedLang = localStorage.getItem('flog_lang') || 'en';
  applyLanguage(savedLang);

  /* --- Sidebar + nav: highlight the section in view --- */
  const navLinks = document.querySelectorAll('.side-btn[href^="#"], .site-nav a');
  const sectionIds = ['top', 'about', 'skills', 'work', 'contact'];
  function updateActiveSection() {
    let current = 'top';
    sectionIds.forEach(function (id) {
      const el = id === 'top' ? null : document.getElementById(id);
      if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) current = id;
    });
    navLinks.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }
  updateActiveSection();
  window.addEventListener('scroll', updateActiveSection, { passive: true });

  /* --- Light / dark theme --- */
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('flog_theme', next); } catch (e) {}
    });
  }

  /* --- Accent color picker --- */
  const accentBtn = document.getElementById('accentBtn');
  const accentMenu = document.getElementById('accentMenu');
  const swatches = document.querySelectorAll('.swatch');
  function markSwatch() {
    const cur = document.documentElement.getAttribute('data-accent') || 'orange';
    swatches.forEach(function (b) { b.classList.toggle('active', b.dataset.accent === cur); });
  }
  if (accentBtn && accentMenu) {
    markSwatch();
    accentBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      const open = accentMenu.classList.toggle('open');
      accentBtn.setAttribute('aria-expanded', open);
    });
    swatches.forEach(function (b) {
      b.addEventListener('click', function () {
        document.documentElement.setAttribute('data-accent', b.dataset.accent);
        try { localStorage.setItem('flog_accent', b.dataset.accent); } catch (e) {}
        markSwatch();
      });
    });
    document.addEventListener('click', function (e) {
      if (!accentMenu.contains(e.target)) { accentMenu.classList.remove('open'); accentBtn.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* --- Scroll progress bar --- */
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const progress = document.createElement('div');
    progress.className = 'scroll-progress';
    document.body.appendChild(progress);
    function updateProgress() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
    }
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
  }

})();
