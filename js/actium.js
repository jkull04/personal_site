// Actium on the shield in daylight, and the two fleets under Caesar's star at dusk.
// Both readers use their existing animation clocks, motion controls and visibility rules.
window.drawActium = function drawActium(ctx, time, scene) {
  const shield = scene === "shield",
    w = ctx.canvas.width,
    mid = Math.round(w / 2);
  const { round, sin, cos } = Math;
  let seed = 311;
  const rand = (n) => Math.floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * n);
  function box(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(round(x), round(y), round(width), round(height));
  }
  function line(x, y, a, b, color) {
    const steps = Math.max(Math.abs(x - a), Math.abs(y - b), 1);
    for (let i = 0; i <= steps; i++) box(x + ((a - x) * i) / steps, y + ((b - y) * i) / steps, 1, 1, color);
  }
  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const dx = round(Math.sqrt(radius * radius - j * j));
      box(x - dx, y + j, 2 * dx + 1, 1, color);
    }
  }
  function cloud(x, y) {
    const top = shield ? "#fffdf1" : "#fff5df",
      base = shield ? "#f7d49d" : "#e3acb0";
    for (const [a, b, len] of [
      [0, 0, 46],
      [5, -1, 34],
      [9, -3, 22],
      [12, -5, 6],
      [17, -7, 8],
      [24, -4, 4],
      [33, -2, 3],
    ])
      box(x + a, y + b, len, 1 - b, top);
    box(x + 3, y + 1, 35, 1, base);
    box(x + 10, y, 21, 1, base);
    box(x + 49, y, 6, 1, top);
  }
  function star(x, y, r) {
    const l = r + round(sin(2 * time + x));
    box(x - l, y, 2 * l + 1, 1, "#fffdf1");
    box(x, y - l - 1, 1, 2 * l + 3, "#fffdf1");
    box(x - 1, y - 1, 3, 3, "#fffdf1");
    box(x, y, 1, 1, "#ffca6a");
  }
  const sky = shield ? ["#ffe1ad", "#ffd294", "#f9bf79"] : ["#fbd0c7", "#ffbcaa", "#ffa483"];
  for (let x = 0; x < w; x += 4) {
    for (let i = 0; i < 3; i++) {
      const y = 29 + i * 10 + rand(3);
      box(x, y, 4, 64 - y, sky[i]);
    }
  }
  const sun = shield ? mid : round(w * 0.55);
  if (!shield) {
    disk(sun, 52, 20, "#ffdd9d");
    disk(sun, 52, 17, "#fff2be");
    box(sun - 23, 48, 49, 1, sky[2]);
    box(sun - 15, 53, 41, 1, sky[2]);
    const sx = round(w * 0.33);
    for (let i = 0; i < 36; i++)
      box(sx - i, 14 + round(i * 0.32), 1, Math.max(1, 4 - round(i / 10)), "#ffcf8c");
    star(sx, 14, 4);
  }
  cloud(w * 0.08 + 4 * sin(time * 0.23), 23);
  cloud(w * 0.72 - 4 * sin(time * 0.23), 30);
  if (w > 400) cloud(w * 0.52 + 6 * sin(time * 0.14), 16);
  for (let i = 0; i < 4; i++) {
    const x = round(w * (shield ? 0.72 : 0.71) + i * 9 + sin(time * 0.37) * 6);
    const y = round(14 + sin(i * 4 + time) * 2 + (i % 2) * 4),
      wing = round(sin(time * 3 + i * 0.45));
    box(x - 3, y - 1 + wing, 2, 1, "#753f35");
    box(x - 1, y, 3, 1, "#753f35");
    box(x + 2, y - 1 + wing, 2, 1, "#753f35");
    box(x, y + 1, 1, 1, "#753f35");
  }

  // Headlands step down to the narrow opening between the fleets.
  for (let i = 0; i < 2; i++) {
    const color = (shield ? ["#dca36a", "#9f9162"] : ["#c68085", "#875575"])[i];
    for (let x = 0; x < w; x += 2) {
      const d = Math.abs(x - mid) / mid;
      const y = round(61 + i * 7 - 18 * d - 5 * sin(x * 0.043 + i * 2) - 2 * sin(x * 0.126) - rand(2));
      if (y < 64) box(x, y, 2, 64 - y, color);
    }
  }
  for (const east of [false, true]) {
    ctx.save();
    if (east) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    const rock = shield ? "#766b49" : "#563958",
      trees = shield ? "#345645" : "#402c4d";
    const length = Math.min(85, round(w * 0.15));
    for (let x = 0; x < length; x += 2) {
      const y = 41 + Math.floor((x * 20) / length) + rand(4);
      box(x, y, 2, 65 - y, rock);
      if (rand(4) === 0) box(x, y, 1, rand(10), shield ? "#aa9054" : "#945269");
    }
    for (let i = 0; i < 6; i++) {
      const x = rand(round(length * 0.66)),
        y = round(43 + (x * 20) / length),
        h = 9 + rand(15);
      for (let j = 0; j < h; j++) {
        const r = round(Math.min(3, j / 5, (h - j) / 2));
        box(x - r, y - h + j, 2 * r + 1, 1, trees);
      }
    }
    if (shield && !east) {
      // A small sanctuary on the headland above the gold fleet.
      const x = round(length * 0.3);
      box(x - 3, 45, 26, 5, rock);
      box(x - 2, 44, 24, 2, "#d09252");
      box(x - 1, 43, 22, 1, "#fff3c4");
      box(x, 33, 20, 10, "#aa6640");
      for (let c = 0; c < 5; c++) {
        box(x + c * 4, 33, 2, 10, "#fff2c8");
        box(x + c * 4 + 2, 33, 1, 10, "#e5ac67");
      }
      box(x - 1, 31, 22, 3, "#f3c07a");
      for (let r = 0; r <= 5; r++) box(x + 9 - r * 2, 26 + r, 2 + r * 4, 1, "#a74c2c");
      box(x - 2, 32, 24, 1, "#ffefbf");
    }
    ctx.restore();
  }

  const sea = shield
    ? ["#7cbbac", "#449b92", "#267875", "#135355"]
    : ["#bb8499", "#885c80", "#513e69", "#272949"];
  for (let i = 0; i < 4; i++) box(0, 64 + i * 9, w, 10, sea[i]);
  for (let i = 0; i < w * 1.1; i++) {
    const y = rand(35),
      x = rand(w),
      row = Math.floor(y / 9);
    const light = Math.abs(x - sun) < 10 + y * 0.83 && rand(3) !== 0;
    box(x + sin(time * 1.4 + y) * 3, 64 + y, 2 + rand(10), 1, light ? "#ffe0a3" : sea[Math.max(0, row - 1)]);
  }
  const interval = shield ? 38 : 22;
  for (let i = 0; i < Math.floor(w / interval); i++) {
    const x = i * interval + rand(interval - 12),
      y = 65 + rand(6);
    if (Math.abs(x - sun) < 19) continue;
    const ink = shield ? "#365c57" : "#543347";
    box(x, y, 12, 1, ink);
    box(x + 2, y + 1, 8, 1, ink);
    box(x + 5, y - 6, 1, 6, ink);
    box(x + 3, y - 5, 5, 3, x < sun ? "#fff0c9" : "#bc5041");
  }

  function galley(x, y, east) {
    const ink = "#412737",
      gold = "#ffbf54",
      wood = east ? "#944139" : "#a4532d",
      linen = east ? "#c63d38" : "#ffedb5";
    const phase = time * 1.65 + (east ? 2 : 0);
    ctx.save();
    ctx.translate(round(x), round(y + sin(phase) * 0.8));
    if (east) ctx.scale(-1, 1);
    // Mast, pennant, stays, and the billowing square sail.
    box(-3, -48, 2, 42, ink);
    box(-2, -47, 1, 38, "#b06534");
    for (let i = 0; i < 12; i++)
      box(-4 - i, -47 + sin(i * 0.55 + phase), 1, 4 - Math.floor(i / 4), east ? "#ffe385" : "#b33231");
    line(-3, -42, -29, -10, ink);
    line(-2, -42, 27, -9, ink);
    box(-21, -39, 38, 2, ink);
    for (let j = 0; j < 22; j++) {
      const dx = round(sin(j * 0.14) * 4);
      const left = -19 + dx,
        len = 35 - Math.floor(j / 5);
      box(left, j - 37, len, 1, linen);
      for (let fold = 0; fold < 5; fold++) {
        const px = left + round((fold * len) / 5);
        box(px, j - 37, 2, 1, east ? "#982d35" : "#e7b667");
        box(px + 2, j - 37, 1, 1, east ? "#e76344" : "#fff9dc");
      }
    }
    line(-16, -15, 14, -15, wood);
    // High stern, swept prow and painted eye above the ram.
    for (let i = 0; i < 8; i++) {
      box(-35 + Math.floor((i * i) / 8), -18 + i, 3 + Math.floor((i * i) / 8), 2, ink);
      box(30 - round(i * 0.55), -15 + i, 4, 1, ink);
    }
    box(-35, -20, 7, 2, gold);
    box(-30, -18, 3, 3, wood);
    box(30, -17, 6, 2, gold);
    box(33, -15, 3, 3, wood);
    box(-27, -12, 17, 3, wood);
    box(-28, -13, 18, 1, gold);
    for (let i = 0; i < 10; i++) {
      const inset = round((i * i) / 12);
      box(-31 + inset, -10 + i, 62 - 2 * inset, 1, i < 3 || i > 7 ? ink : wood);
    }
    box(-31, -9, 61, 1, gold);
    box(-27, -5, 54, 1, "#f99346");
    box(20, -2, 17, 2, ink);
    box(30, -3, 8, 1, gold);
    box(25, -8, 4, 2, "#fff6de");
    box(26, -8, 1, 2, ink);
    for (let j = 0; j < 10; j++) {
      const a = j * 4 - 19;
      box(a, -12, 3, 3, ink);
      box(a, -12, 2, 2, gold);
      const end = a - 5 + round(cos(phase) * 3);
      line(a, -6, end, 2 + round(sin(phase)), ink);
      line(a + 1, -6, end + 1, 2 + round(sin(phase)), gold);
    }
    if (!shield && !east) {
      // Augustus and the twin flames at his temples (Aeneid 8.680–681).
      box(-24, -20, 4, 7, "#852a3b");
      box(-23, -23, 3, 3, gold);
      for (const i of [-1, 1]) {
        const fx = -22 + 3 * i;
        box(fx - 1, -27, 3, 5, "#ef6b2c");
        box(fx, -29 + sin(phase * 3 + i), 1, 6, "#fff3a5");
      }
    }
    for (let i = 0; i < 18; i++) {
      box(-39 + rand(78) + sin(phase + i) * 2, 1 + rand(6), rand(6) + 1, 1, i % 4 ? "#ffdfac" : sea[1]);
    }
    ctx.restore();
  }
  const offset = shield ? mid * 0.5 + 22 : mid * 0.49;
  const advance = sin(time * 0.31) * Math.min(6, w / 64);
  galley(mid - offset + advance, 84, false);
  galley(mid + offset - advance, 80, true);
};
