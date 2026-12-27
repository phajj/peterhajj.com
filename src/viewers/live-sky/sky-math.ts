/*
 * Where the sun and moon are, from the Season and Lunar Simulation (src/sun.js, src/moon.js and docs/math.md).
 * The simulation treats noon on the clock as solar noon. This version shows the real sky,
 * so solarTime() also corrects for longitude and for the sun running a little early or late.
 * All angles are in degrees.
 */

export const LATITUDE = 42.67; // Merrimack College, North Andover, Massachusetts
const LONGITUDE = -71.12;
const AXIAL_TILT = 23.44; // Earth's tilt
const DAYS_AFTER_WINTER_SOLSTICE = 10; // January 1 is about 10 days after the December solstice
const DEGREES_PER_HOUR = 15; // 360 degrees in 24 hours
const LUNAR_CYCLE_DAYS = 29.530588853; // Average time from one new moon to the next
const REFERENCE_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14); // From NASA's Phases of the Moon tables
const MILLISECONDS_PER_HOUR = 60 * 60 * 1000;
const MILLISECONDS_PER_DAY = 24 * MILLISECONDS_PER_HOUR;

/** A place in the sky. */
export interface SkyPosition {
  altitude: number; // 0 is the horizon, 90 is straight up, below 0 is out of sight
  azimuth: number; // Compass direction: 0 is north, 90 east, 180 south, 270 west
}

const sin = (degrees: number) => Math.sin((degrees * Math.PI) / 180);
const cos = (degrees: number) => Math.cos((degrees * Math.PI) / 180);
const toDegrees = (radians: number) => (radians * 180) / Math.PI;
/** Wraps a number into the range from 0 up to a limit. */
const wrap = (value: number, limit: number) => ((value % limit) + limit) % limit;

/**
 * How many minutes the real sun runs ahead of an average clock (the "equation of time").
 * @param dayOfYear - January 1 is day 1
 * @returns Minutes, from about -14 to +16
 */
function sunRunsAheadBy(dayOfYear: number): number {
  const angle = (360 / 365) * (dayOfYear - 81);
  return 9.87 * sin(2 * angle) - 7.53 * cos(angle) - 1.5 * sin(angle);
}

/**
 * The time by the sun at Merrimack, where 12 is when the sun is highest.
 * @param date - Any moment
 * @returns The day of the year (January 1 is 1), the days in that year, and the solar hour
 */
export function solarTime(date: Date): { dayOfYear: number; daysInYear: number; hour: number } {
  const local = new Date(date.getTime() + (LONGITUDE / DEGREES_PER_HOUR) * MILLISECONDS_PER_HOUR);
  const startOfYear = Date.UTC(local.getUTCFullYear(), 0, 1);
  const startOfNextYear = Date.UTC(local.getUTCFullYear() + 1, 0, 1);
  const dayOfYear = (local.getTime() - startOfYear) / MILLISECONDS_PER_DAY + 1;
  const clockHour = wrap(local.getTime(), MILLISECONDS_PER_DAY) / MILLISECONDS_PER_HOUR;
  return {
    dayOfYear,
    daysInYear: (startOfNextYear - startOfYear) / MILLISECONDS_PER_DAY,
    hour: wrap(clockHour + sunRunsAheadBy(dayOfYear) / 60, 24),
  };
}

/**
 * How far the sun is above (+) or below (-) the equator, which is what makes the seasons.
 * @param dayOfYear - January 1 is day 1
 * @param daysInYear - 365, or 366 in a leap year
 * @returns From -23.44 in December to +23.44 in June
 */
export function sunDeclination(dayOfYear: number, daysInYear: number): number {
  return -AXIAL_TILT * cos((360 / daysInYear) * (dayOfYear + DAYS_AFTER_WINTER_SOLSTICE));
}

/**
 * Turns a time of day into a place in the sky.
 * @param declination - From sunDeclination()
 * @param hourAngle - Degrees past the highest point, 15 for each hour
 * @param latitude - How far north the viewer is
 * @returns The place in the sky
 */
export function skyPosition(declination: number, hourAngle: number, latitude = LATITUDE): SkyPosition {
  const up = sin(latitude) * sin(declination) + cos(latitude) * cos(declination) * cos(hourAngle);
  const east = -cos(declination) * sin(hourAngle);
  const north = cos(latitude) * sin(declination) - sin(latitude) * cos(declination) * cos(hourAngle);
  return {
    altitude: toDegrees(Math.asin(Math.min(1, Math.max(-1, up)))), // Rounding can push it just past 1
    azimuth: wrap(toDegrees(Math.atan2(east, north)), 360),
  };
}

/**
 * How far the moon is through its cycle.
 * @param date - Any moment
 * @returns 0 is a new moon, 0.5 is full, and close to 1 is almost new again
 */
export function moonPhase(date: Date): number {
  return wrap((date.getTime() - REFERENCE_NEW_MOON) / MILLISECONDS_PER_DAY / LUNAR_CYCLE_DAYS, 1);
}

/**
 * How much of the moon's face is lit.
 * @param phase - From moonPhase()
 * @returns From 0 (new) to 1 (full)
 */
export const moonLitFraction = (phase: number) => (1 - cos(360 * phase)) / 2;

/**
 * The everyday name of a moon phase.
 * @param phase - From moonPhase()
 * @returns For example "waxing crescent"
 */
export function moonPhaseName(phase: number): string {
  const names = [
    "new moon", "waxing crescent", "first quarter", "waxing gibbous",
    "full moon", "waning gibbous", "last quarter", "waning crescent",
  ];
  return names[Math.round(phase * names.length) % names.length]!;
}

/**
 * The sun's place in the sky over Merrimack.
 * @param date - Any moment
 * @returns The sun's position
 */
export function sunPosition(date: Date): SkyPosition {
  const { dayOfYear, daysInYear, hour } = solarTime(date);
  return skyPosition(sunDeclination(dayOfYear, daysInYear), DEGREES_PER_HOUR * (hour - 12));
}

/**
 * The moon's place in the sky over Merrimack: behind the sun by phase x 24 hours, as in the simulation.
 * The simulation also gives the moon the sun's height for that day. The real moon is as high as the sun
 * will be later in the year, by phase x one year, so a full moon is high in December and low in June.
 * The moon's orbit is tilted too, so this can still be off by about 5 degrees or a little more.
 * @param date - Any moment
 * @returns The moon's position
 */
export function moonPosition(date: Date): SkyPosition {
  const { dayOfYear, daysInYear, hour } = solarTime(date);
  const hourAngle = DEGREES_PER_HOUR * (hour - 12) - 360 * moonPhase(date);
  const declination = sunDeclination(dayOfYear + moonPhase(date) * daysInYear, daysInYear);
  return skyPosition(declination, hourAngle);
}
