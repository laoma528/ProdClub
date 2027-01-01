(() => {
  const main = document.querySelector("main.guide-article");
  if (!main) return;

  const head = main.querySelector(".page-head");
  const article = main.querySelector(".article");
  const nav = main.querySelector(".article-nav");
  if (!head || !article) return;

  if (!head.querySelector(".guide-kicker")) {
    const kicker = document.createElement("p");
    kicker.className = "guide-kicker";
    kicker.textContent = "指南";
    head.querySelector("h1")?.before(kicker);
  }

  const formatDate = (value) => {
    const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return "";
    return `${match[1]} 年 ${Number(match[2])} 月 ${Number(match[3])} 日`;
  };

  const readingMinutes = () => {
    const text = article.innerText.replace(/\s+/g, "");
    return Math.max(1, Math.round(text.length / 400));
  };

  const jsonDate = () => {
    for (const node of document.querySelectorAll('script[type="application/ld+json"]')) {
      try {
        const data = JSON.parse(node.textContent || "null");
        const items = Array.isArray(data) ? data : [data];
        for (const item of items) {
          if (item?.dateModified || item?.datePublished) return item.dateModified || item.datePublished;
        }
      } catch {
        /* Ignore malformed structured data and keep looking. */
      }
    }
    return "";
  };

  const writeMeta = (dateValue) => {
    if (head.querySelector(".guide-meta")) return;
    const meta = document.createElement("p");
    meta.className = "guide-meta";
    const dateText = formatDate(dateValue);
    const minutes = readingMinutes();
    meta.textContent = dateText ? `更新于 ${dateText} · 约 ${minutes} 分钟读完` : `约 ${minutes} 分钟读完`;
    head.append(meta);
  };

  const canonical = document.querySelector('link[rel="canonical"]')?.href;
  writeMeta(jsonDate());
  if (canonical) {
    fetch("/sitemap.xml")
      .then((response) => (response.ok ? response.text() : ""))
      .then((xml) => {
        const escaped = canonical.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const match = xml.match(new RegExp(`<loc>${escaped}</loc><lastmod>([^<]+)</lastmod>`));
        if (!match) return;
        const meta = head.querySelector(".guide-meta");
        if (!meta) return;
        meta.textContent = `更新于 ${formatDate(match[1])} · 约 ${readingMinutes()} 分钟读完`;
      })
      .catch(() => {});
  }

  if (!nav) return;
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const items = links
    .map((link) => {
      const id = decodeURIComponent(link.getAttribute("href").slice(1));
      const target = document.getElementById(id);
      return target ? { link, target } : null;
    })
    .filter(Boolean);

  const highlight = () => {
    const marker = Math.min(window.innerHeight * 0.28, 220);
    let selected = 0;
    items.forEach((item, index) => {
      if (item.target.getBoundingClientRect().top <= marker) selected = index;
    });
    items.forEach((item, index) => {
      const active = index === selected;
      item.link.classList.toggle("is-active", active);
      if (active) item.link.setAttribute("aria-current", "location");
      else item.link.removeAttribute("aria-current");
    });
  };

  highlight();
  window.addEventListener("scroll", highlight, { passive: true });
  window.addEventListener("resize", highlight);
})();
