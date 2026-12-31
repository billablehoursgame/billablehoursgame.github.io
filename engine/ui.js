/* =====================================================================
   UI — the in-game screen: HUD, stage, dialog box, choices, tables.

   Key idea: every animation (typing text, revealing table rows) is
   registered in "anims". A tap does one of two things:
     1. if something is still animating  -> finish it instantly
     2. if everything is finished         -> go to the next box
   ===================================================================== */
(function () {
  const TYPE_MS = 18; // ms per letter (fast)
  const ROW_MS = 150; // ms per table row
  const LETTERS = 'ABCDEF';

  let el = {};
  let active = false;
  const anims = new Set();
  let tapResolver = null; // resolves the current "wait for tap"
  let chooseResolver = null; // resolves the current choice
  let chooseCount = 0; // how many things you can pick (answers or lines)
  let toastTimer = null;
  let speedTimer = null;

  function h(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* Generic step animation: calls onStep(i) for i = 1..steps. */
  function animate(stepMs, steps, onStep) {
    let i = 0;
    let done = false;
    let resolve;
    const promise = new Promise((r) => (resolve = r));
    const anim = {
      promise,
      finish() {
        if (done) return;
        done = true;
        clearInterval(timer);
        onStep(steps, true);
        anims.delete(anim);
        refreshReady();
        resolve();
      },
    };
    anims.add(anim);
    const timer = setInterval(() => {
      i++;
      onStep(i, false);
      if (i >= steps) anim.finish();
    }, stepMs);
    if (steps <= 0) anim.finish();
    return anim;
  }

  let typing = 0; // how many typewriter animations are running

  function typewrite(target, text) {
    target.textContent = '';
    typing++;
    const anim = animate(TYPE_MS, text.length, (i, jumped) => {
      target.textContent = text.slice(0, i);
      if (!jumped && i % 3 === 0 && text[i - 1] !== ' ') BH.sfx('blip');
    });
    anim.promise.then(() => typing--);
    return anim;
  }

  // Shows ▼ when the box is complete and waiting for a tap.
  function refreshReady() {
    if (el.dialog) el.dialog.classList.toggle('ready', anims.size === 0 && !!tapResolver);
  }

  function waitTap() {
    return new Promise((resolve) => {
      tapResolver = resolve;
      refreshReady();
    });
  }

  function tap() {
    if (!active) return;
    if (anims.size) {
      [...anims].forEach((a) => a.finish());
      return;
    }
    if (tapResolver) {
      const resolve = tapResolver;
      tapResolver = null;
      refreshReady();
      BH.sfx('tap');
      resolve();
    }
  }

  // Speed bonus meter: shown while you decide, drains over time.
  // Returns a function that gives the seconds since it started.
  function startSpeed() {
    const start = performance.now();
    const elapsed = () => (performance.now() - start) / 1000;
    const max = BH.rules.speedBonus.max;
    const draw = () => {
      const bonus = BH.career.points('best', elapsed()).speed;
      el.speedLabel.textContent = BH.tx('speed', { n: bonus });
      el.speedFill.style.width = (100 * bonus) / max + '%';
      el.speed.classList.toggle('empty', bonus === 0);
    };
    el.speed.hidden = false;
    draw();
    clearInterval(speedTimer);
    speedTimer = setInterval(draw, 100);
    return elapsed;
  }
  function stopSpeed() {
    clearInterval(speedTimer);
    el.speed.hidden = true;
  }

  // Pixel tick mark (the font has no ✓).
  const TICK_SVG =
    "<svg viewBox='0 0 7 6' shape-rendering='crispEdges' aria-hidden='true'><path d='M6 0h1v2H6zM5 2h1v1H5zM4 3h1v1H4zM0 2h1v2H0zM1 3h1v2H1zM2 4h1v2H2zM3 4h1v1H3z'/></svg>";

  function setTag(tag) {
    el.tag.textContent = tag ? `${tag.name} · ${tag.title}` : '';
    el.tag.hidden = !tag;
  }

  /* ---------------- public API ---------------- */
  BH.ui = {
    mount(app, opts) {
      app.innerHTML = '';
      const play = h('div', 'play');

      const hud = h('header', 'hud');
      el.client = h('span', 'hud-client', opts.client);
      el.pts = h('span', 'hud-pts');
      el.strikes = h('span', 'hud-strikes');
      // Sound on/off: ♪ when on, crossed out when off
      const snd = h('button', 'btn btn-small snd', '♪');
      snd.classList.toggle('off', !BH.audio.enabled);
      snd.setAttribute('aria-label', 'Sound');
      snd.addEventListener('click', () => snd.classList.toggle('off', !BH.audio.toggle()));
      hud.append(el.client, el.pts, el.strikes, snd);

      el.stage = h('div', 'stage');
      el.stageBody = h('div', 'stage-body');
      el.loc = h('div', 'stage-loc');
      el.toast = h('div', 'toast');
      el.stage.append(el.stageBody, el.loc, el.toast);

      el.dialog = h('div', 'dialog');
      el.tag = h('div', 'dialog-tag');
      el.text = h('div', 'dialog-text');
      el.choices = h('div', 'choices');
      // Speed bonus meter: appears with the options and drains over time
      el.speed = h('div', 'speed');
      el.speedLabel = h('span', 'speed-label');
      el.speedFill = h('i');
      const bar = h('span', 'speed-bar');
      bar.appendChild(el.speedFill);
      el.speed.append(el.speedLabel, bar);
      el.speed.hidden = true;
      el.dialog.append(el.tag, el.text, el.speed, el.choices);

      play.append(hud, el.stage, el.dialog);
      app.appendChild(play);
      el.app = app;
      typing = 0;
      BH.scene.mount(el.stage);

      // Tap anywhere (except on buttons) = advance
      play.addEventListener('click', (e) => {
        if (!e.target.closest('button')) tap();
      });
      active = true;
      this.clearStage();
    },

    unmount() {
      active = false;
      [...anims].forEach((a) => a.finish());
      BH.scene.unmount();
      tapResolver = null;
      chooseResolver = null;
      clearInterval(speedTimer);
      el = {};
    },

    hud(state) {
      el.pts.textContent = BH.tx('pts', { n: state.score });
      el.strikes.innerHTML = '';
      for (let i = 0; i < state.maxStrikes; i++) {
        el.strikes.appendChild(h('i', 'strike' + (i < state.strikes ? ' on' : ''), '⚠︎'));
      }
    },

    setLocation(label) {
      el.loc.textContent = '> ' + label;
    },

    // Remove any table: the pixel-art scene is fully visible again.
    clearStage() {
      el.stage.classList.remove('has-table');
      el.stageBody.innerHTML = '';
    },

    // What the scene needs to know to animate characters.
    status() {
      return { typing: typing > 0, choosing: !!chooseResolver };
    },

    async say(tag, text) {
      setTag(tag);
      el.choices.innerHTML = '';
      typewrite(el.text, text);
      await waitTap();
    },

    /* Shows the prompt, then the options.
       Resolves with { index, seconds }: seconds = time since the options appeared. */
    async ask(tag, text, options) {
      setTag(tag);
      el.choices.innerHTML = '';
      await typewrite(el.text, text).promise;
      return new Promise((resolve) => {
        const elapsed = startSpeed();
        const pick = (i) => {
          if (chooseResolver !== pick) return;
          chooseResolver = null;
          stopSpeed();
          el.choices.innerHTML = '';
          BH.sfx('select');
          resolve({ index: i, seconds: elapsed() });
        };
        options.forEach((label, i) => {
          const b = h('button', 'choice');
          b.append(h('span', 'choice-key', LETTERS[i]), h('span', 'choice-text', label));
          b.addEventListener('click', () => pick(i));
          el.choices.appendChild(b);
        });
        chooseCount = options.length;
        chooseResolver = pick;
      });
    },

    /* SPOT THE ERROR: shows the document, then the question; you tap a line.
       Resolves with { index, seconds } like ask(). */
    async spot(tag, text, table, hint) {
      setTag(tag);
      el.choices.innerHTML = '';
      const reveal = this.showTable(table, 'doc');
      await reveal.promise;
      await typewrite(el.text, text).promise;
      const lines = el.docRows;
      el.doc.classList.add('pickable');
      el.choices.appendChild(h('p', 'spot-hint', hint));
      return new Promise((resolve) => {
        const elapsed = startSpeed();
        const pick = (i) => {
          if (chooseResolver !== pick) return;
          chooseResolver = null;
          stopSpeed();
          el.choices.innerHTML = '';
          el.doc.classList.remove('pickable');
          BH.sfx('select');
          resolve({ index: i, seconds: elapsed() });
        };
        lines.forEach((tr, i) => {
          tr.addEventListener('click', (e) => {
            e.stopPropagation();
            pick(i);
          });
        });
        chooseCount = lines.length;
        chooseResolver = pick;
      });
    },

    // After a spot: your line (red if wrong), and the tick mark on the real error.
    markSpot(picked, grade, best) {
      const lines = el.docRows || [];
      if (lines[picked] && picked !== best) lines[picked].classList.add('picked-' + grade);
      if (lines[best]) {
        lines[best].classList.add('ticked');
        const mark = h('span', 'tick');
        mark.innerHTML = TICK_SVG;
        lines[best].firstChild.prepend(mark);
      }
    },

    /* Fade to black and show one last line (e.g. "Three months later...").
       Waits for a tap. */
    async epilogue(text) {
      const box = h('div', 'epilogue');
      const p = h('p', 'epilogue-text');
      box.appendChild(p);
      el.dialog.parentNode.appendChild(box);
      await BH.wait(1400); // the fade
      BH.sfx('row');
      typewrite(p, text);
      await waitTap();
      box.remove();
    },

    // After a calculation: the "???" cell of the table on screen shows the answer.
    revealAnswer(value) {
      el.stageBody.querySelectorAll('td').forEach((td) => {
        if (td.textContent.trim() !== '???') return;
        td.textContent = value;
        td.classList.add('revealed');
      });
    },

    // Draws a table on the stage and reveals it row by row.
    // kind 'doc' = a paper document (for "spot the error").
    showTable(table, kind) {
      el.stage.classList.add('has-table');
      el.stageBody.innerHTML = '';
      const box = h('div', kind === 'doc' ? 'table doc' : 'table');
      el.doc = box;
      el.docRows = [];
      box.appendChild(h('div', 'table-title', table.title));
      const t = h('table', 'data');
      const rows = [];
      if (table.columns.some((c) => c)) {
        const tr = h('tr', 'head');
        table.columns.forEach((c) => tr.appendChild(h('th', '', c)));
        rows.push(tr);
      }
      table.rows.forEach((r) => {
        const tr = h('tr', r.style || '');
        r.cells.forEach((c) => tr.appendChild(h('td', '', c)));
        rows.push(tr);
        el.docRows.push(tr);
      });
      rows.forEach((tr) => {
        tr.classList.add('hidden-row');
        t.appendChild(tr);
      });
      box.appendChild(t);
      el.stageBody.appendChild(box);
      return animate(ROW_MS, rows.length, (i, jumped) => {
        for (let k = 0; k < i; k++) rows[k].classList.remove('hidden-row');
        if (!jumped) BH.sfx('row');
      });
    },

    waitTap,

    // Recording mode helpers (engine/record.js): finish typing/rows now,
    // and stop the speed bar where it is (without hiding it).
    finishAnims() {
      [...anims].forEach((a) => a.finish());
    },
    pauseSpeed() {
      clearInterval(speedTimer);
    },

    toast(text, kind) {
      el.toast.textContent = text;
      el.toast.className = 'toast show ' + (kind || '');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.toast && (el.toast.className = 'toast'), 1800);
    },

    flash() {
      el.app.classList.remove('flash');
      void el.app.offsetWidth; // restart the CSS animation
      el.app.classList.add('flash');
      el.stage.classList.add('shake');
      const { app, stage } = el;
      setTimeout(() => {
        app.classList.remove('flash');
        stage.classList.remove('shake');
      }, 500);
    },
  };

  // Keyboard (desktop): Space/Enter = tap, A/B/C or 1/2/3 = choose.
  document.addEventListener('keydown', (e) => {
    if (!active || e.repeat) return;
    if (chooseResolver) {
      const k = e.key.toLowerCase();
      let i = 'abcdef'.indexOf(k);
      if (i < 0) i = '123456'.indexOf(k);
      if (k.length === 1 && i >= 0 && i < chooseCount) {
        e.preventDefault();
        chooseResolver(i);
      }
      return;
    }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      tap();
    }
  });
})();
