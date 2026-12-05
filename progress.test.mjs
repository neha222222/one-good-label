import { strict as assert } from "node:assert";
import { test } from "node:test";
import { dayKey, tally } from "./progress.mjs";

test("the daily task rolls over at midnight in India", () => {
  assert.equal(dayKey(new Date("2026-12-02T18:29:59Z")), "2026-12-02");
  assert.equal(dayKey(new Date("2026-12-02T18:30:00Z")), "2026-12-03");
});

test("one calendar day can earn points only once", () => {
  assert.deepEqual(tally(["2026-12-02", "2026-12-02", "2026-12-03"], "2026-12-03"), {
    points: 40, streak: 2, completeToday: true,
  });
});

test("the streak stays visible until the player misses a day", () => {
  const days = ["2026-12-01", "2026-12-02"];
  assert.deepEqual(tally(days, "2026-12-03"), { points: 40, streak: 2, completeToday: false });
  assert.deepEqual(tally(days, "2026-12-04"), { points: 40, streak: 0, completeToday: false });
});

test("the ledger ignores malformed dates and future entries", () => {
  assert.deepEqual(tally(["2026-02-30", "2026-03-04", "bad", "2026-03-02"], "2026-03-03"), {
    points: 20, streak: 1, completeToday: false,
  });
});
