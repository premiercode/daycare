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

    // A focused element must never sit inside a block that is still hidden
    document.addEventListener('focusin', function (e) {
      var r = e.target.closest && e.target.closest('.reveal:not(.in)');
      if (r) { r.classList.add('in', 'done'); io.unobserve(r); }
    });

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
    // Close when focus leaves the menu, so it never covers the next focused element (WCAG 2.4.11)
    menu.addEventListener('focusout', function (e) {
      if (menu.hasAttribute('open') && !menu.contains(e.relatedTarget)) menu.removeAttribute('open');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.hasAttribute('open')) {
        var inside = menu.contains(document.activeElement);
        menu.removeAttribute('open');
        if (inside) menu.querySelector('summary').focus();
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
      var hp = document.getElementById('f-website');
      if (hp && hp.value) return;

      // Light validation so the preview behaves like the real form will
      var msgs = { 'f-name': 'Enter your name.', 'f-email': 'Enter your email address.', 'f-phone': 'Enter a phone number.', 'f-age': "Enter your child's age, or birth month and year." };
      var firstBad = null, bad = 0;
      form.querySelectorAll('[required]').forEach(function (f) {
        var v = f.value.trim();
        var err = !v ? (msgs[f.id] || 'Fill in this field.')
          : (f.type === 'email' && !/.+@.+\..+/.test(v)) ? 'Check the email address. It should look like name@example.com.' : '';
        var el = document.getElementById(f.id + '-err');
        f.setAttribute('aria-invalid', err ? 'true' : 'false');
        if (el) { el.textContent = err; el.hidden = !err; }
        if (err) { bad++; if (!firstBad) firstBad = f; }
      });
      if (firstBad) {
        msg.classList.remove('is-shown');
        live.textContent = bad + (bad === 1 ? ' field needs' : ' fields need') + ' attention.';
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
        var el = document.getElementById(e.target.id + '-err');
        if (el) { el.textContent = ''; el.hidden = true; }
      }
    });
  }
})();
