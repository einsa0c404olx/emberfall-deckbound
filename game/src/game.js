// Emberfall Deckbound — a complete roguelike deckbuilder in the browser.
// Climb a branching map of rooms, fight turn-based card battles against
// enemies whose intents you can read, draft new cards, rest, shop, and
// face the Ashen Monarch at the summit. Fully offline, no assets.

import { CARD_LIBRARY, STARTER_DECK, REWARD_POOL, ENEMY_LIBRARY, RELIC_LIBRARY, EVENT_LIBRARY } from "./data.js";
import { backdropSvg, heroSvg, enemySvg, cardArtSvg } from "./art.js";
import { playSound, setMuted, isMuted } from "./audio.js";

const screenEl = document.getElementById("screen");
const topbarEl = document.getElementById("topbar");
const overlayEl = document.getElementById("overlay");
const floatersEl = document.getElementById("floaters");
const stageEl = document.getElementById("stage");
document.getElementById("backdrop").innerHTML = backdropSvg();

// ---------- seeded random ----------
function hashSeed(text) {
  let h = 2166136261;
  for (const ch of String(text)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
let rngState = hashSeed("emberfall");
function rng() {
  rngState ^= rngState << 13; rngState ^= rngState >>> 17; rngState ^= rngState << 5;
  return ((rngState >>> 0) % 100000) / 100000;
}
function randInt(min, max) { return min + Math.floor(rng() * (max - min + 1)); }
function pick(list) { return list[Math.floor(rng() * list.length)]; }
function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------- run state ----------
let uidCounter = 1;
let run = null;
let combat = null;
let screen = "title";
let pendingPick = null; // {kind: "upgrade"|"remove", after: "map"|"event"}

function makeCard(key, upgraded = false) {
  return { uid: uidCounter++, key, upgraded };
}
function cardDef(card) {
  const base = CARD_LIBRARY[card.key];
  return card.upgraded && base.up ? { ...base, ...base.up } : base;
}

function newRun(seedText) {
  rngState = hashSeed(seedText || "emberfall");
  uidCounter = 1;
  run = {
    seed: seedText || "emberfall",
    hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.map((key) => makeCard(key)),
    relics: [], map: buildMap(), currentNode: null, floor: 0,
    stats: { battles: 0, cardsPlayed: 0, goldEarned: 0, turns: 0, maxHeat: 0, damageDealt: 0 },
    phoenixUsed: false, log: "The mountain is awake. Choose your first room.",
  };
  combat = null;
  screen = "map";
}

// ---------- map generation ----------
const NODE_GLYPHS = { battle: "⚔", elite: "☠", rest: "♨", shop: "◈", event: "?", treasure: "✦", boss: "♛" };
const NODE_LABELS = { battle: "Battle", elite: "Elite", rest: "Rest", shop: "Shop", event: "Event", treasure: "Treasure", boss: "THE MONARCH" };

function buildMap() {
  const rowCounts = [2, 3, 3, 2, 3, 2, 3, 1];
  const rows = [];
  rowCounts.forEach((count, row) => {
    const nodes = [];
    for (let i = 0; i < count; i++) {
      let type = "battle";
      if (row === rowCounts.length - 1) type = "boss";
      else if (row === 0) type = "battle";
      else if (row === 6 && i === 1) type = "rest";
      else {
        const roll = rng();
        if (row >= 3 && roll < 0.16) type = "elite";
        else if (roll < 0.30) type = "event";
        else if (roll < 0.42) type = "rest";
        else if (roll < 0.54) type = "shop";
        else if (roll < 0.62) type = "treasure";
      }
      const spread = count === 1 ? 0.5 : 0.14 + (0.72 * i) / (count - 1);
      nodes.push({
        id: `r${row}n${i}`, row, col: i, type,
        x: Math.round(60 + spread * 860 + randInt(-16, 16)),
        y: row === rowCounts.length - 1 ? 64 : Math.round(490 - row * 56),
        edges: [], done: false,
      });
    }
    rows.push(nodes);
  });
  for (let row = 0; row < rows.length - 1; row++) {
    for (const node of rows[row]) {
      const sorted = [...rows[row + 1]].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.edges.push(sorted[0].id);
      if (sorted[1] && rng() < 0.55) node.edges.push(sorted[1].id);
    }
    // make sure every node above is reachable from somewhere below
    for (const above of rows[row + 1]) {
      if (!rows[row].some((n) => n.edges.includes(above.id))) {
        const nearest = [...rows[row]].sort((a, b) => Math.abs(a.x - above.x) - Math.abs(b.x - above.x))[0];
        nearest.edges.push(above.id);
      }
    }
  }
  return rows;
}
function allNodes() { return run.map.flat(); }
function nodeById(id) { return allNodes().find((n) => n.id === id); }
function availableNodes() {
  if (!run.currentNode) return run.map[0];
  return nodeById(run.currentNode).edges.map(nodeById).filter((n) => n && !n.done);
}

// ---------- shared rendering ----------
function cardHtml(card, extraClass = "", attrs = "") {
  const def = cardDef(card);
  const rarityStars = { starter: "·", common: "◆", uncommon: "◆◆", rare: "◆◆◆" }[def.rarity] || "◆";
  return `
  <div class="card ${def.type} ${def.rarity} ${extraClass}" ${attrs} title="${esc(def.name)}">
    <div class="cost">${def.cost}</div>
    ${def.retain ? `<div class="kw">RETAIN</div>` : ""}${def.exhaust ? `<div class="kw exhaust-kw">EXHAUST</div>` : ""}
    <div class="cname">${esc(def.name)}${card.upgraded ? " +" : ""}</div>
    <div class="cart">${cardArtSvg(def.icon, def.hue)}</div>
    <div class="ctype">${def.type}</div>
    <div class="ctext">${def.text}</div>
    <div class="rarity">${rarityStars}</div>
  </div>`;
}

function renderTopbar() {
  if (!run || screen === "title") {
    topbarEl.innerHTML = `<span class="brand">EMBERFALL DECKBOUND</span><span class="spacer"></span>
      <button data-action="howto">? How to play</button>
      <button data-action="mute">${isMuted() ? "♪ Sound off" : "♪ Sound on"}</button>`;
    return;
  }
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const relics = run.relics.map((id) =>
    `<span class="relic" title="${esc(RELIC_LIBRARY[id].name)} — ${esc(RELIC_LIBRARY[id].text)}">${RELIC_LIBRARY[id].glyph}</span>`).join("");
  topbarEl.innerHTML = `
    <span class="brand">EMBERFALL</span>
    <span class="stat">♥ <b>${run.hp}/${run.maxHp}</b><span class="hpbar"><i style="width:${hpPct}%"></i></span></span>
    <span class="stat">◈ <b>${run.gold}</b> gold</span>
    <span class="stat">Floor <b>${run.floor + 1}</b> / 8</span>
    <span class="relicrow">${relics}</span>
    <span class="spacer"></span>
    <button data-action="howto" title="How to play (H)">?</button>
    <button data-action="view-deck">Deck (${run.deck.length})</button>
    <button data-action="mute">${isMuted() ? "♪ Off" : "♪ On"}</button>`;
}

function floater(text, x, y, color = "#ffd98a", size = 34) {
  const el = document.createElement("div");
  el.className = "floater";
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.color = color;
  el.style.fontSize = `${size}px`;
  floatersEl.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}
function floaterOn(selector, text, color, size) {
  const el = screenEl.querySelector(selector);
  if (!el) return;
  const stageRect = stageEl.getBoundingClientRect();
  const scale = stageRect.width / 1280;
  const rect = el.getBoundingClientRect();
  floater(text, (rect.left + rect.width / 2 - stageRect.left) / scale,
    (rect.top + rect.height / 3 - stageRect.top) / scale, color, size);
}
function banner(text) {
  const el = document.createElement("div");
  el.className = "turn-banner";
  el.textContent = text;
  floatersEl.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

function render() {
  renderTopbar();
  if (screen === "title") renderTitle();
  else if (screen === "map") renderMap();
  else if (screen === "combat") renderCombat();
  else if (screen === "reward") renderReward();
  else if (screen === "rest") renderRest();
  else if (screen === "shop") renderShop();
  else if (screen === "event") renderEvent();
  else if (screen === "pick") renderPick();
  else if (screen === "end") renderEnd();
}

// ---------- title ----------
function renderTitle() {
  const samples = ["wildfire", "molten_lance", "phoenix_heart"].map((k) => makeCard(k));
  screenEl.innerHTML = `
  <div class="screen-pad">
    <div class="title-wrap">
      <h1 class="game-title">EMBER<span class="fall">FALL</span><br>DECKBOUND</h1>
      <p class="tagline">Draft your deck. Read their intents. Climb the burning mountain.</p>
      <div class="title-cards">${samples.map((c, i) =>
        cardHtml(c, "", `style="transform:rotate(${(i - 1) * 7}deg) translateY(${Math.abs(i - 1) * 10}px)"`)).join("")}
      </div>
      <div class="howto">
        <div><b>⚔ Fight</b>Play cards with Energy. Enemies show their intent — block the big hits, burn the rest.</div>
        <div><b>◆ Draft</b>Win rooms to add cards, rest to upgrade, shop and gamble on events.</div>
        <div><b>♛ Ascend</b>Eight floors of branching rooms end at the Ashen Monarch. One life. No mercy.</div>
      </div>
      <div class="title-btns">
        <button class="bigbtn" data-action="start">BEGIN THE CLIMB</button>
        <button class="ghostbtn" data-action="howto">How to play</button>
      </div>
      <label class="seedrow">Run seed <input id="seed-input" value="emberfall" maxlength="24">
        <span>Keys: <span class="kbd">1</span>–<span class="kbd">9</span> play card · <span class="kbd">E</span> end turn</span></label>
    </div>
  </div>`;
}

// ---------- map ----------
function renderMap() {
  const available = new Set(availableNodes().map((n) => n.id));
  let edges = "";
  for (const node of allNodes()) {
    for (const targetId of node.edges) {
      const target = nodeById(targetId);
      const lit = available.has(targetId) && (run.currentNode === node.id || !run.currentNode);
      const walked = node.done && target.done;
      if (lit) edges += `<line x1="${node.x}" y1="${node.y}" x2="${target.x}" y2="${target.y}"
        stroke="rgba(255,140,50,.35)" stroke-width="11" stroke-linecap="round"/>`;
      edges += `<line x1="${node.x}" y1="${node.y}" x2="${target.x}" y2="${target.y}"
        stroke="${lit ? "#ffc98a" : walked ? "rgba(255,190,130,.75)" : "rgba(245,220,186,.42)"}"
        stroke-width="${lit ? 4.5 : 3}"
        stroke-dasharray="${lit || walked ? "0" : "2 9"}" stroke-linecap="round"/>`;
    }
  }
  const nodes = allNodes().map((node) => {
    const cls = ["map-node", node.type === "boss" ? "boss" : "",
      available.has(node.id) ? "available" : "",
      node.done ? "done" : "",
      run.currentNode === node.id ? "current" : ""].join(" ");
    const side = node.type === "boss" ? "below" : node.x < 490 ? "right" : "left";
    return `<div class="${cls}" style="left:${node.x}px;top:${node.y}px"
      ${available.has(node.id) ? `data-action="enter-node" data-id="${node.id}"` : ""}
      title="${NODE_LABELS[node.type]}">${NODE_GLYPHS[node.type]}
      ${run.currentNode === node.id ? `<span class="you-tag ${side === "right" ? "on-left" : "on-right"}">${side === "right" ? "YOU ▸" : "◂ YOU"}</span>` : ""}
      <span class="nlab ${side}">${NODE_LABELS[node.type]}</span></div>`;
  }).join("");
  screenEl.innerHTML = `
  <div class="map-wrap">
    <div class="map-title"><h2>THE BURNING STAIR</h2>
      <p>${esc(run.log)} Glowing rooms are within reach.</p></div>
    <div class="map-board">
      <svg class="edges" viewBox="0 0 980 520">${edges}</svg>
      ${nodes}
    </div>
    <div class="panel map-legend"><b>ROOMS</b><br>
      ⚔ Battle &nbsp; ☠ Elite<br>♨ Rest &nbsp;&nbsp;&nbsp; ◈ Shop<br>
      ? Event &nbsp;&nbsp; ✦ Treasure<br>♛ The Ashen Monarch</div>
  </div>`;
}

function enterNode(id) {
  const node = nodeById(id);
  if (!node || !availableNodes().some((n) => n.id === id)) return;
  playSound("click");
  run.currentNode = id;
  run.floor = node.row;
  node.done = true;
  if (node.type === "battle" || node.type === "elite" || node.type === "boss") startCombat(node);
  else if (node.type === "rest") { screen = "rest"; render(); }
  else if (node.type === "shop") { buildShop(); screen = "shop"; render(); }
  else if (node.type === "event") { run.event = pick(EVENT_LIBRARY); screen = "event"; render(); }
  else if (node.type === "treasure") {
    const relic = grantRelic();
    run.gold += 35; run.stats.goldEarned += 35;
    run.log = relic ? `A cache held the ${RELIC_LIBRARY[relic].name} and 35 gold.` : "A cache held 75 gold.";
    if (!relic) { run.gold += 40; run.stats.goldEarned += 40; }
    playSound("gold");
    screen = "map"; render();
  }
}

function grantRelic() {
  const owned = new Set(run.relics);
  const options = Object.keys(RELIC_LIBRARY).filter((id) => !owned.has(id));
  if (!options.length) return null;
  const id = pick(options);
  run.relics.push(id);
  return id;
}
function hasRelic(id) { return run.relics.includes(id); }

// ---------- reward ----------
function renderReward() {
  const r = run.reward;
  screenEl.innerHTML = `
  <div class="center-col">
    <h2>VICTORY</h2>
    <p class="sub">The ash settles. Choose one card to add to your deck.</p>
    <div class="goldline">◈ +${r.gold} gold${r.relic ? ` &nbsp;·&nbsp; Relic found: ${RELIC_LIBRARY[r.relic].glyph} ${RELIC_LIBRARY[r.relic].name}` : ""}</div>
    <div class="pickrow">
      ${r.cards.map((card, i) => cardHtml(card, "", `data-action="take-card" data-index="${i}"`)).join("")}
    </div>
    <div style="height:30px"></div>
    <button class="ghostbtn" data-action="skip-reward">Skip — keep the deck lean</button>
  </div>`;
}

// ---------- rest ----------
function renderRest() {
  const healAmount = Math.round(run.maxHp * 0.3);
  screenEl.innerHTML = `
  <div class="center-col">
    <h2>♨ EMBER REST</h2>
    <p class="sub">A sheltered ledge, a low fire, a moment to breathe. HP ${run.hp}/${run.maxHp}</p>
    <div class="choice-row">
      <div class="panel choice-card" data-action="rest-heal">
        <div class="glyph">♥</div><h3>Rest</h3>
        <p>Sleep beside the coals and heal <b>${healAmount} HP</b>.</p></div>
      <div class="panel choice-card" data-action="rest-upgrade">
        <div class="glyph">⚒</div><h3>Forge</h3>
        <p>Upgrade one card in your deck. Upgraded cards hit harder forever.</p></div>
    </div>
  </div>`;
}

// ---------- shop ----------
function buildShop() {
  const cards = shuffle(REWARD_POOL).slice(0, 3).map((key) => {
    const rarity = CARD_LIBRARY[key].rarity;
    const price = rarity === "rare" ? randInt(140, 175) : rarity === "uncommon" ? randInt(85, 115) : randInt(50, 75);
    return { kind: "card", card: makeCard(key), price, sold: false };
  });
  run.shop = [
    ...cards,
    { kind: "heal", price: 45, sold: false },
    { kind: "remove", price: 75, sold: false },
  ];
}
function renderShop() {
  const items = run.shop.map((item, i) => {
    if (item.kind === "card") {
      return `<div class="shop-item ${item.sold ? "sold" : ""}">
        ${cardHtml(item.card, "", item.sold ? "" : `data-action="buy" data-index="${i}"`)}
        <div class="price">◈ ${item.price}</div></div>`;
    }
    const label = item.kind === "heal" ? "♥ Heal 25 HP" : "✂ Remove a card";
    return `<div class="shop-item ${item.sold ? "sold" : ""}">
      <div class="panel choice-card" style="width:196px;height:278px" ${item.sold ? "" : `data-action="buy" data-index="${i}"`}>
        <div class="glyph">${item.kind === "heal" ? "♥" : "✂"}</div><h3>${label.split(" ").slice(1).join(" ")}</h3>
        <p>${item.kind === "heal" ? "A bitter tonic that knits burns closed." : "The merchant feeds one card to the fire."}</p>
      </div><div class="price">◈ ${item.price}</div></div>`;
  }).join("");
  screenEl.innerHTML = `
  <div class="center-col">
    <h2>◈ THE CINDER MARKET</h2>
    <p class="sub">“Everything burns, friend. Spend before it does.” &nbsp; You hold ◈ ${run.gold} gold.</p>
    <div class="shop-grid">${items}</div>
    <div style="height:26px"></div>
    <button class="bigbtn" data-action="leave-room">LEAVE</button>
  </div>`;
}

// ---------- event ----------
function renderEvent() {
  const ev = run.event;
  screenEl.innerHTML = `
  <div class="center-col">
    <h2>? ${esc(ev.title).toUpperCase()}</h2>
    <p class="sub" style="max-width:820px">${esc(ev.body)}</p>
    <div class="choice-row">
      ${ev.choices.map((choice, i) => `
      <div class="panel choice-card" data-action="event-choice" data-index="${i}">
        <h3>${esc(choice.label)}</h3><p>${esc(choice.detail)}</p></div>`).join("")}
    </div>
  </div>`;
}

function resolveEvent(choice) {
  const backToMap = (message) => { run.log = message; screen = "map"; render(); };
  switch (choice.effect) {
    case "blood_for_rare": {
      run.hp = Math.max(1, run.hp - 8);
      const rares = REWARD_POOL.filter((k) => CARD_LIBRARY[k].rarity === "rare");
      const card = makeCard(pick(rares));
      run.deck.push(card);
      playSound("burn");
      backToMap(`The vent took its price and gave you ${cardDef(card).name}.`);
      break;
    }
    case "gold": run.gold += 45; run.stats.goldEarned += 45; playSound("gold");
      backToMap("The whispers paid 45 gold and went quiet."); break;
    case "gold_big": run.gold += 60; run.stats.goldEarned += 60; playSound("gold");
      backToMap("You pocketed 60 gold worth of warm slag."); break;
    case "pay_heal":
      if (run.gold >= choice.cost) { run.gold -= choice.cost; healPlayer(22); playSound("heal"); backToMap("The pilgrim's poultice did its work."); }
      else backToMap("You could not pay. The pilgrim bowed and left.");
      break;
    case "upgrade_random": {
      const options = run.deck.filter((c) => !c.upgraded);
      if (options.length) { const c = pick(options); c.upgraded = true; backToMap(`A blessing settled on ${cardDef(c).name}.`); }
      else backToMap("Your deck already gleams.");
      break;
    }
    case "upgrade_choice": pendingPick = { kind: "upgrade", after: "map" }; screen = "pick"; render(); break;
    case "remove_choice": pendingPick = { kind: "remove", after: "map" }; screen = "pick"; render(); break;
    default: backToMap("You climbed on, unchanged.");
  }
}

// ---------- card picker (upgrade / remove) ----------
function renderPick() {
  const title = pendingPick.kind === "upgrade" ? "⚒ CHOOSE A CARD TO UPGRADE" : "✂ CHOOSE A CARD TO REMOVE";
  const cards = run.deck
    .filter((c) => pendingPick.kind === "remove" || !c.upgraded)
    .map((card) => cardHtml(card, "", `data-action="pick-card" data-uid="${card.uid}"`)).join("");
  screenEl.innerHTML = `
  <div class="center-col" style="padding-top:22px">
    <h2 style="font-size:38px">${title}</h2>
    <div class="deck-grid">${cards || "<p class='sub'>Nothing left to change.</p>"}</div>
    <button class="ghostbtn" data-action="cancel-pick">Back</button>
  </div>`;
}

// ---------- end screens ----------
function runScore() {
  const s = run.stats;
  return (run.floor + 1) * 100 + s.battles * 150 + s.damageDealt * 2
    + s.goldEarned + run.deck.length * 10 + run.relics.length * 120
    + (run.hp > 0 ? 1000 + run.hp * 10 : 0);
}
function renderEnd() {
  const won = run.hp > 0;
  const s = run.stats;
  const cells = [
    ["Floors climbed", `${run.floor + 1} / 8`], ["Battles won", s.battles],
    ["Cards played", s.cardsPlayed], ["Damage dealt", s.damageDealt],
    ["Gold earned", s.goldEarned], ["Peak Heat", `${s.maxHeat} 🔥`],
    ["Final deck", `${run.deck.length} cards`], ["Relics", run.relics.length],
  ];
  screenEl.innerHTML = `
  <div class="screen-pad"><div class="end-wrap">
    <h2>${won ? "♛ THE MOUNTAIN FALLS" : "☠ ASHES TO ASHES"}</h2>
    <p class="tagline">${won
      ? "The Ashen Monarch crumbles. Emberfall is yours, deckbound."
      : "The stair keeps another climber. Your deck scatters on the wind."}</p>
    <div class="score-line">RUN SCORE <b>${runScore().toLocaleString("en-US")}</b></div>
    <div class="panel stats-grid">
      ${cells.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join("")}
    </div>
    <p class="sub">Seed “${esc(run.seed)}” · ${s.turns} turns of combat</p>
    <button class="bigbtn" data-action="restart">CLIMB AGAIN</button>
  </div></div>`;
}

function healPlayer(amount) {
  run.hp = Math.min(run.maxHp, run.hp + amount);
}

// ---------- combat setup ----------
function encounterFor(node) {
  const floor = node.row;
  if (node.type === "boss") return ["ashen_monarch"];
  if (node.type === "elite") return rng() < 0.5 ? ["furnace_knight"] : ["furnace_knight", "ember_bat"];
  const early = [["cinder_imp"], ["ember_bat", "ember_bat"], ["slag_hound"], ["cinder_imp", "ember_bat"]];
  const mid = [["ash_wraith"], ["coal_golem"], ["pyre_serpent"], ["slag_hound", "cinder_imp"], ["ash_wraith", "ember_bat"]];
  const late = [["coal_golem", "ember_bat"], ["pyre_serpent", "ash_wraith"], ["slag_hound", "slag_hound"], ["ash_wraith", "ash_wraith"]];
  return pick(floor <= 1 ? early : floor <= 4 ? mid : late);
}

function makeEnemy(key, floor) {
  const def = ENEMY_LIBRARY[key];
  const hp = Math.round(def.hp * (1 + floor * 0.045) * (0.94 + rng() * 0.12));
  return {
    key, name: def.name, art: def.art, scale: def.scale, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, burn: 0, vuln: 0, weak: 0, might: 0,
    moves: def.moves, moveIdx: randInt(0, def.moves.length - 1),
  };
}
function enemyIntent(enemy) {
  return enemy.moves[enemy.moveIdx % enemy.moves.length];
}
function intentText(enemy) {
  const move = enemyIntent(enemy);
  if (move.kind === "attack") {
    const each = Math.max(1, Math.floor((move.value + enemy.might) * (enemy.weak > 0 ? 0.75 : 1)));
    return { label: `⚔ ${each}${move.hits > 1 ? ` × ${move.hits}` : ""}`, cls: "" };
  }
  if (move.kind === "drain") return { label: `☾ Drain ${move.value}`, cls: "buff" };
  if (move.kind === "defend") return { label: `🛡 Block ${move.value}`, cls: "calm" };
  if (move.kind === "buff") return { label: `▲ ${move.label || "Powers up"}`, cls: "buff" };
  return { label: `☾ ${move.label || "Hexes you"}`, cls: "buff" };
}

function startCombat(node) {
  const enemies = encounterFor(node).map((key) => makeEnemy(key, node.row));
  combat = {
    node, enemies,
    drawPile: shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, turn: 0, busy: false, heat: 0, tempMight: 0,
    playerBlock: hasRelic("basalt_ring") ? 5 : 0,
    might: 0, thorns: 0, regen: 0, plating: 0,
    playerBurn: 0, playerVuln: 0, playerWeak: 0,
    target: 0, log: node.type === "boss"
      ? "The Ashen Monarch rises from his throne of cinders."
      : `${enemies.map((e) => e.name).join(" and ")} block${enemies.length > 1 ? "" : "s"} the stair!`,
  };
  screen = "combat";
  beginPlayerTurn(true);
}

function drawCards(count) {
  for (let i = 0; i < count; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = shuffle(combat.discardPile);
      combat.discardPile = [];
    }
    if (combat.hand.length < 10) combat.hand.push(combat.drawPile.pop());
  }
}

function beginPlayerTurn(first = false) {
  combat.turn += 1;
  combat.heat = 0;
  combat.tempMight = 0;
  run.stats.turns += 1;
  combat.energy = combat.maxEnergy + (first && hasRelic("ember_heart") ? 1 : 0);
  if (!first) combat.playerBlock = 0;
  if (combat.plating) combat.playerBlock += combat.plating;
  if (combat.regen && run.hp > 0) { healPlayer(combat.regen); floaterOn(".hero-side", `+${combat.regen} ♥`, "#a8e88a", 30); }
  if (combat.playerBurn > 0) {
    damagePlayer(combat.playerBurn, true);
    floaterOn(".hero-side", `🔥 ${combat.playerBurn}`, "#ff9a5e", 32);
    combat.playerBurn = Math.max(0, combat.playerBurn - 1);
    if (run.hp <= 0) return;
  }
  drawCards(5 + (first && hasRelic("soot_charm") ? 1 : 0));
  combat.busy = false;
  render();
  if (!first) banner("YOUR TURN");
}

function livingEnemies() { return combat.enemies.filter((e) => e.hp > 0); }
function currentTarget() {
  const alive = livingEnemies();
  if (!alive.length) return null;
  if (!combat.enemies[combat.target] || combat.enemies[combat.target].hp <= 0) {
    combat.target = combat.enemies.indexOf(alive[0]);
  }
  return combat.enemies[combat.target];
}

// Heat: every card played stokes the meter. At 3 Heat you Kindle
// (+1 Energy); at 5 you Blaze (+3 attack damage for the turn).
function gainHeat(amount) {
  const before = combat.heat;
  combat.heat = Math.min(6, combat.heat + amount);
  run.stats.maxHeat = Math.max(run.stats.maxHeat, combat.heat);
  if (before < 3 && combat.heat >= 3) {
    combat.energy += 1;
    floaterOn(".heat-meter", "🔥 KINDLED +1 Energy", "#ffb45e", 29);
    playSound("burn");
  }
  if (before < 5 && combat.heat >= 5) {
    combat.tempMight += 3;
    floaterOn(".heat-meter", "🔥 BLAZING +3 damage", "#ff8a3c", 29);
    banner("BLAZING");
  }
}

function damageEnemy(enemy, rawAmount, ignoreBlock = false) {
  if (enemy.hp <= 0) return 0;
  let amount = rawAmount;
  if (!ignoreBlock && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, amount);
    enemy.block -= absorbed;
    amount -= absorbed;
    if (absorbed > 0) floaterOn(`[data-enemy="${combat.enemies.indexOf(enemy)}"]`, `🛡 ${absorbed}`, "#bfe3ff", 27);
  }
  enemy.hp = Math.max(0, enemy.hp - amount);
  run.stats.damageDealt += amount;
  if (enemy.boss && !enemy.phase && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase = true;
    enemy.might += 2;
    enemy.block += 10;
    enemy.moveIdx = 2; // next intent: the three-blow sceptre flurry
    combat.log = "The Monarch's mask cracks — he is ENRAGED. Might up, guard up!";
    banner("THE MONARCH ENRAGES");
    playSound("burn");
  }
  const el = screenEl.querySelector(`[data-enemy="${combat.enemies.indexOf(enemy)}"]`);
  if (el) { el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit"); }
  if (amount > 0) floaterOn(`[data-enemy="${combat.enemies.indexOf(enemy)}"]`, `-${amount}`, "#ffd98a", amount >= 18 ? 46 : 36);
  return amount;
}

function damagePlayer(rawAmount, ignoreBlock = false) {
  let amount = rawAmount;
  if (!ignoreBlock && combat.playerBlock > 0) {
    const absorbed = Math.min(combat.playerBlock, amount);
    combat.playerBlock -= absorbed;
    amount -= absorbed;
    if (absorbed > 0) floaterOn(".hero-side", `🛡 ${absorbed}`, "#bfe3ff", 27);
  }
  run.hp -= amount;
  if (amount > 0) {
    floaterOn(".hero-side", `-${amount}`, "#ff8a7a", amount >= 16 ? 46 : 36);
    playSound("hurt");
    const hero = screenEl.querySelector(".hero-side .fighter");
    if (hero) { hero.classList.remove("hit"); void hero.offsetWidth; hero.classList.add("hit"); }
  }
  if (run.hp <= 0 && hasRelic("phoenix_down") && !run.phoenixUsed) {
    run.phoenixUsed = true;
    run.hp = Math.round(run.maxHp * 0.3);
    combat.log = "The Phoenix Down flares — you rise from your own ashes!";
    playSound("heal");
    banner("REBORN");
  }
  return amount;
}

async function playCard(handIndex) {
  if (!combat || combat.busy || screen !== "combat") return;
  const card = combat.hand[handIndex];
  if (!card) return;
  const def = cardDef(card);
  const isX = def.cost === "X";
  const cost = isX ? combat.energy : def.cost;
  if (isX ? combat.energy < 1 : def.cost > combat.energy) {
    combat.log = `Not enough Energy for ${def.name}.`;
    render();
    return;
  }
  combat.busy = true;
  combat.energy -= cost;
  combat.hand.splice(handIndex, 1);
  run.stats.cardsPlayed += 1;
  gainHeat(1 + (def.heat || 0));
  playSound(def.type === "attack" ? "hit" : def.heal ? "heal" : "card");
  const targets = def.all ? livingEnemies() : [currentTarget()].filter(Boolean);

  const baseDamage = def.dmgPerEnergy ? def.dmgPerEnergy * cost : def.dmg;
  if (baseDamage) {
    for (const enemy of targets) {
      const hits = def.hits || 1;
      for (let h = 0; h < hits && enemy.hp > 0; h++) {
        let amount = baseDamage + combat.might + combat.tempMight;
        if (def.burnBonus) amount += Math.min(15, def.burnBonus * enemy.burn);
        if (combat.playerWeak > 0) amount = Math.floor(amount * 0.75);
        if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
        damageEnemy(enemy, Math.max(1, amount));
        renderCombatOnly();
        await wait(190);
      }
    }
  }
  for (const enemy of targets) {
    if (enemy.hp <= 0) continue;
    if (def.burn) { enemy.burn += def.burn; floaterOn(`[data-enemy="${combat.enemies.indexOf(enemy)}"]`, `🔥 Burn ${def.burn}`, "#ff9a5e", 27); }
    if (def.vuln) enemy.vuln += def.vuln;
    if (def.weak) enemy.weak += def.weak;
  }
  if (def.burn && targets.length) playSound("burn");
  if (def.block) { combat.playerBlock += def.block; playSound("block"); floaterOn(".hero-side", `🛡 +${def.block}`, "#bfe3ff", 30); }
  if (def.might) { combat.might += def.might; floaterOn(".hero-side", `▲ Might +${def.might}`, "#e8c8ff", 28); }
  if (def.thorns) combat.thorns += def.thorns;
  if (def.regen) combat.regen += def.regen;
  if (def.plating) combat.plating += def.plating;
  if (def.heal) { healPlayer(def.heal); floaterOn(".hero-side", `+${def.heal} ♥`, "#a8e88a", 32); }
  if (def.energy) combat.energy += def.energy;
  if (def.energyFromExhaust) {
    const gained = Math.min(3, combat.exhaustPile.length);
    combat.energy += gained;
    floaterOn(".hero-side", `⚡ +${gained} Energy`, "#ffd98a", 29);
  }
  if (def.draw) drawCards(def.draw);
  combat.log = `You play ${def.name}.`;
  (def.exhaust ? combat.exhaustPile : combat.discardPile).push(card);
  combat.busy = false;
  if (!livingEnemies().length) return winCombat();
  render();
}

async function endTurn() {
  if (!combat || combat.busy || screen !== "combat") return;
  combat.busy = true;
  combat.discardPile.push(...combat.hand.filter((c) => !cardDef(c).retain));
  combat.hand = combat.hand.filter((c) => cardDef(c).retain);
  render();
  banner("ENEMY TURN");
  await wait(620);

  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.burn > 0) {
      damageEnemy(enemy, enemy.burn, true);
      floaterOn(`[data-enemy="${combat.enemies.indexOf(enemy)}"]`, `🔥 ${enemy.burn}`, "#ff9a5e", 32);
      enemy.burn = Math.max(0, enemy.burn - 1);
      playSound("burn");
      renderCombatOnly();
      await wait(430);
      if (enemy.hp <= 0) continue;
    }
    enemy.block = 0;
    const move = enemyIntent(enemy);
    enemy.moveIdx += 1;
    if (move.kind === "attack") {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        let amount = move.value + enemy.might;
        if (enemy.weak > 0) amount = Math.floor(amount * 0.75);
        if (combat.playerVuln > 0) amount = Math.floor(amount * 1.5);
        combat.log = `${enemy.name} attacks for ${Math.max(1, amount)}!`;
        damagePlayer(Math.max(1, amount));
        if (combat.thorns > 0 && enemy.hp > 0) damageEnemy(enemy, combat.thorns, true);
        renderCombatOnly();
        await wait(430);
        if (run.hp <= 0) return loseRun();
      }
    } else if (move.kind === "drain") {
      let amount = move.value + enemy.might;
      if (enemy.weak > 0) amount = Math.floor(amount * 0.75);
      if (combat.playerVuln > 0) amount = Math.floor(amount * 1.5);
      combat.log = `${enemy.name} drains your warmth!`;
      const dealt = damagePlayer(Math.max(1, amount));
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + dealt);
      floaterOn(`[data-enemy="${combat.enemies.indexOf(enemy)}"]`, `+${dealt} ♥`, "#c9a2ff", 28);
      if (run.hp <= 0) return loseRun();
    } else if (move.kind === "defend") {
      enemy.block += move.value;
      combat.log = `${enemy.name} braces behind ${move.value} Block.`;
      playSound("block");
    } else if (move.kind === "buff") {
      enemy.might += move.might || 2;
      combat.log = `${enemy.name} grows stronger.`;
      floaterOn(`[data-enemy="${combat.enemies.indexOf(enemy)}"]`, "▲ Might", "#e8c8ff", 28);
    } else {
      if (move.vuln) combat.playerVuln += move.vuln;
      if (move.weak) combat.playerWeak += move.weak;
      if (move.burn) combat.playerBurn += move.burn;
      combat.log = `${enemy.name} hexes you.`;
      floaterOn(".hero-side", "☾ Cursed", "#c9a2ff", 28);
    }
    renderCombatOnly();
    await wait(430);
    if (!livingEnemies().length) return winCombat();
  }

  for (const enemy of combat.enemies) {
    enemy.vuln = Math.max(0, enemy.vuln - 1);
    enemy.weak = Math.max(0, enemy.weak - 1);
  }
  combat.playerVuln = Math.max(0, combat.playerVuln - 1);
  combat.playerWeak = Math.max(0, combat.playerWeak - 1);
  combat.log = "Your move. Read the intents, spend the Energy.";
  beginPlayerTurn();
}

function winCombat() {
  const node = combat.node;
  run.stats.battles += 1;
  if (node.type === "boss") {
    playSound("win");
    screen = "end";
    render();
    return;
  }
  let gold = node.type === "elite" ? randInt(55, 80) : randInt(18, 34);
  if (hasRelic("gilded_tongs")) gold = Math.round(gold * 1.4);
  run.gold += gold;
  run.stats.goldEarned += gold;
  const relic = node.type === "elite" ? grantRelic() : null;
  const choices = shuffle(REWARD_POOL).slice(0, 3).map((key) => makeCard(key));
  run.reward = { gold, relic, cards: choices };
  run.log = `Room cleared on floor ${node.row + 1}. The stair continues up.`;
  playSound("gold");
  screen = "reward";
  render();
}

function loseRun() {
  playSound("lose");
  screen = "end";
  render();
}

// ---------- combat rendering ----------
function statusChips(list) {
  return `<div class="statusrow">${list.filter(Boolean).map((s) =>
    `<span class="status ${s.cls || ""}">${s.label}</span>`).join("")}</div>`;
}
function enemyHtml(enemy, index) {
  const intent = intentText(enemy);
  const hpPct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
  const size = enemy.boss ? 228 : Math.min(238, Math.round(206 * enemy.scale));
  return `
  <div class="fighter enemy ${enemy.hp <= 0 ? "dead" : ""} ${combat.target === index && enemy.hp > 0 ? "targeted" : ""}"
       data-enemy="${index}" data-action="target" data-index="${index}">
    ${enemy.hp > 0 ? `<div class="intent ${intent.cls}">${intent.label}</div>` : ""}
    <div class="art">${enemySvg(enemy.art, size)}</div>
    <div class="nameplate">
      <div class="fname">${enemy.elite ? "☠ " : enemy.boss ? "♛ " : ""}${esc(enemy.name)}</div>
      <div class="hpwrap"><div class="bar"><i style="width:${hpPct}%"></i>
        <span>♥ ${enemy.hp} / ${enemy.maxHp}</span></div></div>
      ${statusChips([
        enemy.phase && { label: "🔥 ENRAGED", cls: "bad" },
        enemy.block > 0 && { label: `🛡 Block ${enemy.block}`, cls: "block" },
        enemy.burn > 0 && { label: `🔥 Burn ${enemy.burn}`, cls: "bad" },
        enemy.vuln > 0 && { label: `◎ Vulnerable ${enemy.vuln}`, cls: "bad" },
        enemy.weak > 0 && { label: `☾ Weak ${enemy.weak}`, cls: "good" },
        enemy.might > 0 && { label: `▲ Might ${enemy.might}`, cls: "bad" },
      ])}
    </div>
  </div>`;
}

function renderCombatOnly() { if (screen === "combat") { renderTopbar(); renderCombat(); } }

function renderCombat() {
  const handCount = combat.hand.length;
  const hand = combat.hand.map((card, i) => {
    const def = cardDef(card);
    const mid = (handCount - 1) / 2;
    const rotate = (i - mid) * 3.4;
    const lift = Math.abs(i - mid) * 7;
    const playable = (def.cost === "X" ? combat.energy >= 1 : def.cost <= combat.energy) && !combat.busy;
    return cardHtml(card, playable ? "" : "unplayable",
      `data-action="play-card" data-index="${i}" style="transform:rotate(${rotate}deg) translateY(${lift}px);z-index:${i + 1}"`);
  }).join("");
  screenEl.innerHTML = `
  <div class="combat">
    <div class="combat-log">${esc(combat.log)}</div>
    <div class="hero-side">
      <div class="fighter">
        <div class="art">${heroSvg(238)}</div>
        <div class="nameplate">
          <div class="fname">You, the Ember-Bearer</div>
          <div class="hpwrap"><div class="bar"><i style="width:${Math.max(0, Math.round(run.hp / run.maxHp * 100))}%"></i>
            <span>♥ ${Math.max(0, run.hp)} / ${run.maxHp}</span></div></div>
          ${statusChips([
            combat.playerBlock > 0 && { label: `🛡 Block ${combat.playerBlock}`, cls: "block" },
            combat.might > 0 && { label: `▲ Might ${combat.might}`, cls: "good" },
            combat.thorns > 0 && { label: `✦ Thorns ${combat.thorns}`, cls: "good" },
            combat.regen > 0 && { label: `♥ Regen ${combat.regen}`, cls: "good" },
            combat.plating > 0 && { label: `◎ Plating ${combat.plating}`, cls: "good" },
            combat.playerBurn > 0 && { label: `🔥 Burn ${combat.playerBurn}`, cls: "bad" },
            combat.playerVuln > 0 && { label: `◎ Vulnerable ${combat.playerVuln}`, cls: "bad" },
            combat.playerWeak > 0 && { label: `☾ Weak ${combat.playerWeak}`, cls: "bad" },
          ])}
        </div>
      </div>
    </div>
    <div class="enemy-side">${combat.enemies.map(enemyHtml).join("")}</div>
    <div class="hand-zone">
      <div class="heat-meter ${combat.heat >= 5 ? "blazing" : combat.heat >= 3 ? "kindled" : ""}"
           title="Heat: cards stoke it. 3 Heat = +1 Energy, 5 Heat = +3 attack damage this turn.">
        <span class="heat-lab">🔥 HEAT</span>
        <span class="heat-pips">${[1, 2, 3, 4, 5, 6].map((n) =>
          `<i class="${combat.heat >= n ? "on" : ""} ${n === 3 || n === 5 ? "gate" : ""}"></i>`).join("")}</span>
        <span class="heat-note">${combat.heat >= 5 ? "BLAZING +3" : combat.heat >= 3 ? "KINDLED +1 ⚡" : "3⚡ · 5🔥"}</span>
      </div>
      <div class="energy-orb"><div><div class="enum">${combat.energy}/${combat.maxEnergy}</div>
        <div class="elab">ENERGY</div></div></div>
      <div class="pile draw" data-action="view-pile" data-pile="draw"><div><b>${combat.drawPile.length}</b>Draw<br>pile</div></div>
      <div class="hand">${hand || `<p class="tagline" style="margin-bottom:90px">No cards in hand — end the turn.</p>`}</div>
      <div class="pile discard" data-action="view-pile" data-pile="discard"><div><b>${combat.discardPile.length}</b>Discard<br>pile</div></div>
      <button class="endturn" data-action="end-turn" ${combat.busy ? "disabled" : ""}>END TURN ▸</button>
      <div class="hintline">Turn ${combat.turn} · click card / enemy · <span class="kbd">1</span>–<span class="kbd">9</span> play · <span class="kbd">E</span> end turn</div>
    </div>
  </div>`;
}

// ---------- overlays ----------
function showDeckOverlay(title, cards) {
  const sorted = [...cards].sort((a, b) => cardDef(a).name.localeCompare(cardDef(b).name));
  overlayEl.innerHTML = `
  <div class="modal-back">
    <h2>${esc(title)} (${cards.length})</h2>
    <div class="deck-grid">${sorted.map((c) => cardHtml(c)).join("") || "<p class='sub'>Empty.</p>"}</div>
    <button class="bigbtn" data-action="close-overlay">CLOSE</button>
  </div>`;
}

function showHowto() {
  overlayEl.innerHTML = `
  <div class="modal-back">
    <div class="panel howto-panel">
      <h2>HOW TO CLIMB</h2>
      <div class="howto-cols">
        <div><h3>⚔ Combat</h3>
          <p>Draw 5 cards, spend <b>Energy</b> to play them. Enemies telegraph
          their next move: <b>⚔ n</b> is incoming damage, <b>🛡</b> block,
          <b>▲</b> power up, <b>☾</b> a hex. Click an enemy to target it
          (or <span class="kbd">Tab</span>), click cards or press
          <span class="kbd">1</span>–<span class="kbd">9</span>,
          end with <span class="kbd">E</span>.</p>
          <p><b>🔥 Heat</b> rises with every card you play in a turn.
          At <b>3 Heat</b> you gain +1 Energy; at <b>5 Heat</b> your attacks
          deal +3 damage. Chain cheap cards to stoke it.</p></div>
        <div><h3>◆ The climb</h3>
          <p>Eight floors of branching rooms: battles, elites, rests,
          the Cinder Market, events and treasure, then the Ashen Monarch —
          who <b>enrages at half health</b>.</p>
          <p>After each victory draft 1 of 3 cards. Rests heal or forge an
          upgrade. Elites and treasure grant relics. One life: death ends
          the run, and your score is tallied either way.</p>
          <p><b>Statuses:</b> Burn ticks each round · Vulnerable +50% damage
          taken · Weak −25% dealt · Might +damage · Block absorbs, then fades.</p></div>
      </div>
      <button class="bigbtn" data-action="close-overlay">BACK TO THE STAIR</button>
    </div>
  </div>`;
}

// ---------- input ----------
document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;
  if (action === "mute") { setMuted(!isMuted()); renderTopbar(); return; }
  if (action === "howto") { playSound("click"); showHowto(); return; }
  if (action === "start") {
    const seed = document.getElementById("seed-input")?.value.trim() || "emberfall";
    playSound("click");
    newRun(seed);
    render();
    return;
  }
  if (action === "restart") { screen = "title"; run = null; combat = null; render(); return; }
  if (action === "view-deck" && run) { showDeckOverlay("YOUR DECK", run.deck); return; }
  if (action === "close-overlay") { overlayEl.innerHTML = ""; return; }
  if (action === "enter-node") { enterNode(el.dataset.id); return; }
  if (action === "target") {
    const index = Number(el.dataset.index);
    if (combat && combat.enemies[index]?.hp > 0) { combat.target = index; playSound("click"); render(); }
    return;
  }
  if (action === "play-card") { playCard(Number(el.dataset.index)); return; }
  if (action === "end-turn") { endTurn(); return; }
  if (action === "view-pile" && combat) {
    const pile = el.dataset.pile === "draw" ? combat.drawPile : combat.discardPile;
    showDeckOverlay(el.dataset.pile === "draw" ? "DRAW PILE" : "DISCARD PILE", pile);
    return;
  }
  if (action === "take-card") {
    const card = run.reward.cards[Number(el.dataset.index)];
    run.deck.push(card);
    run.log = `${cardDef(card).name} joins your deck (${run.deck.length} cards).`;
    playSound("card");
    screen = "map"; render(); return;
  }
  if (action === "skip-reward") { screen = "map"; render(); return; }
  if (action === "rest-heal") {
    healPlayer(Math.round(run.maxHp * 0.3));
    run.log = "You rested by the coals and feel mended.";
    playSound("heal");
    screen = "map"; render(); return;
  }
  if (action === "rest-upgrade") { pendingPick = { kind: "upgrade", after: "map" }; screen = "pick"; render(); return; }
  if (action === "leave-room") { run.log = "You leave the Cinder Market behind."; screen = "map"; render(); return; }
  if (action === "buy") {
    const item = run.shop[Number(el.dataset.index)];
    if (!item || item.sold) return;
    if (run.gold < item.price) { playSound("hurt"); return; }
    run.gold -= item.price;
    item.sold = true;
    playSound("gold");
    if (item.kind === "card") { run.deck.push(item.card); render(); }
    else if (item.kind === "heal") { healPlayer(25); playSound("heal"); render(); }
    else if (item.kind === "remove") { pendingPick = { kind: "remove", after: "shop" }; screen = "pick"; render(); }
    return;
  }
  if (action === "event-choice") { resolveEvent(run.event.choices[Number(el.dataset.index)]); return; }
  if (action === "pick-card") {
    const card = run.deck.find((c) => c.uid === Number(el.dataset.uid));
    if (card) {
      if (pendingPick.kind === "upgrade") { card.upgraded = true; run.log = `${cardDef(card).name} was forged stronger.`; }
      else { run.deck = run.deck.filter((c) => c.uid !== card.uid); run.log = `${cardDef(card).name} was fed to the fire.`; }
      playSound("card");
    }
    screen = pendingPick.after === "shop" ? "shop" : "map";
    pendingPick = null;
    render(); return;
  }
  if (action === "cancel-pick") {
    screen = pendingPick?.after === "shop" ? "shop" : "map";
    pendingPick = null;
    render();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.target.tagName === "INPUT") {
    if (event.key === "Enter") document.querySelector('[data-action="start"]')?.click();
    return;
  }
  if (event.key.toLowerCase() === "h") { showHowto(); return; }
  if (event.key === "Escape") { overlayEl.innerHTML = ""; return; }
  if (screen === "title" && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    document.querySelector('[data-action="start"]')?.click();
    return;
  }
  if (screen !== "combat" || !combat) return;
  if (/^[1-9]$/.test(event.key)) playCard(Number(event.key) - 1);
  else if (event.key.toLowerCase() === "e" || event.key === " ") { event.preventDefault(); endTurn(); }
  else if (event.key === "Tab") {
    event.preventDefault();
    const alive = combat.enemies.map((e, i) => (e.hp > 0 ? i : -1)).filter((i) => i >= 0);
    const next = alive[(alive.indexOf(combat.target) + 1) % alive.length];
    if (next !== undefined) { combat.target = next; render(); }
  }
});

// ---------- stage fitting and ember particles ----------
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stageEl.style.transform = `scale(${scale})`;
}
window.addEventListener("resize", fitStage);
fitStage();

const emberCanvas = document.getElementById("embers");
const emberCtx = emberCanvas.getContext("2d");
const particles = Array.from({ length: 70 }, () => ({
  x: Math.random() * 1280, y: Math.random() * 720,
  r: 0.8 + Math.random() * 2.4, speed: 0.25 + Math.random() * 0.8,
  drift: Math.random() * Math.PI * 2,
}));
function tickEmbers() {
  emberCtx.clearRect(0, 0, 1280, 720);
  for (const p of particles) {
    p.y -= p.speed;
    p.drift += 0.012;
    p.x += Math.sin(p.drift) * 0.45;
    if (p.y < -6) { p.y = 726; p.x = Math.random() * 1280; }
    emberCtx.beginPath();
    emberCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    emberCtx.fillStyle = "rgba(255,170,80,.75)";
    emberCtx.fill();
  }
  requestAnimationFrame(tickEmbers);
}
tickEmbers();

// ---------- screenshot staging (?shot=combat|map|reward|boss) ----------
function stageShot(kind) {
  newRun("emberfall");
  if (kind === "map") {
    // mark a believable path so the map shows progress and choices
    const path = [run.map[0][0], null, null];
    path[0].done = true;
    run.currentNode = path[0].id;
    const second = nodeById(path[0].edges[0]);
    second.done = true;
    run.currentNode = second.id;
    run.floor = second.row;
    run.hp = 58; run.gold = 164;
    run.deck.push(makeCard("molten_lance"), makeCard("smoke_step", true));
    run.relics = ["ember_heart", "soot_charm"];
    run.log = "Two rooms cleared. The stair steepens.";
    screen = "map";
    render();
    return;
  }
  if (kind === "reward") {
    run.hp = 51; run.gold = 187; run.floor = 3;
    run.relics = ["ember_heart"];
    run.reward = {
      gold: 68, relic: "basalt_ring",
      cards: [makeCard("wildfire"), makeCard("inferno"), makeCard("ember_dance")],
    };
    screen = "reward";
    render();
    return;
  }
  // combat and boss share a staged mid-fight state
  const boss = kind === "boss";
  run.hp = boss ? 64 : 57;
  run.gold = boss ? 212 : 143;
  run.floor = boss ? 7 : 4;
  run.relics = boss ? ["ember_heart", "basalt_ring", "phoenix_down"] : ["ember_heart", "soot_charm"];
  run.deck.push(makeCard("wildfire"), makeCard("stoke_the_forge"), makeCard("smoke_step", true), makeCard("molten_lance"));
  const node = { id: "shot", row: boss ? 7 : 4, type: boss ? "boss" : "elite", edges: [], done: true };
  run.currentNode = null;
  startCombat(node);
  if (!boss) {
    combat.enemies = [makeEnemy("furnace_knight", 4), makeEnemy("ember_bat", 4)];
    combat.enemies[0].hp = 71; combat.enemies[0].burn = 4; combat.enemies[0].vuln = 2;
    combat.enemies[0].moveIdx = 0; // intent: attack 13
    combat.enemies[1].hp = 19; combat.enemies[1].moveIdx = 1; // intent: attack 9
  } else {
    combat.enemies[0].hp = 96; combat.enemies[0].burn = 6; combat.enemies[0].vuln = 1;
    combat.enemies[0].phase = true; combat.enemies[0].might = 2; combat.enemies[0].block = 10;
    combat.enemies[0].moveIdx = 2; // intent: 10 x 3 (enraged)
  }
  combat.turn = 3;
  combat.energy = 3;
  combat.heat = boss ? 5 : 4;
  combat.tempMight = boss ? 3 : 0;
  combat.playerBlock = 11;
  combat.might = 2;
  combat.hand = (boss
    ? ["inferno", "molten_lance", "ash_guard", "held_ember", "kindle"]
    : ["molten_lance", "ash_guard", "wildfire", "backdraft", "kindle"])
    .map((key, i) => makeCard(key, i === 3));
  combat.log = boss
    ? "Enraged, the Monarch raises his sceptre — three blows are coming."
    : "The Knight winds up a heavy blow. Your move, Ember-Bearer.";
  render();
  setTimeout(() => {
    floaterOn("[data-enemy=\"0\"]", "-18", "#ffd98a", 44);
    floaterOn(".hero-side", "🛡 +11", "#bfe3ff", 30);
  }, 60);
}

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
if (shot) stageShot(shot);
else render();
