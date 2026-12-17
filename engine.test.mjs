import assert from "node:assert/strict";
import test from "node:test";
import {
  finalFour,
  fresh,
  launch,
  probe,
  puzzle,
  restore,
  result,
  stats,
  submit,
} from "./engine.mjs";
import { rules } from "./puzzles.mjs";

test("opening clues single out the intended rule, including when later days remix the examples", () => {
  for (let i = 0; i < rules.length * 2; i++) {
    const game = puzzle(launch + i);
    const fits = rules.filter((r) => game.inside.every(r.accepts) && !game.outside.some(r.accepts));
    assert.deepEqual(
      fits.map((r) => r.accepts),
      [game.accepts],
      game.answer,
    );
  }
});

test("a previously tested finalist is replaced without changing the other three, including after reload", () => {
  const game = puzzle(launch);
  const round = fresh();
  const [first, ...rest] = finalFour(game, round);
  probe(game, round, first);
  const deal = finalFour(game, round);
  assert.equal(new Set(deal).size, 4);
  assert.ok(!deal.includes(first));
  assert.ok(rest.every((word) => deal.includes(word)));
  assert.deepEqual(finalFour(game, restore(game, JSON.stringify(round))), deal);
});

test("only new valid probes count and the final round closes the door to more probes", () => {
  const game = puzzle(launch);
  const round = fresh();
  assert.equal(probe(game, round, "  Sleep  "), "in");
  assert.equal(probe(game, round, "slip"), "out");
  probe(game, round, "sleep");
  probe(game, round, game.inside[0]);
  probe(game, round, "ice cream");
  round.picks = [false, null, null, null];
  probe(game, round, "CLUB");
  assert.deepEqual(round.probes, ["SLEEP", "SLIP"]);
});

test("all four calls are required before submission and a single wrong call loses the round", () => {
  const game = puzzle(launch);
  const round = fresh();
  const answers = finalFour(game, round).map(game.accepts);
  round.picks = [...answers.slice(0, 3), null];
  assert.equal(submit(round), false);
  assert.equal(result(game, round), null);
  round.picks[3] = !answers[3];
  assert.equal(submit(round), true);
  assert.deepEqual(result(game, round).correct, [true, true, true, false]);
  assert.equal(result(game, round).won, false);
  assert.equal(submit(round), false);
});

test("a streak survives an unfinished puzzle but a missed day or a loss breaks it", () => {
  function complete(day, win = true) {
    const game = puzzle(day);
    const round = fresh();
    round.picks = finalFour(game, round).map(game.accepts);
    if (!win) round.picks[0] = !round.picks[0];
    submit(round);
    return round;
  }
  const days = new Map([
    [launch + 1, complete(launch + 1)],
    [launch, complete(launch)],
    [launch + 2, fresh()],
  ]);
  assert.deepEqual(stats(days, launch + 2), { played: 2, wins: 2, streak: 2, best: 2 });
  assert.equal(stats(days, launch + 3).streak, 0);
  days.set(launch + 2, complete(launch + 2, false));
  assert.equal(stats(days, launch + 2).streak, 0);
  days.set(launch + 3, complete(launch + 3));
  assert.equal(stats(days, launch + 3).streak, 1);
});
