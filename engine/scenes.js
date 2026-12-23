/* =====================================================================
   SCENE TYPES — each one knows how to "run" one kind of scene.
   To add a new type, register it here:
     BH.registerSceneType('my-type', { async run(scene, ctx) { ... } });
   A scene can return { end: 'fired', lesson } to stop the case.

   ctx gives each scene: t (translate), ui, say(role, text), ask(role, prompt, labels) -> {index, seconds},
   tag(role), answer(scene, option, seconds), verdict(), state.
   ===================================================================== */
(function () {
  const rowCells = (row) => (Array.isArray(row) ? { cells: row } : row);

  BH.registerSceneType('dialog', {
    async run(scene, ctx) {
      await ctx.say(scene.speaker, scene.text);
    },
  });

  BH.registerSceneType('table', {
    async run(scene, ctx) {
      ctx.ui.showTable({
        title: ctx.t(scene.title),
        columns: scene.columns.map(ctx.t),
        rows: scene.rows.map(rowCells).map((r) => ({ style: r.style, cells: r.cells.map(ctx.t) })),
      });
      if (scene.caption) await ctx.say(scene.speaker, scene.caption);
      else await ctx.ui.waitTap();
    },
  });

  BH.registerSceneType('choice', {
    async run(scene, ctx) {
      const options = BH.shuffle(scene.options);
      const { index, seconds } = await ctx.ask(scene.speaker, scene.prompt, options.map((o) => ctx.t(o.text)));
      const picked = options[index];
      const result = ctx.answer(scene, picked, seconds);
      if (result.fired) return { end: 'fired', lesson: scene.feedback };
      const value = BH.career.revealValue(scene, ctx.t);
      if (value) ctx.ui.revealAnswer(value);
      if (picked.reply) await ctx.say(picked.reply.speaker, picked.reply.text);
      if (scene.feedback) await ctx.say(scene.feedback.speaker, scene.feedback.text);
      ctx.ui.clearStage();
    },
  });

  /* SPOT THE ERROR: a document (invoice, stock sheet, contract...) and
     you tap the line that is wrong. Scored like a decision:
       rows: [{ cells: [...] }, { cells: [...], grade: 'best' }, { cells: [...], grade: 'ok' }]
       - the 'best' row = the error (200 + speed bonus)
       - an 'ok' row (optional) = suspicious, but not the real problem (80)
       - any other row = trap: 0 and a strike
     Lines stay in document order (not shuffled). Afterwards the error
     gets the auditor's tick mark and the speaker explains (feedback). */
  BH.registerSceneType('spot', {
    async run(scene, ctx) {
      const { index, seconds } = await ctx.spot(scene.speaker, scene.prompt, {
        title: ctx.t(scene.title),
        columns: scene.columns.map(ctx.t),
        rows: scene.rows.map(rowCells).map((r) => ({ cells: r.cells.map(ctx.t) })),
      });
      const picked = scene.rows[index];
      const result = ctx.answer(scene, picked, seconds);
      ctx.ui.markSpot(index, BH.career.gradeOf(picked), scene.rows.findIndex((r) => BH.career.gradeOf(r) === 'best'));
      if (result.fired) return { end: 'fired', lesson: scene.feedback };
      if (scene.feedback) await ctx.say(scene.feedback.speaker, scene.feedback.text);
      ctx.ui.clearStage();
    },
  });

  /* Last line of the case: a reaction to your LAST answer (best / ok / trap).
     A reaction is a text, or { speaker, text, react: { role, kind } }
     to make someone else talk or react (kind: 'sweat', 'hop' or 'stare').
     Add epilogue: '...' to fade to black and show a last line after it. */
  BH.registerSceneType('ending', {
    async run(scene, ctx) {
      const last = ctx.state.answers[ctx.state.answers.length - 1];
      const r = last && scene.reactions && scene.reactions[last.grade];
      if (!r) return;
      if (r.text) {
        if (r.react) BH.scene.react(r.react.role, r.react.kind, 2600);
        await ctx.say(r.speaker || scene.speaker, r.text);
        if (r.epilogue) await ctx.ui.epilogue(ctx.t(r.epilogue));
      } else await ctx.say(scene.speaker, r);
    },
  });
})();
