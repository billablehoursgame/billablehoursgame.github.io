/* =====================================================================
   LOCATIONS — pixel-art backgrounds drawn with code.

   Each location has:
     floor      height of the floor strip (in art pixels)
     slots      where characters stand: x = center, dy = feet below floor line
     drawBack   draws everything behind the characters
     drawFront  (optional) draws things in front of them (e.g. a table)

   The canvas is always 112 px wide; its height changes with the screen,
   so things are placed relative to floorY (the wall/floor line).
   g = drawing kit: g.rect(x, y, w, h, color), g.px(x, y, color)
   ===================================================================== */
(function () {
  const C = {
    wall: '#26302a',
    wallDark: '#141b16',
    ceiling: '#30382f',
    light: '#d8f0d8',
    lightOff: '#6a7a6a',
    partition: '#555b55',
    partitionTop: '#8a8f8a',
    carpet: '#3a3f3a',
    carpetDot: '#2c312c',
    beige: '#c8c0a0',
    beigeDark: '#948c70',
    screen: '#0b3d1a',
    glow: '#00ff41',
    sky: '#05080b',
    building: '#0f1712',
    buildingEdge: '#1a261d',
    winWarm: '#b8b060',
    frame: '#3a403a',
    wood: '#3e2e20',
    woodTop: '#6a4e36',
    woodDark: '#2a1f16',
    leaf: '#1f8a3a',
    leafDark: '#0f5a24',
    pot: '#7a4a2a',
    paper: '#e8e8e0',
  };

  // Same input -> same "random" number, so the city doesn't jump every frame.
  function hash(n) {
    n = (n ^ 61) ^ (n >>> 16);
    n = n + (n << 3);
    n = n ^ (n >>> 4);
    n = Math.imul(n, 0x27d4eb2d);
    n = n ^ (n >>> 15);
    return (n >>> 0) / 4294967296;
  }

  // Generic night skyline with twinkling windows.
  function skyline(g, x0, y0, w, h, now, seed) {
    g.rect(x0, y0, w, h, C.sky);
    for (let i = 0; i < w / 5; i++) {
      if (hash(seed + i * 3 + Math.floor(now / 1100)) > 0.3) {
        g.px(x0 + Math.floor(hash(seed + i * 7) * w), y0 + Math.floor(hash(seed + i * 13) * h * 0.45), '#33443a');
      }
    }
    let x = x0;
    for (let i = 0; x < x0 + w; i++) {
      const bw = Math.min(5 + Math.floor(hash(seed + i * 31) * 9), x0 + w - x);
      const bh = Math.floor(h * (0.3 + hash(seed + i * 17) * 0.6));
      const by = y0 + h - bh;
      g.rect(x, by, bw, bh, C.building);
      g.rect(x, by, 1, bh, C.buildingEdge);
      for (let wy = by + 2; wy < y0 + h - 1; wy += 3) {
        for (let wx = x + 2; wx < x + bw - 1; wx += 2) {
          const k = seed + i * 1009 + wx * 7 + wy * 13;
          const r = hash(k);
          const on = hash(k + Math.floor(now / 3000 + r * 10)) > 0.1;
          if (r > 0.6 && on) g.px(wx, wy, r > 0.95 ? C.glow : C.winWarm);
        }
      }
      x += bw + (hash(seed + i * 5) > 0.6 ? 1 : 0);
    }
  }

  // Beige 2003 CRT monitor (14 x 13) with scrolling green text.
  function crt(g, x, y, now) {
    g.rect(x, y, 14, 11, C.beige);
    g.rect(x + 1, y + 1, 12, 9, C.beigeDark);
    g.rect(x + 2, y + 2, 10, 7, C.screen);
    for (let l = 0; l < 3; l++) {
      const len = 2 + Math.floor(hash(l * 97 + x + Math.floor(now / 500)) * 7);
      g.rect(x + 3, y + 3 + l * 2, len, 1, C.glow);
    }
    g.rect(x + 5, y + 11, 4, 1, C.beigeDark);
    g.rect(x + 3, y + 12, 8, 1, C.beige);
  }

  // Slightly sad office plant, bottom-left corner at (x, yBottom).
  function plant(g, x, yBottom) {
    g.rect(x + 1, yBottom - 5, 6, 5, C.pot);
    g.rect(x, yBottom - 6, 8, 1, C.pot);
    const leaves = [[3, -9], [4, -10], [2, -11], [5, -12], [1, -8], [6, -8], [4, -13], [3, -7], [5, -7], [0, -10], [7, -11]];
    leaves.forEach(([dx, dy], i) => g.rect(x + dx, yBottom + dy, 1, 2, i % 2 ? C.leaf : C.leafDark));
  }

  /* ---------- The office floor (intro) ---------- */
  BH.registerLocation('office', {
    floor: 18,
    slots: [{ x: 44, dy: 13 }, { x: 72, dy: 12 }],
    drawBack(g, W, H, floorY, now) {
      g.rect(0, 0, W, floorY, C.wall);

      // Ceiling with fluorescent panels; the middle one flickers.
      g.rect(0, 0, W, 6, C.ceiling);
      for (let i = 0; i < 3; i++) {
        const flick = i === 1 && hash(Math.floor(now / 110)) > 0.8;
        g.rect(8 + i * 38, 2, 22, 2, flick ? C.lightOff : C.light);
      }

      // Window band (only if the screen is tall enough)
      const winTop = 11;
      const winBot = floorY - 40;
      if (winBot - winTop > 10) {
        g.rect(5, winTop - 1, W - 10, winBot - winTop + 2, C.frame);
        skyline(g, 6, winTop, W - 12, winBot - winTop, now, 11);
        for (let x = 30; x < W - 6; x += 25) g.rect(x, winTop, 1, winBot - winTop, C.frame);
      }

      // Motivational poster (a mountain, obviously)
      const py = floorY - 34;
      g.rect(46, py, 16, 13, '#c8c8b8');
      g.rect(47, py + 1, 14, 8, '#2a4a6a');
      for (let k = 0; k < 5; k++) g.rect(54 - k, py + 4 + k, 1 + k * 2, 1, k < 2 ? '#e8e8e8' : '#6a7a8a');
      g.rect(49, py + 10, 10, 1, '#3a3f3a');

      // Wall clock
      const cy = floorY - 33;
      g.rect(94, cy, 7, 7, '#8a8f8a');
      g.rect(95, cy + 1, 5, 5, '#f0f0e8');
      g.px(97, cy + 2, '#000');
      g.px(97, cy + 3, '#000');
      g.px(98, cy + 3, '#000');

      // Cubicle partitions with a CRT and a fax on top
      const pt = floorY - 9;
      crt(g, 6, pt - 13, now);
      crt(g, 92, pt - 13, now + 700);
      g.rect(23, pt - 5, 11, 5, '#d8d4c8');
      g.rect(25, pt - 7, 7, 2, C.paper);
      g.rect(25, pt - 3, 3, 1, '#3a3f3a');
      g.rect(0, pt, W, 9, C.partition);
      g.rect(0, pt, W, 1, C.partitionTop);
      for (let x = 37; x < W; x += 37) g.rect(x, pt, 1, 9, C.partitionTop);

      // Grey carpet with speckles
      g.rect(0, floorY, W, H - floorY, C.carpet);
      const dots = Math.floor((W * (H - floorY)) / 12);
      for (let i = 0; i < dots; i++) {
        g.px(Math.floor(hash(i * 3 + 1) * W), floorY + Math.floor(hash(i * 7 + 2) * (H - floorY)), C.carpetDot);
      }
    },
    drawFront(g, W, H, floorY) {
      plant(g, W - 12, H - 1);
    },
  });

  /* ---------- Meeting room (the case) ---------- */
  BH.registerLocation('meeting', {
    floor: 14,
    slots: [{ x: 24, dy: 4 }, { x: 56, dy: 4 }, { x: 88, dy: 4 }],
    drawBack(g, W, H, floorY, now) {
      g.rect(0, 0, W, floorY, C.wallDark);

      // Big window over the city
      const top = Math.max(4, floorY - 72);
      const bot = floorY - 8;
      g.rect(3, top - 1, W - 6, bot - top + 2, C.frame);
      skyline(g, 4, top, W - 8, bot - top, now, 42);
      for (let x = 30; x < W - 4; x += 26) g.rect(x, top, 1, bot - top, C.frame);
      g.rect(2, bot, W - 4, 2, '#4a504a');

      g.rect(0, floorY, W, H - floorY, C.carpet);
      plant(g, W - 11, floorY + 1);
    },
    drawFront(g, W, H, floorY) {
      // Long table in front of everyone
      const ty = floorY - 2;
      g.rect(0, ty, W, 2, C.woodTop);
      g.rect(0, ty + 2, W, H - ty - 2, C.wood);
      g.rect(0, ty + 2, W, 1, C.woodDark);
      // Papers, coffee, speakerphone
      g.rect(14, ty - 1, 7, 1, C.paper);
      g.rect(36, ty - 1, 5, 1, C.paper);
      g.rect(66, ty - 3, 3, 3, '#e8e4d8');
      g.rect(98, ty - 3, 3, 3, '#e8e4d8');
      g.rect(48, ty - 2, 9, 2, '#222622');
      g.px(52, ty - 3, C.glow);
    },
  });
})();
