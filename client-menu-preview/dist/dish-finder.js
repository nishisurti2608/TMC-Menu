const finderImages = {
  "aloo-puff": "/images/menu/aloo-puff.webp",
  "amul-cheese-puff": "/images/menu/amul-cheese-puff.webp",
  "amul-cheese-dabeli": "/images/menu/cheese-dabeli.webp",
  "dabeli-one": "/images/menu/dabeli-single.jpg",
  "vada-pav-one": "/images/menu/vadapau.webp",
  "cheese-vada-pav": "/images/menu/cheese-vada-pav.jpg",
  "sev-malai-garlic-puff": "/images/menu/sev-malai-garlic-puff.webp",
  "samosa-chaat": "/images/menu/samosa-chat.webp",
  "chole-samosa-chaat": "/images/menu/chole-samosa-chat.webp",
  "paneer-royal": "/images/menu/paneer-royal-burger.webp",
  "spicy-paneer-royal": "/images/menu/spicy-paneer-burger.webp",
  "veggie-burger": "/images/menu/viggie-burger.webp",
  "spicy-veggie-burger": "/images/menu/spicy-vegie-burger.webp",
  "noodle-burger": "/images/menu/noodle-burger.webp",
  "pav-bhaji": "/images/menu/pau-bhaji.webp",
  "tava-pulao": "/images/menu/tava-pulao.webp",
  "pav-bhaji-tava-pulao": "/images/menu/butter-pavbhaji-tawa-pulao-combo.webp",
  "chole-kulcha": "/images/menu/chole-kulcha.webp",
  "chole-rice": "/images/menu/chole-rice.webp",
  "rajma-chawal": "/images/menu/rajma-chawal.webp",
  "paneer-naan": "/images/menu/tmc-special-paneer-butter-masala.webp",
  "paneer-rice": "/images/menu/paneer-special-rice.webp",
  "cheese-paneer-naan": "/images/menu/tmc-special-cheese-butter-masala.webp",
  "manchurian": "/images/menu/machurian.webp",
  "paneer-chilly": "/images/menu/paneer-chilly.webp",
  "fried-rice": "/images/menu/sezwan-rice.webp",
  "veg-noodles": "/images/menu/veg-noodels.webp"
};
(() => {
  const dialog = document.getElementById("dish-finder");
  const content = document.getElementById("finder-content");
  const progress = document.getElementById("finder-progress");
  if (!dialog || !content || !progress) return;

  const menu = new Map(JSON.parse(document.getElementById("menu-data").textContent).map(item => [item.id, item]));
  const catalog = [
    ["aloo-puff", "snack", "Street Food", ["buttery"]],
    ["amul-cheese-puff", "snack", "Street Food", ["cheesy"]],
    ["amul-cheese-dabeli", "snack", "Street Food", ["cheesy"]],
    ["dabeli-one", "snack", "Street Food", ["buttery"]],
    ["vada-pav-one", "snack", "Street Food", ["buttery", "spicy"]],
    ["cheese-vada-pav", "snack", "Street Food", ["cheesy"]],
    ["sev-malai-garlic-puff", "snack", "Street Food", ["cheesy"]],
    ["samosa-chaat", "snack", "Street Food", ["spicy"]],
    ["chole-samosa-chaat", "snack", "Street Food", ["spicy"]],
    ["paneer-royal", "meal", "Burgers", ["cheesy"]],
    ["spicy-paneer-royal", "meal", "Burgers", ["cheesy", "spicy"]],
    ["veggie-burger", "meal", "Burgers", []],
    ["spicy-veggie-burger", "meal", "Burgers", ["spicy"]],
    ["noodle-burger", "meal", "Burgers", []],
    ["pav-bhaji", "meal", "Street Food", ["buttery"]],
    ["tava-pulao", "meal", "Street Food", ["buttery"]],
    ["pav-bhaji-tava-pulao", "meal", "Street Food", ["buttery"]],
    ["chole-kulcha", "meal", "Rice & Naan", []],
    ["chole-rice", "meal", "Rice & Naan", []],
    ["rajma-chawal", "meal", "Rice & Naan", []],
    ["paneer-naan", "meal", "Rice & Naan", ["cheesy"]],
    ["paneer-rice", "meal", "Rice & Naan", ["cheesy"]],
    ["cheese-paneer-naan", "meal", "Rice & Naan", ["cheesy"]],
    ["manchurian", "meal", "Indo Chinese", ["spicy"]],
    ["paneer-chilly", "meal", "Indo Chinese", ["cheesy", "spicy"]],
    ["fried-rice", "meal", "Indo Chinese", ["spicy"]],
    ["veg-noodles", "meal", "Indo Chinese", []]
  ].filter(([id]) => menu.has(id) && finderImages[id]);
  const flavors = { buttery: "Buttery", cheesy: "Cheesy or paneer", spicy: "Spicy" };
  let answers = [];
  let lastId = "";
  const launcher = document.querySelector("[data-finder-open]");
  const title = document.getElementById("finder-title");

  function node(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }
  function button(label, className, action) {
    const el = node("button", className, label);
    el.type = "button";
    el.addEventListener("click", action);
    return el;
  }
  function matching() {
    return catalog.filter(([, meal, style]) =>
      meal === answers[0] && (answers[1] === "Surprise me" || style === answers[1]));
  }
  function scrollChat() {
    content.scrollTop = content.scrollHeight;
  }
  function message(text, sender = "bot") {
    const bubble = node("div", "finder-bubble " + (sender === "user" ? "finder-user" : "finder-bot"), text);
    bubble.setAttribute("aria-label", (sender === "user" ? "You: " : "TMC: ") + text);
    content.append(bubble);
    scrollChat();
  }
  function showQuestion() {
    const step = answers.length;
    progress.textContent = `Question ${step + 1} of 3`;
    message([
      "What are you in the mood for?",
      "Which style sounds good?",
      "What flavor do you prefer?"
    ][step]);
    let options;
    if (step === 0) options = [["A light snack", "snack"], ["A filling meal", "meal"]];
    if (step === 1) {
      const styles = [...new Set(catalog.filter(([, meal]) => meal === answers[0]).map(([, , style]) => style))];
      options = [...styles, "Surprise me"].map(style => [style, style]);
    }
    if (step === 2) {
      const available = new Set(matching().flatMap(([, , , tags]) => tags));
      options = [...available].map(key => [flavors[key], key]);
      options.push(["No preference", "any"]);
    }
    choices.replaceChildren();
    options.forEach(([label, value]) => choices.append(button(label, "finder-chip", () => {
      choices.replaceChildren();
      message(label, "user");
      answers.push(value);
      if (answers.length === 3) showResult();
      else showQuestion();
    })));
    scrollChat();
  }
  function showResult() {
    const matches = matching().filter(([, , , tags]) => answers[2] === "any" || tags.includes(answers[2]));
    const pool = matches.length ? matches : matching();
    const alternatives = pool.filter(([id]) => id !== lastId);
    const available = alternatives.length ? alternatives : pool;
    if (!available.length) {
      reset();
      return;
    }
    const [id] = available[Math.floor(Math.random() * available.length)];
    lastId = id;
    const item = menu.get(id);
    progress.textContent = "Your suggestion";
    message("Here’s a dish for you.");
    const card = node("div", "finder-chat-card");
    const photo = node("img", "finder-photo");
    photo.src = finderImages[id];
    photo.alt = item.name;
    const name = node("strong", "finder-dish-name", item.name);
    const price = node("span", "finder-price", "$" + item.price.toFixed(2) + " CAD");
    card.append(photo, name, price);
    content.append(card);
    choices.replaceChildren(button("Start over", "finder-chip", reset), button("Back to menu", "finder-chip", close));
    scrollChat();
  }
  function reset() {
    answers = [];
    content.replaceChildren();
    choices.replaceChildren();
    message("Hi! I can help you pick a TMC dish.");
    showQuestion();
  }
  function open() {
    if (dialog.open) return;
    dialog.show();
    launcher.setAttribute("aria-expanded", "true");
    if (!content.children.length) reset();
    scrollChat();
    dialog.querySelector(".finder-close").focus({ preventScroll: true });
  }
  function close() {
    if (!dialog.open) return;
    dialog.close();
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus({ preventScroll: true });
  }
  const choices = document.getElementById("finder-choices");
  launcher.addEventListener("click", () => dialog.open ? close() : open());
  dialog.querySelector(".finder-close").addEventListener("click", close);
  dialog.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  });
})();
