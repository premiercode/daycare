/* Firefly Hollow Early Learning, Option B. Progressive enhancement only:
   every piece of content is visible and usable without this file.
   No network requests are made. */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Header: soft border once the page scrolls */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    /* Keep scroll padding equal to the real sticky header height (WCAG 2.4.11) */
    var setH = function () { doc.style.setProperty("--header-offset", header.offsetHeight + "px"); };
    setH();
    if ("ResizeObserver" in window) new ResizeObserver(setH).observe(header);
    else window.addEventListener("resize", setH);
  }

  /* Nav: mark the section in view */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".site-nav a[href^='#']"));
  if ("IntersectionObserver" in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove("is-current"); a.removeAttribute("aria-current"); });
        var link = byId[entry.target.id];
        if (!link) {
          var navRow = document.querySelector(".site-nav ul");
          if (navRow) navRow.scrollTo({ left: 0 });
        }
        if (link) {
          link.classList.add("is-current");
          link.setAttribute("aria-current", "true");
          // keep the active chip visible in the scrollable mobile row
          var row = link.closest("ul");
          if (row && row.scrollWidth > row.clientWidth) {
            var target = link.offsetLeft - (row.clientWidth - link.offsetWidth) / 2;
            row.scrollTo({ left: Math.max(0, target), behavior: reduceMotion ? "auto" : "smooth" });
          }
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    // The hero clears the highlight when scrolled back to the top
    var heroEl = document.getElementById("top");
    if (heroEl) sectionObserver.observe(heroEl);
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });
  }

  /* Scroll reveal: classes are added here, so without JS nothing is hidden */
  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealTargets = document.querySelectorAll(
      ".section-head, .program-feature__body, .program, .curriculum, .day__schedule, " +
      ".safety-list li, .safety-card, .ratios, .menu-card, .report, .tuition__card, " +
      ".tuition__badges, .faq, .steps, .tour__aside > *, .tour-form"
    );
    var revealImages = document.querySelectorAll(
      ".program-feature__media, .day__media, .safety__media, .meals__media, .tour__media, .tuition__media"
    );
    Array.prototype.forEach.call(revealTargets, function (el, i) {
      el.classList.add("reveal");
      // gentle stagger for siblings in lists
      var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.transitionDelay = Math.min(idx, 5) * 70 + "ms";
    });
    Array.prototype.forEach.call(revealImages, function (el) { el.classList.add("reveal", "reveal-img"); });

    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    document.querySelectorAll(".reveal").forEach(function (el) { revealObserver.observe(el); });
  }

  /* Tour form: preview only. Validate kindly, never send. */
  var form = document.querySelector("[data-preview-form]");
  if (form) {
    var status = document.getElementById("preview-only");
    var statusText = status ? status.querySelector("[data-preview-text]") : null;
    var message = "Preview only. Nothing was sent.";

    var clearError = function (input) {
      input.classList.remove("is-invalid");
      input.removeAttribute("aria-invalid");
      var err = document.getElementById(input.id + "-error");
      if (err) err.remove();
      var hint = input.getAttribute("data-hint-ids");
      if (hint !== null) {
        if (hint) input.setAttribute("aria-describedby", hint); else input.removeAttribute("aria-describedby");
        input.removeAttribute("data-hint-ids");
      }
    };

    var showError = function (input, text) {
      clearError(input);
      input.classList.add("is-invalid");
      input.setAttribute("aria-invalid", "true");
      var p = document.createElement("p");
      p.className = "field__error";
      p.id = input.id + "-error";
      p.textContent = text;
      input.parentNode.appendChild(p);
      var described = input.getAttribute("aria-describedby") || "";
      input.setAttribute("data-hint-ids", described);
      input.setAttribute("aria-describedby", (described + " " + p.id).trim());
    };

    form.addEventListener("input", function (e) {
      if (e.target.classList && e.target.classList.contains("is-invalid") && e.target.checkValidity()) {
        clearError(e.target);
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var firstInvalid = null;
      form.querySelectorAll("[required]").forEach(function (input) {
        if (!input.checkValidity()) {
          var label = form.querySelector("label[for='" + input.id + "']");
          var name = label ? label.childNodes[0].textContent.trim() : "This field";
          var text = input.validity.typeMismatch ? "Please enter a valid " + name.toLowerCase() + "." : name + " is required.";
          showError(input, text);
          if (!firstInvalid) firstInvalid = input;
        } else {
          clearError(input);
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      // Honeypot filled means a bot; behave identically and send nothing either way.
      if (status && statusText) {
        status.classList.add("is-shown");
        statusText.textContent = "";
        window.setTimeout(function () { statusText.textContent = message; }, 60);
      }
    });
  }
})();
