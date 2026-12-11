/*
 * Runs in <head> before first paint so there is no flash of the wrong theme.
 * Kept as an external file because the Content Security Policy blocks inline scripts.
 * The only thing ever stored is the theme choice ("light" or "dark"), never anything about the visitor.
 */
(function () {
  var root = document.documentElement;
  root.classList.add("js");

  var stored = null;
  try {
    stored = window.localStorage.getItem("theme");
  } catch (e) {
    /* storage blocked: fall back to system preference */
  }

  if (stored === "light" || stored === "dark") {
    root.setAttribute("data-theme", stored);
  }

  var systemDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  var effective = stored === "light" || stored === "dark" ? stored : systemDark ? "dark" : "light";
  root.setAttribute("data-effective-theme", effective);
})();
