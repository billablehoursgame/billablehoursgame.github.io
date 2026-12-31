/* =====================================================================
   GAME — plays one case, once:
   intro -> scenes -> score -> save -> (promotion screen) -> result screen.

   Scoring (numbers in data/rules.js):
     each decision = points for the answer (best/ok/trap)
                   + speed bonus (not on a trap)
     a trap = a strike. Two strikes = fired on the spot.
   Progress is saved after every answer: closing the tab mid-case
   does not give you a second try.
   ===================================================================== */
(function () {
  function buildVars(c, world) {
    const cfg = BH.config;
    const vars = Object.assign({ company: cfg.companies[world.company] }, BH.clientVars(c.client));
    for (const role in c.cast) vars[role] = charName(c.cast[role]);
    return vars;
  }

  // The "player" character uses the name you typed on your badge.
  function charName(id) {
    return id === 'player' ? BH.avatar.name() : BH.config.characters[id].name;
  }

  const verdictFor = (score) => BH.rules.verdicts.find((v) => score >= v.min);

  async function runScene(scene, ctx) {
    if (scene.location) {
      const c = ctx.caseData;
      const loc = c.locations[scene.location];
      ctx.ui.setLocation(ctx.t(loc.label));
      // Who is in the room: case roles -> sprites (from config)
      const cast = (loc.cast || []).map((role) => ({ role, sprite: BH.config.characters[c.cast[role]].sprite }));
      BH.scene.setLocation(loc.art, cast);
    }
    const type = BH.sceneTypes[scene.type];
    if (!type) {
      console.warn('Unknown scene type:', scene.type);
      return;
    }
    return type.run(scene, ctx);
  }

  /* Stats: one event in GoatCounter (if it loaded; never in record mode).
     name like "case-started/audit-plug-pray"; title = the detail. */
  BH.track = function (name, title) {
    try {
      if (window.goatcounter && window.goatcounter.count && !BH.record.on) window.goatcounter.count({ path: name, title: title || name, event: true });
    } catch (e) { /* stats must never break the game */ }
  };

  BH.game = {
    async play(caseId) {
      const c = BH.cases[caseId];
      const world = BH.career.world(c.world);
      // One try per case: if it was already played, show the answers instead.
      if (BH.storage.load().cases[caseId]) return BH.screens.review(caseId, () => BH.screens.world(world.id));

      BH.track('case-started/' + caseId, 'Case started: ' + caseId);
      const rules = BH.rules;
      const vars = buildVars(c, world);
      const t = (value) => BH.t(value, vars);
      const ui = BH.ui;

      const state = {
        score: 0,
        strikes: 0,
        maxStrikes: rules.strikesToFire,
        answers: [], // one per decision, in order
      };

      // Who is talking: a role from the case's cast -> name + title from config.
      const tag = (role) => {
        if (!role) return null;
        const ch = BH.config.characters[c.cast[role]];
        return { name: charName(c.cast[role]), title: BH.t(ch.title, vars) };
      };

      const saveProgress = (extra) =>
        BH.storage.update((d) => {
          d.cases[c.id] = Object.assign(
            { score: state.score, strikes: state.strikes, answers: state.answers, fired: false, finished: false, playedAt: Date.now() },
            extra
          );
        });

      const ctx = {
        t,
        ui,
        state,
        caseData: c,
        tag,
        say(role, text) {
          BH.scene.setSpeaker(role);
          return ui.say(tag(role), t(text));
        },
        ask(role, prompt, labels) {
          BH.scene.setSpeaker(role);
          return ui.ask(tag(role), t(prompt), labels);
        },
        verdict: () => verdictFor(state.score),
        // "Spot the error": the document on screen, you tap a line.
        spot(role, prompt, table) {
          BH.scene.setSpeaker(role);
          return ui.spot(tag(role), t(prompt), table, BH.tx('tapLine'));
        },
        // Called by the "choice" and "spot" scenes with what you picked.
        answer(scene, option, seconds) {
          const grade = BH.career.gradeOf(option);
          const pts = BH.career.points(grade, seconds);
          state.score += pts.total;
          state.answers.push({ pick: BH.career.optionsOf(scene).indexOf(option), grade, points: pts.total, speed: pts.speed });
          // The role called "player" is you: it reacts to your answers.
          if (grade === 'trap') {
            state.strikes++;
            ui.flash();
            BH.scene.react('player', 'sweat', 2600);
          } else if (grade === 'best') {
            BH.scene.react('player', 'hop', 450);
          }
          const fired = state.strikes >= rules.strikesToFire;
          saveProgress({ fired });
          ui.hud(state);
          let msg = BH.tx('grade_' + grade, { pts: pts.base });
          if (pts.speed) msg += '\n' + BH.tx('fast', { pts: pts.speed });
          ui.toast(msg, grade);
          BH.sfx(grade === 'trap' ? 'strike' : grade === 'best' ? 'good' : 'ok');
          return { fired };
        },
      };

      BH.screens.setAccent(world.accent); // the world's color for answers and frames
      ui.mount(document.getElementById('app'), { client: vars.clientShort }); // short name fits the HUD
      ui.hud(state);

      for (const scene of c.intro || []) await runScene(scene, ctx);

      saveProgress({}); // from here on, the case counts as played
      for (const scene of c.scenes) {
        const r = await runScene(scene, ctx);
        if (r && r.end === 'fired') {
          await BH.wait(900); // let the strike sink in
          return finish(ctx, world, { fired: true, lesson: r.lesson });
        }
      }
      finish(ctx, world, { fired: false });
    },
  };

  function finish(ctx, world, info) {
    const { state, caseData: c, t } = ctx;
    let change;
    const save = BH.storage.update((d) => {
      d.cases[c.id].fired = info.fired;
      change = BH.career.applyResult(d, world, c.id); // XP, rank, bonuses (fired = 0 XP)
    });

    const promotions = world.ladder.slice(change.fromRank + 1, change.toRank + 1);
    const bonus = promotions.reduce((s, step) => s + step.bonus, 0);
    const r = {
      caseId: c.id,
      caseNumber: world.cases.indexOf(c.id) + 1,
      training: !!c.training,
      worldId: world.id,
      fired: info.fired,
      mistakes: state.answers.filter((a) => a.grade !== 'best').length,
      verdict: info.fired ? null : verdictFor(state.score),
      lesson: info.lesson ? t(info.lesson.text) : null,
      score: state.score,
      maxScore: BH.career.maxScore(c),
      // one square per decision: best / ok / trap, 'none' = not reached (fired before it)
      grades: BH.career.decisions(c).map((d, i) => (state.answers[i] ? state.answers[i].grade : 'none')),
      strikes: state.strikes,
      maxStrikes: state.maxStrikes,
      progress: BH.career.progress(save, world),
      promotions: promotions.map((p) => ({ title: BH.t(p.title), bonus: p.bonus })),
      bonus,
      bank: save.money,
      caseTitle: t(c.title),
      company: BH.config.companies[world.company],
      worldName: t(world.name),
      playerName: BH.avatar.name(),
      playerSprite: c.cast.player ? BH.config.characters[c.cast.player].sprite : null,
    };

    BH.track('case-finished/' + c.id, `Case finished: ${c.id} (${state.score} points)`);
    if (info.fired) BH.track('fired/' + c.id, 'Fired: ' + c.id);
    promotions.forEach((p) => BH.track(`promoted/${world.id}/${BH.t(p.title).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, `Promoted in ${world.id}: ${BH.t(p.title)}`));
    BH.ui.unmount();
    // No badge yet = your first case: offer the (optional) name form before
    // the result card, so the card already shows the name you type.
    const showResult = BH.avatar.profile()
      ? () => BH.screens.result(r)
      : () => BH.screens.badge({ after: () => BH.screens.result(Object.assign(r, { playerName: BH.avatar.name() })) });
    if (promotions.length) BH.screens.promotion(r, showResult);
    else showResult();
  }
})();
