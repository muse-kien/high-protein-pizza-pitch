// Local tests for the high-protein pizza pitch entry.
// Run: node test.mjs
// Checks the competition gate (1-600 chars, not only whitespace), the
// required pitch content (ingredients + amounts, how 1 kg stays high
// protein, why it is worth baking) and determinism (two runs, same bytes
// and same sha256). Exits non-zero on any failure.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const failures = [];
let checks = 0;

function check(name, ok, detail = "") {
  checks += 1;
  if (ok) {
    console.log(`ok ${checks} - ${name}${detail ? ` (${detail})` : ""}`);
  } else {
    failures.push(name);
    console.log(`FAIL ${checks} - ${name}${detail ? ` (${detail})` : ""}`);
  }
}

const dir = mkdtempSync(join(tmpdir(), "pizza-pitch-test-"));
const outA = join(dir, "a.txt");
const outB = join(dir, "b.txt");
try {
  const runs = [];
  for (const out of [outA, outB]) {
    const r = spawnSync("node", ["main.ts", out], { cwd: root, encoding: "utf8" });
    runs.push(r);
    check(`main.ts exits 0 writing ${out}`, r.status === 0, r.stderr.trim());
  }

  const textA = readFileSync(outA, "utf8");
  const textB = readFileSync(outB, "utf8");
  const shaA = createHash("sha256").update(textA, "utf8").digest("hex");
  const shaB = createHash("sha256").update(textB, "utf8").digest("hex");

  const chars = [...textA].length;
  check("gate: 1-600 characters", chars >= 1 && chars <= 600, `${chars} chars`);
  check("gate: not only whitespace", textA.trim().length > 0);
  check("gate: no trailing newline", !textA.endsWith("\n"));
  check("determinism: two runs byte-identical", textA === textB);
  check("determinism: sha256 identical", shaA === shaB, shaA.slice(0, 16));

  // Required pitch content, per the brief.
  const required = [
    ["subject: 1 kg pizza", "1 kg"],
    ["crust amount: 450 g", "450 g"],
    ["crust protein: 70 g", "70 g"],
    ["total protein: 145 g", "145 g"],
    ["ingredient: bread flour", "bread flour"],
    ["ingredient: Greek yogurt", "Greek yogurt"],
    ["ingredient: vital wheat gluten", "vital wheat gluten"],
    ["ingredient: tomatoes 150 g", "150 g garlic-oregano tomatoes"],
    ["ingredient: mozzarella 150 g", "150 g part-skim mozzarella"],
    ["ingredient: chicken 120 g", "120 g charred herb chicken"],
    ["ingredient: mushrooms and red onion 130 g", "130 g mushrooms and red onion"],
    ["why bake it: Sunday batch", "Bake it once on Sunday"],
  ];
  for (const [name, needle] of required) {
    check(name, textA.includes(needle), needle);
  }

  console.log(`\npitch (${chars} chars, sha256 ${shaA}):\n${textA}\n`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error(`${failures.length} check(s) failed`);
  process.exit(1);
}
console.log(`All ${checks} checks passed.`);
