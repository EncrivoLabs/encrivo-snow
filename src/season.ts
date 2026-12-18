import type { MonthDay } from "./options";

/**
 * Whether a date falls inside a season, every year. A season that ends
 * earlier in the year than it starts runs across New Year.
 */
export function inSeason(
  season: { from: MonthDay; until: MonthDay } | false,
  today: Date = new Date(),
): boolean {
  if (!season) return true;
  const day = (today.getMonth() + 1) * 100 + today.getDate();
  const from = season.from[0] * 100 + season.from[1];
  const until = season.until[0] * 100 + season.until[1];
  return from <= until ? day >= from && day <= until : day >= from || day <= until;
}
