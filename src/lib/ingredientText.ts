// Typed and pasted ingredient text (design handoff §3.4, Ingredients).

/**
 * The unit select. Covers every default_unit the ingredient catalogue can supply, plus the
 * design's pinch, tin and bunch. The nutrition calculator doesn't know those three, so a row using
 * one shows as not counted.
 */
export const UNITS = [
  "",
  "g",
  "kg",
  "ml",
  "l",
  "tsp",
  "tbsp",
  "cup",
  "oz",
  "lb",
  "fl oz",
  "each",
  "clove",
  "sheet",
  "stalk",
  "pinch",
  "tin",
  "bunch",
];

// Plurals and long forms people paste, mapped to the select's units.
const UNIT_WORDS: Record<string, string> = {
  g: "g",
  gram: "g",
  grams: "g",
  kg: "kg",
  kilogram: "kg",
  kilograms: "kg",
  ml: "ml",
  l: "l",
  litre: "l",
  litres: "l",
  liter: "l",
  liters: "l",
  tsp: "tsp",
  teaspoon: "tsp",
  teaspoons: "tsp",
  tbsp: "tbsp",
  tablespoon: "tbsp",
  tablespoons: "tbsp",
  cup: "cup",
  cups: "cup",
  oz: "oz",
  ounce: "oz",
  ounces: "oz",
  lb: "lb",
  lbs: "lb",
  pound: "lb",
  pounds: "lb",
  clove: "clove",
  cloves: "clove",
  sheet: "sheet",
  sheets: "sheet",
  stalk: "stalk",
  stalks: "stalk",
  pinch: "pinch",
  tin: "tin",
  tins: "tin",
  can: "tin",
  cans: "tin",
  bunch: "bunch",
  bunches: "bunch",
};

const VULGAR: Record<string, number> = {
  "½": 1 / 2,
  "¼": 1 / 4,
  "¾": 3 / 4,
  "⅓": 1 / 3,
  "⅔": 2 / 3,
  "⅛": 1 / 8,
};
const AMOUNT = /^[\d.,/½¼¾⅓⅔⅛]+$/;

/** "2", "0.5", "1/2", "½", "1½", "1 1/2" → a number; anything else → undefined. */
export function parseQuantity(text: string): number | undefined {
  const parts = text
    .replace(/([½¼¾⅓⅔⅛])/g, " $1")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length || !parts.every((p) => AMOUNT.test(p))) return undefined;
  let total = 0;
  for (const part of parts) {
    const [top, bottom] = part.replace(",", ".").split("/");
    const value =
      part in VULGAR
        ? VULGAR[part]
        : bottom !== undefined
          ? Number(top) / Number(bottom)
          : Number(top);
    if (!Number.isFinite(value)) return undefined;
    total += value;
  }
  return total > 0 ? Math.round(total * 1000) / 1000 : undefined;
}

export interface ParsedLine {
  qty: string;
  unit: string;
  name: string;
  notes: string;
}

/**
 * One pasted line: a leading amount, then a unit word, then the name; text after the first comma
 * is the note. "2 tbsp olive oil" → 2 · tbsp · Olive oil; "1 onion, finely chopped" → 1 · — · Onion · finely chopped.
 */
export function parseIngredientLine(line: string): ParsedLine {
  const words = line.trim().split(/\s+/);
  const amount: string[] = [];
  while (words.length > 1 && AMOUNT.test(words[0])) amount.push(words.shift()!);
  const unit =
    words.length > 1
      ? UNIT_WORDS[words[0].toLowerCase().replace(/\.$/, "")]
      : undefined;
  if (unit) words.shift();
  const rest = words.join(" ");
  const comma = rest.indexOf(",");
  const name = (comma === -1 ? rest : rest.slice(0, comma)).trim();
  return {
    qty: amount.join(" "),
    unit: unit ?? "",
    name: name.charAt(0).toUpperCase() + name.slice(1),
    notes: comma === -1 ? "" : rest.slice(comma + 1).trim(),
  };
}
