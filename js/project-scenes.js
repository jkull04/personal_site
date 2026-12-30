// Small landscapes for the project folio and wide versions for project pages.
(() => {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const assets = {};
  const scenes = new Map();
  const round = Math.round;
  let g, w, t, seed, wide, clock;
  const rand = (n) => Math.floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * n);
  function rect(x, y, width, height, color) {
    g.fillStyle = color;
    g.fillRect(round(x), round(y), round(width), round(height));
  }
  function shape(color, ...rows) {
    for (const [x, y, width, height = 1] of rows) rect(x, y, width, height, color);
  }
  function oval(x, y, rx, ry, color) {
    for (let j = -ry; j <= ry; j++) {
      const v = round(rx * Math.sqrt(1 - (j / ry) ** 2));
      rect(x - v, y + j, 2 * v + 1, 1, color);
    }
  }
  function layer(pos, points, color, end = 100) {
    for (let i = 1; i < points.length; i++) {
      const [x1, y1] = points[i - 1],
        [x2, y2] = points[i];
      const a = round(x1 * w),
        b = round(x2 * w);
      for (let x = a; x < b; x++) {
        const y = pos + round(y1 + ((x - a) / (b - a)) * (y2 - y1));
        rect(x, y, 1, end - y, color);
      }
    }
  }
  function cloud(x, y, s, color, base) {
    for (const [a, b, d, h = 1] of [
      [0, 0, 64],
      [9, -2, 50, 2],
      [12, -5, 19, 3],
      [19, -7, 8, 3],
      [28, -8, 20, 6],
      [33, -12, 11, 5],
      [38, -14, 7, 3],
      [43, -10, 6, 5],
      [48, -6, 5, 4],
      [56, -4, 6, 3],
      [63, -1, 11, 2],
      [-11, 0, 6],
    ]) {
      rect(x + a * s, y + b * s, d * s, Math.max(h * s, 1), color);
    }
    rect(x + 8 * s, y + 1, 46 * s, 1, base);
    rect(x + 28 * s, y - 2, 20 * s, 2, base);
  }
  function gulls(x, y, color) {
    for (const [i, j] of [
      [0, 0],
      [10, -5],
      [18, 2],
    ]) {
      const a = round(x + i + Math.sin(t * 0.24) * 8),
        b = y + j + round(1.35 * Math.sin(t + i));
      const v = round(Math.sin(i + t * 3));
      shape(color, [a - 3, b + v, 2], [a - 1, b, 3], [a + 2, b + v, 2]);
    }
  }
  function pine(x, y, h) {
    const dark = "#274c43";
    rect(x - 1, y - h, 2, h, dark);
    for (let i = 1; i < h - 3; i++) {
      let r = round(0.23 * i * (0.78 + 0.23 * Math.sin(i * 1.29)) + rand(2) * 0.55);
      rect(x - r, y - h + i, 2 * r + 1, 1, dark);
      rect(x - r, y - h + i, r + rand(2), 1, i < h * 0.3 ? "#62956d" : "#46775a");
      if (i % 6 === 1) rect(x - r, y - h + i, r, 1, "#799d67");
    }
  }
  function stack(x, y, r, h) {
    for (let j = 0; j < h; j++) {
      const a = round(r * (0.31 + (0.69 * j) / h) + rand(2));
      const b = round(r * (0.13 + (0.62 * j) / h) + rand(2));
      rect(x - a, y - h + j, a + b, 1, "#5a7170");
      rect(x - a, y - h + j, Math.max(1, round(a * 0.65)), 1, "#a09a7b");
      if (j < h / 4) rect(x - a, y - h + j, a, 1, "#82965d");
    }
    rect(x - r - 2, y, 2 * r + 2, 1, "#f1fcf1");
  }
  function bandon() {
    cloud(-8 + round(Math.sin(t * 0.5) * 4), 17, 0.93, "#fffff6", "#cce9e7");
    cloud(w * 0.32 + round(Math.sin(t * 0.34) * 4), 25, 0.56, "#fafff9", "#c5e3df");
    cloud(w - 103 + round(Math.sin(t * 0.5) * 5), 16, 1.24, "#fafff1", "#c2e2df");
    if (w > 425) cloud(w * 0.52, 18, 0.87, "#fffff5", "#d0eae2");
    gulls(w * 0.27, 13, "#446e70");
    layer(
      45,
      [
        [0, -3],
        [0.11, 0],
        [0.25, -2],
        [0.36, -7],
        [0.39, -6],
        [0.52, -13],
        [0.57, -10],
        [0.66, -11],
        [0.83, -17],
        [1, -18],
      ],
      "#b6d7d2",
      49,
    );
    layer(
      45,
      [
        [0, 0],
        [0.3, 0],
        [0.36, -2],
        [0.4, 0],
        [0.45, -4],
        [0.49, -5],
        [0.54, -2],
        [0.64, -9],
        [0.82, -3],
        [1, -8],
      ],
      "#88b7b0",
      49,
    );
    rect(0, 46, w, 30, "#499fa5");
    rect(0, 47, w, 2, "#77bec1");
    rect(0, 53, w, 7, "#5fb6b5");
    rect(0, 63, w, 9, "#33868f");
    for (let i = 0; i < w * 1.05; i++) {
      const x = rand(w),
        y = rand(24) + 46;
      rect(
        x + round(1.8 * Math.sin(t + x)),
        y,
        2 + rand(12),
        1,
        ["#92d4cc", "#74bcb3", "#c7eadd", "#3f959f"][rand(4)],
      );
      if (Math.sin(t * 2 + x) > 0.8) rect(x + 1, y, 3, 1, "#f8fff6");
    }
    stack(0.13 * w, 58, 10, 19);
    stack(0.18 * w, 56, 4, 8);
    stack(0.06 * w, 62, 4, 6);
    // The cliff faces below the tree line.
    const cliff = round(w * 0.4);
    for (let x = cliff; x < w; x++) {
      const d = (x - cliff) / (w - cliff),
        top = round(46 - d * 16 + Math.cos(d * 21) * 2);
      const base = round(52 + d * 36 + 4 * Math.sin(d * 19) + rand(2));
      rect(x, top, 1, base - top, ["#656957", "#736956", "#544f40", "#79735e"][Math.floor(x / 4) % 4]);
      rect(x, top, 1, 5 + rand(5), "#68754e");
      rect(x, top - 1, 1, 4, "#98af66");
      rect(x, base, 1, 2, "#e5e5ba");
    }
    for (let i = 0; i < w * 0.1; i++) {
      const x = round(0.43 * w) + rand(round(0.58 * w));
      const y = 46 - round(((x - cliff) / (w - cliff)) * 16);
      pine(x, y, (x > w * 0.84 ? 16 : 6) + rand(10));
    }
    layer(
      65,
      [
        [0, 5],
        [0.17, 8],
        [0.28, 7],
        [0.45, 1],
        [0.6, -12],
        [0.8, -18],
        [1, -22],
      ],
      "#58844a",
    );
    layer(
      72,
      [
        [0, -5],
        [0.05, -6],
        [0.22, -1],
        [0.36, -1],
        [0.51, -7],
        [0.63, -11],
        [0.82, -10],
        [1, -15],
      ],
      "#89ad55",
    );
    for (let i = 0; i < 12; i++) {
      const x = w - 10 - rand(round(w * 0.1));
      pine(x, 58 + rand(8), 19 + rand(29));
    }
    layer(
      70,
      [
        [0, -4],
        [0.16, 2],
        [0.25, 3],
        [0.4, 1],
        [0.6, -5],
        [0.69, -7],
        [0.82, -5],
        [1, -11],
      ],
      "#a8c75e",
    );
    // Bunkers sit just above the putting surface.
    function trap(x, y, rx) {
      oval(x, y - 1, rx + 1, 4, "#5d8439");
      oval(x, y, rx, 4, "#e8c789");
      oval(x + 2, y + 1, rx - 2, 3, "#fff2bf");
    }
    trap(0.49 * w, 70, 18);
    trap(0.43 * w, 72, 12);
    trap(0.94 * w, 66, 16);
    oval(w * 0.67, 83, round(0.48 * w), 12, "#668f3b");
    oval(w * 0.66, 82, round(0.48 * w), 11, "#92c456");
    oval(w * 0.67, 80, round(0.415 * w), 9, "#bddb68");
    oval(w * 0.67, 79, round(0.38 * w), 6, "#c4df72");
    const pole = round(w * 0.744);
    oval(pole, 81, 5, 1, "#eff5b1");
    oval(pole, 80, 4, 1, "#304b30");
    rect(pole, 29, 2, 51, "#264c49");
    rect(pole, 29, 1, 49, "#fffdea");
    for (let i = 0; i < 22; i++) {
      const y = 30 + round(Math.sin(t * 3.1 - i * 0.26) * Math.min(2, i / 7));
      const ht = 12 - round(i / 3);
      rect(pole + 2 + i, y, 1, ht, i < 6 ? "#b33226" : "#d84b32");
      rect(pole + 2 + i, y, 1, 2, "#ff8156");
      if (i > 13) rect(pole + 2 + i, y + 1, 1, ht - 1, "#ec5b39");
    }
    // Ball flight, two decreasing bounces, then a short roll into the cup.
    const p = (t % 6) - 0.27,
      start = round(0.23 * w);
    let u = 0,
      z = 0;
    if (p > 0 && p < 1.68) {
      const r = p / 1.68;
      u = 0.77 * r;
      z = 4 * r * (1 - r) * 40;
    } else if (p >= 1.68 && p < 2.18) {
      const r = (p - 1.68) / 0.5;
      u = 0.77 + 0.105 * r;
      z = 4 * r * (1 - r) * 7;
    } else if (p >= 2.18 && p < 2.48) {
      const r = (p - 2.18) / 0.3;
      u = 0.875 + 0.055 * r;
      z = 4 * r * (1 - r) * 2.4;
    } else if (p >= 2.48) {
      const r = Math.min(1, (p - 2.48) / 0.8);
      u = 0.93 + 0.07 * (1 - (1 - r) ** 2);
    }
    const x = round(start + u * (pole - start - 2)),
      y = round(78 - z);
    if (p < 3.25) {
      oval(x + 1, 81, 4, 1, "#729444");
      oval(x, y, 2, 2, "#889b85");
      oval(x, y - 1, 2, 2, "#fffffb");
    }
    layer(
      95,
      [
        [0, -16],
        [0.1, -9],
        [0.23, -4],
        [0.43, -2],
        [0.65, 1],
        [0.85, -3],
        [1, -12],
      ],
      "#618c40",
    );
    layer(
      99,
      [
        [0, -15],
        [0.13, -7],
        [0.22, -3],
        [0.48, 0],
        [0.81, -1],
        [1, -11],
      ],
      "#336242",
    );
    for (let i = 0; i < w * 0.48; i++) {
      const x = rand(w);
      if (x > 0.2 * w && x < 0.86 * w) continue;
      const d = Math.min(x, w - x),
        y = round(89 + Math.min(11, (d / w) * 75)) + rand(6);
      rect(x, y - rand(8), 1, 10, ["#366043", "#749544", "#a7ae54"][rand(3)]);
      if (i % 5 === 1) rect(x, y - 5, 2, 2, "#ffcf4c");
    }
  }
  function cypress(x, y, h) {
    rect(x - 1, y - h, 3, h, "#59382e");
    for (let i = 0; i < h - 3; i++) {
      const radius = round(
        h * 0.12 * Math.pow(Math.abs(Math.sin((i / (h - 2)) * Math.PI)), 0.6) + rand(2) * 0.8,
      );
      rect(x - radius, y - h + i, 2 * radius + 1, 1, "#444931");
      rect(x - radius, y - h + i, radius + rand(2), 1, "#747a42");
      if (i % 3 !== 0) rect(x - radius, y - h + i, 1 + rand(2), 1, "#999d54");
    }
  }
  function arena() {
    cloud(8 + Math.sin(t * 0.5) * 6, 24, 1, "#fff8d9", "#f5cca8");
    cloud(0.34 * w + Math.sin(t * 0.6) * 5, 15, 0.64, "#fff7df", "#f9d2aa");
    cloud(w - 56 + Math.sin(t * 0.4) * 6, 17, 0.8, "#fff5d8", "#f4d2a5");
    const sun = w * 0.26;
    oval(sun, 52, 21, 21, "#ffbc73");
    oval(sun, 52, 18, 18, "#ffd989");
    shape("#fff1c4", [sun - 28, 44, 16, 1], [sun - 25, 47, 30, 1], [sun + 9, 58, 17, 1]);
    gulls(w * 0.14, 20, "#a9603c");
    layer(
      74,
      [
        [0, -21],
        [0.08, -19],
        [0.22, -13],
        [0.25, -15],
        [0.37, -20],
        [0.42, -17],
        [0.53, -24],
        [0.63, -19],
        [0.7, -17],
        [0.75, -22],
        [0.95, -31],
        [1, -30],
      ],
      "#edb672",
    );
    layer(
      76,
      [
        [0, -16],
        [0.12, -18],
        [0.23, -9],
        [0.36, -13],
        [0.46, -9],
        [0.5, -14],
        [0.7, -21],
        [0.8, -17],
        [1, -21],
      ],
      "#cf8850",
    );
    for (let x = -8; x < w; x += 16) {
      rect(x, 57, 16, 4, "#b86638");
      rect(x, 57, 16, 1, "#f5bd68");
      rect(x, 61, 4, 21, "#a75a38");
      rect(x, 61, 2, 20, "#d68449");
      for (let y = 0; y < 4; y++) {
        rect(x + 4, 61 + y, 4 - y, 1, "#bb6a41");
        rect(x + 12 + y, 61 + y, 4 - y, 1, "#ae5e36");
      }
    }
    layer(
      80,
      [
        [0, -12],
        [0.13, -8],
        [0.28, -3],
        [0.45, -6],
        [0.71, -5],
        [0.95, -9],
        [1, -13],
      ],
      "#ac9d4e",
    );
    for (let i = 0; i < w / 14; i++) {
      const x = rand(w),
        y = rand(6) + 73;
      oval(x, y, 7 + rand(5), 5 + rand(5), "#81833c");
      oval(x - 4, y - 3, 5, 4, "#b0aa56");
    }
    cypress(0.09 * w, 78, 40);
    cypress(0.14 * w, 80, 29);
    const scale = Math.min(w * 0.73, 186 + (wide ? 18 : 0));
    const place = round(0.625 * w - scale * 0.5);
    cypress(place + 18, 76, 43);
    cypress(w - 17, 78, 45);
    if (assets.arena)
      g.drawImage(assets.arena, place, 81 - round(scale * 0.49), round(scale), round((scale * 2) / 3));
    shape("#8f6c3a", [0, 79, w, 6]);
    rect(0, 80, w, 2, "#ffc885");
    for (let i = 0; i < w; i += 6) rect(i, 83, 1, 3, "#68472d");
    rect(0, 85, w, 15, "#edb273");
    for (let j = 0; j < 3; j++) {
      for (let x = -8; x < w; x += 8 + rand(9)) {
        const len = 4 + rand(5);
        rect(x, 86 + 4 * j, len, 2, "#f1c180");
        rect(x, 88 + 4 * j, len + 2, 1, "#d39359");
      }
    }
    for (const side of [0, 1])
      for (let j = 0; j < 13; j++) {
        const x = side * w + (side ? -1 : 1) * rand(22);
        oval(x, 98, 9, 4 + rand(8), "#556239");
        oval(x, 97 - rand(10), 5, 4, "#919741");
        rect(x, 91 - rand(6), 2, 2, "#ffbd55");
      }
  }
  function landscape(s) {
    const ground = document.createElement("div");
    ground.className = "project-landscape";
    ground.setAttribute("aria-hidden", "true");
    s.node.before(ground);
    ground.append(s.node);
    return ground;
  }
  // Use the same standing and walking sheets and CSS frames as the home arena.
  // The sprites sit at display resolution, independent of the landscape pixel grid.
  function visitors(s) {
    const ground = landscape(s);
    s.visitors = [
      ["stego", 0.225, 15],
      ["raptor", 0.47, 29],
      ["longneck", s.large ? 0.71 : 0.752, -10],
    ].map(([kind, start, speed]) => {
      const sprite = document.createElement("span");
      sprite.className = "dino dino--sheet dino--" + kind + " dino--arena dino--lounge is-idle";
      sprite.style.setProperty("--walk-frame-ms", Math.round(16000 / Math.abs(speed)) + "ms");
      ground.append(sprite);
      return { sprite, start, speed };
    });
  }
  function position(s) {
    if (!s.visitors) return;
    const scale = Math.min(1.12, Math.max(0.57, s.width / 750));
    const active = running(s);
    for (const { sprite, start, speed } of s.visitors) {
      const range = s.width * 0.079;
      const phase = s.elapsed * speed * scale;
      const offset = (((phase + range) % (4 * range)) + 4 * range) % (4 * range);
      const face = (offset < 2 * range ? 1 : -1) * Math.sign(speed);
      sprite.style.left = round(s.width * start + range - Math.abs(offset - 2 * range)) + "px";
      sprite.style.setProperty("--dino-face", face);
      sprite.style.setProperty("--arena-dino-scale", scale);
      if (s.paused || (!active && s.large)) {
        sprite.style.animationPlayState = "paused";
      } else {
        sprite.classList.toggle("play-loop-walk", active);
        sprite.classList.toggle("is-idle", !active);
        sprite.style.animationPlayState = active ? "running" : "paused";
      }
    }
  }
  function draw(s) {
    g = s.node.getContext("2d");
    wide = s.large;
    t = s.elapsed;
    w = s.node.width;
    seed = 126;
    g.clearRect(0, 0, w, 100);
    g.imageSmoothingEnabled = false;
    switch (s.node.dataset.view) {
      case "bandon": bandon(); break;
      case "personal-website": arena(); break;
      case "shield-of-aeneas": window.drawActium?.(g, t, "shield"); break;
    }
    position(s);
  }
  function resize(s) {
    const b = s.node.getBoundingClientRect();
    if (!b.width || !b.height) return;
    s.width = b.width;
    s.node.width = Math.max(224, round((b.width * 100) / b.height));
    s.node.height = 100;
    draw(s);
  }
  function running(s) {
    return (
      !document.hidden && s.visible && !s.paused && (s.large || ((s.hover || s.focus) && s.elapsed < 4.64))
    );
  }
  function sync() {
    for (const s of scenes.values())
      if (s.visitors && s.width && s.wasRunning !== running(s)) {
        s.wasRunning = running(s);
        position(s);
      }
    if ([...scenes.values()].some(running)) {
      if (!clock)
        clock = setInterval(() => {
          for (const s of scenes.values())
            if (running(s)) {
              s.elapsed += 1 / 12;

              draw(s);
            }
          sync();
        }, 1000 / 12);
    } else {
      clearInterval(clock);
      clock = null;
    }
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const s = scenes.get(entry.target);
      if (s) s.visible = entry.isIntersecting;
    }
    sync();
  });
  const sizing = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const s = scenes.get(entry.target);
      if (s) resize(s);
    }
  });
  function connect() {
    for (const node of scenes.keys())
      if (!node.isConnected) {
        observer.unobserve(node);
        sizing.unobserve(node);
        scenes.delete(node);
      }
    for (const node of document.querySelectorAll("canvas[data-view]")) {
      if (scenes.has(node)) continue;
      const s = {
        node,
        large: node.classList.contains("panorama"),
        paused: reduce.matches,
        visible: false,
        elapsed: 0,
      };
      if (node.dataset.view === "personal-website") {
        visitors(s);
        if (!assets.arena) loadArena();
      }
      if (node.dataset.view === "shield-of-aeneas" && !s.large) landscape(s);
      scenes.set(node, s);
      resize(s);
      sizing.observe(node);
      observer.observe(node);
      if (s.large) {
        const b = document.querySelector(".motion");
        s.refresh = () => {
          b.title = s.paused ? "Play animation" : "Pause animation";
          b.setAttribute("aria-label", b.title);
        };
        b.hidden = false;
        b.addEventListener("click", () => {
          s.paused = !s.paused;
          s.refresh();
          sync();
        });
        s.refresh();
      } else {
        const parent = node.closest(".writing-row");
        function set(prop, value) {
          if (value && !s.hover && !s.focus && !s.paused) s.elapsed = 0;
          s[prop] = value;
          sync();
        }
        parent.addEventListener("pointerenter", (e) => {
          if (e.pointerType !== "touch") set("hover", true);
        });
        parent.addEventListener("pointerleave", () => set("hover", false));
        parent.addEventListener("focusin", () => set("focus", true));
        parent.addEventListener("focusout", () => set("focus", false));
      }
    }
    sync();
  }
  document.addEventListener("visibilitychange", sync);
  reduce.addEventListener("change", () => {
    for (const s of scenes.values()) {
      s.paused = reduce.matches;
      s.refresh?.();
    }
    sync();
  });
  document.addEventListener("projectdraw", connect);
  connect();
  function loadArena() {
    const img = new Image();
    img.onload = () => {
      assets.arena = img;
      for (const s of scenes.values()) if (s.visitors) draw(s);
    };
    img.src = "/assets/illustrations/runtime/hero-home-arena-960.webp";
  }
})();
