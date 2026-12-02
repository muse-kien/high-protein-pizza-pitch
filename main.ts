// High-Protein Pizza Pitch — make.fun entry for
// u-rainaaprilia-pitch-the-1-kg-high-protein-pizza-ad5f47f0
//
// Writes one short pitch (1-600 characters, per the competition gate) for
// the 1 kg high-protein pizza to /output/entry.txt (or to the path given as
// the first argument). Fully deterministic: fixed text, no randomness, no
// clock, no network, no file reads outside this program.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export const PITCH =
  "High-protein pizza usually tastes like dry punishment. This 1 kg sheet-pan pie hides the macros inside real pizza structure, not chalky protein powder. Its 450 g crust of bread flour, Greek yogurt and vital wheat gluten bakes into a blistered, chewy base with 70 g of protein. Add 150 g garlic-oregano tomatoes, 150 g part-skim mozzarella and Parmesan, 120 g charred herb chicken, and 130 g mushrooms and red onion. Every layer earns its flavour and its protein, so the full kilo lands about 145 g of protein with crisp edges and stretchy cheese. Bake it once on Sunday for four craveable meals.";

const outPath: string = process.argv[2] ?? "/output/entry.txt";

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, PITCH, "utf8");
console.log(`Wrote ${[...PITCH].length} characters to ${outPath}`);
