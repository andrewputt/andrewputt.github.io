/*
 * Andrew Putt — Portfolio interactions.
 * No tracking, no network requests, no cookies. Vanilla JS, no dependencies.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  /* ------------------------------------------------------------------
   * Theme toggle (system default, manual override saved locally)
   * ------------------------------------------------------------------ */
  var themeBtn = document.querySelector("[data-theme-toggle]");

  function effectiveTheme() {
    var forced = root.getAttribute("data-theme");
    if (forced === "light" || forced === "dark") return forced;
    return systemDark.matches ? "dark" : "light";
  }

  function syncThemeButton() {
    var current = effectiveTheme();
    root.setAttribute("data-effective-theme", current);
    if (!themeBtn) return;
    var next = current === "dark" ? "light" : "dark";
    themeBtn.setAttribute("aria-label", "Switch to " + next + " theme");
    themeBtn.setAttribute("title", "Switch to " + next + " theme");
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = effectiveTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        window.localStorage.setItem("theme", next);
      } catch (e) {
        /* storage unavailable: choice lasts for this page view only */
      }
      syncThemeButton();
    });
  }
  if (systemDark.addEventListener) systemDark.addEventListener("change", syncThemeButton);
  syncThemeButton();

  /* ------------------------------------------------------------------
   * Mobile menu
   * ------------------------------------------------------------------ */
  var menuBtn = document.querySelector("[data-menu-toggle]");
  var nav = document.getElementById("site-nav");

  function setMenu(open) {
    if (!menuBtn || !nav) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.setAttribute("data-open", String(open));
  }
  if (menuBtn && nav) {
    setMenu(false);
    menuBtn.addEventListener("click", function () {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  /* ------------------------------------------------------------------
   * Header border on scroll + current section in nav
   * ------------------------------------------------------------------ */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-list a[href^='#']"));
  if ("IntersectionObserver" in window && navLinks.length) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.id;
          navLinks.forEach(function (a) {
            if (a.getAttribute("href") === "#" + id) a.setAttribute("aria-current", "true");
            else a.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    navLinks.forEach(function (a) {
      var target = document.querySelector(a.getAttribute("href"));
      if (target) sectionObserver.observe(target);
    });
  }

  /* ------------------------------------------------------------------
   * Case study filters
   * ------------------------------------------------------------------ */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
  var cards = Array.prototype.slice.call(document.querySelectorAll("[data-tags]"));
  var filterStatus = document.getElementById("filter-status");

  function applyFilter(value, label) {
    var shown = 0;
    cards.forEach(function (li) {
      var tags = li.getAttribute("data-tags").split(" ");
      var match = value === "all" || tags.indexOf(value) !== -1;
      var wasHidden = li.hidden;
      li.hidden = !match;
      if (match) {
        shown += 1;
        if (wasHidden && !reduceMotion.matches) {
          li.classList.remove("is-entering");
          void li.offsetWidth; // restart animation
          li.classList.add("is-entering");
        }
      }
    });
    filterBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-filter") === value));
    });
    if (filterStatus) {
      filterStatus.textContent =
        "Showing " + shown + " of " + cards.length + " case studies" + (value === "all" ? "" : " tagged " + label) + ".";
    }
  }
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyFilter(btn.getAttribute("data-filter"), btn.textContent.trim());
    });
  });

  /* ------------------------------------------------------------------
   * Case study dialogs
   *   - native <dialog> + showModal(): focus is trapped, Esc closes,
   *     background is inert for assistive tech
   *   - shareable URL: #case-<slug>
   *   - focus returns to the card that opened it; page scroll is untouched
   * ------------------------------------------------------------------ */
  var dialogs = Array.prototype.slice.call(document.querySelectorAll("dialog.case-dialog"));
  var order = dialogs.map(function (d) { return d.id; });
  var lastTrigger = null;

  function getDialog(id) {
    var el = document.getElementById(id);
    return el && el.tagName === "DIALOG" ? el : null;
  }

  function openCase(id, trigger) {
    var dlg = getDialog(id);
    if (!dlg || typeof dlg.showModal !== "function") return false;
    dialogs.forEach(function (d) { if (d.open && d !== dlg) d.close("switch"); });
    if (trigger) lastTrigger = trigger;
    if (!dlg.open) dlg.showModal();
    var scroller = dlg.querySelector(".dialog-scroll");
    if (scroller) scroller.scrollTop = 0;
    var heading = dlg.querySelector(".cs-title");
    if (heading) heading.focus({ preventScroll: true });
    if (window.location.hash !== "#" + id && window.history && history.replaceState) {
      history.replaceState(null, "", "#" + id);
    }
    return true;
  }

  function clearCaseHash() {
    if (/^#case-/.test(window.location.hash) && window.history && history.replaceState) {
      history.replaceState(null, "", window.location.pathname + window.location.search + "#work");
    }
  }

  dialogs.forEach(function (dlg) {
    dlg.addEventListener("close", function () {
      if (dlg.returnValue === "switch") return;
      clearCaseHash();
      if (lastTrigger && document.contains(lastTrigger)) {
        lastTrigger.focus({ preventScroll: true });
      }
    });
    // Click on the backdrop closes
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) dlg.close();
    });
  });

  document.addEventListener("click", function (e) {
    var opener = e.target.closest("[data-open-case]");
    if (opener) {
      e.preventDefault();
      openCase(opener.getAttribute("data-open-case"), opener.closest(".case-card") ? opener : lastTrigger || opener);
      return;
    }
    var closer = e.target.closest("[data-close-case]");
    if (closer) {
      var d = closer.closest("dialog");
      if (d) d.close();
      return;
    }
    var step = e.target.closest("[data-case-step]");
    if (step) {
      var current = step.closest("dialog");
      var idx = order.indexOf(current.id);
      var next = order[(idx + Number(step.getAttribute("data-case-step")) + order.length) % order.length];
      var nextCardBtn = document.querySelector('.case-card [data-open-case="' + next + '"]');
      openCase(next, nextCardBtn);
    }
  });

  function openFromHash() {
    var m = /^#(case-[\w-]+)$/.exec(window.location.hash);
    if (!m) return;
    var btn = document.querySelector('.case-card [data-open-case="' + m[1] + '"]');
    openCase(m[1], btn);
  }
  window.addEventListener("hashchange", openFromHash);
  openFromHash();

  /* ------------------------------------------------------------------
   * Copy email
   * ------------------------------------------------------------------ */
  var copyBtn = document.querySelector("[data-copy-email]");
  var copyStatus = document.getElementById("copy-status");
  var copyTimer = null;

  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.className = "visually-hidden";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function showCopyResult(ok, email) {
    var label = copyBtn.querySelector("[data-copy-label]");
    copyBtn.setAttribute("data-state", ok ? "copied" : "error");
    if (label) label.textContent = ok ? "Copied" : "Copy email";
    if (copyStatus) {
      copyStatus.textContent = ok
        ? email + " copied to your clipboard."
        : "Couldn't copy automatically. The address is " + email + ".";
    }
    clearTimeout(copyTimer);
    copyTimer = setTimeout(function () {
      copyBtn.removeAttribute("data-state");
      if (label) label.textContent = "Copy email";
      if (copyStatus) copyStatus.textContent = "";
    }, 4000);
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-copy-email");
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(
          function () { showCopyResult(true, email); },
          function () { showCopyResult(legacyCopy(email), email); }
        );
      } else {
        showCopyResult(legacyCopy(email), email);
      }
    });
  }

  /* ------------------------------------------------------------------
   * Gentle reveal on scroll (skipped entirely with reduced motion)
   * ------------------------------------------------------------------ */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (!reduceMotion.matches && "IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }
})();
