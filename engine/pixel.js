/* =====================================================================
   PIXEL — draws sprites and locations on a tiny canvas, scaled up with
   crisp pixels. Also runs the living scene: blinking, talking, reactions.
   Knows nothing about specific characters: art lives in data/art/.
   ===================================================================== */
(function () {
  const W = 112; // art pixels across; height adapts to the screen
  const FPS_MS = 80; // ~12 fps: retro and cheap on battery

  BH.art = {
    sprites: {},
    locations: {},
    // Shared sprite colors (a sprite can override any of them)
    palette: {
      k: '#141414', // belt / outline
      s: '#e0a878', // skin
      S: '#b97a50', // skin shadow
      e: '#1a1010', // eyes
      m: '#9a4a3a', // mouth (closed)
      M: '#3a0e0e', // mouth (open, while talking)
      h: '#3a2414', // hair
      w: '#d8dcd8', // shirt
      t: '#c0303a', // tie
      c: '#3a3f44', // suit
      C: '#262a2e', // suit (dark)
      b: '#6a2232', // blazer
      B: '#2e1a20', // trousers
      p: '#8a7a5a', // khakis
      o: '#141414', // shoes
      y: '#e8e4d8', // mug
    },
  };

  BH.registerSprite = function (id, def) {
    const w = def.rows[0].length;
    def.rows.forEach((row, i) => {
      if (row.length !== w) console.warn(`Sprite "${id}": row ${i} has ${row.length} px, expected ${w}`);
    });
    def.w = w;
    def.h = def.rows.length;
    BH.art.sprites[id] = def;
  };

  BH.registerLocation = function (id, def) {
    BH.art.locations[id] = def;
  };

  // The drawing kit handed to location art.
  function kit(ctx) {
    return {
      rect(x, y, w, h, color) {
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      },
      px(x, y, color) {
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
      },
      sprite(id, x, y, opts) {
        drawSprite(ctx, id, x, y, opts || {});
      },
    };
  }

  function drawSprite(ctx, id, x, y, opts) {
    const s = BH.art.sprites[id];
    if (!s) return;
    const pal = Object.assign({}, BH.art.palette, s.palette);
    for (let r = 0; r < s.h; r++) {
      const row = s.rows[r];
      for (let c = 0; c < s.w; c++) {
        let ch = row[c];
        if (ch === '.') continue;
        if (ch === 'e' && opts.blink) ch = 's';
        if (ch === 'm' && opts.talk) ch = 'M';
        ctx.fillStyle = pal[ch] || '#ff00ff'; // magenta = unknown letter
        ctx.fillRect(x + c, y + r, 1, 1);
      }
    }
  }

  // Tiny pixel symbols drawn above heads.
  const ICONS = {
    talk: ['#####', '.###.', '..#..'],
    think: ['.###.', '#...#', '...#.', '..#..', '.....', '..#..'],
    stare: ['#.#.#'], // "..." above the head: a long, silent look
  };
  function drawIcon(ctx, rows, x, y, color) {
    ctx.fillStyle = color;
    rows.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) if (row[c] === '#') ctx.fillRect(x + c, y + r, 1, 1);
    });
  }

  /* Final-card portrait: a character (+ optional prop) on a tiny city
     backdrop. Drawn once, no animation. */
  BH.drawPortrait = function (canvas, spriteId, propId) {
    const PW = 32;
    const PH = 34;
    canvas.width = PW;
    canvas.height = PH;
    const ctx = canvas.getContext('2d');
    const g = kit(ctx);
    g.rect(0, 0, PW, PH, '#05080b');
    // little skyline
    const tops = [20, 14, 18, 9, 16, 12, 19, 15];
    tops.forEach((top, i) => {
      g.rect(i * 4, top, 4, PH - top, '#0f1712');
      for (let y = top + 2; y < PH - 6; y += 3) if ((i * 7 + y) % 5 < 2) g.px(i * 4 + 1 + (y % 2), y, (i + y) % 7 ? '#b8b060' : '#00ff41');
    });
    g.rect(0, PH - 5, PW, 5, '#0b3d1a');
    g.rect(0, PH - 5, PW, 1, '#00ff41');
    const sp = BH.art.sprites[spriteId];
    if (!sp) return;
    const x = Math.round((PW - sp.w) / 2);
    const y = PH - 3 - sp.h;
    drawSprite(ctx, spriteId, x, y, {});
    const prop = BH.art.sprites[propId];
    if (prop) drawSprite(ctx, propId, x + prop.at[0], y + prop.at[1], {});
  };

  /* ---------------- the living scene ---------------- */
  const st = { canvas: null, ctx: null, H: 96, loc: null, cast: [], speaker: null, reactions: {}, raf: 0, last: 0, ro: null };

  function resize() {
    const box = st.canvas && st.canvas.parentElement;
    if (!box) return;
    const bw = box.clientWidth;
    const bh = box.clientHeight;
    if (!bw || !bh) return;
    st.H = Math.max(72, Math.min(200, Math.round((W * bh) / bw)));
    st.canvas.width = W;
    st.canvas.height = st.H;
    const scale = Math.min(bw / W, bh / st.H);
    st.canvas.style.width = W * scale + 'px';
    st.canvas.style.height = st.H * scale + 'px';
    draw(performance.now());
  }

  function draw(now) {
    const { ctx, H } = st;
    if (!ctx) return;
    const g = kit(ctx);
    if (!st.loc) {
      g.rect(0, 0, W, H, '#0a0f0a');
      return;
    }
    const floorY = H - (st.loc.floor || 16);
    st.loc.drawBack(g, W, H, floorY, now);

    const ui = BH.ui.status();
    st.cast.forEach((member, i) => {
      const slot = st.loc.slots[i];
      const sp = BH.art.sprites[member.sprite];
      if (!slot || !sp) return;
      let x = Math.round(slot.x - sp.w / 2);
      let y = floorY + (slot.dy || 0) - sp.h;
      const speaking = member.role === st.speaker;
      const talking = speaking && ui.typing;

      // Blink every few seconds
      if (now > member.blinkAt + 140) member.blinkAt = now + 1800 + Math.random() * 3500;
      const blink = now > member.blinkAt;

      // Reactions (hop, sweat, shake)
      const re = st.reactions[member.role];
      const active = re && now < re.until;
      if (active && re.kind === 'hop') y -= Math.round(Math.sin(((now - re.start) / (re.until - re.start)) * Math.PI) * 3);
      if (active && re.kind === 'shake') x += Math.floor(now / 50) % 2 ? 1 : -1;
      if (talking) y -= Math.floor(now / 160) % 2;

      drawSprite(ctx, member.sprite, x, y, { blink, talk: talking && Math.floor(now / 110) % 2 === 0 });

      const cx = x + Math.floor(sp.w / 2);
      if (member.role === 'player' && ui.choosing) {
        drawIcon(ctx, ICONS.think, cx - 2, y - 8, st.accent);
      } else if (speaking) {
        drawIcon(ctx, ICONS.talk, cx - 2, y - 5 - (Math.floor(now / 300) % 2), st.accent);
      }
      if (active && re.kind === 'stare' && !speaking) drawIcon(ctx, ICONS.stare, cx - 2, y - 5, '#e8e8e8');
      if (active && re.kind === 'sweat') {
        const t = Math.floor((now - re.start) / 90);
        ctx.fillStyle = '#7ad0ff';
        ctx.fillRect(x + sp.w, y + 2 + (t % 6), 1, 2);
        ctx.fillRect(x - 1, y + 4 + ((t + 3) % 6), 1, 2);
      }
    });

    if (st.loc.drawFront) st.loc.drawFront(g, W, H, floorY, now);
  }

  function loop(now) {
    st.raf = requestAnimationFrame(loop);
    if (now - st.last < FPS_MS) return;
    st.last = now;
    draw(now);
  }

  BH.scene = {
    mount(container) {
      st.canvas = document.createElement('canvas');
      st.canvas.className = 'scene-canvas';
      st.ctx = st.canvas.getContext('2d');
      container.prepend(st.canvas);
      // Icons above heads use the world's color (CSS variable set by setAccent)
      st.accent = getComputedStyle(container).getPropertyValue('--accent').trim() || '#00ff41';
      st.ro = new ResizeObserver(resize);
      st.ro.observe(container);
      st.loc = null;
      st.cast = [];
      st.speaker = null;
      st.reactions = {};
      st.raf = requestAnimationFrame(loop);
    },
    unmount() {
      cancelAnimationFrame(st.raf);
      if (st.ro) st.ro.disconnect();
      st.canvas = st.ctx = st.ro = null;
    },
    // cast: [{ role, sprite }] in slot order
    setLocation(artId, cast) {
      st.loc = BH.art.locations[artId] || null;
      if (!st.loc) console.warn('Unknown location art:', artId);
      st.cast = cast.map((c) => Object.assign({ blinkAt: performance.now() + Math.random() * 3000 }, c));
    },
    setSpeaker(role) {
      st.speaker = role || null;
    },
    react(role, kind, ms) {
      const now = performance.now();
      st.reactions[role] = { kind, start: now, until: now + (ms || 1500) };
    },
  };
})();
