import assert from "node:assert/strict";
import { test } from "node:test";
import { followCommand, interpret } from "./command.ts";

test("the demo replies like the real server", () => {
  assert.equal(interpret("play never gonna give you up"), "PLAY:src/server/resources/never gonna give you up.mp3");
  assert.equal(interpret("play something else"), "ERROR: Unknown Song");
  assert.equal(interpret("never gonna give you up"), "ERROR: Unknown Song"); // The real server needs "play" first
  assert.equal(interpret("pause"), "OK");
});

test("every command has the same seven steps", () => {
  for (const command of ["play never gonna give you up", "pause", "play something else"])
    assert.equal(followCommand(command).length, 7);
});
