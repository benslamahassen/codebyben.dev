try {
  var stored = localStorage.getItem("theme");
  var light =
    stored === "light" ||
    (stored !== "dark" && matchMedia("(prefers-color-scheme: light)").matches);
  if (stored === "light" || stored === "dark") document.documentElement.dataset.theme = stored;
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", light ? "#f3efe4" : "#12110f");
} catch {}
