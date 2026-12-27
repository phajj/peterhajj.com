/** Failures per 100 drives per year, with the 95% range around the estimate. */
export interface FailureRate {
  rate: number;
  low: number;
  high: number;
}

/** The three spin speeds that were compared, in RPM. */
export const SPIN_SPEEDS = [5700, 5900, 7200] as const;
export type SpinSpeed = (typeof SPIN_SPEEDS)[number];

/**
 * Failure rate by drive age and spin speed.
 * Copied from data/models/m1b_refit_rates.csv in the Hard Drive Reliability Analysis repo:
 * the "main" sample, "original" version, which is 5,000 drives per speed, all first seen by 2016.
 */
export const FAILURE_RATES: { age: string; rates: Record<SpinSpeed, FailureRate> }[] = [
  {
    age: "First year",
    rates: {
      5700: { rate: 0.6, low: 0.39, high: 0.88 },
      5900: { rate: 2.11, low: 1.71, high: 2.58 },
      7200: { rate: 1.54, low: 1.14, high: 2.04 },
    },
  },
  {
    age: "1 to 2 years",
    rates: {
      5700: { rate: 0.4, low: 0.24, high: 0.63 },
      5900: { rate: 2.77, low: 2.3, high: 3.29 },
      7200: { rate: 0.93, low: 0.64, high: 1.32 },
    },
  },
  {
    age: "2 to 3 years",
    rates: {
      5700: { rate: 0.49, low: 0.31, high: 0.73 },
      5900: { rate: 2.46, low: 2.02, high: 2.97 },
      7200: { rate: 0.87, low: 0.62, high: 1.19 },
    },
  },
  {
    age: "3 to 4 years",
    rates: {
      5700: { rate: 0.49, low: 0.31, high: 0.75 },
      5900: { rate: 2.61, low: 2.15, high: 3.15 },
      7200: { rate: 1.18, low: 0.89, high: 1.53 },
    },
  },
  {
    age: "4 to 5 years",
    rates: {
      5700: { rate: 0.29, low: 0.14, high: 0.53 },
      5900: { rate: 2.52, low: 2.01, high: 3.12 },
      7200: { rate: 1.46, low: 1.12, high: 1.86 },
    },
  },
  {
    age: "5 to 6 years",
    rates: {
      5700: { rate: 0.34, low: 0.14, high: 0.7 },
      5900: { rate: 2.41, low: 1.85, high: 3.09 },
      7200: { rate: 1.59, low: 1.2, high: 2.06 },
    },
  },
  {
    age: "6 to 7 years",
    rates: {
      5700: { rate: 0.22, low: 0.06, high: 0.57 },
      5900: { rate: 3.06, low: 2.41, high: 3.85 },
      7200: { rate: 2.43, low: 1.88, high: 3.09 },
    },
  },
  {
    age: "7 to 8 years",
    rates: {
      5700: { rate: 0.24, low: 0.06, high: 0.61 },
      5900: { rate: 4.12, low: 3.33, high: 5.04 },
      7200: { rate: 1.81, low: 1.33, high: 2.4 },
    },
  },
  {
    age: "8 years or more",
    rates: {
      5700: { rate: 0.64, low: 0.29, high: 1.21 },
      5900: { rate: 3.52, low: 2.39, high: 4.99 },
      7200: { rate: 1.82, low: 1.45, high: 2.25 },
    },
  },
];
