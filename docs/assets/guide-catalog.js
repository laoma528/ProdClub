(() => {
  const input = document.querySelector("[data-guide-search]");
  const status = document.querySelector("[data-guide-status]");
  const cards = [...document.querySelectorAll(".guide-card")];
  const groups = [...document.querySelectorAll(".guide-catalog-group, .guide-catalog-realm-block, .guide-catalog-tools")];
  const indexLinks = [...document.querySelectorAll(".guide-catalog-index a")];
  const menu = document.querySelector(".guide-catalog-menu");

  const mobile = window.matchMedia("(max-width: 760px)");
  function syncMenu() {
    if (menu) menu.open = !mobile.matches;
  }
  syncMenu();
  mobile.addEventListener("change", syncMenu);
  indexLinks.forEach((link) => link.addEventListener("click", () => {
    if (input?.value) {
      input.value = "";
      filter();
    }
    syncMenu();
  }));

  function normalize(value) {
    return value.toLowerCase().replace(/\s+/g, "");
  }

  function filter() {
    const query = normalize(input?.value || "");
    let visible = 0;
    cards.forEach((card) => {
      const item = card.closest("li");
      const haystack = normalize(card.textContent || "");
      const match = !query || haystack.includes(query);
      if (item) item.hidden = !match;
      if (match) visible += 1;
    });
    groups.forEach((group) => {
      if (group.classList.contains("guide-catalog-tools")) {
        group.hidden = Boolean(query);
        return;
      }
      const shown = [...group.querySelectorAll(".guide-card")].some((card) => !card.closest("li")?.hidden);
      group.hidden = Boolean(query) && !shown;
    });
    if (status) {
      status.textContent = query ? (visible ? `找到 ${visible} 篇指南` : "没有匹配的指南") : "";
    }
  }

  input?.addEventListener("input", filter);

  const targets = indexLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function markCurrent() {
    const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 2;
    let current = null;
    targets.forEach((target) => {
      if (target.hidden) return;
      current ??= target;
      if (target.getBoundingClientRect().top <= offset) current = target;
    });
    indexLinks.forEach((link) => {
      const active = current && link.getAttribute("href") === `#${current.id}`;
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  window.addEventListener("scroll", markCurrent, { passive: true });
  window.addEventListener("resize", markCurrent);
  window.addEventListener("pageshow", markCurrent);
  input?.addEventListener("input", markCurrent);
  markCurrent();
})();
