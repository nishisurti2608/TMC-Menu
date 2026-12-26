(() => {
  const dialog = document.getElementById("chef-dialog");
  const launch = document.getElementById("chef-launch");
  const stage = document.getElementById("chef-stage");
  const menu = new Map(JSON.parse(document.getElementById("menu-data").textContent).map(item => [item.id, item]));
  const ingredients = {
    pav: "Pav", bhaji: "Vegetable bhaji", butter: "Butter",
    bun: "Dabeli bun", potato: "Potato", sev: "Sev",
    vada: "Potato vada", cheese: "Cheese", rajma: "Kidney beans",
    rice: "Rice", spices: "Spices", paneer: "Paneer",
    naan: "Garlic naan", gravy: "Tomato gravy", chole: "Chickpeas",
    kulcha: "Kulcha", noodles: "Noodles", lemon: "Lemon",
    fries: "Fries", tea: "Tea", corn: "Corn"
  };

  function ingredientIcon(key) {
    return `<svg class="chef-food-icon" viewBox="0 0 64 64" aria-hidden="true"><use href="/images/chef-ingredients.svg#${key}"></use></svg>`;
  }
  const recipes = [
    ["pav-bhaji", ["pav", "bhaji", "butter"], "pau-bhaji.webp"],
    ["dabeli-one", ["bun", "potato", "sev"], "dabeli-single.jpg"],
    ["cheese-vada-pav", ["pav", "vada", "cheese"], "cheese-vada-pav.jpg"],
    ["rajma-chawal", ["rajma", "rice", "spices"], "rajma-chawal.webp"],
    ["paneer-naan", ["paneer", "naan", "gravy"], "tmc-special-paneer-butter-masala.webp"],
    ["chole-kulcha", ["chole", "kulcha", "spices"], "chole-kulcha.webp"]
  ].filter(([id]) => menu.has(id));
  const roundCount = Math.min(5, recipes.length);
  let rounds = [], round = 0, score = 0, selected = new Set(), options = [], attempts = 0, served = false;

  function shuffle(values) {
    const copy = [...values];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function focusTitle() {
    const title = stage.querySelector("#chef-title");
    if (title) {
      title.tabIndex = -1;
      title.focus();
    }
  }

  function intro() {
    stage.innerHTML = `
      <div class="chef-intro">
        <img class="chef-pot-art" src="/images/chef-pot.svg" alt="">
        <p class="chef-kicker">The waiting game</p>
        <h2 id="chef-title">TMC Master Chef</h2>
        <p>Welcome to the TMC kitchen! Read each menu order, pick its three ingredients, and serve it for points.</p>
        <p>Five orders. No rush. Can you earn the Master Chef title?</p>
        <button class="chef-primary" type="button" data-action="start">Start Cooking</button>
      </div>`;
  }

  function start() {
    rounds = shuffle(recipes).slice(0, roundCount);
    round = 0;
    score = 0;
    window.trackMenuEvent?.("master_chef_start");
    renderRound();
  }

  function renderRound() {
    selected = new Set();
    attempts = 0;
    served = false;
    const [id, needed] = rounds[round];
    const extras = shuffle(Object.keys(ingredients).filter(key => !needed.includes(key))).slice(0, 3);
    options = shuffle([...needed, ...extras]);
    stage.innerHTML = `
      <div class="chef-progress"><span>Order ${round + 1} of ${roundCount}</span><span>★ ${score} points</span></div>
      <div class="chef-progress-track" aria-hidden="true"><span style="width:${round / roundCount * 100}%"></span></div>
      <div class="chef-ticket">
        <p class="chef-kicker">Kitchen order</p>
        <h2 id="chef-title">${menu.get(id).name}</h2>
        <p>Choose the three ingredients that belong in this dish.</p>
      </div>
      <div class="chef-plating">
        <p class="chef-kicker" id="chef-plate-label">Your plate · 0 / 3</p>
        <div class="chef-plate" role="group" aria-labelledby="chef-plate-label"></div>
        <p class="chef-plate-hint">Tap an ingredient to remove it from the plate.</p>
      </div>
      <p class="chef-kicker">Ingredient pantry</p>
      <div class="chef-options" aria-label="Ingredient choices">
        ${options.map(key => `<button class="chef-ingredient" type="button" data-ingredient="${key}" aria-pressed="false">${ingredientIcon(key)}<span>${ingredients[key]}</span></button>`).join("")}
      </div>
      <div class="chef-feedback" role="status" hidden></div>
      <div class="chef-actions"><button class="chef-primary" type="button" data-action="serve" disabled>Serve Dish</button></div>`;
    updatePlate();
    focusTitle();
  }

  function updatePlate() {
    const plate = stage.querySelector(".chef-plate");
    plate.replaceChildren();
    stage.querySelector("#chef-plate-label").textContent = "Your plate · " + selected.size + " / 3";
    for (let i = 0; i < 3; i++) {
      const key = [...selected][i];
      const slot = document.createElement(key ? "button" : "span");
      slot.className = "chef-plate-slot slot-" + i + (key ? " filled" : "");
      if (key) {
        slot.type = "button";
        slot.dataset.remove = key;
        slot.setAttribute("aria-label", "Remove " + ingredients[key]);
        slot.title = ingredients[key];
        slot.innerHTML = ingredientIcon(key);
        slot.disabled = served;
      } else {
        slot.textContent = "+";
        slot.setAttribute("aria-hidden", "true");
      }
      plate.appendChild(slot);
    }
    for (const button of stage.querySelectorAll("[data-ingredient]")) {
      const active = selected.has(button.dataset.ingredient);
      button.setAttribute("aria-pressed", String(active));
      button.disabled = served || (selected.size === 3 && !active);
    }
    const serve = stage.querySelector('[data-action="serve"]');
    if (serve) serve.disabled = selected.size !== 3 || served;
  }

  function serveDish() {
    if (selected.size !== 3 || served) return;
    const [, needed, photo] = rounds[round];
    const correct = needed.filter(key => selected.has(key)).length;
    const feedback = stage.querySelector(".chef-feedback");
    feedback.hidden = false;
    if (correct !== 3) {
      attempts++;
      feedback.textContent = correct + " of 3 ingredients match. Tap a selected ingredient to swap it and try again.";
      return;
    }
    served = true;
    const earned = Math.max(20, 100 - attempts * 20);
    score += earned;
    if (round + 1 === roundCount) window.trackMenuEvent?.("master_chef_complete");
    feedback.textContent = "Perfect plate! +" + earned + " points";
    const photoElement = document.createElement("img");
    photoElement.className = "chef-reveal";
    photoElement.src = "/images/menu/" + photo;
    photoElement.alt = menu.get(rounds[round][0]).name;
    feedback.after(photoElement);
    const button = stage.querySelector('[data-action="serve"]');
    button.dataset.action = "next";
    button.textContent = round + 1 === roundCount ? "See Results" : "Next Order";
    updatePlate();
    button.disabled = false;
    button.focus();
  }

  function result() {
    const rank = score >= 400 ? "TMC Master Chef" : score >= 300 ? "TMC Sous Chef" : "TMC Kitchen Star";
    stage.innerHTML = `
      <div class="chef-result">
        <img class="chef-pot-art" src="/images/chef-pot.svg" alt="">
        <p class="chef-kicker">Kitchen complete</p>
        <h2 id="chef-title">${rank}</h2>
        <p>You served ${roundCount} dishes and earned <strong>${score} points</strong>.</p>
        <button class="chef-primary" type="button" data-action="start">Play Again</button>
        <button class="chef-secondary" type="button" data-action="close">Back to Menu</button>
      </div>`;
    focusTitle();
  }

  launch.addEventListener("click", () => {
    if (!stage.children.length) intro();
    dialog.showModal();
  });
  dialog.querySelector(".chef-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => launch.focus());
  stage.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button || button.disabled) return;
    const remove = button.dataset.remove;
    if (remove && !served) {
      selected.delete(remove);
      stage.querySelector(".chef-feedback").hidden = true;
      updatePlate();
      stage.querySelector(`[data-ingredient="${remove}"]`)?.focus();
      return;
    }
    const key = button.dataset.ingredient;
    if (key && !served) {
      if (selected.has(key)) selected.delete(key);
      else if (selected.size < 3) selected.add(key);
      stage.querySelector(".chef-feedback").hidden = true;
      updatePlate();
      return;
    }
    switch (button.dataset.action) {
      case "start": start(); break;
      case "serve": serveDish(); break;
      case "next":
        if (++round === roundCount) result();
        else renderRound();
        break;
      case "close": dialog.close(); break;
    }
  });
})();
