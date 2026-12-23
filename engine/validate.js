/* =====================================================================
   VALIDATE — checks worlds and cases when the game loads and prints
   problems in the browser console (Cmd+Option+J in Chrome).
   It never stops the game: it only warns.

   Checks structure (missing characters, art, options...) and the
   pacing rules from the design doc (max 3 intro boxes, max 4 decisions,
   max 2 lines of ~30 characters per box).
   ===================================================================== */
(function () {
  const MAX_LINE = 29; // characters per line in a dialog box (fits a 320px phone)
  const MAX_LINES = 2;
  const MAX_INTRO = 3;
  const MAX_CHOICES = 4;
  const LONG_NAME = 'XXXXXXXXXXXX'; // a 12-letter player name, the worst case

  function texts(value) {
    // A text can be a string or { en: '...', es: '...' }: check every language.
    if (value && typeof value === 'object' && !Array.isArray(value)) return Object.entries(value);
    return [['en', value]];
  }

  BH.validate = function () {
    const problems = [];
    const warn = (where, msg) => problems.push(`${where}: ${msg}`);
    const cfg = BH.config;
    const verdictIds = BH.rules.verdicts.map((v) => v.id);

    // Rules: verdicts must go from highest "min" to lowest, the last one at 0
    BH.rules.verdicts.forEach((v, i, all) => {
      if (i > 0 && v.min > all[i - 1].min) warn('rules', `verdict "${v.id}" should come before "${all[i - 1].id}" (lower min goes last)`);
    });
    if (BH.rules.verdicts[BH.rules.verdicts.length - 1].min !== 0) warn('rules', 'the last verdict needs min: 0');

    if (!/^\d{4}-\d{2}-\d{2}$/.test(cfg.launchDate || '')) warn('config', `launchDate "${cfg.launchDate}" should look like 2026-12-15`);

    // Worlds
    BH.worlds.forEach((w) => {
      const at = `world "${w.id}"`;
      if (!cfg.companies[w.company]) warn(at, `company "${w.company}" is not in config.js`);
      if (!/^#[0-9a-f]{6}$/i.test(w.accent || '')) warn(at, 'accent must be a color like #e2c26a');
      const ladder = w.ladder || [];
      if (ladder.length < 2) warn(at, 'ladder needs at least 2 ranks');
      if (ladder[0] && ladder[0].xp !== 0) warn(at, 'the first rank of the ladder needs xp: 0');
      ladder.forEach((step, i) => {
        if (!step.title || typeof step.xp !== 'number' || typeof step.bonus !== 'number') warn(at, `ladder step ${i + 1} needs title, xp and bonus`);
        else if (i > 0 && step.xp <= ladder[i - 1].xp) warn(at, `ladder step "${BH.t(step.title)}" needs more xp than the one before`);
      });
      if (!(w.caseCount >= (w.cases || []).length)) warn(at, `caseCount (${w.caseCount}) is smaller than the number of cases listed`);
      (w.cases || []).forEach((id) => {
        if (!BH.cases[id]) warn(at, `case "${id}" is listed but no file registered it`);
      });
    });

    // Cases
    Object.values(BH.cases).forEach((c) => {
      const at = `case "${c.id}"`;
      const world = BH.worlds.find((w) => w.id === c.world);
      if (!world) warn(at, `world "${c.world}" does not exist`);
      else if (!world.cases.includes(c.id)) warn(at, `not listed in world "${c.world}" cases, so nobody can play it`);
      if (!cfg.clients[c.client]) warn(at, `client "${c.client}" is not in config.js`);
      if (!Number.isInteger(c.releaseDay) || c.releaseDay < 0) warn(at, `releaseDay should be 0 (launch day), 1 (the day after)...`);

      const cast = c.cast || {};
      for (const role in cast) {
        const ch = cfg.characters[cast[role]];
        if (!ch) warn(at, `cast role "${role}" points to "${cast[role]}", not in config.js characters`);
        else if (!BH.art.sprites[ch.sprite]) warn(at, `character "${cast[role]}" uses sprite "${ch.sprite}", which does not exist`);
      }
      const knownRole = (role, where) => {
        if (role && !cast[role]) warn(at, `${where}: speaker "${role}" is not in this case's cast`);
      };

      // Placeholders that will be filled in
      const vars = Object.assign({ game: cfg.gameTitle, company: world ? cfg.companies[world.company] : '' }, BH.clientVars(c.client));
      for (const role in cast) vars[role] = cast[role] === 'player' ? LONG_NAME : (cfg.characters[cast[role]] || {}).name || '';

      // Checks a text: unknown {placeholders}; in dialog boxes also length.
      const checkText = (value, where, isBox) => {
        if (value == null) return warn(at, `${where}: text is missing`);
        texts(value).forEach(([lang, raw]) => {
          if (typeof raw !== 'string') return warn(at, `${where} [${lang}]: text is not a string`);
          (raw.match(/\{(\w+)\}/g) || []).forEach((m) => {
            if (vars[m.slice(1, -1)] === undefined) warn(at, `${where} [${lang}]: unknown placeholder ${m}`);
          });
          if (!isBox) return;
          const lines = BH.t(raw, vars).split('\n');
          if (lines.length > MAX_LINES) warn(at, `${where} [${lang}]: ${lines.length} lines (max ${MAX_LINES}) — split it into two boxes`);
          lines.forEach((l) => {
            if (l.length > MAX_LINE) warn(at, `${where} [${lang}]: line "${l}" has ${l.length} characters (max ~${MAX_LINE})`);
          });
        });
      };

      checkText(c.title, 'title');
      checkText(c.brief, 'brief');

      // Locations
      const locs = c.locations || {};
      for (const id in locs) {
        const loc = locs[id];
        const art = BH.art.locations[loc.art];
        checkText(loc.label, `location "${id}" label`);
        if (!art) warn(at, `location "${id}": art "${loc.art}" does not exist (data/art/locations.js)`);
        (loc.cast || []).forEach((role) => knownRole(role, `location "${id}"`));
        if (art && (loc.cast || []).length > art.slots.length) warn(at, `location "${id}": ${loc.cast.length} people but the art only has ${art.slots.length} spots`);
      }

      // Pacing
      const intro = c.intro || [];
      if (intro.length > MAX_INTRO) warn(at, `intro has ${intro.length} boxes (max ${MAX_INTRO})`);
      const choices = BH.career.decisions(c);
      if (choices.length > MAX_CHOICES) warn(at, `${choices.length} decisions (max ${MAX_CHOICES})`);
      if (!choices.length) warn(at, 'has no decisions');

      // Scenes
      intro.concat(c.scenes || []).forEach((s, i) => {
        const where = `${i < intro.length ? 'intro' : 'scene'} #${i < intro.length ? i + 1 : i - intro.length + 1} (${s.type})`;
        if (!BH.sceneTypes[s.type]) return warn(at, `${where}: unknown scene type "${s.type}"`);
        if (s.location && !locs[s.location]) warn(at, `${where}: location "${s.location}" is not defined in this case`);
        knownRole(s.speaker, where);

        if (s.type === 'dialog') checkText(s.text, where, true);

        if (s.type === 'table') {
          checkText(s.title, `${where} title`);
          if (s.caption) checkText(s.caption, `${where} caption`, true);
          const cols = (s.columns || []).length;
          (s.rows || []).forEach((r, k) => {
            const cells = Array.isArray(r) ? r : r.cells;
            if (!cells || cells.length !== cols) warn(at, `${where}: row ${k + 1} has ${cells ? cells.length : 0} cells but there are ${cols} columns`);
          });
        }

        // A table with "???" must be followed by a choice that can fill it in.
        if (s.type === 'table' && (s.rows || []).some((r) => (Array.isArray(r) ? r : r.cells).includes('???'))) {
          const next = intro.concat(c.scenes || []).slice(i + 1).find((x) => x.type === 'choice');
          const tr = (x) => BH.t(x, vars);
          if (!next || !BH.career.revealValue(next, tr)) warn(at, `${where}: "???" in the table, but the next choice has no short number as best answer: add answer: '...' to that choice`);
        }

        if (s.type === 'spot') {
          checkText(s.title, `${where} title`);
          checkText(s.prompt, `${where} prompt`, true);
          const cols = (s.columns || []).length;
          const rows = s.rows || [];
          if (rows.length < 3 || rows.length > 6) warn(at, `${where}: the document has ${rows.length} lines (use 3 to 6)`);
          rows.forEach((r, k) => {
            const cells = Array.isArray(r) ? r : r.cells;
            if (!cells || cells.length !== cols) warn(at, `${where}: line ${k + 1} has ${cells ? cells.length : 0} cells but there are ${cols} columns`);
            const g = BH.career.gradeOf(r);
            if (!['best', 'ok', 'trap'].includes(g)) warn(at, `${where}: line ${k + 1} has grade "${g}" (use best or ok; no grade = wrong line)`);
          });
          const grades = rows.map(BH.career.gradeOf);
          if (grades.filter((g) => g === 'best').length !== 1) warn(at, `${where}: exactly one line needs grade: 'best' (the error)`);
          if (grades.filter((g) => g === 'ok').length > 1) warn(at, `${where}: at most one line can be 'ok' (suspicious)`);
          if (!s.review) warn(at, `${where}: review { title, why } is missing (shown on the Review answers screen)`);
          else {
            checkText(s.review.title, `${where} review title`);
            checkText(s.review.why, `${where} review why`);
          }
          if (s.feedback) {
            knownRole(s.feedback.speaker, `${where} feedback`);
            checkText(s.feedback.text, `${where} feedback`, true);
          }
        }

        if (s.type === 'choice') {
          checkText(s.prompt, `${where} prompt`, true);
          const grades = (s.options || []).map((o) => o.grade);
          if (grades.length !== 3) warn(at, `${where}: has ${grades.length} options (should be 3)`);
          ['best', 'ok', 'trap'].forEach((g) => {
            const n = grades.filter((x) => x === g).length;
            if (n !== 1) warn(at, `${where}: should have exactly one "${g}" option (has ${n})`);
          });
          grades.forEach((g) => {
            if (BH.rules.points[g] === undefined) warn(at, `${where}: grade "${g}" has no points in rules.js`);
          });
          (s.options || []).forEach((o, k) => {
            checkText(o.text, `${where} option ${k + 1}`);
            if (o.reply) {
              knownRole(o.reply.speaker, `${where} option ${k + 1} reply`);
              checkText(o.reply.text, `${where} option ${k + 1} reply`, true);
            }
          });
          if (!s.review) warn(at, `${where}: review { title, why } is missing (shown on the Review answers screen)`);
          else {
            checkText(s.review.title, `${where} review title`);
            checkText(s.review.why, `${where} review why`);
          }
          if (s.feedback) {
            knownRole(s.feedback.speaker, `${where} feedback`);
            checkText(s.feedback.text, `${where} feedback`, true);
          }
        }

        if (s.type === 'ending') {
          for (const id in s.reactions || {}) {
            if (!['best', 'ok', 'trap'].includes(id)) warn(at, `${where}: reaction for "${id}" (should be best, ok or trap)`);
            const r = s.reactions[id];
            if (r && r.text) {
              knownRole(r.speaker, `${where} "${id}"`);
              if (r.react) knownRole(r.react.role, `${where} "${id}" react`);
              checkText(r.text, `${where} "${id}"`, true);
              if (r.epilogue) checkText(r.epilogue, `${where} "${id}" epilogue`, true);
            } else checkText(r, `${where} "${id}"`, true);
          }
        }
      });
    });

    if (problems.length) {
      console.groupCollapsed(`%c[${cfg.gameTitle}] data check: ${problems.length} problem(s)`, 'color:#ff3b3b');
      problems.forEach((p) => console.warn(p));
      console.groupEnd();
    } else {
      console.log(`%c[${cfg.gameTitle}] data check: all good`, 'color:#00ff41');
    }
    return problems;
  };
})();
