try {
  var t = localStorage.getItem("theme");
  if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
  var m = document.querySelector('meta[name="theme-color"]');
  if (m && document.documentElement.dataset.theme === "light") m.setAttribute("content", "#f6f3ec");
} catch {}
