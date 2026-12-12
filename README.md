# Emberfall Deckbound

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/einsa0c404olx/emberfall-deckbound/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/einsa0c404olx/emberfall-deckbound/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A complete, original roguelike deckbuilder that runs offline in a desktop
browser. Climb the Burning Stair: eight floors of branching rooms — battles,
elites, rests, a shop, strange events and treasure — ending at the Ashen
Monarch, who enrages at half health. Draft cards after every victory, forge
upgrades at rests, collect relics, stoke your **Heat** meter by chaining
cards, and read each enemy's intent before it hits you.

- **25 cards** with real synergy: Burn payoffs, Retain, Exhaust engines,
  an X-cost Inferno, Heat-stoking dances — every card upgradable
- **8 enemies** with telegraphed intents, drains, hexes and a two-phase boss
- **Heat combo system:** 3 Heat grants Energy, 5 Heat makes attacks blaze
- **5 relics, 3 events,** a shop, rests, treasure and a seeded map
- **Run score** tallied on victory and death alike
- Hand-drawn SVG art, generated WebAudio sounds, zero network requests

Built for the [make.fun roguelike deckbuilder bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

## Play

Serve the `game/` folder with any static file server and open it in a
desktop browser — no build step, no network requests, no assets to load:

```sh
node serve.ts
# then open http://localhost:8080
```

Or simply open `game/index.html` through a local server of your choice.

### How it plays

- **Map:** glowing rooms are reachable; every path ends at the Monarch.
- **Combat:** you draw 5 cards a turn and spend Energy to play them.
  Enemies telegraph their next move above their heads — a sword with a
  number is incoming damage, a shield means they will block, a moon is a
  hex. Click an enemy to target it, click cards (or press `1`–`9`) to
  play them, press `E` or the END TURN button to finish your turn.
- **Heat:** every card you play in a turn stokes the meter. At 3 Heat
  you Kindle (+1 Energy); at 5 you Blaze (+3 attack damage that turn).
- **Statuses:** Burn ticks down each round, Vulnerable takes +50% attack
  damage, Weak deals 25% less, Might makes every attack hit harder,
  Block absorbs damage and fades at the start of your turn. Press `H`
  in game for the full how-to-play overlay.
- **Drafting:** after each battle, add one of three cards (or skip).
  Rests heal or upgrade a card; the Cinder Market sells cards, healing
  and card removal; events trade blood, gold and blessings.
- **Relics:** elites and treasure grant passive relics — extra Energy,
  bigger opening hands, a second life, and more.
- **Seeds:** type a run seed on the title screen for a repeatable climb.

## Layout

- `game/index.html` + `game/styles.css` — the page and volcanic theme
- `game/src/data.js` — cards, enemies, relics and events (pure data)
- `game/src/art.js` — every picture, drawn as inline SVG
- `game/src/audio.js` — generated WebAudio sound effects, no audio files
- `game/src/game.js` — run state, map, combat engine and screens
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output folder and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — four real renders of the game (combat, map, reward, boss)

## Hand-in check

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. All names, art, cards and sounds are original to this game.
