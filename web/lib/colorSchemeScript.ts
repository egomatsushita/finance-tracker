export const COLOR_SCHEME_STORAGE_KEY = 'theme'

// Reads the OS preference only once, on initial load, when there is no stored
// preference yet. It is deliberately not kept in sync with live OS changes
// afterward (no matchMedia listener) — ThemeProvider (lib/theme.tsx) is the
// only thing that mutates the theme after this point, so there's a single
// source of truth once the page has loaded. Its `apply()` mirrors
// ThemeProvider.toggleTheme's DOM/storage writes by hand — keep them in sync.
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
    apply(window.matchMedia("(prefers-color-scheme: dark)").matches);
  }
})();
`
