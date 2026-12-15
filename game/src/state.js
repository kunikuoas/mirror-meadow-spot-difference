// Pure game rules for Mirror Meadow: no DOM, no canvas, so the rules can be
// exercised headlessly. A guess is a point in one picture's 560x460 space;
// either picture may be clicked and the found ring shows on both.
import { LEVELS } from "./scenes.js";

export const POINTS_PER_FIND = 100;
export const MISS_PENALTY = 25;
export const HINT_PENALTY = 50;
export const HINTS_PER_SCENE = 3;
export const COMBO_STEP = 15;

export function createGame(levelIndex) {
  const level = LEVELS[levelIndex % LEVELS.length];
  return {
    levelIndex: levelIndex % LEVELS.length,
    level,
    found: new Set(),
    mistakes: 0,
    hintsLeft: HINTS_PER_SCENE,
    hintIndex: -1,
    hintUntil: 0,
    score: 0,
    combo: 0,
    startedAt: Date.now(),
    finishedAt: 0,
    lastMiss: null,
    complete: false,
  };
}

export function remaining(game) {
  return game.level.differences.length - game.found.size;
}

/** The unfound difference a point lands on, or -1. Nearest centre wins. */
export function differenceAt(game, x, y) {
  let best = -1;
  let bestDistance = Infinity;
  game.level.differences.forEach((diff, index) => {
    if (game.found.has(index)) return;
    const distance = Math.hypot(x - diff.x, y - diff.y);
    if (distance <= diff.r && distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  });
  return best;
}

/**
 * Mark a guess. Returns { kind: "found" | "miss" | "done", index, label }.
 * A quick streak of finds earns a small combo bonus; a miss breaks it.
 */
export function guess(game, x, y, now = Date.now()) {
  if (game.complete) return { kind: "done", index: -1, label: "" };
  const index = differenceAt(game, x, y);
  if (index === -1) {
    game.mistakes += 1;
    game.combo = 0;
    game.score = Math.max(0, game.score - MISS_PENALTY);
    game.lastMiss = { x, y, at: now };
    return { kind: "miss", index: -1, label: "" };
  }
  game.found.add(index);
  game.combo += 1;
  game.score += POINTS_PER_FIND + (game.combo - 1) * COMBO_STEP;
  if (game.hintIndex === index) game.hintIndex = -1;
  if (remaining(game) === 0) {
    game.complete = true;
    game.finishedAt = now;
    const seconds = Math.max(0, (now - game.startedAt) / 1000);
    game.score += Math.max(0, Math.round(300 - seconds * 2));
  }
  return { kind: "found", index, label: game.level.differences[index].label };
}

/** Spend a hint: pulse the first unfound difference for a few seconds. */
export function useHint(game, now = Date.now()) {
  if (game.complete || game.hintsLeft <= 0) return -1;
  const index = game.level.differences.findIndex((_, i) => !game.found.has(i));
  if (index === -1) return -1;
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - HINT_PENALTY);
  game.hintIndex = index;
  game.hintUntil = now + 2600;
  return index;
}

export function elapsedSeconds(game, now = Date.now()) {
  const end = game.complete ? game.finishedAt : now;
  return Math.max(0, Math.floor((end - game.startedAt) / 1000));
}

export function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
