/**
 * Pravin Chaudhary Portfolio — Interactions & Motion Choreography
 * Respects prefers-reduced-motion and maintains accessible keyboard/ARIA states.
 */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  const initIcons = () => {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  };

  /* ========================================================================
     1. Theme Toggle (Light = Zuppo Signature | Dark = Deep Forest Charcoal)
     ======================================================================== */
  const THEME_KEY = 'pravin-portfolio-theme';
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const drawerThemeBtn = document.getElementById('drawerThemeBtn');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (theme) => {
    const nextTheme = theme === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', nextTheme);

    if (themeMeta) {
      themeMeta.setAttribute('content', nextTheme === 'dark' ? '#0B110D' : '#204C39');
    }

    if (themeToggleBtn) {
      themeToggleBtn.setAttribute(
        'aria-label',
        nextTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      );
      themeToggleBtn.innerHTML = `<i data-lucide="${nextTheme === 'dark' ? 'sun' : 'moon'}" aria-hidden="true"></i>`;
      initIcons();
    }

    try {
      localStorage.setItem(THEME_KEY, nextTheme);
    } catch {
      // Ignore storage restrictions
    }
  };

  const savedTheme = (() => {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch {
      return null;
    }
  })();

  applyTheme(savedTheme || 'light');

  const toggleTheme = () => {
    const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  };

  themeToggleBtn?.addEventListener('click', toggleTheme);
  drawerThemeBtn?.addEventListener('click', toggleTheme);

  /* ========================================================================
     2. Bento / Mobile Navigation Drawer
     ======================================================================== */
  const menuDrawer = document.getElementById('menuDrawer');
  const menuOpenBtn = document.getElementById('menuOpenBtn');
  const menuCloseBtn = document.getElementById('menuCloseBtn');
  const drawerLinks = document.querySelectorAll('[data-drawer-link]');

  const setDrawerState = (isOpen) => {
    if (!menuDrawer || !menuOpenBtn) return;
    menuDrawer.classList.toggle('open', isOpen);
    menuDrawer.setAttribute('aria-hidden', String(!isOpen));
    menuOpenBtn.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';

    if (isOpen) {
      menuCloseBtn?.focus();
    } else {
      menuOpenBtn.focus();
    }
  };

  menuOpenBtn?.addEventListener('click', () => setDrawerState(true));
  menuCloseBtn?.addEventListener('click', () => setDrawerState(false));

  menuDrawer?.addEventListener('click', (event) => {
    if (event.target === menuDrawer) {
      setDrawerState(false);
    }
  });

  drawerLinks.forEach((link) => {
    link.addEventListener('click', () => setDrawerState(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuDrawer?.classList.contains('open')) {
      setDrawerState(false);
    }
  });

  /* ========================================================================
     3. Scroll Progress Bar & Scrolled State
     ======================================================================== */
  const scrollProgress = document.getElementById('scrollProgress');
  let scrollTicking = false;

  const updateScrollUI = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(Math.max(scrollY / maxScroll, 0), 1) : 0;

    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${ratio})`;
    }
    document.body.classList.toggle('scrolled', scrollY > 40);
    scrollTicking = false;
  };

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollUI);
      scrollTicking = true;
    }
  }, { passive: true });
  updateScrollUI();

  /* ========================================================================
     4. Active Navigation Link Indicator
     ======================================================================== */
  const navLinks = document.querySelectorAll('#desktopNavLinks a[href^="#"]');
  const sections = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === activeId);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach((sec) => navObserver.observe(sec));
  }

  /* ========================================================================
     5. Scroll-Triggered Reveal Animations (Safe Fallback Included)
     ======================================================================== */
  const revealEls = document.querySelectorAll('.reveal');

  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealEls.length) {
    root.classList.add('motion-ready');

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
    );

    revealEls.forEach((el, idx) => {
      el.style.transitionDelay = `${(idx % 3) * 60}ms`;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        el.classList.add('is-visible');
      } else {
        revealObserver.observe(el);
      }
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ========================================================================
     6. Hero Kinetic Role Cycler
     ======================================================================== */
  const heroCycleText = document.getElementById('heroCycleText');
  const heroPhrases = [
    'Full-Stack Web Systems',
    'AI-Powered Automation',
    '3D Web Experiences',
    'Product Development'
  ];

  if (heroCycleText && !prefersReducedMotion) {
    let phraseIndex = 0;
    window.setInterval(() => {
      heroCycleText.classList.add('is-switching');
      window.setTimeout(() => {
        phraseIndex = (phraseIndex + 1) % heroPhrases.length;
        heroCycleText.textContent = heroPhrases[phraseIndex];
        heroCycleText.classList.remove('is-switching');
      }, 260);
    }, 3000);
  }

  /* ========================================================================
     7. Subtle Mouse Parallax (Hero Badges & Contact Dome Eyes)
     ======================================================================== */
  const parallaxItems = document.querySelectorAll('[data-parallax]');
  const eyePupils = document.querySelectorAll('.contact-pupil');

  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('mousemove', (event) => {
      const nx = (event.clientX / window.innerWidth - 0.5) * 2;
      const ny = (event.clientY / window.innerHeight - 0.5) * 2;

      parallaxItems.forEach((el) => {
        const strength = Number(el.getAttribute('data-parallax')) || 12;
        const baseRotate = el.classList.contains('badge-orange')
          ? ' rotate(-7deg)'
          : el.classList.contains('badge-yellow')
          ? ' rotate(6deg)'
          : '';
        el.style.transform = `translate3d(${(nx * strength).toFixed(1)}px, ${(ny * strength).toFixed(1)}px, 0)${baseRotate}`;
      });

      eyePupils.forEach((pupil) => {
        pupil.style.transform = `translate(${(nx * 5).toFixed(1)}px, ${(ny * 5).toFixed(1)}px)`;
      });
    }, { passive: true });
  }

  /* ========================================================================
     8. Color-Coded Skills Accordion
     ======================================================================== */
  const skillPanels = document.querySelectorAll('#skillsAccordion .skill-panel');

  skillPanels.forEach((panel) => {
    const trigger = panel.querySelector('.skill-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isOpen = panel.classList.contains('is-open');

      // Close others for clean editorial rhythm
      skillPanels.forEach((other) => {
        other.classList.remove('is-open');
        other.querySelector('.skill-trigger')?.setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        panel.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ========================================================================
     9. Copy Website Address Button
     ======================================================================== */
  const copyUrlBtn = document.getElementById('copyUrlBtn');
  const copyUrlText = document.getElementById('copyUrlText');

  if (copyUrlBtn && copyUrlText) {
    let resetTimer = null;
    const defaultLabel = copyUrlText.textContent;

    copyUrlBtn.addEventListener('click', async () => {
      const targetUrl = window.location.protocol.startsWith('http') && !window.location.hostname.includes('localhost') && !window.location.hostname.includes('127.0.0.1')
        ? window.location.origin
        : 'https://pravin99c.github.io';

      try {
        await navigator.clipboard.writeText(targetUrl);
      } catch {
        const tempInput = document.createElement('input');
        tempInput.value = targetUrl;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        tempInput.remove();
      }

      copyUrlBtn.classList.add('is-copied');
      copyUrlText.textContent = 'Copied: pravin99c.github.io';

      if (resetTimer) window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        copyUrlBtn.classList.remove('is-copied');
        copyUrlText.textContent = defaultLabel;
      }, 2400);
    });
  }

  // Initial icon pass
  initIcons();

  /* ========================================================================
     10. Smooth Back-to-Top Handler (Ensures scroll to y=0 past sticky header)
     ======================================================================== */
  document.querySelectorAll('a[href="#top"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      event.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  });

  /* ========================================================================
     11. Interactive 3D Tilt on Footer Giant Wordmark
     ======================================================================== */
  const siteFooter = document.querySelector('.site-footer');
  const wordmarkStage = document.getElementById('footerWordmarkStage');

  if (siteFooter && wordmarkStage && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    siteFooter.addEventListener('mousemove', (event) => {
      const rect = siteFooter.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      wordmarkStage.style.transform = `rotateX(${(-ny * 6).toFixed(2)}deg) rotateY(${(nx * 8).toFixed(2)}deg)`;
    }, { passive: true });

    siteFooter.addEventListener('mouseleave', () => {
      wordmarkStage.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  }
})();

