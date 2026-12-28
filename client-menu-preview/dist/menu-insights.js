(() => {
  const track = window.trackMenuEvent;
  const root = document.getElementById("preview-root");
  const data = document.getElementById("menu-data");
  if (!track || !root || !data || !("IntersectionObserver" in window)) return;

  const menu = JSON.parse(data.textContent);
  const byName = new Map(menu.map(item => [item.name, item]));
  const seen = new Set();
  const timers = new Map();
  const pending = new Map();
  let flushTimer, scanFrame, searchTimer, lastSearch = "";

  function listContext() {
    const query = root.querySelector("#menu-search")?.value.trim();
    if (query) return "Menu search results";
    const label = root.querySelector('.category-tabs button[aria-pressed="true"]')?.textContent.trim();
    const tab = label;
    return tab && tab !== "All" ? "Menu category: " + tab : "Menu all";
  }

  function itemFor(card) {
    return byName.get(card.querySelector("h3")?.textContent.trim());
  }

  function visibleEnough(card) {
    if (document.hidden || document.querySelector("dialog[open]") || !card.isConnected) return false;
    const rect = card.getBoundingClientRect();
    const width = Math.max(0, Math.min(rect.right, innerWidth) - Math.max(rect.left, 0));
    const height = Math.max(0, Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 0));
    return rect.width > 0 && rect.height > 0 && width * height >= rect.width * rect.height * .5;
  }

  function flush() {
    clearTimeout(flushTimer);
    for (const [list, items] of pending) {
      for (let i = 0; i < items.length; i += 20) {
        track("view_item_list", {
          item_list_name: list,
          items: items.slice(i, i + 20)
        });
      }
    }
    pending.clear();
  }

  function record(card) {
    timers.delete(card);
    if (!visibleEnough(card)) return;
    const item = itemFor(card);
    if (!item) return;
    const list = listContext();
    const key = list + "|" + item.id;
    if (seen.has(key)) return;
    seen.add(key);
    if (!pending.has(list)) pending.set(list, []);
    pending.get(list).push({
      item_id: item.id,
      item_name: item.name,
      item_category: item.category
    });
    clearTimeout(flushTimer);
    flushTimer = setTimeout(flush, 700);
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const card = entry.target;
      if (entry.isIntersecting && entry.intersectionRatio >= .5 && !document.hidden) {
        const item = itemFor(card);
        if (item && !seen.has(listContext() + "|" + item.id) && !timers.has(card)) {
          timers.set(card, setTimeout(() => record(card), 1000));
        }
      } else {
        clearTimeout(timers.get(card));
        timers.delete(card);
      }
    }
  }, { threshold: [.5] });

  function scan() {
    scanFrame = 0;
    observer.disconnect();
    for (const timer of timers.values()) clearTimeout(timer);
    timers.clear();
    if (document.hidden) return;
    for (const card of root.querySelectorAll("article.dish")) {
      const item = itemFor(card);
      if (item && !seen.has(listContext() + "|" + item.id)) observer.observe(card);
    }
  }

  function scheduleScan() {
    if (!scanFrame) scanFrame = requestAnimationFrame(scan);
  }

  root.addEventListener("input", event => {
    if (event.target.id !== "menu-search") return;
    scheduleScan();
    clearTimeout(searchTimer);
    const query = event.target.value.trim().toLowerCase();
    if (!query) {
      lastSearch = "";
      return;
    }
    searchTimer = setTimeout(() => {
      if (query.length < 2 || query === lastSearch) return;
      const matches = menu.filter(item => item.name.toLowerCase().includes(query));
      if (!matches.length) return;
      // Only send text taken from the menu catalog, never arbitrary input.
      const term = matches.length === 1 ? matches[0].name : matches.some(item => item.name.toLowerCase().includes(query)) ? query : null;
      if (!term) return;
      if (term === lastSearch) return;
      track("search", { search_term: term });
      lastSearch = term;
    }, 800);
  });

  new MutationObserver(scheduleScan).observe(root, {
    childList: true, subtree: true, attributes: true, attributeFilter: ["aria-pressed"]
  });
  document.addEventListener("visibilitychange", scheduleScan);
  document.addEventListener("close", scheduleScan, true);
  window.addEventListener("pagehide", flush);
  scheduleScan();
})();
