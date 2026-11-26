/* Option C: Storybook. Progressive enhancement only; the page works fully without this file. */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  /* Page-turn reveal: only pages that start below the fold wait to turn in,
     so nothing visible on load is ever hidden. */
  var pages = document.querySelectorAll(".turn");
  if ("IntersectionObserver" in window && pages.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.remove("is-waiting");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    var fold = window.innerHeight || 800;
    pages.forEach(function (el) {
      if (el.getBoundingClientRect().top > fold) {
        el.classList.add("is-waiting");
        io.observe(el);
      }
    });
  }

  /* A focused element must never sit inside a page that is still waiting to turn in */
  document.addEventListener("focusin", function (e) {
    var w = e.target.closest && e.target.closest(".turn.is-waiting");
    if (w) w.classList.remove("is-waiting");
  });

  /* Pause control for looping decorative animation (WCAG 2.2.2) */
  var mt = document.querySelector(".motion-toggle");
  if (mt && window.matchMedia && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    mt.hidden = false;
    var setM = function (p) {
      root.classList.toggle("motion-paused", p);
      mt.setAttribute("aria-pressed", String(p));
      try { localStorage.setItem("fh-motion-paused", p ? "1" : ""); } catch (e) {}
    };
    var saved = false; try { saved = !!localStorage.getItem("fh-motion-paused"); } catch (e) {}
    setM(saved);
    mt.addEventListener("click", function () { setM(mt.getAttribute("aria-pressed") !== "true"); });
  }

  /* Schedule tabs (small screens only, via CSS). Without JS both schedules stay visible. */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.sched-tabs [role="tab"]'));
  if (tabs.length) {
    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        panel.setAttribute("role", "tabpanel");
        panel.setAttribute("aria-labelledby", t.id);
        if (on) panel.removeAttribute("data-inactive"); else panel.setAttribute("data-inactive", "");
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
    select(tabs[0], false);
  }

  /* Tour form: preview only. Nothing leaves the page. */
  var form = document.querySelector(".tour-form");
  if (!form) return;
  form.noValidate = true;
  var status = document.getElementById("preview-only");
  var error = document.getElementById("form-error");
  var required = form.querySelectorAll("[required]");

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var firstInvalid = null;
    var msgs = { "f-name": "Enter your name.", "f-email": "Enter an email address like name@example.com.",
                 "f-phone": "Enter a phone number.", "f-age": "Enter your child's age, or a birth or due month." };
    var bad = 0;
    required.forEach(function (field) {
      var ok = field.value.trim() !== "" && field.checkValidity();
      var err = document.getElementById(field.id + "-err");
      field.setAttribute("aria-invalid", ok ? "false" : "true");
      if (err) { err.hidden = ok; err.textContent = ok ? "" : msgs[field.id] || "Fill in this field."; }
      if (!ok) { bad++; if (!firstInvalid) firstInvalid = field; }
    });

    if (firstInvalid) {
      status.classList.remove("is-shown");
      error.hidden = false;
      error.textContent = bad === 1 ? "1 field needs attention." : bad + " fields need attention.";
      firstInvalid.focus();
      return;
    }

    error.hidden = true;
    error.textContent = "";
    var msg = status.querySelector("p");
    msg.textContent = "";
    status.classList.add("is-shown");
    window.setTimeout(function () { msg.textContent = "Preview only. Nothing was sent."; }, 60);
  });

  required.forEach(function (field) {
    field.addEventListener("input", function () {
      if (field.getAttribute("aria-invalid") === "true" && field.value.trim() !== "" && field.checkValidity()) {
        field.setAttribute("aria-invalid", "false");
        var err = document.getElementById(field.id + "-err");
        if (err) { err.hidden = true; err.textContent = ""; }
      }
    });
  });
})();
