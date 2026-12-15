// Canvas rendering: the two pictures side by side in gilded frames, gold rings
// on every difference found (on both pictures), a pulsing hint ring, a red cross
// for the last miss and the keyboard crosshair.
import { PICTURE_H, PICTURE_W } from "./scenes.js";

export const CANVAS_W = 1280;
export const CANVAS_H = 560;
const PANEL_Y = 34;
const PANEL_H = 492;
const PANEL_W = Math.round((PICTURE_W / PICTURE_H) * PANEL_H); // 599
const PANEL_X = [24, CANVAS_W - 24 - PANEL_W];

export function panelRect(side) {
  return { x: PANEL_X[side], y: PANEL_Y, w: PANEL_W, h: PANEL_H };
}

/** Canvas point -> { side, x, y } in picture space, or null outside both pictures. */
export function toPicturePoint(px, py) {
  for (let side = 0; side < 2; side += 1) {
    const r = panelRect(side);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
      return {
        side,
        x: ((px - r.x) / r.w) * PICTURE_W,
        y: ((py - r.y) / r.h) * PICTURE_H,
      };
    }
  }
  return null;
}

function toCanvas(side, x, y) {
  const r = panelRect(side);
  return { x: r.x + (x / PICTURE_W) * r.w, y: r.y + (y / PICTURE_H) * r.h };
}

function ring(ctx, side, diff, now, index) {
  const c = toCanvas(side, diff.x, diff.y);
  const radius = (diff.r / PICTURE_W) * PANEL_W * 0.72;
  ctx.save();
  ctx.strokeStyle = "#ffd23f";
  ctx.lineWidth = 5;
  ctx.shadowColor = "rgba(0,0,0,.55)";
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.arc(c.x, c.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.9)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(c.x, c.y, radius - 4, 0, Math.PI * 2);
  ctx.stroke();
  // Number badge so the pair of rings reads as one find.
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffd23f";
  ctx.beginPath();
  ctx.arc(c.x + radius * 0.72, c.y - radius * 0.72, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#4a2c05";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(index + 1), c.x + radius * 0.72, c.y - radius * 0.72 + 1);
  ctx.restore();
  void now;
}

export function drawGame(ctx, game, view, now = Date.now()) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  const backdrop = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  backdrop.addColorStop(0, "#1d2748");
  backdrop.addColorStop(1, "#10162c");
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  for (let side = 0; side < 2; side += 1) {
    const r = panelRect(side);
    // Frame and tab label.
    ctx.fillStyle = "#0a0e20";
    ctx.beginPath();
    ctx.roundRect(r.x - 7, r.y - 7, r.w + 14, r.h + 14, 14);
    ctx.fill();
    ctx.strokeStyle = "#c9973f";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#ffd968";
    ctx.font = "bold 17px Georgia, serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(side === 0 ? "PICTURE A" : "PICTURE B", r.x + 2, r.y - 14);
    ctx.fillStyle = "#aebadd";
    ctx.font = "italic 15px Georgia, serif";
    ctx.textAlign = "right";
    ctx.fillText(game.level.name, r.x + r.w - 2, r.y - 14);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.clip();
    ctx.translate(r.x, r.y);
    ctx.scale(r.w / PICTURE_W, r.h / PICTURE_H);
    game.level.draw(ctx, side);
    ctx.restore();
  }

  // Found rings on both pictures.
  const ordered = [...game.found].sort((a, b) => a - b);
  ordered.forEach((diffIndex, order) => {
    const diff = game.level.differences[diffIndex];
    ring(ctx, 0, diff, now, order);
    ring(ctx, 1, diff, now, order);
  });

  // Hint pulse.
  if (game.hintIndex >= 0 && now < game.hintUntil) {
    const diff = game.level.differences[game.hintIndex];
    const pulse = 0.72 + Math.sin(now / 160) * 0.1;
    for (let side = 0; side < 2; side += 1) {
      const c = toCanvas(side, diff.x, diff.y);
      ctx.strokeStyle = "#4cc9f0";
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(c.x, c.y, (diff.r / PICTURE_W) * PANEL_W * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Last miss: a fading red cross where the player clicked.
  if (game.lastMiss && now - game.lastMiss.at < 900 && view.lastMissSide !== undefined) {
    const c = toCanvas(view.lastMissSide, game.lastMiss.x, game.lastMiss.y);
    const fade = 1 - (now - game.lastMiss.at) / 900;
    ctx.strokeStyle = `rgba(230,57,70,${fade})`;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(c.x - 16, c.y - 16);
    ctx.lineTo(c.x + 16, c.y + 16);
    ctx.moveTo(c.x + 16, c.y - 16);
    ctx.lineTo(c.x - 16, c.y + 16);
    ctx.stroke();
  }

  // Sparkles where a difference was just found.
  for (const spark of view.sparks) {
    const age = (now - spark.at) / 700;
    if (age >= 1) continue;
    for (let side = 0; side < 2; side += 1) {
      const c = toCanvas(side, spark.x, spark.y);
      ctx.fillStyle = `rgba(255,217,104,${1 - age})`;
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2 + age;
        const d = 14 + age * 44;
        ctx.beginPath();
        ctx.arc(c.x + Math.cos(a) * d, c.y + Math.sin(a) * d, 3.4 - age * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // A soft vignette so the frames sit into the stage.
  const vignette = ctx.createRadialGradient(
    CANVAS_W / 2, CANVAS_H / 2, CANVAS_H * 0.55,
    CANVAS_W / 2, CANVAS_H / 2, CANVAS_W * 0.62,
  );
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,.28)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Keyboard crosshair, mirrored on both pictures.
  if (view.crosshair.visible) {
    for (let side = 0; side < 2; side += 1) {
      const c = toCanvas(side, view.crosshair.x, view.crosshair.y);
      ctx.strokeStyle = side === view.crosshair.side ? "#ffffff" : "rgba(255,255,255,.45)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(c.x - 30, c.y);
      ctx.lineTo(c.x - 10, c.y);
      ctx.moveTo(c.x + 10, c.y);
      ctx.lineTo(c.x + 30, c.y);
      ctx.moveTo(c.x, c.y - 30);
      ctx.lineTo(c.x, c.y - 10);
      ctx.moveTo(c.x, c.y + 10);
      ctx.lineTo(c.x, c.y + 30);
      ctx.stroke();
    }
  }
}
