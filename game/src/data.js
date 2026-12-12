// Emberfall Deckbound — card, enemy, relic and event definitions.
// Every name here is original to this game. A card is pure data: the
// combat engine in game.js reads its effect fields and applies them.

export const CARD_LIBRARY = {
  ember_strike: { name: "Ember Strike", cost: 1, type: "attack", rarity: "starter", icon: "sword", hue: 18,
    text: "Deal <b>7</b> damage.", dmg: 7, up: { dmg: 10, text: "Deal <b>10</b> damage." } },
  ash_guard: { name: "Ash Guard", cost: 1, type: "skill", rarity: "starter", icon: "shield", hue: 95,
    text: "Gain <b>8</b> Block.", block: 8, up: { block: 12, text: "Gain <b>12</b> Block." } },
  kindle: { name: "Kindle", cost: 0, type: "skill", rarity: "starter", icon: "flame", hue: 32,
    text: "Apply <b>3</b> Burn. Draw <b>1</b> card.", burn: 3, draw: 1, up: { burn: 5, text: "Apply <b>5</b> Burn. Draw <b>1</b> card." } },
  cinder_arc: { name: "Cinder Arc", cost: 1, type: "attack", rarity: "common", icon: "arc", hue: 24,
    text: "Deal <b>5</b> damage to <b>ALL</b> enemies.", dmg: 5, all: true, up: { dmg: 8, text: "Deal <b>8</b> damage to <b>ALL</b> enemies." } },
  twin_sparks: { name: "Twin Sparks", cost: 1, type: "attack", rarity: "common", icon: "sparks", hue: 40,
    text: "Deal <b>4</b> damage <b>twice</b>.", dmg: 4, hits: 2, up: { dmg: 6, text: "Deal <b>6</b> damage <b>twice</b>." } },
  coal_wall: { name: "Coal Wall", cost: 2, type: "skill", rarity: "common", icon: "wall", hue: 210,
    text: "Gain <b>16</b> Block.", block: 16, up: { block: 22, text: "Gain <b>22</b> Block." } },
  smoke_step: { name: "Smoke Step", cost: 1, type: "skill", rarity: "common", icon: "smoke", hue: 150,
    text: "Gain <b>6</b> Block. Draw <b>2</b> cards.", block: 6, draw: 2, up: { block: 9, text: "Gain <b>9</b> Block. Draw <b>2</b> cards." } },
  crack_the_shell: { name: "Crack the Shell", cost: 1, type: "attack", rarity: "common", icon: "crack", hue: 12,
    text: "Deal <b>6</b> damage. Apply <b>2</b> Vulnerable.", dmg: 6, vuln: 2, up: { dmg: 9, vuln: 3, text: "Deal <b>9</b> damage. Apply <b>3</b> Vulnerable." } },
  soot_in_the_eyes: { name: "Soot in the Eyes", cost: 1, type: "skill", rarity: "common", icon: "eye", hue: 265,
    text: "Apply <b>2</b> Weak to <b>ALL</b> enemies.", weak: 2, all: true, up: { weak: 3, text: "Apply <b>3</b> Weak to <b>ALL</b> enemies." } },
  stoke_the_forge: { name: "Stoke the Forge", cost: 1, type: "power", rarity: "uncommon", icon: "forge", hue: 280,
    text: "Gain <b>2</b> Might. Attacks hit harder all combat.", might: 2, up: { might: 3, text: "Gain <b>3</b> Might. Attacks hit harder all combat." } },
  bellows_breath: { name: "Bellows Breath", cost: 0, type: "skill", rarity: "uncommon", icon: "wind", hue: 185,
    text: "Gain <b>1</b> Energy. Exhaust.", energy: 1, exhaust: true, up: { energy: 2, text: "Gain <b>2</b> Energy. Exhaust." } },
  molten_lance: { name: "Molten Lance", cost: 2, type: "attack", rarity: "uncommon", icon: "lance", hue: 8,
    text: "Deal <b>18</b> damage. Apply <b>4</b> Burn.", dmg: 18, burn: 4, up: { dmg: 25, burn: 6, text: "Deal <b>25</b> damage. Apply <b>6</b> Burn." } },
  ember_veil: { name: "Ember Veil", cost: 1, type: "power", rarity: "uncommon", icon: "veil", hue: 330,
    text: "Gain <b>4</b> Thorns. Attackers take damage.", thorns: 4, up: { thorns: 7, text: "Gain <b>7</b> Thorns. Attackers take damage." } },
  second_wind: { name: "Second Wind", cost: 1, type: "skill", rarity: "uncommon", icon: "heart", hue: 130,
    text: "Heal <b>7</b> HP. Draw <b>1</b> card. Exhaust.", heal: 7, draw: 1, exhaust: true, up: { heal: 12, text: "Heal <b>12</b> HP. Draw <b>1</b> card. Exhaust." } },
  wildfire: { name: "Wildfire", cost: 2, type: "attack", rarity: "rare", icon: "wildfire", hue: 16,
    text: "Deal <b>11</b> damage and <b>6</b> Burn to <b>ALL</b> enemies.", dmg: 11, burn: 6, all: true,
    up: { dmg: 15, burn: 9, text: "Deal <b>15</b> damage and <b>9</b> Burn to <b>ALL</b> enemies." } },
  phoenix_heart: { name: "Phoenix Heart", cost: 2, type: "power", rarity: "rare", icon: "phoenix", hue: 45,
    text: "Heal <b>4</b> HP at the start of each turn.", regen: 4, up: { regen: 6, text: "Heal <b>6</b> HP at the start of each turn." } },
  avalanche_of_ash: { name: "Avalanche of Ash", cost: 3, type: "attack", rarity: "rare", icon: "avalanche", hue: 200,
    text: "Deal <b>34</b> damage. Exhaust.", dmg: 34, exhaust: true, up: { dmg: 46, text: "Deal <b>46</b> damage. Exhaust." } },
  glass_dagger: { name: "Glass Dagger", cost: 0, type: "attack", rarity: "uncommon", icon: "dagger", hue: 175,
    text: "Deal <b>5</b> damage. Exhaust.", dmg: 5, exhaust: true, up: { dmg: 8, text: "Deal <b>8</b> damage. Exhaust." } },
  furnace_rhythm: { name: "Furnace Rhythm", cost: 1, type: "skill", rarity: "rare", icon: "rhythm", hue: 300,
    text: "Draw <b>3</b> cards. Gain <b>1</b> Energy. Exhaust.", draw: 3, energy: 1, exhaust: true,
    up: { draw: 4, text: "Draw <b>4</b> cards. Gain <b>1</b> Energy. Exhaust." } },
  ironroot_stance: { name: "Ironroot Stance", cost: 2, type: "power", rarity: "rare", icon: "root", hue: 110,
    text: "Gain <b>6</b> Block at the start of each turn.", plating: 6, up: { plating: 9, text: "Gain <b>9</b> Block at the start of each turn." } },
  backdraft: { name: "Backdraft", cost: 1, type: "attack", rarity: "uncommon", icon: "backdraft", hue: 26,
    text: "Deal <b>7</b> damage, plus <b>2</b> for each Burn on the target.", dmg: 7, burnBonus: 2,
    up: { dmg: 10, burnBonus: 3, text: "Deal <b>10</b> damage, plus <b>3</b> for each Burn on the target." } },
  held_ember: { name: "Held Ember", cost: 1, type: "skill", rarity: "common", icon: "held", hue: 36,
    text: "<b>Retain.</b> Gain <b>9</b> Block. Draw <b>1</b> card.", block: 9, draw: 1, retain: true,
    up: { block: 13, text: "<b>Retain.</b> Gain <b>13</b> Block. Draw <b>1</b> card." } },
  inferno: { name: "Inferno", cost: "X", type: "attack", rarity: "rare", icon: "inferno", hue: 4,
    text: "Spend all Energy. Deal <b>7</b> damage to <b>ALL</b> enemies per Energy spent.",
    dmgPerEnergy: 7, all: true,
    up: { dmgPerEnergy: 10, text: "Spend all Energy. Deal <b>10</b> damage to <b>ALL</b> enemies per Energy spent." } },
  rekindle: { name: "Rekindle", cost: 0, type: "skill", rarity: "uncommon", icon: "rekindle", hue: 48,
    text: "Gain <b>1</b> Energy for each Exhausted card (max 3). Draw <b>1</b>. Exhaust.",
    energyFromExhaust: true, draw: 1, exhaust: true,
    up: { draw: 2, text: "Gain <b>1</b> Energy for each Exhausted card (max 3). Draw <b>2</b>. Exhaust." } },
  ember_dance: { name: "Ember Dance", cost: 1, type: "skill", rarity: "rare", icon: "dance", hue: 318,
    text: "Gain <b>2 Heat</b>. Draw <b>2</b> cards. Exhaust.", heat: 2, draw: 2, exhaust: true,
    up: { heat: 3, text: "Gain <b>3 Heat</b>. Draw <b>2</b> cards. Exhaust." } },
};

export const STARTER_DECK = [
  "ember_strike", "ember_strike", "ember_strike", "ember_strike",
  "ash_guard", "ash_guard", "ash_guard", "ash_guard",
  "kindle", "cinder_arc",
];

export const REWARD_POOL = Object.keys(CARD_LIBRARY).filter(
  (id) => CARD_LIBRARY[id].rarity !== "starter",
);

// Enemy intent patterns cycle in order. kind: attack | defend | buff | debuff | multi
export const ENEMY_LIBRARY = {
  cinder_imp: { name: "Cinder Imp", hp: 34, art: "imp", scale: 0.92,
    moves: [{ kind: "attack", value: 7 }, { kind: "attack", value: 5, hits: 2 }, { kind: "debuff", weak: 1, label: "Weakens you" }] },
  ember_bat: { name: "Ember Bat", hp: 27, art: "bat", scale: 0.85,
    moves: [{ kind: "attack", value: 6 }, { kind: "attack", value: 9 }, { kind: "defend", value: 8 }] },
  ash_wraith: { name: "Ash Wraith", hp: 44, art: "wraith", scale: 1.0,
    moves: [{ kind: "attack", value: 10 }, { kind: "debuff", vuln: 2, label: "Makes you Vulnerable" }, { kind: "attack", value: 7, hits: 2 }, { kind: "drain", value: 8, label: "Drains you" }] },
  coal_golem: { name: "Coal Golem", hp: 68, art: "golem", scale: 1.12,
    moves: [{ kind: "defend", value: 14 }, { kind: "attack", value: 14 }, { kind: "attack", value: 10 }, { kind: "buff", might: 2, label: "Gains Might" }] },
  pyre_serpent: { name: "Pyre Serpent", hp: 52, art: "serpent", scale: 1.05,
    moves: [{ kind: "attack", value: 8, burn: 2 }, { kind: "attack", value: 6, hits: 3 }, { kind: "defend", value: 10 }] },
  furnace_knight: { name: "Furnace Knight", hp: 96, art: "knight", scale: 1.18, elite: true,
    moves: [{ kind: "attack", value: 13 }, { kind: "defend", value: 18 }, { kind: "attack", value: 8, hits: 2 }, { kind: "buff", might: 3, label: "Gains Might" }] },
  slag_hound: { name: "Slag Hound", hp: 40, art: "hound", scale: 0.95,
    moves: [{ kind: "attack", value: 8 }, { kind: "attack", value: 12 }, { kind: "debuff", weak: 2, label: "Weakens you" }] },
  ashen_monarch: { name: "The Ashen Monarch", hp: 146, art: "monarch", scale: 1.42, boss: true,
    moves: [
      { kind: "attack", value: 14 },
      { kind: "debuff", vuln: 2, weak: 1, label: "Curses you" },
      { kind: "attack", value: 8, hits: 3 },
      { kind: "defend", value: 18 },
      { kind: "buff", might: 2, label: "Gains Might" },
      { kind: "attack", value: 20 },
    ] },
};

export const RELIC_LIBRARY = {
  ember_heart: { name: "Ember Heart", glyph: "♥", text: "Start each combat with 1 extra Energy on turn one." },
  soot_charm: { name: "Soot Charm", glyph: "✦", text: "Draw 1 extra card on turn one of each combat." },
  basalt_ring: { name: "Basalt Ring", glyph: "◎", text: "Gain 5 Block at the start of each combat." },
  gilded_tongs: { name: "Gilded Tongs", glyph: "♜", text: "Earn 40% more gold from battles." },
  phoenix_down: { name: "Phoenix Down", glyph: "♨", text: "The first time you would die, revive at 30% HP instead." },
};

export const EVENT_LIBRARY = [
  {
    title: "The Whispering Vent",
    body: "A crack in the basalt breathes warm air and half-heard words. Something below is offering a trade: blood for fire.",
    choices: [
      { label: "Offer blood", detail: "Lose 8 HP. Gain a rare card.", effect: "blood_for_rare" },
      { label: "Listen closely", detail: "Gain 45 gold. The words fade.", effect: "gold" },
      { label: "Walk away", detail: "Nothing happens.", effect: "nothing" },
    ],
  },
  {
    title: "A Pilgrim of Ash",
    body: "A grey-robed pilgrim kneels by the path, mending a cloak of stitched cinders. “Spare some gold, ember-bearer, and I will mend you too.”",
    choices: [
      { label: "Pay 40 gold", detail: "Heal 22 HP.", effect: "pay_heal", cost: 40 },
      { label: "Ask for a blessing", detail: "Upgrade a random card.", effect: "upgrade_random" },
      { label: "Walk away", detail: "Nothing happens.", effect: "nothing" },
    ],
  },
  {
    title: "The Sunken Forge",
    body: "An old forge still glows beneath a crust of black glass. Its hammer rises and falls on its own, waiting for something to shape.",
    choices: [
      { label: "Forge your deck", detail: "Upgrade a card of your choice.", effect: "upgrade_choice" },
      { label: "Melt a card down", detail: "Remove a card from your deck.", effect: "remove_choice" },
      { label: "Take the slag", detail: "Gain 60 gold.", effect: "gold_big" },
    ],
  },
];
