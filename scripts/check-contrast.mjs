// Asserts every text/ground token pair in globals.css clears WCAG AA (4.5:1).
// Run: node scripts/check-contrast.mjs
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
const block = (re) => Object.fromEntries(
  [...css.match(re)[0].matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]])
);
const light = block(/:root \{[\s\S]*?\n\}/);
const dark = block(/@media \(prefers-color-scheme: dark\)[\s\S]*?\n  \}/);

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// [text token, ground token] — border/ring are non-text and exempt.
const PAIRS = [
  ["foreground", "background"], ["surface-foreground", "surface"],
  ["muted-foreground", "background"], ["muted-foreground", "surface"],
  ["muted-foreground", "muted"], ["foreground", "surface-muted"],
  ["primary", "background"], ["primary", "surface"],
  ["primary-foreground", "primary"], ["primary-foreground", "primary-hover"],
  ["secondary-foreground", "secondary"], ["secondary-foreground", "secondary-hover"],
  ["accent", "background"], ["accent", "surface"],
  ["destructive", "background"], ["destructive", "surface"],
  ["destructive-foreground", "destructive"], ["destructive-foreground", "destructive-hover"],
];

let failed = 0;
for (const [name, theme] of [["light", light], ["dark", dark]]) {
  for (const [fg, bg] of PAIRS) {
    const r = ratio(theme[fg], theme[bg]);
    if (r < 4.5) {
      console.error(`FAIL ${name}: --${fg} on --${bg} = ${r.toFixed(2)}:1`);
      failed++;
    }
  }
}
if (failed) process.exit(1);
console.log(`OK — ${PAIRS.length * 2} token pairs clear AA in both themes.`);
