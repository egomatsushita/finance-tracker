export const COLOR_SCHEME_STORAGE_KEY = 'theme'

export const colorSchemeScript = `
(function () {
  var KEY = "${COLOR_SCHEME_STORAGE_KEY}";
  function apply(isDark) {
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
  }
  var stored = localStorage.getItem(KEY);
  if (stored === "dark" || stored === "light") {
    apply(stored === "dark");
  } else {
    var mql = window.matchMedia("(prefers-color-scheme: dark)");
    apply(mql.matches);
    mql.addEventListener("change", function (e) {
      apply(e.matches);
    });
  }
})();
`
