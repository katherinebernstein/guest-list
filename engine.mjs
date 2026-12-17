import * as z from "zod/mini";
import { rules, words } from "./puzzles.mjs";

export const launch = 20803;
export const wordPattern = /^[a-z]{1,16}$/i;
const choice = z.nullable(z.boolean());
const schema = z.object({
  probes: z.array(z.string().check(z.regex(/^[A-Z]{1,16}$/))),
  hint: z.boolean(),
  picks: z.nullable(z.tuple([choice, choice, choice, choice])),
  done: z.boolean(),
});
export const fresh = () => ({ probes: [], hint: false, picks: null, done: false });

function shuffle(list, seed) {
  const shuffled = list.slice();
  let state = seed;
  for (let i = shuffled.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((state / 2 ** 32) * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function deal(ordered, accepts, yesCount, noCount) {
  const inside = [],
    outside = [];
  for (const word of ordered) {
    if (accepts(word)) {
      if (inside.length < yesCount) inside.push(word);
    } else if (outside.length < noCount) outside.push(word);
    if (inside.length === yesCount && outside.length === noCount) break;
  }
  return { inside, outside };
}

export function puzzle(day) {
  const offset = day - launch;
  const cycle = Math.floor(offset / rules.length);
  const index = (((offset + cycle * 11) % rules.length) + rules.length) % rules.length;
  const rule = rules[index];
  if (cycle === 0) return { ...rule, day };
  for (let attempt = 0; attempt < 256; attempt++) {
    const { inside, outside } = deal(shuffle(words, day * 101 + attempt), rule.accepts, 3, 3);
    const ambiguous = rules.some(
      (other) => other !== rule && inside.every(other.accepts) && !outside.some(other.accepts),
    );
    if (!ambiguous) return { ...rule, inside, outside, day };
  }
  return { ...rule, day };
}

export function finalFour(game, round) {
  const shown = new Set([...game.inside, ...game.outside, ...round.probes]);
  const available = shuffle(words, game.day * 371).filter((word) => !shown.has(word));
  const n = [2, 1, 3, 2, 2][Math.abs(game.day) % 5];
  const { inside, outside } = deal(available, game.accepts, n, 4 - n);
  const guests = [...inside, ...outside];
  if (guests.length < 4) {
    for (const word of available) {
      if (!guests.includes(word)) guests.push(word);
      if (guests.length === 4) break;
    }
  }
  return shuffle(guests, game.day * 997);
}

export function probe(game, round, input) {
  if (round.picks) return "locked";
  const raw = input.trim();
  if (!wordPattern.test(raw)) return "invalid";
  const word = raw.toUpperCase();
  if (game.inside.includes(word) || game.outside.includes(word) || round.probes.includes(word))
    return "repeat";
  if (
    round.probes.length >= words.length - 10 &&
    finalFour(game, { ...round, probes: [...round.probes, word] }).length < 4
  )
    return "full";
  round.probes.push(word);
  return game.accepts(word) ? "in" : "out";
}

export function submit(round) {
  if (round.done || !round.picks || round.picks.includes(null)) return false;
  round.done = true;
  return true;
}

export function result(game, round) {
  if (!round.done) return null;
  const guests = finalFour(game, round);
  const correct = guests.map((word, i) => game.accepts(word) === round.picks[i]);
  return { guests, correct, won: correct.every(Boolean), tests: round.probes.length };
}

export function restore(game, raw) {
  const round = schema.parse(JSON.parse(raw));
  const seen = new Set([...game.inside, ...game.outside, ...round.probes]);
  if (
    seen.size !== round.probes.length + 6 ||
    (round.done && (!round.picks || round.picks.includes(null))) ||
    finalFour(game, round).length !== 4
  )
    throw new Error("Incomplete round");
  return round;
}

export function stats(records, today) {
  let streak = 0,
    best = 0,
    played = 0,
    wins = 0,
    previousWin;
  for (const day of [...records.keys()].sort((a, b) => a - b)) {
    if (day > today) continue;
    const score = result(puzzle(day), records.get(day));
    if (!score) continue;
    played++;
    if (!score.won) {
      streak = 0;
      continue;
    }
    wins++;
    streak = previousWin === day - 1 ? streak + 1 : 1;
    previousWin = day;
    best = Math.max(best, streak);
  }
  if (previousWin < today - 1) streak = 0;
  return { played, wins, best, streak };
}
