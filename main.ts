// Emberfall Deckbound — hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into the output folder
// (/output in the grader, $MAKEFUN_OUTPUT_DIR locally) and writes
// dossier.json with the kit's vendored buildDossier library, so the
// dossier the judge reads is exactly the one the gate rebuilds.
//
// Run locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(output, { recursive: true });
cpSync(join(root, "game"), join(output, "game"), { recursive: true });
mkdirSync(join(output, "screenshots"), { recursive: true });
if (existsSync(join(root, "screenshots"))) {
  cpSync(join(root, "screenshots"), join(output, "screenshots"), { recursive: true });
}

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(output, caps);
  writeFileSync(join(output, "dossier.json"), dossier);
  console.log(`Emberfall Deckbound: wrote game/, screenshots/ and dossier.json (${dossier.length} bytes) to ${output}`);
} catch (error) {
  console.error(`Emberfall Deckbound: dossier refused: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
