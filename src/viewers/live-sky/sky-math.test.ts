import assert from "node:assert/strict";
import { test } from "node:test";
import { fromEastern, toEastern } from "./eastern-time.ts";
import { moonLitFraction, moonPhase, moonPhaseName, moonPosition, skyPosition, sunDeclination, sunPosition } from "./sky-math.ts";

const BOSTON = 42.36; // The latitude used in the simulation's math doc

/** Checks that two numbers are close. */
function assertNear(actual: number, expected: number, within: number): void {
  assert.ok(Math.abs(actual - expected) <= within, `${actual} should be within ${within} of ${expected}`);
}

test("noon sun matches the simulation's math doc", () => {
  assertNear(skyPosition(sunDeclination(172.5, 365), 0, BOSTON).altitude, 71, 0.5); // June 21
  assertNear(skyPosition(sunDeclination(355.5, 365), 0, BOSTON).altitude, 24, 0.5); // December 21
});

test("moon phase matches the simulation's math doc", () => {
  // The doc lists dates without a time, so check midday
  assertNear(moonPhase(new Date("2026-01-01T12:00Z")), 0.41, 0.015);
  assertNear(moonPhase(new Date("2026-01-03T12:00Z")), 0.49, 0.015);
  const newMoon = moonPhase(new Date("2026-01-18T12:00Z")); // Close to 0, from either side
  assertNear(Math.min(newMoon, 1 - newMoon), 0, 0.02);
});

test("moon names and lit fraction follow the phase", () => {
  assert.equal(moonPhaseName(0), "new moon");
  assert.equal(moonPhaseName(0.25), "first quarter");
  assert.equal(moonPhaseName(0.5), "full moon");
  assert.equal(moonPhaseName(0.99), "new moon");
  assertNear(moonLitFraction(0), 0, 1e-9);
  assertNear(moonLitFraction(0.5), 1, 1e-9);
});

test("the sun crosses the horizon close to the real sunrise and sunset", () => {
  // Boston-area times. The sun looks slightly higher than it is, so allow a couple of degrees.
  for (const moment of ["2026-06-21T05:07-04:00", "2026-06-21T20:25-04:00", "2026-12-21T07:10-05:00", "2026-12-21T16:15-05:00"])
    assertNear(sunPosition(new Date(moment)).altitude, 0, 2);
});

test("the sun rises in the east, peaks in the south and sets in the west", () => {
  assertNear(sunPosition(new Date("2026-03-20T07:00-04:00")).azimuth, 90, 5);
  assertNear(sunPosition(new Date("2026-03-20T12:52-04:00")).azimuth, 180, 3);
  assertNear(sunPosition(new Date("2026-03-20T18:50-04:00")).azimuth, 270, 5);
});

test("a full moon is high at midnight in December and low in June", () => {
  assert.ok(moonPosition(new Date("2026-12-24T00:00-05:00")).altitude > 60);
  assert.ok(moonPosition(new Date("2026-06-30T00:45-04:00")).altitude < 30);
});

test("Eastern time survives a round trip, including when clocks change", () => {
  for (const moment of ["2026-01-15T17:30Z", "2026-07-04T03:59Z", "2026-03-08T12:00Z", "2026-11-01T12:00Z", "2028-12-31T23:00Z"]) {
    const date = new Date(moment);
    assert.equal(fromEastern(toEastern(date)).toISOString(), date.toISOString());
  }
  assert.equal(fromEastern({ year: 2026, dayIndex: 184, minutes: 12 * 60 }).toISOString(), "2026-07-04T16:00:00.000Z");
});
