(function () {
  try {
    var stored = localStorage.getItem("abc-theme");
    var dark = stored !== "light";
    var root = document.documentElement;
    root.classList.toggle("dark", dark);
    root.style.colorScheme = dark ? "dark" : "light";
  } catch (e) {
    // Storage can be unavailable in private browsing; CSS supplies the default.
  }
})();
