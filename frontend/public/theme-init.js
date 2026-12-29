(function () {
  try {
    // The lights are on unless the visitor has turned them off.
    var dark = localStorage.getItem("abc-lights") === "dark";
    var root = document.documentElement;
    root.classList.toggle("dark", dark);
    root.style.colorScheme = dark ? "dark" : "light";
  } catch (e) {
    // Storage can be unavailable in private browsing; CSS supplies the default.
  }
})();
