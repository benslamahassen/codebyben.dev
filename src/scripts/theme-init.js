try {
  var stored = localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") document.documentElement.dataset.theme = stored;
  var light =
    stored === "light" ||
    (stored !== "dark" && matchMedia("(prefers-color-scheme: light)").matches);
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", light ? "#f3efe4" : "#1c1b19");
} catch {}
