/* =====================================================================
   COVER — the title screen picture, drawn pixel by pixel with code.
   2 AM, an office high above New York: the city and a bridge through
   the window, and your intern still at the desk, working.

   How it works:
   - The canvas is small (about 120 px wide) and the browser scales it
     up without smoothing, so every canvas pixel becomes a fat pixel.
   - Most of the picture never changes, so it is drawn ONCE into two
     hidden layers (what is outside the window / what is inside).
   - Every frame we copy those layers and draw only what moves on top:
     traffic, cars on the bridge, the chart on the monitor, coffee steam.
   - Nothing blinks on purpose: lights stay on, only things move.
   - It stops by itself when you leave the title screen.
   ===================================================================== */
(function () {
  const FPS = 12;

  // Same "random" numbers every time, so the city doesn't change between visits.
  function rng(seed) {
    let s = seed;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  // Vertical color gradient, one pixel row at a time (pixel-art friendly).
  function vgrad(g, x, y0, w, y1, from, to) {
    for (let y = y0; y < y1; y++) {
      const k = (y - y0) / Math.max(1, y1 - y0 - 1);
      g.fillStyle = `rgb(${from.map((v, i) => Math.round(v + (to[i] - v) * k)).join(',')})`;
      g.fillRect(x, y, w, 1);
    }
  }

  function px(g, color, x, y, w, h) {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), w || 1, h || 1);
  }

  // Draws a little picture made of letters; each letter is a color in pal ('.' = empty).
  function sprite(g, rows, x, y, pal) {
    rows.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) if (row[c] !== '.') px(g, pal[row[c]], x + c, y + r);
    });
  }

  // Tiny 3x5 font for the desk clock.
  const DIGITS = {
    0: ['###', '#.#', '#.#', '#.#', '###'],
    1: ['.#.', '##.', '.#.', '.#.', '###'],
    2: ['###', '..#', '###', '#..', '###'],
    4: ['#.#', '#.#', '###', '..#', '..#'],
    A: ['.#.', '#.#', '###', '#.#', '#.#'],
    M: ['#.#', '###', '###', '#.#', '#.#'],
    ':': ['.', '#', '.', '#', '.'],
    ' ': ['.', '.', '.', '.', '.'],
  };
  function clockText(g, text, x, y, color) {
    for (const ch of text) {
      const rows = DIGITS[ch];
      rows.forEach((row, r) => {
        for (let c = 0; c < row.length; c++) if (row[c] === '#') px(g, color, x + c, y + r);
      });
      x += rows[0].length + 1;
    }
  }

  const C = {
    skyTop: [5, 7, 24], skyLow: [40, 32, 80],
    star: '#8e96cc', starBright: '#e6eaff',
    far: '#181b40', farLit: '#d0a050', farCool: '#7c88c4',
    water: [12, 16, 44], waterDeep: [6, 8, 24],
    bridge: '#3a3262', cableLight: '#ffd07a', red: '#ff4a3a',
    ground: '#08091a', street: '#1e1c38', streetLamp: '#ffd48a',
    rows: ['#1c1d40', '#141532', '#0d0e24'],
    winWarm: '#f2c46a', winCool: '#90b2ea', winDim: '#2c2e52',
    tank: '#3a2a26',
    frame: '#14131c', frameHi: '#2a2836',
    sill: '#28242f', sillHi: '#4a4456',
    wallTop: [22, 18, 30], wallLow: [12, 9, 16],
    woodTop: '#5e3c22', woodHi: '#80562f', woodFront: '#3a2414', woodLine: '#2a180c', grain: '#462a17',
  };

  /* ---------- outside the window (drawn once) ---------- */
  function drawOutside(g, W, L) {
    const r = rng(20031);
    const { hz, waterB, sill, yA, yB } = L;

    // Sky and still stars
    vgrad(g, 0, 0, W, hz, C.skyTop, C.skyLow);
    for (let i = 0; i < (W * hz) / 90; i++) {
      px(g, r() < 0.2 ? C.starBright : C.star, Math.floor(r() * W), Math.floor(r() * (hz - 22)));
    }

    // Far skyline across the river
    let x = -2;
    while (x < W) {
      const w = 3 + Math.floor(r() * 6);
      let h = 4 + Math.floor(r() * 16);
      const tall = r() < 0.12;
      if (tall) h = 24 + Math.floor(r() * 10);
      const top = hz - h;
      px(g, C.far, x, top, w, h);
      if (tall) {
        px(g, C.far, x + 1, top - 3, w - 2, 3); // stepped top
        px(g, C.far, x + Math.floor(w / 2), top - 8, 1, 5); // spire
      }
      for (let wy = top + 2; wy < hz - 1; wy += 2) {
        for (let wx = x + 1; wx < x + w - 1; wx += 2) {
          const v = r();
          if (v < 0.16) px(g, C.farLit, wx, wy);
          else if (v < 0.22) px(g, C.farCool, wx, wy);
        }
      }
      x += w;
    }

    // River
    vgrad(g, 0, hz, W, waterB, C.water, C.waterDeep);

    // Suspension bridge: two towers, a hanging cable with lights, cars on the deck (cars move later)
    const deck = hz + 1;
    const t1 = Math.round(W * 0.2), t2 = Math.round(W * 0.8);
    const tTop = hz - 21;
    const cableY = (xx) => {
      if (xx < t1) { const k = (t1 - xx) / t1; return tTop + (deck - 1 - tTop) * Math.min(1, k * k * 1.2 + k * 0.5); }
      if (xx > t2) { const k = (xx - t2) / (W - t2); return tTop + (deck - 1 - tTop) * Math.min(1, k * k * 1.2 + k * 0.5); }
      const k = (xx - t1) / (t2 - t1);
      return tTop + (deck - 2 - tTop) * (1 - (2 * k - 1) ** 2);
    };
    for (let xx = 0; xx < W; xx++) {
      const cy = Math.round(cableY(xx));
      if (xx % 3 === 0) px(g, '#1e1a34', xx, cy + 1, 1, deck - cy - 1); // hangers
      px(g, C.bridge, xx, cy);
      if (xx % 3 === 1) px(g, C.cableLight, xx, cy); // lights along the cable
    }
    px(g, C.bridge, 0, deck, W, 1);
    px(g, '#15122a', 0, deck + 1, W, 1);
    for (let xx = 1; xx < W; xx += 4) {
      px(g, '#6a4c2c', xx, deck + 3); // reflections on the water
      px(g, '#3e2e24', xx, deck + 5);
    }
    [t1, t2].forEach((tx) => {
      px(g, C.bridge, tx - 2, tTop, 1, waterB - tTop - 1);
      px(g, C.bridge, tx + 2, tTop, 1, waterB - tTop - 1);
      px(g, C.bridge, tx - 2, tTop, 5, 1);
      px(g, C.bridge, tx - 2, tTop + 7, 5, 1);
      px(g, C.bridge, tx - 2, deck - 1, 5, 1);
      px(g, C.red, tx - 2, tTop - 1);
      px(g, C.red, tx + 2, tTop - 1);
      px(g, '#5a1e20', tx - 2, deck + 4); // red reflections
      px(g, '#5a1e20', tx + 2, deck + 4);
    });

    // The ground far below: streets and three rows of buildings
    px(g, C.ground, 0, waterB, W, sill - waterB);
    [yA, yB].forEach((y) => {
      px(g, C.street, 0, y, W, 3);
      for (let xx = 2; xx < W; xx += 6) px(g, C.streetLamp, xx, y + 2);
    });
    const rows = [
      { base: yA - 1, minTop: waterB + 1, color: C.rows[0] },
      { base: yB - 1, minTop: yA + 4, color: C.rows[1] },
      { base: sill - 1, minTop: yB + 4, color: C.rows[2] },
    ];
    rows.forEach((row, ri) => {
      let bx = -Math.floor(r() * 4);
      while (bx < W) {
        const w = 5 + Math.floor(r() * 7);
        const room = row.base - row.minTop;
        const h = Math.max(3, Math.round(room * (0.45 + r() * 0.55)));
        const top = row.base - h + 1;
        px(g, row.color, bx, top, w, h);
        px(g, ri === 2 ? '#1a1b34' : '#2a2c52', bx, top, w, 1); // roof edge
        for (let wy = top + 2; wy <= row.base - 1; wy += 2) {
          for (let wx = bx + 1; wx < bx + w - 1; wx += 2) {
            const v = r();
            px(g, v < 0.3 ? C.winWarm : v < 0.4 ? C.winCool : C.winDim, wx, wy);
          }
        }
        if (ri < 2 && w >= 6 && r() < 0.45) { // NYC rooftop water tank
          const tx = bx + 1 + Math.floor(r() * (w - 4));
          px(g, C.tank, tx, top - 3, 3, 2);
          px(g, '#241816', tx, top - 4, 3, 1);
          px(g, '#241816', tx, top - 1);
          px(g, '#241816', tx + 2, top - 1);
        }
        bx += w + 1 + Math.floor(r() * 2);
      }
    });
  }

  /* ---------- inside the office (drawn once, transparent where the window is) ---------- */
  function drawInside(g, W, H, L, look) {
    const { sill, dt } = L;
    const third = Math.round(W / 3);

    // Window frame and faint reflections on the glass
    px(g, C.frame, 0, 0, W, 3);
    px(g, C.frameHi, 0, 3, W, 1);
    [third - 1, 2 * third - 1].forEach((mx) => {
      px(g, C.frame, mx, 0, 2, sill);
      px(g, C.frameHi, mx + 2, 3, 1, sill - 3);
    });
    g.fillStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 26; i++) {
      g.fillRect(4 + i, 60 - i * 2, 1, 2);
      g.fillRect(8 + i, 60 - i * 2, 1, 2);
      g.fillRect(2 * third + 6 + i, 90 - i * 2, 1, 2);
    }

    // Sill and wall
    px(g, C.sill, 0, sill, W, 3);
    px(g, C.sillHi, 0, sill, W, 1);
    vgrad(g, 0, sill + 3, W, dt, C.wallTop, C.wallLow);

    // Desk: top surface + front with wood grain
    px(g, C.woodTop, 0, dt, W, 6);
    px(g, C.woodHi, 0, dt, W, 1);
    px(g, C.woodLine, 0, dt + 6, W, 1);
    px(g, C.woodFront, 0, dt + 7, W, H - dt - 7);
    const r = rng(77);
    for (let i = 0; i < W / 2; i++) px(g, C.grain, Math.floor(r() * W), dt + 9 + Math.floor(r() * (H - dt - 9)), 3 + Math.floor(r() * 9), 1);

    // Banker's lamp (left) and its warm light
    const lx = 3;
    g.fillStyle = 'rgba(255,206,130,0.13)';
    g.beginPath();
    g.moveTo(lx - 1, dt - 9); g.lineTo(lx + 12, dt - 9); g.lineTo(lx + 22, dt + 6); g.lineTo(lx - 9, dt + 6);
    g.fill();
    g.fillStyle = 'rgba(255,206,130,0.10)';
    g.fillRect(lx - 4, dt, 30, 6);
    px(g, '#8a6a28', lx + 1, dt + 1, 9, 2); // base
    px(g, '#d8b050', lx + 1, dt + 1, 9, 1);
    px(g, '#c9a040', lx + 5, dt - 9, 1, 10); // stem
    px(g, '#174f2c', lx - 1, dt - 13, 14, 4); // green shade
    px(g, '#3e9c5e', lx, dt - 13, 12, 1);
    px(g, '#2a7a46', lx - 1, dt - 12, 14, 1);
    px(g, '#fff0c0', lx, dt - 9, 12, 1); // bulb glow under the shade

    // Binders (case studies), stacked a bit messily
    const bx = lx + 14;
    ['#2a3a70', '#6a2830', '#265a4a', '#7a6630', '#33333c'].forEach((col, i) => {
      const off = [0, 1, -1, 1, 0][i];
      px(g, col, bx + off, dt + 1 - i * 2, 13, 2);
      px(g, '#e8e4d8', bx + off + 1, dt + 1 - i * 2, 3, 1); // label
    });
    px(g, '#e8e4d8', bx - 3, dt + 3, 9, 2); // loose paper
    px(g, '#c8c4b8', bx - 3, dt + 4, 9, 1);

    // CRT monitor (the chart on its screen is drawn every frame)
    const M = monitorBox(W, dt);
    px(g, '#8c8672', M.x + M.w, M.y + 2, 4, M.h - 4); // deep CRT body, seen on the side
    px(g, '#6e6858', M.x + M.w + 3, M.y + 4, 1, M.h - 8);
    px(g, '#cfc7ad', M.x, M.y, M.w, M.h); // bezel
    px(g, '#e4dcc2', M.x, M.y, M.w, 1);
    px(g, '#a49c84', M.x, M.y + M.h - 1, M.w, 1);
    px(g, '#3e3a30', M.sx - 1, M.sy - 1, M.sw + 2, M.sh + 2);
    px(g, '#3cff6a', M.x + M.w - 4, M.y + M.h - 3); // power light (steady)
    px(g, '#a49c84', M.x + 3, M.y + M.h - 3, 6, 1); // logo
    px(g, '#a8a088', M.x + Math.round(M.w / 2) - 4, M.y + M.h, 8, 2); // neck
    px(g, '#bdb59c', M.x + Math.round(M.w / 2) - 7, M.y + M.h + 2, 14, 2); // foot
    // glow of the screen on the desk
    g.fillStyle = 'rgba(80,255,120,0.07)';
    g.fillRect(M.x - 6, dt, M.w + 12, 6);

    // Coffee mug (with a spill mark) — the steam moves
    const mug = mugPos(W, dt, M);
    px(g, '#4a2a16', mug.x - 3, dt + 4, 7, 1); // spill
    px(g, '#4a2a16', mug.x + 5, dt + 3, 3, 1);
    px(g, '#e8e4dc', mug.x, mug.y, 5, 6);
    px(g, '#c4bfb4', mug.x + 4, mug.y, 1, 6);
    px(g, '#3a1e0c', mug.x + 1, mug.y, 3, 1); // coffee
    px(g, '#e8e4dc', mug.x + 5, mug.y + 1, 1, 1);
    px(g, '#e8e4dc', mug.x + 6, mug.y + 2, 1, 2);
    px(g, '#e8e4dc', mug.x + 5, mug.y + 4, 1, 1);
    px(g, '#b02a2a', mug.x + 1, mug.y + 2, 3, 2); // logo on the mug

    // Takeout box with chopsticks
    const tk = { x: W - 10, y: dt - 6 };
    sprite(g, [
      '.....q.q',
      '....q.q.',
      '.w..wqw.',
      '.ww.ww..',
      'wwwwwww.',
      'wwwwwwwr',
      '.wwrrww.',
      '.wwwwww.',
      '.wwwwww.',
    ].map((s) => s.padEnd(8, '.')), tk.x, tk.y - 2, { q: '#d8b878', w: '#ece6da', r: '#c03030' });
    px(g, '#b8b2a6', tk.x + 1, tk.y + 6, 6, 1);

    // Digital clock at the front: 02:14 AM
    const ck = { x: W - 33, y: dt + 2, w: 31, h: 9 };
    px(g, '#101012', ck.x, ck.y, ck.w, ck.h);
    px(g, '#2a2a30', ck.x, ck.y, ck.w, 1);
    px(g, '#050506', ck.x + 1, ck.y + 1, ck.w - 2, ck.h - 3);
    clockText(g, '02:14 AM', ck.x + 2, ck.y + 1, '#ff6a3a');
    px(g, '#000', ck.x + 2, ck.y + ck.h, ck.w - 4, 1);

    // A pen and sticky-note pad
    px(g, '#2a4aa0', bx + 2, dt + 4, 6, 1);
    px(g, '#f2d84a', M.x - 9, dt + 2, 5, 3);

    // Your intern, from behind, in an office chair
    drawIntern(g, W, H, dt, M, look);
  }

  function monitorBox(W, dt) {
    const w = 32, h = 24;
    const x = Math.round(W * 0.46);
    const y = dt - h - 1;
    return { x, y, w, h, sx: x + 3, sy: y + 3, sw: w - 6, sh: h - 8 };
  }

  function mugPos(W, dt, M) {
    return { x: M.x + M.w + 6, y: dt - 4 };
  }

  function drawIntern(g, W, H, dt, M, look) {
    const hx = M.x - 15; // head left edge
    const hy = dt - 14;
    const pal = { h: look.hair, s: look.skin, S: look.skinShade, w: '#eeeeea', u: look.shirt, U: look.shirtShade, c: '#16111a', C: '#2a2230' };
    sprite(g, [
      '...hhhh...',
      '..hhhhhh..',
      '.hhhhhhhh.',
      '.hhhhhhhh.',
      '.hhhhhhhh.',
      '.shhhhhhs.',
      '.Shhhhhhs.',
      '..hhhhhh..',
      '...SssS...',
      '...SssS...',
    ], hx, hy, pal);
    // light from the monitor on the side of the head
    g.fillStyle = 'rgba(120,255,150,0.28)';
    g.fillRect(hx + 8, hy + 2, 1, 5);
    // shoulders and back
    const top = hy + 10;
    const body = [
      '....wwUUUUww....',
      '..UUUuuuuuuUUU..',
      '.UUuuuuuuuuuuUU.',
      'UUuuuuuuuuuuuuUU',
      'UuuuuuuuuuuuuuuU',
    ];
    sprite(g, body, hx - 3, top, pal);
    for (let y = top + body.length; y < top + 12; y++) px(g, look.shirt, hx - 3, y, 16, 1), px(g, look.shirtShade, hx - 3, y, 1, 1), px(g, look.shirtShade, hx + 12, y, 1, 1);
    // office chair in front of the lower back: rounded leather back, seat, pole
    const cx = hx - 4, cy = top + 5, cw = 18, chh = 15;
    px(g, pal.c, cx + 1, cy, cw - 2, 1);
    px(g, pal.c, cx, cy + 1, cw, chh - 2);
    px(g, pal.c, cx + 1, cy + chh - 1, cw - 2, 1);
    px(g, pal.C, cx + 2, cy + 1, cw - 4, 1);
    px(g, pal.C, cx + 1, cy + 2, 1, chh - 4);
    for (let y = cy + 4; y < cy + chh - 2; y += 4) px(g, '#221a26', cx + 3, y, cw - 6, 1); // stitching
    px(g, '#0c0a10', cx - 1, cy + chh, cw + 2, 2); // seat
    px(g, '#2a2a30', cx + cw / 2 - 1, cy + chh + 2, 2, H - cy - chh - 4); // pole
    px(g, '#1a1a20', cx + 1, H - 3, cw - 2, 1); // base
    px(g, '#0c0c10', cx, H - 2, 2, 2);
    px(g, '#0c0c10', cx + cw - 2, H - 2, 2, 2);
  }

  /* ---------- what moves (drawn every frame) ---------- */
  function drawTraffic(g, W, L, t) {
    // Cars on the bridge deck and on the two streets; headlights one way, tail lights the other.
    const lanes = [
      { y: L.hz + 1, n: 6, speed: 4, color: '#fff2d0', dir: 1 },
      { y: L.hz + 1, n: 5, speed: 3.2, color: '#ff5a46', dir: -1, offset: 0.37 },
      { y: L.yA, n: 7, speed: 7, color: '#fff2d0', dir: 1 },
      { y: L.yA + 1, n: 6, speed: 5.5, color: '#ff4a3a', dir: -1 },
      { y: L.yB, n: 6, speed: 9, color: '#fff2d0', dir: 1, offset: 0.2 },
      { y: L.yB + 1, n: 7, speed: 7.5, color: '#ff4a3a', dir: -1, offset: 0.55 },
    ];
    lanes.forEach((ln, li) => {
      const span = W + 12;
      for (let i = 0; i < ln.n; i++) {
        const base = (i / ln.n + (ln.offset || 0) + ((i * 37 + li * 11) % 7) / 60) * span;
        let x = (base + (t / 1000) * ln.speed * ln.dir) % span;
        if (x < 0) x += span;
        px(g, ln.color, x - 6, ln.y, 2, 1);
      }
    });
  }

  function drawScreen(g, M, t) {
    // Green line chart on the CRT, slowly scrolling, going (mostly) up.
    px(g, '#04200d', M.sx, M.sy, M.sw, M.sh);
    for (let y = M.sy + 3; y < M.sy + M.sh; y += 4) for (let x = M.sx + 1; x < M.sx + M.sw; x += 4) px(g, '#0c3a1a', x, y);
    px(g, '#1f7a3a', M.sx + 1, M.sy + 1, 9, 1); // title bar of the chart
    const step = Math.floor(t / 700);
    const val = (i) => {
      const n = i + step;
      const trend = (n % 60) * 0.18;
      const wobble = Math.sin(n * 1.7) * 1.6 + Math.sin(n * 0.6) * 1.2;
      return trend + wobble;
    };
    const lo = M.sy + M.sh - 2, hi = M.sy + 3;
    let prev = null;
    for (let i = 0; i < M.sw - 2; i++) {
      const v = val(i);
      const y = Math.max(hi, Math.min(lo, Math.round(lo - v * 0.9 - 2)));
      if (prev !== null) {
        const a = Math.min(prev, y), b = Math.max(prev, y);
        px(g, '#4cff7a', M.sx + 1 + i, a, 1, b - a + 1);
      } else px(g, '#4cff7a', M.sx + 1 + i, y);
      prev = y;
    }
    // scanlines
    g.fillStyle = 'rgba(0,0,0,0.25)';
    for (let y = M.sy + 1; y < M.sy + M.sh; y += 2) g.fillRect(M.sx, y, M.sw, 1);
    // sticky notes all over the monitor
    const note = (x, y) => {
      px(g, '#f2d84a', x, y, 4, 4);
      px(g, '#c8a830', x + 3, y + 3);
      px(g, '#a88a20', x + 1, y + 1, 2, 1);
    };
    note(M.x + 1, M.y - 1);
    note(M.x + M.w - 6, M.y - 1);
    note(M.x - 2, M.y + 7);
    note(M.x + M.w - 2, M.y + 10);
    note(M.sx + M.sw - 5, M.sy + M.sh - 4);
  }

  function drawSteam(g, mug, t) {
    for (let i = 0; i < 4; i++) {
      const phase = (t / 160 + i * 2.5) % 10;
      const x = mug.x + 2 + Math.round(Math.sin(t / 380 + i * 1.3));
      g.fillStyle = `rgba(225,225,235,${0.45 - phase / 24})`;
      g.fillRect(x, Math.round(mug.y - 2 - phase), 1, 1);
    }
  }

  /* ---------- the look of your intern (hair, skin, shirt) ---------- */
  function internLook() {
    const parts = BH.avatarParts;
    const p = BH.avatar.profile();
    const preset = BH.avatar.preset(p && p.preset);
    const shade = (hex, f) => {
      const n = parseInt(hex.slice(1), 16);
      return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * f).toString(16).padStart(2, '0')).join('');
    };
    const skin = parts.skins[preset.skin];
    const shirt = parts.outfitColors[preset.outfitColor];
    // At 2 AM in a dark office everything looks darker
    return {
      hair: shade(parts.hairColors[preset.hairColor], 0.8),
      skin: shade(skin, 0.75),
      skinShade: shade(skin, 0.55),
      shirt: shade(shirt, 0.6),
      shirtShade: shade(shirt, 0.42),
    };
  }

  BH.cover = {
    start(canvas) {
      const g = canvas.getContext('2d');
      let W, H, L, M, mug, outside, inside, timer;
      const t0 = performance.now();

      function layer(w, h) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        return c;
      }

      function setup() {
        // Fat pixels: about 120 canvas pixels across, scaled by a whole number.
        const cw = canvas.clientWidth || 360, ch = canvas.clientHeight || 640;
        const scale = Math.max(2, Math.round(cw / 120));
        W = Math.ceil(cw / scale);
        H = Math.ceil(ch / scale);
        canvas.width = W;
        canvas.height = H;
        const sill = Math.round(H * 0.72);
        const hz = Math.round(H * 0.5);
        const waterB = hz + 7;
        L = {
          hz, waterB, sill,
          yA: waterB + Math.round((sill - waterB) * 0.36),
          yB: waterB + Math.round((sill - waterB) * 0.72),
          dt: Math.round(H * 0.81),
        };
        M = monitorBox(W, L.dt);
        mug = mugPos(W, L.dt, M);
        outside = layer(W, H);
        drawOutside(outside.getContext('2d'), W, L);
        inside = layer(W, H);
        drawInside(inside.getContext('2d'), W, H, L, internLook());
        frame();
      }

      function frame() {
        if (!canvas.isConnected) {
          clearInterval(timer);
          window.removeEventListener('resize', setup);
          return; // left the title screen: stop
        }
        const t = performance.now() - t0;
        g.drawImage(outside, 0, 0);
        drawTraffic(g, W, L, t);
        g.drawImage(inside, 0, 0);
        drawScreen(g, M, t);
        drawSteam(g, mug, t);
      }

      setup();
      window.addEventListener('resize', setup);
      timer = setInterval(frame, 1000 / FPS);
    },
  };
})();
