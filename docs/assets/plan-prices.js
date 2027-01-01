(() => {
  const keys = ["plus", "pro100", "pro200"];

  function readPrices(doc) {
    const prices = {};
    keys.forEach((key) => {
      const card = doc.querySelector(`[data-plan="${key}"]`);
      const amount = card?.querySelector(".plan-price strong")?.textContent.trim();
      if (amount && /^\d+$/.test(amount)) prices[key] = amount;
    });
    return prices;
  }

  function apply(prices) {
    document.querySelectorAll("[data-brand-price]").forEach((node) => {
      const key = node.getAttribute("data-brand-price");
      if (prices[key]) node.textContent = prices[key];
    });
  }

  const local = readPrices(document);
  if (keys.every((key) => local[key])) {
    apply(local);
    return;
  }

  fetch("/", { credentials: "same-origin" })
    .then((response) => response.text())
    .then((html) => apply(readPrices(new DOMParser().parseFromString(html, "text/html"))))
    .catch(() => {});
})();
