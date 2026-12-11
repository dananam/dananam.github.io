(() => {
  'use strict';

  /* 1. Two-state Theme Toggle (Modern Web Guidance compliant) */
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const themeBtn = document.getElementById('theme-toggle');

  function getSystemScheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function getStoredScheme() {
    try {
      const val = localStorage.getItem('color-scheme');
      return val === 'light' || val === 'dark' ? val : null;
    } catch {
      return null;
    }
  }

  function applyScheme(stored) {
    if (metaScheme) {
      metaScheme.content = stored ?? 'light dark';
    }
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const system = getSystemScheme();
      const rendered = getStoredScheme() ?? system;
      const target = rendered === 'dark' ? 'light' : 'dark';

      try {
        if (target === system) {
          localStorage.removeItem('color-scheme');
          applyScheme(null);
        } else {
          localStorage.setItem('color-scheme', target);
          applyScheme(target);
        }
      } catch {
        applyScheme(target === system ? null : target);
      }
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key === 'color-scheme') {
      applyScheme(getStoredScheme());
    }
  });

  /* 2. Mobile Navigation Drawer */
  const menuBtn = document.getElementById('mobile-menu-btn');
  const navLinks = document.getElementById('nav-links');

  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!expanded));
      navLinks.classList.toggle('is-open', !expanded);
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuBtn.setAttribute('aria-expanded', 'false');
        navLinks.classList.remove('is-open');
      });
    });
  }

  /* 3. Experience Category Filter */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const roleCards = document.querySelectorAll('.role-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

      roleCards.forEach((card) => {
        const categories = (card.dataset.categories || '').split(' ');
        const match = filter === 'all' || categories.includes(filter);
        card.hidden = !match;
      });
    });
  });

  /* 4. Copy Email with Accessible Status Feedback */
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const copyStatus = document.getElementById('copy-status');

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = 'Copied';
        if (copyStatus) copyStatus.textContent = 'Email address copied to clipboard.';
      } catch {
        const ta = document.createElement('textarea');
        ta.value = email;
        ta.setAttribute('readonly', '');
        ta.style.position = 'absolute';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        copyEmailBtn.textContent = 'Copied';
        if (copyStatus) copyStatus.textContent = 'Email address copied to clipboard.';
      }
      setTimeout(() => {
        copyEmailBtn.textContent = 'Copy';
      }, 2200);
    });
  }

  /* 5. Print CV Button */
  const printBtn = document.getElementById('print-cv-btn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  /* 6. Scroll Reveal Fallback (only when native CSS view() timeline is unsupported) */
  if (
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches
  ) {
    const revealEls = document.querySelectorAll('.reveal');
    revealEls.forEach((el) => el.classList.add('reveal-fallback-pending'));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-fallback-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => observer.observe(el));
  }
})();
