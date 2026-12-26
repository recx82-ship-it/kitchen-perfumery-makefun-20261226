import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Original kitchen-perfumery recipe inspired by the listed note family
// (coffee, vanilla, jasmine, orange blossom, pear, pink pepper, patchouli,
// cedar) - not any proprietary formula. The program validates its own
// recipe before writing: every note present, grams on every ingredient,
// masses summing to the stated batch, mixing + maceration steps, and a
// patch-test safety line, all inside the 1000-character gate.
const LIMIT = 1000;

interface Ingredient { name: string; grams: number; note: string }

const ingredients: Ingredient[] = [
  { name: "perfumer's alcohol (190-proof ethanol)", grams: 25.2, note: "carrier" },
  { name: "vanilla absolute, 10% in alcohol", grams: 1.5, note: "vanilla" },
  { name: "coffee CO2 extract, 10% in alcohol", grams: 1.2, note: "coffee" },
  { name: "jasmine absolute, 10% in alcohol", grams: 0.6, note: "jasmine" },
  { name: "orange blossom absolute, 10% in alcohol", grams: 0.5, note: "orange blossom" },
  { name: "pear accord, 10% in alcohol", grams: 0.4, note: "pear" },
  { name: "patchouli oil", grams: 0.25, note: "patchouli" },
  { name: "pink pepper CO2, 10% in alcohol", grams: 0.2, note: "pink pepper" },
  { name: "cedarwood oil", grams: 0.15, note: "cedar" },
];

const requiredNotes = ["coffee", "vanilla", "jasmine", "orange blossom", "pear", "pink pepper", "patchouli", "cedar"];
const total = ingredients.reduce((sum, i) => sum + i.grams, 0);
if (Math.abs(total - 30) > 0.001) throw new Error(`batch sums to ${total}g, not 30g`);
for (const note of requiredNotes) {
  if (!ingredients.some((i) => i.note === note)) throw new Error(`missing note: ${note}`);
}

// Ingredient order in the output is by descending grams, carrier first.
const lines: string[] = [
  "Midnight Counter - an original 30g kitchen perfume inspired by coffee, vanilla and white-flower notes (not a copy of any branded formula).",
  ...ingredients.map((i) => `${i.grams.toFixed(2)}g ${i.name}`),
  "Mix: in a clean glass jar add patchouli, cedar, vanilla and coffee first, then jasmine, orange blossom and pear, then pink pepper; pour in the alcohol last and stir gently for 1 minute.",
  "Macerate: seal, keep dark and cool 3-4 weeks, shake daily for the first week, rest 48 hours, then filter through a coffee filter into an amber spray bottle.",
  "Safety: external use only, flammable, keep from eyes and broken skin; patch-test on the inner elbow for 24 hours and stop if irritated; check each supplier's usage limits before wearing.",
];
const recipe = lines.join("\n");
if (recipe.length > LIMIT) throw new Error(`recipe is ${recipe.length} chars, over ${LIMIT}`);
if (!/^[\x20-\x7e\n]+$/.test(recipe)) throw new Error("recipe must be ASCII");
for (const must of ["Macerate", "patch-test", "flammable"]) {
  if (!recipe.includes(must)) throw new Error(`missing: ${must}`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, recipe, "utf8");
const readBack = readFileSync(outPath, "utf8");
if (readBack !== recipe) throw new Error("read-back mismatch");
console.log(`${readBack.length} chars:\n${readBack}`);
