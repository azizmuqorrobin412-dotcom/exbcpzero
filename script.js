/* ========================================
   NOIR — PREMIUM GROOMING ESSENTIALS
   JavaScript: Navigation, Scroll Effects, Animations
   ======================================== */

(function () {
  'use strict';

  /* ========================================
       UTILITY FUNCTIONS
       ======================================== */
  const $ = (selector, context = document) =>
    context.querySelector(selector);
  const $$ = (selector, context = document) => [
    ...context.querySelectorAll(selector),
  ];

  const debounce = (fn, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn(...args), delay);
    };
  };

  const throttle = (fn, limit) => {
    let inThrottle;
    return (...args) => {
      if (!inThrottle) {
        fn(...args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  };

  /* ========================================
       MOBILE NAVIGATION
       ======================================== */
  const initMobileNav = () => {
    const toggle = $('.nav-toggle');
    const menu = $('.nav-menu');
    const links = $$('.nav-link', menu);

    if (!toggle || !menu) return;

    const closeMenu = () => {
      menu.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };

    const openMenu = () => {
      menu.classList.add('active');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    };

    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.contains('active');
      isOpen ? closeMenu() : openMenu();
    });

    links.forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    // Close on escape
    document.addEventListener('keydown', (e) => {
      if (
        e.key === 'Escape' &&
        menu.classList.contains('active')
      ) {
        closeMenu();
        toggle.focus();
      }
    });

    // Close on click outside
    document.addEventListener('click', (e) => {
      if (
        menu.classList.contains('active') &&
        !menu.contains(e.target) &&
        !toggle.contains(e.target)
      ) {
        closeMenu();
      }
    });
  };

  /* ========================================
       NAV SCROLL EFFECT
       ======================================== */
  const initNavScroll = () => {
    const nav = $('.nav');
    if (!nav) return;

    const handleScroll = throttle(() => {
      if (window.scrollY > 50) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    }, 16);

    window.addEventListener('scroll', handleScroll, {
      passive: true,
    });
  };

  /* ========================================
       SMOOTH SCROLL WITH NAV OFFSET
       ======================================== */
  const initSmoothScroll = () => {
    const navHeight = 80;

    $$('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId === '#') return;

        const target = $(targetId);
        if (!target) return;

        e.preventDefault();

        const targetPosition =
          target.getBoundingClientRect().top +
          window.pageYOffset -
          navHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth',
        });

        history.pushState(null, '', targetId);
      });
    });
  };

  /* ========================================
       COUNTER ANIMATION (Hero Stats)
       ======================================== */
  const initCounters = () => {
    const counters = $$('.stat-value[data-count]');
    if (!counters.length) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) {
      counters.forEach((counter) => {
        counter.textContent = counter.dataset.count;
      });
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5, rootMargin: '0px 0px -50px 0px' },
    );

    counters.forEach((counter) =>
      observer.observe(counter),
    );
  };

  const animateCounter = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const duration = 2000;
    const startTime = performance.now();

    const update = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      const current = Math.floor(target * eased);
      el.textContent = current.toLocaleString();

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = target.toLocaleString();
      }
    };

    requestAnimationFrame(update);
  };

  /* ========================================
       SCROLL REVEAL ANIMATIONS
       ======================================== */
  const initScrollReveal = () => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) {
      $$(
        '.product-card, .ritual-step, .faq-item, .principle, .philosophy-content, .cta-content',
      ).forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      });
      return;
    }

    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -10% 0px',
      threshold: 0.1,
    };

    const animatedElements = $$(
      '.product-card, .ritual-step, .faq-item, .principle, ' +
        '.philosophy-content, .cta-content, .philosophy-media',
    );

    animatedElements.forEach((el, index) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(40px)';
      el.style.transition = `opacity 0.8s cubic-bezier(0.22, 1, 0.36, 1) ${index * 0.06}s, transform 0.8s cubic-bezier(0.22, 1, 0.36, 1) ${index * 0.06}s`;
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    animatedElements.forEach((el) => observer.observe(el));
  };

  /* ========================================
       FAQ ACCORDION ENHANCEMENTS
       ======================================== */
  const initFAQ = () => {
    const faqItems = $$('.faq-item');

    faqItems.forEach((item) => {
      const summary = $('.faq-question', item);
      if (!summary) return;

      // Keyboard support
      summary.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          item.open = !item.open;
        }
      });

      // Smooth height animation
      const answer = $('.faq-answer', item);
      if (!answer) return;

      answer.style.maxHeight = '0';
      answer.style.opacity = '0';
      answer.style.overflow = 'hidden';
      answer.style.transition =
        'max-height 0.4s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease';

      item.addEventListener('toggle', () => {
        if (item.open) {
          answer.style.maxHeight =
            answer.scrollHeight + 'px';
          answer.style.opacity = '1';
        } else {
          answer.style.maxHeight = '0';
          answer.style.opacity = '0';
        }
      });
    });

    // Recalculate heights on window resize
    window.addEventListener(
      'resize',
      debounce(() => {
        $$('.faq-item[open] .faq-answer').forEach(
          (answer) => {
            answer.style.maxHeight =
              answer.scrollHeight + 'px';
          },
        );
      }, 250),
    );
  };

  /* ========================================
       PRODUCT CARD HOVER ENHANCEMENT
       ======================================== */
  const initProductCards = () => {
    $$('.product-card').forEach((card) => {
      card.addEventListener('mouseenter', () => {
        card.style.zIndex = '10';
      });
      card.addEventListener('mouseleave', () => {
        card.style.zIndex = '';
      });
    });
  };

  /* ========================================
       PARALLAX HERO EFFECT (Subtle)
       ======================================== */
  const initParallax = () => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    const heroContent = $('.hero-content');
    const heroGrid = $('.hero-grid');
    if (!heroContent || !heroGrid) return;

    const handleScroll = throttle(() => {
      const scrollY = window.scrollY;
      const heroHeight = $('.hero')?.offsetHeight || 0;

      if (scrollY < heroHeight) {
        const progress = scrollY / heroHeight;
        heroContent.style.transform = `translateY(${progress * 30}px)`;
        heroGrid.style.transform = `translateY(${progress * -50}px)`;
      }
    }, 16);

    window.addEventListener('scroll', handleScroll, {
      passive: true,
    });
  };

  /* ========================================
       SOCIAL TRACKING
       ======================================== */
  const initSocialTracking = () => {
    $$('a[href*="wa.me"]').forEach((link) => {
      link.addEventListener('click', () => {
        console.log('📱 WhatsApp clicked:', link.href);
      });
    });

    $$('a[href*="instagram.com"]').forEach((link) => {
      link.addEventListener('click', () => {
        console.log('📸 Instagram clicked:', link.href);
      });
    });
  };

  /* ========================================
       COPY PHONE/EMAIL ON CLICK
       ======================================== */
  const initCopyContact = () => {
    const contactElements = $$(
      '.contact-item, .footer-contact-value',
    );
    contactElements.forEach((el) => {
      const text = el.textContent.trim();
      if (
        text.includes('0851') ||
        text.includes('@') ||
        text.includes('1977')
      ) {
        el.style.cursor = 'pointer';
        el.title = 'Klik untuk menyalin';
        el.addEventListener('click', () => {
          const cleanText = text
            .replace(/\s+/g, ' ')
            .trim();
          navigator.clipboard
            .writeText(cleanText)
            .then(() => showToast(`Disalin: ${cleanText}`))
            .catch(() => showToast('Gagal menyalin'));
        });
      }
    });
  };

  /* ========================================
       TOAST NOTIFICATION
       ======================================== */
  const showToast = (message, duration = 3000) => {
    let toast = $('#toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'alert');
      toast.setAttribute('aria-live', 'polite');
      toast.innerHTML =
        '<div class="toast-content"><span class="toast-message"></span></div>';
      document.body.appendChild(toast);

      // Add toast styles dynamically
      const style = document.createElement('style');
      style.textContent = `
                .toast {
                    position: fixed;
                    bottom: 2rem;
                    right: 2rem;
                    z-index: 3000;
                    transform: translateX(120%);
                    transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
                }
                .toast.show { transform: translateX(0); }
                .toast-content {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    padding: 1rem 1.5rem;
                    background: #1a1a1a;
                    border: 1px solid #3a3a3a;
                    border-radius: 10px;
                    color: #fafafa;
                    font-size: 0.875rem;
                    box-shadow: 0 16px 48px rgba(0, 0, 0, 0.3);
                    min-width: 260px;
                }
                @media (max-width: 480px) {
                    .toast { left: 1rem; right: 1rem; bottom: 1rem; transform: translateY(120%); }
                    .toast.show { transform: translateY(0); }
                }
            `;
      document.head.appendChild(style);
    }

    const msg = $('.toast-message', toast);
    msg.textContent = message;
    toast.hidden = false;
    requestAnimationFrame(() =>
      toast.classList.add('show'),
    );

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        toast.hidden = true;
      }, 400);
    }, duration);
  };

  /* ========================================
       INITIALIZE ALL
       ======================================== */
  const init = () => {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
      return;
    }

    initMobileNav();
    initNavScroll();
    initSmoothScroll();
    initCounters();
    initScrollReveal();
    initFAQ();
    initProductCards();
    initParallax();
    initSocialTracking();
    initCopyContact();

    console.log(
      '🖤 NOIR — Premium Grooming Essentials loaded',
    );
  };

  init();
})();
