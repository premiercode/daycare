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
    required.forEach(function (field) {
      var ok = field.value.trim() !== "" && field.checkValidity();
      field.setAttribute("aria-invalid", ok ? "false" : "true");
      if (!ok && !firstInvalid) firstInvalid = field;
    });

    if (firstInvalid) {
      status.classList.remove("is-shown");
      error.hidden = false;
      error.textContent = "Please fill in the fields marked with an asterisk.";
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
      if (field.getAttribute("aria-invalid") === "true" && field.value.trim() !== "") {
        field.setAttribute("aria-invalid", "false");
      }
    });
  });
})();
