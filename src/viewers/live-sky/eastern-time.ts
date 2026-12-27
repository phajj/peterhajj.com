const TIME_ZONE = "America/New_York";
const MILLISECONDS_PER_MINUTE = 60 * 1000;

const partsFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE, hourCycle: "h23",
  year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric",
});
const longFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE, month: "long", day: "numeric", hour: "numeric", minute: "2-digit",
});

/** A date and time as clocks in Massachusetts show it. */
export interface EasternTime {
  year: number;
  dayIndex: number; // 0 is January 1
  minutes: number; // Minutes after midnight
}

/**
 * Reads a moment as Eastern time, wherever the visitor is.
 * @param date - Any moment
 * @returns The date and time in Massachusetts
 */
export function toEastern(date: Date): EasternTime {
  const parts = Object.fromEntries(partsFormat.formatToParts(date).map((part) => [part.type, Number(part.value)]));
  const { year = 0, month = 1, day = 1, hour = 0, minute = 0 } = parts;
  const dayIndex = Math.round((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1)) / (24 * 60 * MILLISECONDS_PER_MINUTE));
  return { year, dayIndex, minutes: hour * 60 + minute };
}

/**
 * Turns an Eastern date and time back into a moment, with daylight saving time handled.
 * @param time - The date and time in Massachusetts
 * @returns The moment
 */
export function fromEastern(time: EasternTime): Date {
  const target = Date.UTC(time.year, 0, 1 + time.dayIndex, 0, time.minutes);
  let guess = target;
  // Correct the guess by how far off it reads. A second pass covers the days the clocks change.
  for (let pass = 0; pass < 2; pass++) {
    const read = toEastern(new Date(guess));
    guess += target - Date.UTC(read.year, 0, 1 + read.dayIndex, 0, read.minutes);
  }
  return new Date(guess);
}

/** Writes a moment like "December 26 at 7:30 PM", in Eastern time. */
export const formatEastern = (date: Date) => longFormat.format(date);
