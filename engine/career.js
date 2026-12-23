/* =====================================================================
   CAREER — XP, ranks and the daily case calendar.

   XP of a world   = sum of your scores in its cases. A case where you got
                     fired gives 0 XP; nothing else is taken away.
   Rank            = highest ladder step whose xp you have reached.
   A case is open  = its release day has arrived AND the previous case
                     of the world has been played (even if you were fired).
   ===================================================================== */
(function () {
  const DAY = 24 * 3600 * 1000;

  const world = (id) => BH.worlds.find((w) => w.id === id);

  // Midnight (player's local time) of launch day + the case's releaseDay.
  function releaseTime(c) {
    if (!c) return 0;
    const [y, m, d] = BH.config.launchDate.split('-').map(Number);
    const day = c.releaseDay || 0;
    // Launch-day cases are open from 00:00; later ones at releaseHour
    return new Date(y, m - 1, d + day, day > 0 ? BH.config.releaseHour || 0 : 0).getTime();
  }

  // Saved in save.worlds[id].xp (older saves get it from settle() at start).
  function xp(save, w) {
    const ws = save.worlds[w.id];
    return ws && typeof ws.xp === 'number' ? ws.xp : 0;
  }

  /* Adds a finished case to your career (changes the save data "d").
     Fired: this case gives 0 XP. You keep your rank, XP and bank.
     Otherwise: XP goes up and every new rank you reach pays its bonus. */
  function applyResult(d, w, caseId) {
    const rec = d.cases[caseId];
    const before = xp(d, w); // this case is not finished yet, so it isn't counted
    const ws = (d.worlds[w.id] = d.worlds[w.id] || { rank: 0 });
    const fromRank = ws.rank || 0;
    rec.finished = true;
    ws.xp = before + (rec.fired ? 0 : rec.score);
    ws.rank = Math.max(fromRank, rankAt(w, ws.xp));
    for (let i = fromRank + 1; i <= ws.rank; i++) d.money += w.ladder[i].bonus;
    return { fromRank, toRank: ws.rank };
  }

  /* Runs at every start. XP, rank and bank are rebuilt from your played
     cases, so they always follow today's rules (also for older saves, e.g.
     from when getting fired reset everything). A case left half-way (tab
     closed) counts as finished: its points so far, or 0 if you were fired. */
  // Cases whose id changed: old id -> new id (so saved progress follows).
  const RENAMED = { 'consulting-dough-jones': 'consulting-bull-and-bao' };

  function settle() {
    BH.storage.update((d) => {
      Object.keys(RENAMED).forEach((oldId) => {
        if (d.cases[oldId] && !d.cases[RENAMED[oldId]]) d.cases[RENAMED[oldId]] = d.cases[oldId];
        delete d.cases[oldId];
      });
      d.money = 0; // = sum of the bonuses of the ranks you reach below
      BH.worlds.forEach((w) => {
        d.worlds[w.id] = { rank: 0, xp: 0 };
        w.cases.forEach((id) => {
          if (d.cases[id]) applyResult(d, w, id);
        });
      });
    });
  }

  function rankAt(w, points) {
    let r = 0;
    w.ladder.forEach((step, i) => { if (points >= step.xp) r = i; });
    return r;
  }

  // Everything the XP bar needs.
  function progress(save, w) {
    const points = xp(save, w);
    const r = rankAt(w, points);
    const next = w.ladder[r + 1] || null;
    const from = w.ladder[r].xp;
    return {
      xp: points,
      rank: r,
      title: BH.t(w.ladder[r].title),
      top: !next,
      next: next ? BH.t(next.title) : null,
      target: next ? next.xp : from,
      toGo: next ? next.xp - points : 0,
      // Bar from 0 to the next threshold (so 1,110 / 1,150 looks almost full)
      pct: next ? Math.min(1, points / next.xp) : 1,
    };
  }

  /* One entry per case slot of the world (caseCount of them).
     state: 'done' | 'open' | 'countdown' | 'waitPrev' | 'soon' */
  function slots(save, w, now) {
    now = now || Date.now();
    const out = [];
    for (let i = 0; i < w.caseCount; i++) {
      const id = w.cases[i];
      const c = id && BH.cases[id];
      const slot = { n: i + 1, id: c ? id : null, caseData: c || null };
      if (!c) slot.state = 'soon';
      else if (save.cases[id]) {
        slot.state = 'done';
        slot.record = save.cases[id];
      } else if (releaseTime(c) > now) {
        slot.state = 'countdown';
        slot.msLeft = releaseTime(c) - now;
      } else if (i > 0 && !save.cases[w.cases[i - 1]]) slot.state = 'waitPrev';
      else slot.state = 'open';
      out.push(slot);
    }
    return out;
  }

  // The first slot you haven't played yet (null if the world is completed).
  function nextSlot(save, w, now) {
    return slots(save, w, now).find((s) => s.state !== 'done') || null;
  }

  function completed(save, w) {
    return slots(save, w).every((s) => s.state === 'done');
  }

  // 49330000 ms -> "13:42:10"; over a day -> "2d 13:42:10"
  function countdown(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const pad = (n) => String(n).padStart(2, '0');
    const d = Math.floor(s / 86400);
    const hms = `${pad(Math.floor((s % 86400) / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
    return d ? `${d}d ${hms}` : hms;
  }

  // Points for one answer. seconds = time since the options appeared.
  function points(grade, seconds) {
    const R = BH.rules;
    const base = R.points[grade] || 0;
    if (grade === 'trap') return { base, speed: 0, total: base };
    const { max, fullUntil, zeroAt } = R.speedBonus;
    let speed = max;
    if (seconds > fullUntil) speed = Math.max(0, Math.round((max * (zeroAt - seconds)) / (zeroAt - fullUntil)));
    return { base, speed, total: base + speed };
  }

  // Best possible score of a case: every decision best + full speed bonus (= 1,000 with 4 decisions).
  function maxScore(c) {
    const R = BH.rules;
    return decisions(c).length * (R.points.best + R.speedBonus.max);
  }

  /* Decisions = the scenes that score: "choice" (pick an answer) and
     "spot" (tap the wrong line of a document). */
  const DECISION_TYPES = ['choice', 'spot'];
  function decisions(c) {
    return (c.scenes || []).filter((s) => DECISION_TYPES.includes(s.type));
  }
  // The things you can pick in a decision: answers, or the document's lines.
  function optionsOf(s) {
    return s.type === 'spot' ? s.rows : s.options;
  }
  // A line of a document with no grade is simply wrong (= trap).
  function gradeOf(option) {
    return (option && !Array.isArray(option) && option.grade) || 'trap';
  }
  // Text of what you picked (for the review screen): a line = its cells joined.
  function optionText(s, option, t) {
    if (s.type === 'spot') return (Array.isArray(option) ? option : option.cells).map(t).join(' · ');
    return t(option.text);
  }

  /* The correct value that replaces "???" in the table on screen once you
     answer a choice: scene.answer if given, else the best option when it is
     a short number ("$40,000", or "$4.95M: still below..." -> "$4.95M").
     t = the translate function. */
  function revealValue(scene, t) {
    if (scene.answer) return t(scene.answer);
    const best = (scene.options || []).find((o) => o.grade === 'best');
    const v = best ? t(best.text).split(':')[0].trim() : '';
    return /^[-+$0-9]/.test(v) && v.length <= 10 ? v : null;
  }

  BH.career = { revealValue, decisions, optionsOf, gradeOf, optionText, applyResult, settle, maxScore, DAY, world, releaseTime, xp, rankAt, progress, slots, nextSlot, completed, countdown, points };
})();
