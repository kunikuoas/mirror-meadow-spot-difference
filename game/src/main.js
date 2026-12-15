// Mirror Meadow wiring: mouse, touch and keyboard input, the HUD, the scene
// flow, and the ?shot= scenes the screenshots are taken from. A shot scene is
// the real game with real guesses played into it, never a mock-up.
import { playComplete, playFound, playHint, playMiss, setSoundEnabled } from "./audio.js";
import { drawGame, toPicturePoint } from "./render.js";
import { LEVELS, PICTURE_H, PICTURE_W } from "./scenes.js";
import { createGame, elapsedSeconds, formatTime, guess, remaining, useHint } from "./state.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const els = {
  levelName: document.getElementById("level-name"),
  remaining: document.getElementById("remaining"),
  found: document.getElementById("found"),
  score: document.getElementById("score"),
  time: document.getElementById("time"),
  mistakes: document.getElementById("mistakes"),
  hint: document.getElementById("hint"),
  restart: document.getElementById("restart"),
  next: document.getElementById("next"),
  sound: document.getElementById("sound"),
  overlay: document.getElementById("overlay"),
  overlayTitle: document.getElementById("overlay-title"),
  overlayText: document.getElementById("overlay-text"),
  overlayNext: document.getElementById("overlay-next"),
  status: document.getElementById("status"),
};

let game = createGame(0);
let campaignScore = 0;
let soundOn = true;
const view = {
  crosshair: { visible: false, side: 0, x: PICTURE_W / 2, y: PICTURE_H / 2 },
  sparks: [],
  lastMissSide: 0,
};

function say(text) {
  els.status.textContent = text;
}

function refreshHud() {
  const total = game.level.differences.length;
  els.levelName.textContent = `Level ${game.levelIndex + 1} · ${game.level.name}`;
  els.remaining.textContent = String(remaining(game));
  els.found.textContent = `${game.found.size} / ${total} found`;
  els.score.textContent = String(campaignScore + game.score);
  els.time.textContent = formatTime(elapsedSeconds(game));
  els.mistakes.textContent = String(game.mistakes);
  els.hint.textContent = `Hint (H) · ${game.hintsLeft}`;
  els.hint.disabled = game.hintsLeft <= 0 || game.complete;
}

function startLevel(index, keepCampaign = true) {
  if (!keepCampaign) campaignScore = 0;
  game = createGame(index);
  view.sparks = [];
  els.overlay.hidden = true;
  say(`Find all ${game.level.differences.length} differences in ${game.level.name}.`);
  refreshHud();
}

function completeScene() {
  campaignScore += game.score;
  const best = Number(localStorage.getItem("mirror-meadow-best") || 0);
  if (campaignScore > best) localStorage.setItem("mirror-meadow-best", String(campaignScore));
  const isLast = game.levelIndex === LEVELS.length - 1;
  els.overlayTitle.textContent = isLast ? "Every scene solved!" : "Scene complete!";
  els.overlayText.textContent =
    `All ${game.level.differences.length} differences found in ${formatTime(elapsedSeconds(game))} ` +
    `with ${game.mistakes} mistake${game.mistakes === 1 ? "" : "s"}. ` +
    `Score ${campaignScore}${best ? ` · best ${Math.max(best, campaignScore)}` : ""}.`;
  els.overlayNext.textContent = isLast ? "Play again from the meadow" : "Play next scene";
  els.overlay.hidden = false;
  playComplete();
}

function mark(side, x, y) {
  const result = guess(game, x, y);
  if (result.kind === "found") {
    const diff = game.level.differences[result.index];
    view.sparks.push({ x: diff.x, y: diff.y, at: Date.now() });
    playFound(game.combo);
    say(remaining(game) === 0
      ? `Found ${result.label} — that was the last one!`
      : `Found ${result.label}! ${remaining(game)} to go.`);
    if (game.complete) completeScene();
  } else if (result.kind === "miss") {
    view.lastMissSide = side;
    playMiss();
    say(`Nothing differs there. ${remaining(game)} still to find.`);
  }
  refreshHud();
}

function spendHint() {
  const index = useHint(game);
  if (index >= 0) {
    playHint();
    say("A hint ring pulses around one difference you have not found.");
  } else {
    say(game.complete ? "This scene is already complete." : "No hints left in this scene.");
  }
  refreshHud();
}

canvas.addEventListener("pointerdown", (event) => {
  const rect = canvas.getBoundingClientRect();
  const px = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const py = ((event.clientY - rect.top) / rect.height) * canvas.height;
  const point = toPicturePoint(px, py);
  if (point) mark(point.side, point.x, point.y);
});

window.addEventListener("keydown", (event) => {
  const step = event.shiftKey ? 42 : 14;
  const cross = view.crosshair;
  switch (event.key) {
    case "ArrowLeft": cross.x = Math.max(0, cross.x - step); cross.visible = true; break;
    case "ArrowRight": cross.x = Math.min(PICTURE_W, cross.x + step); cross.visible = true; break;
    case "ArrowUp": cross.y = Math.max(0, cross.y - step); cross.visible = true; break;
    case "ArrowDown": cross.y = Math.min(PICTURE_H, cross.y + step); cross.visible = true; break;
    case "Tab": cross.side = 1 - cross.side; cross.visible = true; break;
    case "Enter":
    case " ":
      if (cross.visible) mark(cross.side, cross.x, cross.y);
      break;
    case "h": case "H": spendHint(); break;
    case "r": case "R": startLevel(game.levelIndex); break;
    case "n": case "N": startLevel((game.levelIndex + 1) % LEVELS.length); break;
    case "1": case "2": case "3": startLevel(Number(event.key) - 1); break;
    default: return;
  }
  event.preventDefault();
});

els.hint.addEventListener("click", spendHint);
els.restart.addEventListener("click", () => startLevel(game.levelIndex));
els.next.addEventListener("click", () => startLevel((game.levelIndex + 1) % LEVELS.length));
els.overlayNext.addEventListener("click", () => {
  const nextIndex = game.levelIndex === LEVELS.length - 1 ? 0 : game.levelIndex + 1;
  startLevel(nextIndex, nextIndex !== 0);
});
els.sound.addEventListener("click", () => {
  soundOn = setSoundEnabled(!soundOn);
  els.sound.textContent = soundOn ? "Sound on" : "Sound off";
  els.sound.setAttribute("aria-pressed", String(soundOn));
});

/**
 * Screenshot staging (?shot=meadow|harbour|lantern|complete): play real guesses
 * into the real rules so the frame shows found rings, differences still hiding
 * and the remaining counter, exactly as a player mid-scene sees it.
 */
function stageShot(name) {
  const plan = {
    meadow: { level: 0, finds: [0, 4, 5], score: 0 },
    harbour: { level: 1, finds: [0, 2, 4, 7], score: 640 },
    lantern: { level: 2, finds: [1, 4, 5, 8], score: 1410 },
    complete: { level: 0, finds: [0, 1, 2, 3, 4, 5, 6], score: 0 },
  }[name];
  if (!plan) return;
  campaignScore = plan.score;
  game = createGame(plan.level);
  game.startedAt = Date.now() - 74_000;
  for (const index of plan.finds) {
    const diff = game.level.differences[index];
    guess(game, diff.x, diff.y, game.startedAt + 40_000);
    view.sparks = [];
  }
  game.lastMiss = null;
  if (game.complete) {
    game.finishedAt = game.startedAt + 96_000;
    completeScene();
    campaignScore -= game.score; // completeScene banked it; keep the HUD honest
    els.overlay.hidden = false;
  } else {
    say(`${game.found.size} found — ${remaining(game)} differences still hiding.`);
  }
  refreshHud();
}

canvas.addEventListener("pointermove", (event) => {
  if (event.pointerType !== "mouse") return;
  const rect = canvas.getBoundingClientRect();
  const point = toPicturePoint(
    ((event.clientX - rect.left) / rect.width) * canvas.width,
    ((event.clientY - rect.top) / rect.height) * canvas.height,
  );
  if (point) {
    view.crosshair = { visible: true, side: point.side, x: point.x, y: point.y };
  }
});

const shot = new URLSearchParams(location.search).get("shot");
if (shot) stageShot(shot);
else refreshHud();

function frame() {
  drawGame(ctx, game, view);
  els.time.textContent = formatTime(elapsedSeconds(game));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
