/* =====================================================================
   RECORD MODE — for making video clips (TikTok etc.). Does NOTHING unless
   the address has ?record=1 AND the game is opened as a file on the computer
   (index.html from the folder), so players on the website never see it.

   With ?record=1:
     - progress lives only in memory (nothing is saved in the browser)
     - no sound, and the answer order is always the same (seeded shuffle)
     - the game jumps to one screen or one scene and FREEZES there:
       text fully written, speed bar stopped, no answer picked.

   Address parameters (after ?record=1):
     screen=title | badge | worlds | world | fired | promoted
     world=consulting | audit        (for screen=world)
     case=<case id>                  (a case to play, e.g. audit-plug-pray)
     find=<text>                     the first scene of the case whose text
                                     contains this (or scene=<number>,
                                     counting the intro boxes too)
     typing=1                        let the text type itself (don't finish it)
     timer=1                         let the speed bar drain (don't stop it)
     name=Sam                        the intern's name on screen
     seed=1                          changes the answer order
   Examples:
     index.html?record=1&case=audit-plug-pray&find=Spot the error
     index.html?record=1&screen=fired&case=consulting-bean-and-gone

   The scenes before the target are played automatically (best answers).
   tools/record_clips.py drives this page and turns it into MP4 files:
   it waits for BH.record.waiting, calls BH.record.go(), then films.
   ===================================================================== */
(function () {
  const params = new URLSearchParams(location.search);
  // Only on the computer (the game opened as a file), never on the website:
  // there it would show the answers.
  const on = params.get('record') === '1' && location.protocol === 'file:';
  BH.record = { on };
  if (!on) return;

  const P = (k, d) => (params.get(k) == null ? d : params.get(k));
  const rec = BH.record;
  rec.waiting = false; // true = paused at the target, waiting for go()
  rec.frozen = false; // true = target on screen, ready to film
  let release = null;

  // ---------- 1. Progress only in memory, no sound, fixed order ----------
  let mem = {
    money: 0,
    profile: P('screen') === 'badge' ? null : { name: P('name', 'Sam'), preset: P('avatar', 'rookie') },
    worlds: {},
    cases: {},
    settings: { sound: false, crt: true },
  };
  const clone = (x) => JSON.parse(JSON.stringify(x));
  BH.storage.load = () => clone(mem);
  BH.storage.save = (d) => (mem = clone(d));
  BH.sfx = () => {};

  let seed = Number(P('seed', 1)) || 1;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  BH.shuffle = (list) => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // Pause until the recorder says go (so filming starts at the right moment).
  function hold() {
    rec.waiting = true;
    return new Promise((r) => (release = r));
  }
  rec.go = () => {
    rec.waiting = false;
    if (release) release();
    release = null;
  };

  // Target reached: finish the typing and the table rows, stop the speed bar.
  function freeze() {
    const typing = P('typing') === '1';
    const timer = P('timer') === '1';
    let n = 0;
    const tick = setInterval(() => {
      if (!typing) BH.ui.finishAnims();
      if (!timer) BH.ui.pauseSpeed();
      // the "GREAT CALL +200" note from the previous answer: gone at once
      const toast = document.querySelector('.toast');
      if (toast) {
        toast.style.transition = 'none';
        toast.className = 'toast';
      }
      if (++n >= 30) {
        clearInterval(tick);
        rec.frozen = true;
      }
    }, 50);
    if (typing || timer) rec.frozen = true; // film from the first frame
  }

  // ---------- 2. Playing a case up to the target scene ----------
  const plan = (P('plan') || '').split(',').filter(Boolean); // grades for the decisions, default best
  let decision = 0;
  let sceneIndex = -1;
  let target = -1;
  let autoplay = null;
  let current = null; // { scene, ctx } of the scene running now

  function findTarget(c) {
    const all = (c.intro || []).concat(c.scenes);
    if (P('scene') != null) return Number(P('scene'));
    const want = (P('find') || '').toLowerCase();
    if (!want) return -1;
    const vars = BH.clientVars(c.client);
    const text = (s) =>
      [s.text, s.prompt, s.caption, s.title]
        .filter(Boolean)
        .map((x) => BH.t(x, vars).replace(/\n/g, ' '))
        .join(' ')
        .toLowerCase();
    return all.findIndex((s) => text(s).includes(want));
  }

  // Every scene type goes through here: count scenes, stop at the target.
  Object.keys(BH.sceneTypes).forEach((type) => {
    const st = BH.sceneTypes[type];
    const run = st.run;
    st.run = async function (scene, ctx) {
      sceneIndex++;
      current = { scene, ctx };
      if (sceneIndex === target) {
        clearInterval(autoplay); // from here on nobody taps: nothing is picked
        await hold();
        freeze();
      }
      return run.call(this, scene, ctx);
    };
  });

  // The grade to pick at the next decision.
  const nextGrade = () => plan[decision] || 'best';

  // Taps through dialogs and answers decisions until the target.
  function startAutoplay() {
    autoplay = setInterval(() => {
      if (rec.waiting) return;
      const app = document.getElementById('app');
      const buttons = [...app.querySelectorAll('.choices .choice')];
      const doc = app.querySelector('.table.doc.pickable');
      if (buttons.length && current && current.scene.options) {
        const { scene, ctx } = current;
        const grade = nextGrade();
        const opt = scene.options.find((o) => o.grade === grade) || scene.options.find((o) => o.grade === 'trap');
        const label = ctx.t(opt.text);
        const b = buttons.find((x) => x.querySelector('.choice-text').textContent === label);
        if (b) {
          decision++;
          b.click();
        }
      } else if (doc && current && current.scene.rows) {
        const rows = current.scene.rows.map(BH.career.gradeOf);
        let i = rows.indexOf(nextGrade());
        if (i < 0) i = rows.indexOf('trap');
        decision++;
        doc.querySelectorAll('tr:not(.head)')[i].click();
      } else {
        const play = app.querySelector('.play');
        if (play) play.click(); // = a tap: finishes the text, or goes on
      }
    }, 60);
  }

  function playCase(id, stopAt) {
    const c = BH.cases[id];
    if (!c) return console.warn('[record] no case', id);
    target = stopAt == null ? findTarget(c) : stopAt;
    BH.game.play(id);
    startAutoplay();
  }

  // ---------- 3. Screens ----------
  // Wrap a screen so it waits for go() before it appears.
  function holdScreen(name, when) {
    const show = BH.screens[name];
    BH.screens[name] = async function (...args) {
      if (when(...args)) {
        clearInterval(autoplay);
        await hold();
        show.apply(this, args);
        rec.frozen = true;
        return;
      }
      return show.apply(this, args);
    };
  }

  // Badge: types the name and tries a few interns.
  function badgeDemo() {
    const name = P('name', 'Sam');
    const input = document.querySelector('.name-input');
    const type = (i) => {
      input.value = name.slice(0, i);
      input.dispatchEvent(new Event('input'));
    };
    for (let i = 1; i <= name.length; i++) setTimeout(() => type(i), 600 + i * 260);
    const picks = ['overachiever', 'rookie'].concat(BH.avatar.presets().map((p) => p.id).slice(2, 4));
    picks.forEach((id, k) => setTimeout(() => {
      const b = document.querySelector(`.avatar-option[data-arg="${id}"]`);
      if (b) b.click();
    }, 2000 + k * 900));
  }

  // A world with some progress, so the XP bar is part-filled.
  function seedProgress(worldId) {
    const w = BH.career.world(worldId);
    const scores = [870, 640];
    w.cases.slice(0, 2).forEach((id, i) => (mem.cases[id] = { score: scores[i], answers: [], fired: false, finished: false }));
    BH.career.settle();
  }

  rec.start = async function () {
    await document.fonts.ready;
    const screen = P('screen');
    if (screen === 'fired' || screen === 'promoted') {
      if (screen === 'fired') {
        plan.length = 0;
        plan.push('trap', 'trap', 'trap', 'trap');
        // no "LESSON" on the card: it would give away an answer
        holdScreen('result', (r) => r.fired && ((r.lesson = null), true));
      } else holdScreen('promotion', () => true);
      return playCase(P('case', 'consulting-bean-and-gone'), -1);
    }
    if (P('case')) return playCase(P('case'));

    await hold();
    if (screen === 'badge') {
      BH.screens.badge({ next: 'world', world: 'consulting' });
      badgeDemo();
    } else if (screen === 'worlds') BH.screens.worlds();
    else if (screen === 'world') {
      seedProgress(P('world', 'consulting'));
      BH.screens.world(P('world', 'consulting'));
    } else BH.screens.title();
    rec.frozen = true;
  };
})();
