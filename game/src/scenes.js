// The three hand-drawn scenes. Each scene paints itself twice — once per picture —
// with `side` 0 for the left picture and 1 for the right. Every difference in the
// list below is a real branch in the painting code at that spot, so what the player
// clicks is exactly what changed. Coordinates live in a 560x460 picture space.

export const PICTURE_W = 560;
export const PICTURE_H = 460;

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function cloud(ctx, x, y, s, fill) {
  ellipse(ctx, x, y, 42 * s, 20 * s, fill);
  ellipse(ctx, x - 30 * s, y + 6 * s, 28 * s, 15 * s, fill);
  ellipse(ctx, x + 32 * s, y + 6 * s, 30 * s, 16 * s, fill);
  ellipse(ctx, x + 2 * s, y - 14 * s, 28 * s, 18 * s, fill);
}

function bird(ctx, x, y, s, stroke) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

function flower(ctx, x, y, petal) {
  line(ctx, x, y + 14, x, y, "#2e7d46", 2.5);
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    circle(ctx, x + Math.cos(a) * 6, y - 4 + Math.sin(a) * 6, 5, petal);
  }
  circle(ctx, x, y - 4, 4, "#ffd23f");
}

/* ------------------------------------------------------------------ meadow */

function drawMeadow(ctx, side) {
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, "#7ec8f7");
  sky.addColorStop(1, "#dff4ff");
  rect(ctx, 0, 0, PICTURE_W, PICTURE_H, sky);

  // Difference 1: the sun wears rays on the left, none on the right.
  if (side === 0) {
    ctx.strokeStyle = "#ffb703";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(78 + Math.cos(a) * 42, 72 + Math.sin(a) * 42);
      ctx.lineTo(78 + Math.cos(a) * 58, 72 + Math.sin(a) * 58);
      ctx.stroke();
    }
  }
  circle(ctx, 78, 72, 36, "#ffd23f");
  circle(ctx, 66, 66, 4, "#8a5a12");
  circle(ctx, 90, 66, 4, "#8a5a12");
  ctx.strokeStyle = "#8a5a12";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(78, 78, 14, 0.25, Math.PI - 0.25);
  ctx.stroke();

  cloud(ctx, 225, 62, 0.9, "#ffffff");
  // Difference 2: an extra little cloud drifts in on the right.
  cloud(ctx, 430, 66, 1.05, "#ffffff");
  if (side === 1) cloud(ctx, 430, 118, 0.55, "#ffffff");
  bird(ctx, 300, 118, 1, "#31517d");
  bird(ctx, 338, 140, 0.8, "#31517d");

  // Rolling hills.
  ellipse(ctx, 90, 470, 330, 190, "#8fd07a");
  ellipse(ctx, 480, 480, 340, 205, "#6fbf5e");
  rect(ctx, 0, 392, PICTURE_W, 68, "#5da84f");
  ellipse(ctx, 280, 398, 300, 26, "#5da84f");

  // Cottage.
  rect(ctx, 348, 238, 128, 104, "#fff3d6");
  poly(ctx, [[336, 242], [412, 182], [488, 242]], "#c8553d");
  rect(ctx, 424, 190, 22, 44, "#9c6644");
  // Difference 3: chimney smoke curls on the left only.
  if (side === 0) {
    circle(ctx, 438, 172, 10, "rgba(255,255,255,.92)");
    circle(ctx, 450, 150, 13, "rgba(255,255,255,.85)");
    circle(ctx, 466, 126, 16, "rgba(255,255,255,.75)");
  }
  rect(ctx, 398, 282, 34, 60, "#7f4f24");
  circle(ctx, 424, 314, 3.5, "#ffd23f");
  // Difference 4: the left window is lit, the right one is dark.
  rect(ctx, 362, 262, 26, 30, side === 0 ? "#ffe066" : "#33526e");
  rect(ctx, 440, 262, 26, 30, "#ffe066");
  ctx.strokeStyle = "#7f4f24";
  ctx.lineWidth = 3;
  ctx.strokeRect(362, 262, 26, 30);
  ctx.strokeRect(440, 262, 26, 30);

  // Apple tree.
  rect(ctx, 142, 272, 20, 86, "#7f4f24");
  circle(ctx, 152, 218, 62, "#2e7d46");
  circle(ctx, 104, 248, 42, "#359754");
  circle(ctx, 202, 248, 44, "#359754");
  circle(ctx, 152, 186, 44, "#3fae62");
  // Difference 5: five red apples on the left, three orange ones on the right.
  const apples = side === 0
    ? [[118, 214], [168, 196], [196, 240], [136, 256], [176, 262]]
    : [[126, 228], [182, 214], [158, 262]];
  for (const [x, y] of apples) {
    circle(ctx, x, y, 9, side === 0 ? "#e63946" : "#f4841f");
    line(ctx, x, y - 8, x + 3, y - 14, "#5b3a1a", 2);
  }

  // Fence along the lane.
  for (let x = 16; x < 330; x += 34) {
    rect(ctx, x, 330, 9, 42, "#b08968");
    poly(ctx, [[x, 330], [x + 4.5, 320], [x + 9, 330]], "#b08968");
  }
  rect(ctx, 10, 342, 330, 6, "#9c7a56");

  // Pond with a duck.
  ellipse(ctx, 300, 404, 118, 34, "#4cc9f0");
  ellipse(ctx, 300, 400, 104, 27, "#72d6f7");
  ctx.strokeStyle = "rgba(255,255,255,.8)";
  ctx.lineWidth = 3;
  for (const [x, y, w] of [[238, 398, 34], [330, 416, 44], [282, 424, 28]]) {
    ctx.beginPath();
    ctx.arc(x, y, w / 2, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
  // Difference 6: the duck sails on the left pond only.
  if (side === 0) {
    ellipse(ctx, 300, 392, 24, 13, "#ffffff");
    circle(ctx, 320, 380, 10, "#ffffff");
    poly(ctx, [[328, 380], [342, 384], [328, 388]], "#ffb703");
    circle(ctx, 323, 378, 2.2, "#222222");
    poly(ctx, [[278, 388], [264, 378], [282, 380]], "#e8e8e8");
  }

  // Kite.
  line(ctx, 492, 150, 452, 268, "rgba(60,60,60,.55)", 1.6);
  // Difference 7: a red kite on the left, a blue one on the right.
  poly(ctx, [[492, 104], [520, 132], [492, 164], [464, 132]], side === 0 ? "#e63946" : "#4361ee");
  poly(ctx, [[492, 104], [520, 132], [492, 132]], side === 0 ? "#ff8fa3" : "#8ecae6");
  for (let i = 0; i < 3; i += 1) {
    const x = 492 - i * 7;
    const y = 170 + i * 16;
    poly(ctx, [[x, y], [x - 9, y + 7], [x, y + 14], [x + 9, y + 7]], "#ffd23f");
  }

  // Flower beds.
  const petals = ["#ff6b9d", "#c77dff", "#ff9770", "#ffffff"];
  for (let i = 0; i < 14; i += 1) {
    flower(ctx, 34 + i * 38 + (i % 3) * 7, 430 + (i % 2) * 14, petals[i % 4]);
  }
  // A butterfly over the flower bed, the same in both pictures.
  ellipse(ctx, 246, 356, 11, 7, "#c77dff");
  ellipse(ctx, 268, 356, 11, 7, "#ff6b9d");
  ellipse(ctx, 257, 358, 3.5, 9, "#3a2c4f");
  flower(ctx, 512, 356, "#ff6b9d");
  flower(ctx, 532, 374, "#c77dff");
  flower(ctx, 496, 380, "#ff9770");
}

/* ----------------------------------------------------------------- harbour */

function drawHarbour(ctx, side) {
  const sky = ctx.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, "#2b2d5c");
  sky.addColorStop(0.65, "#8e4a7a");
  sky.addColorStop(1, "#ff9e6d");
  rect(ctx, 0, 0, PICTURE_W, PICTURE_H, sky);

  // Stars.
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 46; i += 1) {
    const x = (i * 67) % 548 + 6;
    const y = (i * 41) % 190 + 10;
    ctx.globalAlpha = 0.45 + (i % 5) * 0.12;
    ctx.fillRect(x, y, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;

  // Difference 1: a crescent moon on the left, a full moon on the right.
  circle(ctx, 84, 70, 30, "#ffe9a8");
  if (side === 0) circle(ctx, 100, 60, 26, "#353468");
  else {
    circle(ctx, 74, 62, 6, "#f2d38a");
    circle(ctx, 94, 82, 4.5, "#f2d38a");
  }

  // Difference 2: one gull on the left, two on the right.
  bird(ctx, 452, 96, 1.15, "#1d1d3a");
  if (side === 1) bird(ctx, 404, 72, 0.9, "#1d1d3a");
  bird(ctx, 250, 84, 0.9, "#1d1d3a");

  // Sea.
  const sea = ctx.createLinearGradient(0, 320, 0, 460);
  sea.addColorStop(0, "#274690");
  sea.addColorStop(1, "#12275c");
  rect(ctx, 0, 322, PICTURE_W, 138, sea);
  ctx.strokeStyle = "rgba(255,233,168,.65)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i += 1) {
    const y = 344 + i * 16;
    ctx.beginPath();
    ctx.moveTo(52 + (i % 3) * 22, y);
    ctx.lineTo(116 + (i % 3) * 22, y);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(160,210,255,.5)";
  for (let i = 0; i < 12; i += 1) {
    const x = (i * 89) % 520 + 14;
    const y = 338 + (i * 29) % 104;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 30, y);
    ctx.stroke();
  }

  // Rocky point and lighthouse.
  poly(ctx, [[0, 460], [0, 356], [70, 330], [168, 348], [196, 460]], "#3a3f5c");
  poly(ctx, [[0, 460], [0, 392], [96, 372], [150, 460]], "#2c3049");
  // Difference 3: red bands on the left lighthouse, teal bands on the right.
  const band = side === 0 ? "#e63946" : "#2a9d8f";
  poly(ctx, [[96, 348], [104, 196], [140, 196], [148, 348]], "#f8f4e8");
  poly(ctx, [[101, 306], [103, 268], [141, 268], [143, 306]], band);
  poly(ctx, [[104, 232], [105, 200], [139, 200], [140, 232]], band);
  rect(ctx, 98, 182, 48, 16, "#22223b");
  rect(ctx, 108, 156, 28, 28, "#ffe066");
  poly(ctx, [[102, 156], [122, 134], [142, 156]], "#22223b");
  // Lamp beam.
  poly(ctx, [[136, 168], [330, 118], [330, 196]], "rgba(255,224,102,.20)");
  circle(ctx, 122, 170, 8, "#fff7cc");
  rect(ctx, 114, 316, 16, 32, "#22223b");

  // Fishing boat.
  line(ctx, 330, 150, 330, 318, "#5b3a1a", 6);
  // Difference 4: the pennant is red on the left, gold on the right.
  poly(ctx, [[330, 150], [368, 160], [330, 172]], side === 0 ? "#e63946" : "#ffd23f");
  // Difference 5: a cream sail on the left, a striped sail on the right.
  poly(ctx, [[338, 176], [338, 306], [414, 306]], "#fff3d6");
  if (side === 1) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(338, 176);
    ctx.lineTo(338, 306);
    ctx.lineTo(414, 306);
    ctx.closePath();
    ctx.clip();
    for (let y = 196; y < 310; y += 30) rect(ctx, 330, y, 92, 14, "#e63946");
    ctx.restore();
  }
  poly(ctx, [[322, 196], [322, 306], [268, 306]], "#f4e3c1");
  poly(ctx, [[252, 318], [428, 318], [398, 356], [282, 356]], "#8a4b2a");
  rect(ctx, 252, 310, 176, 12, "#c8553d");
  circle(ctx, 312, 336, 7, "#ffe9a8");
  circle(ctx, 344, 336, 7, "#ffe9a8");
  circle(ctx, 376, 336, 7, "#ffe9a8");

  // Quay, crates and a harbour house.
  rect(ctx, 420, 356, 140, 104, "#4a4365");
  rect(ctx, 420, 356, 140, 12, "#6b628f");
  rect(ctx, 486, 262, 62, 96, "#5c5470");
  poly(ctx, [[478, 264], [517, 228], [556, 264]], "#322d47");
  // Difference 6: both house windows glow on the left, one is dark on the right.
  rect(ctx, 496, 282, 16, 20, "#ffe066");
  rect(ctx, 522, 282, 16, 20, side === 0 ? "#ffe066" : "#22223b");
  rect(ctx, 508, 318, 18, 40, "#322d47");
  // Difference 7: three crates on the left quay, two on the right.
  const crates = side === 0 ? [[196, 392], [238, 392], [217, 354]] : [[196, 392], [238, 392]];
  for (const [x, y] of crates) {
    rect(ctx, x, y, 38, 38, "#b08968");
    ctx.strokeStyle = "#7f5a38";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, 38, 38);
    line(ctx, x, y, x + 38, y + 38, "#7f5a38", 2.4);
    line(ctx, x + 38, y, x, y + 38, "#7f5a38", 2.4);
  }
  rect(ctx, 182, 430, 118, 10, "#6b628f");

  // Difference 8: the buoy is red on the left, green on the right.
  poly(ctx, [[452, 362], [478, 362], [470, 402], [460, 402]], side === 0 ? "#e63946" : "#2a9d8f");
  rect(ctx, 460, 344, 10, 20, "#f8f4e8");
  circle(ctx, 465, 340, 6, "#ffe066");
  ellipse(ctx, 465, 408, 34, 7, "rgba(160,210,255,.45)");
}

/* -------------------------------------------------------------- lantern lane */

function lantern(ctx, x, y, r, fill) {
  line(ctx, x, y - r - 16, x, y - r, "#1c1c2e", 2);
  ellipse(ctx, x, y, r * 0.82, r, fill);
  ctx.strokeStyle = "rgba(90,30,10,.45)";
  ctx.lineWidth = 1.6;
  for (const k of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(r * 0.82 * (1 - Math.abs(k))) + 2, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, x - r * 0.4, y - r - 4, r * 0.8, 6, "#8a5a12");
  rect(ctx, x - r * 0.4, y + r - 2, r * 0.8, 6, "#8a5a12");
  line(ctx, x, y + r + 4, x, y + r + 16, "#e63946", 2.4);
  circle(ctx, x, y, r * 0.34, "rgba(255,240,190,.85)");
}

function drawLanternLane(ctx, side) {
  const sky = ctx.createLinearGradient(0, 0, 0, 460);
  sky.addColorStop(0, "#191936");
  sky.addColorStop(0.7, "#33254f");
  sky.addColorStop(1, "#4a2c4f");
  rect(ctx, 0, 0, PICTURE_W, PICTURE_H, sky);
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 40; i += 1) {
    ctx.globalAlpha = 0.35 + (i % 4) * 0.15;
    ctx.fillRect((i * 73) % 550 + 4, (i * 37) % 150 + 8, 2.2, 2.2);
  }
  ctx.globalAlpha = 1;
  circle(ctx, 516, 52, 22, "#ffe9a8");
  circle(ctx, 528, 44, 19, "#201d3d");

  // Rooftops behind the lane.
  poly(ctx, [[0, 250], [0, 150], [70, 116], [140, 150], [140, 250]], "#26204a");
  poly(ctx, [[420, 250], [420, 132], [490, 98], [560, 132], [560, 250]], "#26204a");
  // Difference 1: the tower window is lit on the left, dark on the right.
  rect(ctx, 478, 150, 22, 30, side === 0 ? "#ffe066" : "#14142b");
  rect(ctx, 44, 176, 20, 26, "#ffe066");
  rect(ctx, 88, 176, 20, 26, "#ffd9a0");

  // Strings of lanterns across the lane.
  ctx.strokeStyle = "rgba(20,16,40,.9)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 62);
  ctx.quadraticCurveTo(280, 128, 560, 58);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 128);
  ctx.quadraticCurveTo(280, 186, 560, 124);
  ctx.stroke();
  // Difference 2: the great centre lantern is red on the left, gold on the right.
  lantern(ctx, 280, 118, 34, side === 0 ? "#e63946" : "#ffb703");
  lantern(ctx, 110, 92, 22, "#ff9770");
  lantern(ctx, 452, 90, 22, "#c77dff");
  // Difference 3: a small teal lantern hangs at the left on the left picture only.
  if (side === 0) lantern(ctx, 110, 168, 17, "#2ec4b6");
  lantern(ctx, 452, 164, 17, "#ff6b9d");
  lantern(ctx, 196, 140, 18, "#ffd23f");
  lantern(ctx, 368, 138, 18, "#4cc9f0");

  // Bunting between the stalls.
  // Difference 4: one bunting flag is missing on the right.
  const flagColours = ["#e63946", "#ffd23f", "#2ec4b6", "#ff9770", "#c77dff", "#4cc9f0"];
  for (let i = 0; i < 6; i += 1) {
    if (side === 1 && i === 3) continue;
    const x = 176 + i * 36;
    const y = 196 + Math.sin((i / 5) * Math.PI) * 14;
    poly(ctx, [[x, y], [x + 28, y + 3], [x + 14, y + 30]], flagColours[i]);
  }

  // Ground: cobbles.
  rect(ctx, 0, 372, PICTURE_W, 88, "#3b3159");
  ctx.strokeStyle = "rgba(255,255,255,.13)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 9; i += 1) {
      ctx.beginPath();
      ctx.ellipse(36 + i * 62 + (row % 2) * 28, 392 + row * 26, 28, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Left stall.
  rect(ctx, 56, 286, 168, 92, "#6d4c41");
  rect(ctx, 48, 330, 184, 16, "#8a5a3b");
  // Difference 5: the awning is teal-striped on the left, plum-striped on the right.
  for (let i = 0; i < 6; i += 1) {
    const stripe = i % 2 === 0 ? (side === 0 ? "#2a9d8f" : "#9d4edd") : "#fff3d6";
    poly(ctx, [[44 + i * 32, 252], [76 + i * 32, 252], [84 + i * 32, 290], [36 + i * 32, 290]], stripe);
  }
  // Jars of sweets on the counter.
  for (let i = 0; i < 4; i += 1) {
    const x = 76 + i * 42;
    roundRect(ctx, x, 300, 30, 32, 6, "rgba(220,240,255,.85)");
    circle(ctx, x + 10, 318, 6, flagColours[i]);
    circle(ctx, x + 20, 310, 6, flagColours[(i + 2) % 6]);
    circle(ctx, x + 15, 324, 6, flagColours[(i + 4) % 6]);
  }

  // Right stall with a sign.
  rect(ctx, 356, 286, 168, 92, "#5d4037");
  rect(ctx, 348, 330, 184, 16, "#8a5a3b");
  for (let i = 0; i < 6; i += 1) {
    const stripe = i % 2 === 0 ? "#e63946" : "#fff3d6";
    poly(ctx, [[344 + i * 32, 252], [376 + i * 32, 252], [384 + i * 32, 290], [336 + i * 32, 290]], stripe);
  }
  // Difference 6: the sign carries a star on the left, a moon on the right.
  roundRect(ctx, 398, 196, 84, 44, 8, "#2b2d5c");
  ctx.strokeStyle = "#ffd23f";
  ctx.lineWidth = 3;
  ctx.strokeRect(398, 196, 84, 44);
  if (side === 0) {
    ctx.fillStyle = "#ffd23f";
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? 15 : 6.5;
      const x = 440 + Math.cos(a) * r;
      const y = 218 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  } else {
    circle(ctx, 440, 218, 14, "#ffe9a8");
    circle(ctx, 448, 212, 12, "#2b2d5c");
  }
  // Toys on the right counter: spinning tops.
  for (let i = 0; i < 3; i += 1) {
    const x = 392 + i * 52;
    poly(ctx, [[x - 16, 306], [x + 16, 306], [x, 332]], flagColours[(i + 1) % 6]);
    rect(ctx, x - 3, 294, 6, 12, "#d9c8a9");
  }

  // Difference 7: three balloons on the left, two on the right.
  const balloons = side === 0
    ? [[84, 300, "#e63946"], [58, 322, "#ffd23f"], [104, 330, "#4cc9f0"]]
    : [[84, 300, "#e63946"], [104, 330, "#4cc9f0"]];
  for (const [x, y, fill] of balloons) {
    line(ctx, x, y + 24, 92, 392, "rgba(240,240,240,.6)", 1.6);
    ellipse(ctx, x, y, 19, 24, fill);
    ellipse(ctx, x - 6, y - 8, 6, 9, "rgba(255,255,255,.55)");
  }

  // Difference 8: a stack of three pumpkins on the left, two on the right.
  const pumpkins = side === 0 ? [[250, 414, 26], [292, 418, 22], [270, 382, 20]] : [[250, 414, 26], [292, 418, 22]];
  for (const [x, y, r] of pumpkins) {
    ellipse(ctx, x, y, r, r * 0.82, "#f4841f");
    ctx.strokeStyle = "rgba(146,64,14,.6)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.55, r * 0.82, 0, 0, Math.PI * 2);
    ctx.stroke();
    rect(ctx, x - 3, y - r * 0.82 - 8, 7, 10, "#2e7d46");
  }

  // Difference 9: the lane cat sits by the right stall on the left picture only.
  if (side === 0) {
    ellipse(ctx, 452, 404, 20, 14, "#22223b");
    circle(ctx, 470, 392, 11, "#22223b");
    poly(ctx, [[462, 386], [464, 374], [470, 384]], "#22223b");
    poly(ctx, [[472, 384], [478, 374], [480, 386]], "#22223b");
    circle(ctx, 467, 392, 2, "#ffd23f");
    circle(ctx, 474, 392, 2, "#ffd23f");
    ctx.strokeStyle = "#22223b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(434, 402, 13, Math.PI * 0.4, Math.PI * 1.35);
    ctx.stroke();
  }
}

export const LEVELS = [
  {
    id: "meadow",
    name: "Mirror Meadow",
    draw: drawMeadow,
    differences: [
      { x: 78, y: 72, r: 62, label: "the sun's rays" },
      { x: 430, y: 118, r: 44, label: "the extra little cloud" },
      { x: 435, y: 150, r: 46, label: "the chimney smoke" },
      { x: 375, y: 277, r: 34, label: "the lit cottage window" },
      { x: 155, y: 232, r: 62, label: "the apples on the tree" },
      { x: 302, y: 388, r: 46, label: "the duck on the pond" },
      { x: 492, y: 134, r: 44, label: "the colour of the kite" },
    ],
  },
  {
    id: "harbour",
    name: "Harbour at Dusk",
    draw: drawHarbour,
    differences: [
      { x: 84, y: 70, r: 44, label: "the moon" },
      { x: 428, y: 84, r: 46, label: "the second gull" },
      { x: 122, y: 272, r: 58, label: "the lighthouse bands" },
      { x: 348, y: 161, r: 34, label: "the pennant" },
      { x: 372, y: 248, r: 58, label: "the striped sail" },
      { x: 530, y: 292, r: 34, label: "the dark house window" },
      { x: 217, y: 372, r: 52, label: "the third crate" },
      { x: 465, y: 378, r: 40, label: "the colour of the buoy" },
    ],
  },
  {
    id: "lantern",
    name: "Lantern Lane",
    draw: drawLanternLane,
    differences: [
      { x: 489, y: 165, r: 36, label: "the lit tower window" },
      { x: 280, y: 118, r: 50, label: "the great centre lantern" },
      { x: 110, y: 168, r: 38, label: "the small teal lantern" },
      { x: 297, y: 222, r: 38, label: "the missing bunting flag" },
      { x: 140, y: 270, r: 62, label: "the stall awning" },
      { x: 440, y: 218, r: 46, label: "the sign over the stall" },
      { x: 76, y: 322, r: 52, label: "the third balloon" },
      { x: 270, y: 398, r: 54, label: "the top pumpkin" },
      { x: 458, y: 398, r: 44, label: "the lane cat" },
    ],
  },
];
