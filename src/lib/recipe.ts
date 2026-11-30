/** "45 min", "1 h", "1 h 15 min" (design spec §3.4). Empty when there is no time. */
export function formatMinutes(total: number) {
  if (!total) return "";
  if (total < 60) return `${total} min`;
  const minutes = total % 60;
  return `${Math.floor(total / 60)} h${minutes ? ` ${minutes} min` : ""}`;
}

export const plural = (count: number, noun: string) =>
  `${count} ${noun}${count === 1 ? "" : "s"}`;
