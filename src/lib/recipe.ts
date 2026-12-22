/** "45 min", "1 h", "1 h 15 min" (design spec §3.4). Empty when there is no time. */
export function formatMinutes(total: number) {
  if (!total) return "";
  if (total < 60) return `${total} min`;
  const minutes = total % 60;
  return `${Math.floor(total / 60)} h${minutes ? ` ${minutes} min` : ""}`;
}

export const plural = (count: number, noun: string) =>
  `${count} ${noun}${count === 1 ? "" : "s"}`;

const FRACTIONS: [number, string][] = [
  [1 / 8, "⅛"],
  [1 / 4, "¼"],
  [1 / 3, "⅓"],
  [1 / 2, "½"],
  [2 / 3, "⅔"],
  [3 / 4, "¾"],
];

/** "1½ tsp", "¾ cup", "3" for a count; kitchen fractions where they fit, else up to 2 decimals. */
export function formatQuantity(quantity?: number, unit?: string) {
  const unitText = unit && unit !== "each" ? unit : "";
  if (quantity == null) return unitText;
  const whole = Math.floor(quantity);
  const fraction = FRACTIONS.find(([value]) => Math.abs(quantity - whole - value) < 0.02);
  const amount =
    quantity - whole < 0.02
      ? String(whole)
      : fraction
        ? `${whole || ""}${fraction[1]}`
        : String(Number(quantity.toFixed(2)));
  return unitText ? `${amount} ${unitText}` : amount;
}

const DURATION =
  /\b\d+(?:\s*(?:to|-|–)\s*\d+)?\s*(?:hours?|hrs?|minutes?|mins?|seconds?|secs?)\b/gi;

/** A step's text split so its durations ("20 minutes", "1 to 2 hours") can be set in bold. */
export function splitDurations(text: string) {
  const parts: { text: string; duration: boolean }[] = [];
  let last = 0;
  for (const match of text.matchAll(DURATION)) {
    if (match.index > last) parts.push({ text: text.slice(last, match.index), duration: false });
    parts.push({ text: match[0], duration: true });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), duration: false });
  return parts;
}
