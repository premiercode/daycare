/* Option A: progressive enhancement only. The page is complete without this file. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Scroll reveal (class added from JS only, so no-JS users see everything) ---- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (!reduce && 'IntersectionObserver' in window && items.length) {
    root.classList.add('js');

    // Stagger siblings that share a parent, 70ms apart
    var groups = new Map();
    items.forEach(function (el) {
      var p = el.parentElement;
      var i = groups.get(p) || 0;
      el.style.setProperty('--d', Math.min(i * 70, 420) + 'ms');
      groups.set(p, i + 1);
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.classList.add('in');
        io.unobserve(el);
        // Hand transforms back to hover effects once the entrance finishes
        setTimeout(function () { el.classList.add('done'); }, 1100 + (parseInt(el.style.getPropertyValue('--d'), 10) || 0));
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    items.forEach(function (el) { io.observe(el); });

    // Safety net: never leave content hidden (e.g. print, odd viewports)
    window.addEventListener('beforeprint', function () {
      items.forEach(function (el) { el.classList.add('in', 'done'); });
    });
  }

  /* ---- Close the mobile menu after choosing a link ---- */
  var menu = document.querySelector('.nav-mobile');
  if (menu) {
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) menu.removeAttribute('open');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.hasAttribute('open')) {
        menu.removeAttribute('open');
        menu.querySelector('summary').focus();
      }
    });
  }

  /* ---- Preview-only tour form: never sends anything ---- */
  var form = document.querySelector('.form');
  if (form) {
    var msg = document.getElementById('preview-only');
    var live = document.getElementById('form-live');
    form.noValidate = true;

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      // Honeypot: a filled "website" field means a bot. Still send nothing.
      var hp = form.querySelector('[name="website"]');
      if (hp && hp.value) return;

      // Light validation so the preview behaves like the real form will
      var firstBad = null;
      form.querySelectorAll('[required]').forEach(function (f) {
        var ok = f.value.trim() !== '' && (f.type !== 'email' || /.+@.+\..+/.test(f.value));
        f.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok && !firstBad) firstBad = f;
      });
      if (firstBad) {
        live.textContent = 'Please fill in the required fields marked with a star.';
        firstBad.focus();
        return;
      }

      msg.classList.add('is-shown');
      live.textContent = '';
      // Re-set on the next frame so screen readers announce repeat submits
      requestAnimationFrame(function () { live.textContent = 'Preview only. Nothing was sent.'; });
      msg.focus({ preventScroll: true });
      msg.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
    });

    form.addEventListener('input', function (e) {
      if (e.target.getAttribute('aria-invalid') === 'true' && e.target.value.trim() !== '') {
        e.target.setAttribute('aria-invalid', 'false');
      }
    });
  }
})();
