// HiAkash Interactive Behavior — Theme Toggle, Mobile Nav, Filters, Accordions, Accessible Forms

(function initThemeImmediately() {
  const saved = localStorage.getItem('hiakash-theme');
  const preferred = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  const theme = saved || preferred;
  document.documentElement.setAttribute('data-theme', theme);
})();

document.addEventListener('DOMContentLoaded', () => {
  // 0. Theme Toggle
  const themeToggle = document.querySelector('[data-theme-toggle]');
  if (themeToggle) {
    const syncToggleState = () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    };
    syncToggleState();
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('hiakash-theme', next);
      syncToggleState();
    });
  }

  // 1. Mobile Navigation Drawer
  const menuBtn = document.querySelector('[data-menu-toggle]');
  const drawer = document.querySelector('[data-mobile-drawer]');

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!expanded));
      drawer.classList.toggle('is-open', !expanded);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        menuBtn.setAttribute('aria-expanded', 'false');
        drawer.classList.remove('is-open');
        menuBtn.focus();
      }
    });
  }

  // 2. Category Filters (Services & Blog pages)
  const filterButtons = document.querySelectorAll('[data-filter-group] [data-filter]');
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.closest('[data-filter-group]');
      const targetGridId = group.getAttribute('data-filter-group');
      const items = document.querySelectorAll(`[data-filter-target="${targetGridId}"] [data-category]`);
      const value = btn.getAttribute('data-filter');

      group.querySelectorAll('[data-filter]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === btn));
      });

      items.forEach((item) => {
        const categories = (item.getAttribute('data-category') || '').split(/\s+/);
        const match = value === 'all' || categories.includes(value);
        item.classList.toggle('is-hidden', !match);
      });
    });
  });

  // 3. Accessible Accordions (FAQ on Policy & Support pages)
  document.querySelectorAll('[data-accordion] .accordion-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.accordion-item');
      const isOpen = item.getAttribute('data-open') === 'true';
      item.setAttribute('data-open', String(!isOpen));
      trigger.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  // 4. Accessible Form Handling (Contact & Resume Request Forms)
  document.querySelectorAll('form[data-enhanced-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const statusEl = form.querySelector('[data-form-status]');
      const submitBtn = form.querySelector('button[type="submit"]');
      const requiredFields = Array.from(form.querySelectorAll('[required]'));
      const missing = [];

      requiredFields.forEach((field) => {
        const val = field.value.trim();
        const isEmail = field.type === 'email';
        const emailValid = !isEmail || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
        if (!val || !emailValid) {
          const label = form.querySelector(`label[for="${field.id}"]`);
          missing.push(label ? label.textContent.replace('*', '').trim() : field.name);
        }
      });

      if (missing.length > 0) {
        if (statusEl) {
          statusEl.className = 'form-status is-visible is-error';
          statusEl.textContent = `Please check the following required fields: ${missing.join(', ')}.`;
        }
        return;
      }

      const originalLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      window.setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
        if (statusEl) {
          statusEl.className = 'form-status is-visible is-success';
          statusEl.textContent =
            form.getAttribute('data-success-message') ||
            'Thanks for saying Hi! Your message has been received — Akash will reply within 24–48 hours.';
        }
        form.reset();
      }, 450);
    });
  });
});