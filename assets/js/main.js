/* =============================================================
   CauseIM — client-side behaviors
   - Theme toggle (light / dark) with system + localStorage
   - Mobile nav toggle
   - BibTeX copy buttons
   - Active nav highlighting
   - Year stamp
   ============================================================ */

(function () {
  "use strict";

  // ---------- Theme ----------
  var root = document.documentElement;
  var THEME_KEY = "causeim-theme";

  function getInitialTheme() {
    try {
      var stored = localStorage.getItem(THEME_KEY);
      if (stored === "dark" || stored === "light") return stored;
    } catch (e) {}
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      return "dark";
    }
    return "light";
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {}
  }

  applyTheme(getInitialTheme());

  // Theme toggles (there can be more than one on a page)
  document.addEventListener("click", function (e) {
    var target = e.target.closest(".theme-toggle");
    if (!target) return;
    var current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
    applyTheme(current === "dark" ? "light" : "dark");
  });

  // ---------- Mobile nav ----------
  document.addEventListener("click", function (e) {
    var toggle = e.target.closest(".nav-toggle");
    if (!toggle) return;
    var links = document.getElementById("nav-links");
    if (!links) return;
    var isOpen = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Close mobile nav when a link is clicked
  document.addEventListener("click", function (e) {
    var link = e.target.closest(".nav-links a");
    if (!link) return;
    var links = document.getElementById("nav-links");
    if (links && links.classList.contains("open")) {
      links.classList.remove("open");
      var toggle = document.querySelector(".nav-toggle");
      if (toggle) toggle.setAttribute("aria-expanded", "false");
    }
  });

  // ---------- BibTeX copy ----------
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".copy-btn");
    if (!btn) return;
    var id = btn.getAttribute("data-copy");
    var pre = id ? document.getElementById(id) : null;
    if (!pre) return;

    var text = pre.innerText;
    var done = function () {
      var prev = btn.textContent;
      btn.textContent = "Copied";
      btn.classList.add("copied");
      setTimeout(function () {
        btn.textContent = prev;
        btn.classList.remove("copied");
      }, 1600);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(done)
        .catch(function () {
          fallbackCopy(text);
          done();
        });
    } else {
      fallbackCopy(text);
      done();
    }
  });

  function fallbackCopy(text) {
    var t = document.createElement("textarea");
    t.value = text;
    t.style.position = "fixed";
    t.style.left = "-9999px";
    document.body.appendChild(t);
    t.select();
    try {
      document.execCommand("copy");
    } catch (e) {}
    document.body.removeChild(t);
  }

  // ---------- Year stamp ----------
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  // ---------- Active nav highlighting (by filename) ----------
  try {
    var path = window.location.pathname.split("/").pop() || "index.html";
    var links = document.querySelectorAll(".nav-links a[href]");
    links.forEach(function (a) {
      var href = a.getAttribute("href");
      if (!href || href.indexOf("#") === 0) return;
      if (href === path) a.classList.add("active");
    });
  } catch (e) {}

  // ---------- Per-paper click tracking (Umami Cloud events) ----------
  // Every <a data-track-paper="ID"> sends a 'paper-click' event with the
  // paper ID; see Events in the Umami dashboard.
  document.addEventListener("click", function (e) {
    var link = e.target.closest("a[data-track-paper]");
    if (!link) return;
    var paperId = link.getAttribute("data-track-paper");
    if (paperId && window.umami && typeof window.umami.track === "function") {
      try { window.umami.track("paper-click", { paper: paperId }); } catch (err) {}
    }
  }, true);

})();
