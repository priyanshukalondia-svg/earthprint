/*!
 * EarthPrint — main.js
 * Animation & Interaction Layer
 * GSAP 3 + ScrollTrigger + Lenis
 */

(function () {
  'use strict';

  /* ============================================================
     REDUCED MOTION CHECK
  ============================================================ */
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================================
     GSAP REGISTRATION
  ============================================================ */
  gsap.registerPlugin(ScrollTrigger);

  /* ============================================================
     LENIS SMOOTH SCROLL
  ============================================================ */
  let lenis;
  if (!prefersReduced) {
    lenis = new Lenis({
      lerp: 0.08,
      smooth: true,
      direction: 'vertical',
    });

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  /* ============================================================
     CUSTOM CURSOR
  ============================================================ */
  const cursor = document.getElementById('cursor');
  const cursorText = document.getElementById('cursorText');

  if (!prefersReduced && cursor) {
    let cursorX = 0, cursorY = 0;
    let targetX = 0, targetY = 0;

    document.addEventListener('mousemove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
    });

    function animateCursor() {
      cursorX += (targetX - cursorX) * 0.12;
      cursorY += (targetY - cursorY) * 0.12;
      cursor.style.left = cursorX + 'px';
      cursor.style.top = cursorY + 'px';
      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover states
    const ctaEls = document.querySelectorAll('.cta-link, .nav__cta, .pricing__cta, .stories__btn');
    ctaEls.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('cursor--large');
        cursorText.textContent = '';
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('cursor--large', 'cursor--text-visible');
        cursorText.textContent = '';
      });
    });

    const imageEls = document.querySelectorAll('.feat-card, .feat-hero, .hero');
    imageEls.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('cursor--large', 'cursor--text-visible');
        cursorText.textContent = 'Explore';
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('cursor--large', 'cursor--text-visible');
        cursorText.textContent = '';
      });
    });
  }

  /* ============================================================
     WORD SPLITTER — split headline spans into words
  ============================================================ */
  function splitWords(container) {
    const lines = container.querySelectorAll('[data-split]');
    lines.forEach(line => {
      const text = line.textContent;
      const words = text.split(' ');
      line.innerHTML = words
        .map(w => `<span class="word-wrap"><span class="word">${w}</span></span>`)
        .join(' ');
    });
  }

  /* ============================================================
     PAGE LOAD SEQUENCE
  ============================================================ */
  function runPageLoad() {
    const overlay = document.getElementById('pageOverlay');
    const overlayLogo = overlay.querySelector('.overlay-logo');
    const heroEyebrow = document.getElementById('heroEyebrow');
    const heroBody = document.getElementById('heroBody');
    const heroCta = document.getElementById('heroCta');
    const heroSub = document.getElementById('heroSub');
    const heroStats = document.getElementById('heroStats');

    // Split hero headline words for stagger
    const heroHeadline = document.getElementById('heroHeadline');
    if (heroHeadline) splitWords(heroHeadline);
    const heroWords = heroHeadline ? heroHeadline.querySelectorAll('.word') : [];

    if (prefersReduced) {
      // Just show everything immediately
      overlay.style.display = 'none';
      if (heroEyebrow) heroEyebrow.style.opacity = 1;
      if (heroBody) heroBody.style.opacity = 1;
      if (heroCta) heroCta.style.opacity = 1;
      if (heroSub) heroSub.style.opacity = 1;
      if (heroStats) heroStats.style.opacity = 1;
      return;
    }

    const tl = gsap.timeline();

    // 0.0s — overlay visible
    tl.set(overlay, { opacity: 1 })

      // 0.2s — logo fades in
      .to(overlayLogo, {
        opacity: 1, duration: 0.4, ease: 'power2.out', delay: 0.2
      })

      // 0.6s — overlay wipes up
      .to(overlay, {
        yPercent: -100,
        duration: 0.7,
        ease: 'power3.inOut',
        delay: 0.3,
      })

      // 0.9s — eyebrow fades in
      .to(heroEyebrow, {
        opacity: 1, y: 0, duration: 0.6, ease: 'power3.out'
      }, '-=0.1')

      // 1.0s — headline words stagger
      .from(heroWords, {
        opacity: 0, y: 30,
        duration: 0.8,
        stagger: 0.07,
        ease: 'power3.out'
      }, '-=0.3')

      // 1.5s — body + CTA fade in
      .to([heroBody, heroCta, heroSub], {
        opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08
      }, '-=0.2')

      // 1.8s — stat cards slide in
      .to(heroStats, {
        opacity: 1, x: 0, duration: 0.7, ease: 'power3.out'
      }, '-=0.4');

    // Set initial states for hero body / cta
    gsap.set([heroBody, heroCta, heroSub], { opacity: 0, y: 20 });
    gsap.set(heroStats, { opacity: 0, x: 30 });
    gsap.set(heroEyebrow, { opacity: 0, y: 10 });
  }

  /* ============================================================
     NAVIGATION — scroll-aware blur
  ============================================================ */
  function initNav() {
    const nav = document.getElementById('mainNav');
    if (!nav) return;

    let lastScroll = 0;
    const threshold = 100;

    function onScroll() {
      const sy = window.scrollY;
      if (sy > threshold) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
      lastScroll = sy;
    }

    if (lenis) {
      lenis.on('scroll', ({ scroll }) => {
        if (scroll > threshold) nav.classList.add('scrolled');
        else nav.classList.remove('scrolled');
      });
    } else {
      window.addEventListener('scroll', onScroll, { passive: true });
    }
  }

  /* ============================================================
     MOBILE MENU
  ============================================================ */
  function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const menu = document.getElementById('mobileMenu');
    const closeBtn = document.getElementById('menuClose');
    const closeLinks = menu ? menu.querySelectorAll('[data-close-menu]') : [];

    if (!hamburger || !menu) return;

    function openMenu() {
      menu.classList.add('is-open');
      hamburger.setAttribute('aria-expanded', 'true');
      if (lenis) lenis.stop();
    }
    function closeMenu() {
      menu.classList.remove('is-open');
      hamburger.setAttribute('aria-expanded', 'false');
      if (lenis) lenis.start();
    }

    hamburger.addEventListener('click', openMenu);
    closeBtn.addEventListener('click', closeMenu);
    closeLinks.forEach(link => link.addEventListener('click', closeMenu));

    // ESC key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) closeMenu();
    });
  }

  /* ============================================================
     SECTION REVEAL ANIMATIONS (ScrollTrigger)
  ============================================================ */
  function initRevealAnimations() {
    if (prefersReduced) return;

    // Generic reveal blocks
    const revealEls = document.querySelectorAll('.reveal-block');
    revealEls.forEach(el => {
      gsap.fromTo(el,
        { opacity: 0, y: 40 },
        {
          opacity: 1, y: 0,
          duration: 1.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none',
          }
        }
      );
    });
  }

  /* ============================================================
     HEADLINE SCROLL STAGGER
  ============================================================ */
  function initHeadlineAnimations() {
    if (prefersReduced) return;

    // Manifesto
    const manifestoHeadline = document.querySelector('.manifesto__headline');
    if (manifestoHeadline) {
      splitWords(manifestoHeadline);
      const words = manifestoHeadline.querySelectorAll('.word');
      gsap.from(words, {
        opacity: 0, y: 30,
        duration: 0.8,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: manifestoHeadline,
          start: 'top 80%',
        }
      });
    }

    // Problem headline
    const problemHeadline = document.querySelector('.problem__headline');
    if (problemHeadline) {
      splitWords(problemHeadline);
      const words = problemHeadline.querySelectorAll('.word');
      gsap.from(words, {
        opacity: 0, y: 28,
        duration: 0.8,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: { trigger: problemHeadline, start: 'top 80%' }
      });
    }

    // How It Works headline
    const hiwHeadline = document.querySelector('.how-it-works__headline');
    if (hiwHeadline) {
      splitWords(hiwHeadline);
      const words = hiwHeadline.querySelectorAll('.word');
      gsap.from(words, {
        opacity: 0, y: 28,
        duration: 0.8,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: { trigger: hiwHeadline, start: 'top 80%' }
      });
    }

    // Step band headlines
    document.querySelectorAll('.step-band__headline').forEach(el => {
      gsap.from(el, {
        opacity: 0, x: -20,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 82%' }
      });
    });

    // Features headline
    const featHeadline = document.querySelector('.features__headline');
    if (featHeadline) {
      splitWords(featHeadline);
      const words = featHeadline.querySelectorAll('.word');
      gsap.from(words, {
        opacity: 0, y: 28,
        duration: 0.8,
        stagger: 0.05,
        ease: 'power3.out',
        scrollTrigger: { trigger: featHeadline, start: 'top 80%' }
      });
    }

    // Pricing headline
    const pricingHeadline = document.querySelector('.pricing__headline');
    if (pricingHeadline) {
      splitWords(pricingHeadline);
      const words = pricingHeadline.querySelectorAll('.word');
      gsap.from(words, {
        opacity: 0, y: 28,
        duration: 0.8,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: { trigger: pricingHeadline, start: 'top 80%' }
      });
    }

    // FAQ headline
    const faqHeadline = document.querySelector('.faq__headline');
    if (faqHeadline) {
      splitWords(faqHeadline);
      const words = faqHeadline.querySelectorAll('.word');
      gsap.from(words, {
        opacity: 0, y: 28,
        duration: 0.8,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: { trigger: faqHeadline, start: 'top 80%' }
      });
    }

    // Final CTA headline
    const ctaHeadline = document.querySelector('.final-cta__headline');
    if (ctaHeadline) {
      splitWords(ctaHeadline);
      const words = ctaHeadline.querySelectorAll('.word');
      gsap.from(words, {
        opacity: 0, y: 28,
        duration: 0.8,
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: { trigger: ctaHeadline, start: 'top 80%' }
      });
    }
  }

  /* ============================================================
     PARALLAX IMAGES
  ============================================================ */
  function initParallax() {
    if (prefersReduced) return;

    const heroBg = document.getElementById('heroBg');
    if (heroBg) {
      gsap.to(heroBg, {
        y: -80,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        }
      });
    }

    const ctaBg = document.getElementById('ctaBg');
    if (ctaBg) {
      gsap.to(ctaBg, {
        y: -60,
        ease: 'none',
        scrollTrigger: {
          trigger: '.final-cta',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        }
      });
    }

    const footerBg = document.getElementById('footerBg');
    if (footerBg) {
      gsap.to(footerBg, {
        y: -50,
        ease: 'none',
        scrollTrigger: {
          trigger: '.footer',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        }
      });
    }
  }

  /* ============================================================
     STAT BAR ANIMATION
  ============================================================ */
  function initStatBars() {
    const fills = document.querySelectorAll('.stat-item__fill');
    fills.forEach(fill => {
      ScrollTrigger.create({
        trigger: fill,
        start: 'top 90%',
        onEnter: () => fill.classList.add('animated'),
        once: true,
      });
    });
  }

  /* ============================================================
     NUMBER COUNTER — rAF based
  ============================================================ */
  function animateCounterEl(el) {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const duration = 2000;
    const start = performance.now();

    // power2.out easing
    function easeOut(t) { return 1 - (1 - t) * (1 - t); }

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOut(progress);
      const current = target * eased;

      // Format number
      let display;
      if (target >= 10000) {
        display = Math.round(current).toLocaleString();
      } else if (Number.isInteger(target)) {
        display = Math.round(current);
      } else {
        display = current.toFixed(1);
      }

      el.textContent = display + suffix;

      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function initCounters() {
    const counterEls = document.querySelectorAll('[data-count]');
    counterEls.forEach(el => {
      const suffix = el.dataset.suffix || '';
      el.textContent = '0' + suffix;

      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          if (!prefersReduced) {
            animateCounterEl(el);
          } else {
            const target = parseFloat(el.dataset.count);
            const suffix = el.dataset.suffix || '';
            if (target >= 10000) {
              el.textContent = Math.round(target).toLocaleString() + suffix;
            } else if (Number.isInteger(target)) {
              el.textContent = target + suffix;
            } else {
              el.textContent = target.toFixed(1) + suffix;
            }
          }
        }
      });
    });
  }

  /* ============================================================
     TESTIMONIAL CAROUSEL
  ============================================================ */
  function initCarousel() {
    const testimonials = document.querySelectorAll('.testimonial');
    const counterEl = document.getElementById('storiesCounter');
    const prevBtn = document.getElementById('storyPrev');
    const nextBtn = document.getElementById('storyNext');
    if (!testimonials.length) return;

    let current = 0;
    const total = testimonials.length;

    function goTo(index) {
      testimonials[current].classList.remove('is-active');
      current = (index + total) % total;
      testimonials[current].classList.add('is-active');
      if (counterEl) {
        counterEl.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));

    // Keyboard support
    document.addEventListener('keydown', (e) => {
      if (document.activeElement === prevBtn || document.activeElement === nextBtn) {
        if (e.key === 'ArrowLeft') goTo(current - 1);
        if (e.key === 'ArrowRight') goTo(current + 1);
      }
    });
  }

  /* ============================================================
     FAQ ACCORDION
  ============================================================ */
  function initFAQ() {
    const items = document.querySelectorAll('.faq-item');
    items.forEach(item => {
      const btn = item.querySelector('.faq-item__q');
      if (!btn) return;

      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');

        // Close all
        items.forEach(i => {
          i.classList.remove('is-open');
          i.querySelector('.faq-item__q').setAttribute('aria-expanded', 'false');
        });

        // Open clicked (toggle)
        if (!isOpen) {
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ============================================================
     DATA CARD STAGGER (problem section)
  ============================================================ */
  function initDataCards() {
    if (prefersReduced) return;
    const cards = document.querySelectorAll('.data-card');
    cards.forEach((card, i) => {
      gsap.fromTo(card,
        { opacity: 0, y: 30 },
        {
          opacity: 1, y: 0,
          duration: 1.0,
          ease: 'power3.out',
          delay: i * 0.12,
          scrollTrigger: {
            trigger: card,
            start: 'top 88%',
          }
        }
      );
    });
  }

  /* ============================================================
     SCROLL TRIGGER RESIZE REFRESH
  ============================================================ */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 200);
  });

  /* ============================================================
     SMOOTH ANCHOR SCROLLING
  ============================================================ */
  function initAnchorScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const target = document.querySelector(anchor.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        if (lenis) {
          lenis.scrollTo(target, { offset: -80, duration: 1.4 });
        } else {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  /* ============================================================
     WORD WRAP STYLING
  ============================================================ */
  const wordStyle = document.createElement('style');
  wordStyle.textContent = `
    .word-wrap { display: inline-block; overflow: hidden; vertical-align: top; }
    .word { display: inline-block; }
  `;
  document.head.appendChild(wordStyle);

  /* ============================================================
     INIT — run all
  ============================================================ */
  function init() {
    initNav();
    initMobileMenu();
    runPageLoad();

    // Small delay to ensure DOM is painted
    requestAnimationFrame(() => {
      initHeadlineAnimations();
      initRevealAnimations();
      initParallax();
      initStatBars();
      initCounters();
      initCarousel();
      initFAQ();
      initDataCards();
      initAnchorScroll();
      ScrollTrigger.refresh();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
