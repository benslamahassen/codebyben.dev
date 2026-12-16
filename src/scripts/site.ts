type PaletteItem = {
  id: string;
  group: string;
  label: string;
  hint?: string;
  href?: string;
  external?: boolean;
  action?: "theme";
};

function toggleTheme(): void {
  const root = document.documentElement;
  root.dataset.themeAnimate = "true";
  const next = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    /* private mode */
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", next === "light" ? "#f6f3ec" : "#09090b");
  syncThemeButtons();
}

function syncThemeButtons(): void {
  const light = document.documentElement.dataset.theme === "light";
  document.querySelectorAll<HTMLButtonElement>("[data-theme-toggle]").forEach((button) => {
    button.setAttribute("aria-pressed", light ? "true" : "false");
    button.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
  });
}

function initTheme(): void {
  syncThemeButtons();
  document.querySelectorAll<HTMLButtonElement>("[data-theme-toggle]").forEach((button) => {
    button.addEventListener("click", toggleTheme);
  });
}

function initShortcutLabel(): void {
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  if (!mac) return;
  document.querySelectorAll("[data-kbd]").forEach((node) => {
    node.textContent = "⌘K";
  });
}

function initStars(): void {
  const nodes = document.querySelectorAll<HTMLElement>("[data-star-for]");
  if (!nodes.length) return;
  fetch("/api/stars")
    .then(async (response) => {
      if (!response.ok) return;
      const payload: unknown = await response.json();
      if (!payload || typeof payload !== "object" || !("stars" in payload)) return;
      const stars = (payload as { stars?: unknown }).stars;
      if (!stars || typeof stars !== "object") return;
      nodes.forEach((node) => {
        const slug = node.dataset.starFor;
        if (!slug) return;
        const value = (stars as Record<string, unknown>)[slug];
        if (typeof value !== "number") return;
        const count = node.querySelector("[data-star-count]");
        if (count) count.textContent = String(value);
        node.setAttribute("aria-label", `${value} GitHub stars`);
      });
    })
    .catch(() => {
      /* keep the build-time count */
    });
}

function initPalette(): void {
  const root = document.querySelector<HTMLElement>("#command-palette");
  const input = document.querySelector<HTMLInputElement>("#palette-input");
  const list = document.querySelector<HTMLElement>("#palette-list");
  const source = document.querySelector<HTMLElement>("#palette-source");
  const openers = document.querySelectorAll<HTMLButtonElement>("[data-palette-open]");
  const closer = document.querySelector<HTMLButtonElement>("[data-palette-close]");
  if (!root || !input || !list || !source || !closer) return;

  const items: PaletteItem[] = [...source.querySelectorAll<HTMLLIElement>("li")].map((node) => ({
    id: node.dataset.href ?? node.dataset.action ?? node.textContent?.trim() ?? "item",
    group: node.dataset.group ?? "Go",
    label: node.textContent?.trim() ?? "",
    hint: node.dataset.hint,
    href: node.dataset.href,
    external: node.dataset.external === "true",
    action: node.dataset.action === "theme" ? "theme" : undefined,
  }));

  let filtered: PaletteItem[] = items;
  let active = 0;
  let lastFocus: HTMLElement | null = null;

  const render = (query: string) => {
    const needle = query.trim().toLowerCase();
    filtered = items.filter((item) =>
      `${item.label} ${item.hint ?? ""} ${item.group}`.toLowerCase().includes(needle),
    );
    active = 0;
    list.replaceChildren();
    if (!filtered.length) {
      const empty = document.createElement("p");
      empty.className = "palette-empty";
      empty.setAttribute("role", "status");
      empty.textContent = "Nothing matches.";
      list.append(empty);
      input.removeAttribute("aria-activedescendant");
      return;
    }
    let group = "";
    filtered.forEach((item, index) => {
      if (item.group !== group) {
        group = item.group;
        const label = document.createElement("p");
        label.className = "palette-group";
        label.textContent = group;
        list.append(label);
      }
      const option = document.createElement("div");
      option.className = "palette-option";
      option.id = `palette-option-${index}`;
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", index === 0 ? "true" : "false");
      const name = document.createElement("span");
      name.textContent = item.label;
      option.append(name);
      if (item.hint) {
        const hint = document.createElement("span");
        hint.className = "palette-hint-text";
        hint.textContent = item.hint;
        option.append(hint);
      }
      option.addEventListener("pointermove", () => setActive(index));
      option.addEventListener("click", () => activate(item));
      list.append(option);
    });
    input.setAttribute("aria-activedescendant", "palette-option-0");
  };

  const setActive = (next: number) => {
    const options = [...list.querySelectorAll<HTMLElement>('[role="option"]')];
    if (!options.length) return;
    active = (next + options.length) % options.length;
    options.forEach((option, index) => {
      option.setAttribute("aria-selected", index === active ? "true" : "false");
    });
    const current = options[active];
    if (!current) return;
    input.setAttribute("aria-activedescendant", current.id);
    current.scrollIntoView({ block: "nearest" });
  };

  const activate = (item: PaletteItem | undefined) => {
    if (!item) return;
    if (item.action === "theme") {
      toggleTheme();
      close();
      return;
    }
    if (!item.href) return;
    close();
    if (item.external) {
      window.open(item.href, "_blank", "noopener,noreferrer");
      return;
    }
    window.location.assign(item.href);
  };

  const open = () => {
    lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    root.hidden = false;
    document.body.classList.add("palette-open");
    openers.forEach((button) => button.setAttribute("aria-expanded", "true"));
    input.value = "";
    render("");
    input.focus();
  };

  const close = () => {
    root.hidden = true;
    document.body.classList.remove("palette-open");
    openers.forEach((button) => button.setAttribute("aria-expanded", "false"));
    lastFocus?.focus();
  };

  openers.forEach((button) => button.addEventListener("click", open));
  closer.addEventListener("click", close);
  root.addEventListener("click", (event) => {
    if (event.target === root) close();
  });
  input.addEventListener("input", () => render(input.value));
  root.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === "Tab") {
      const first = input;
      const last = closer;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive(active + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(active - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      setActive(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActive(filtered.length - 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      activate(filtered[active]);
    }
  });

  document.addEventListener("keydown", (event) => {
    const meta = event.metaKey || event.ctrlKey;
    if (meta && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (root.hidden) open();
      else close();
      return;
    }
    if (event.key !== "/" || !root.hidden || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target;
    if (target instanceof HTMLElement) {
      const tag = target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable) return;
    }
    event.preventDefault();
    open();
  });
}

initTheme();
initShortcutLabel();
initStars();
initPalette();
