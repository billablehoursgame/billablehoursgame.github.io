/* =====================================================================
   SCREENS — title, world map, case list, result.
   ===================================================================== */
(function () {
  const app = () => document.getElementById('app');
  const esc = (s) => BH.esc(s);
  // Interface text, escaped, with \n turned into line breaks.
  const tx = (key, vars) => esc(BH.tx(key, vars)).replace(/\n/g, '<br>');

  // Render HTML and wire every [data-action] button to a handler.
  function render(html, actions) {
    const root = app();
    clearInterval(clock);
    root.innerHTML = html;
    root.querySelectorAll('[data-action]').forEach((b) => {
      b.addEventListener('click', () => {
        BH.sfx('select');
        actions[b.dataset.action](b.dataset.arg);
      });
    });
  }

  // Counts a number up inside an element (for bonus and bank).
  function countUp(el, from, to, format, ms) {
    if (!el) return;
    if (from === to) {
      el.textContent = format(to);
      return;
    }
    const steps = Math.max(1, Math.round(ms / 40));
    let i = 0;
    const timer = setInterval(() => {
      i++;
      const v = i >= steps ? to : from + ((to - from) * i) / steps;
      el.textContent = format(Math.round(v / 10) * 10);
      if (i % 2 === 0) BH.sfx('count');
      if (i >= steps || !el.isConnected) {
        clearInterval(timer);
        el.textContent = format(to);
        el.classList.add('count-done');
      }
    }, 40);
  }

  function worldVars(world) {
    return { company: BH.config.companies[world.company] };
  }


  const num = (n) => Math.round(n).toLocaleString('en-US');

  /* Live countdowns: every [data-until] element shows the time left and
     the screen re-renders itself when one reaches zero. */
  let clock = null;
  function startClock(onZero) {
    clearInterval(clock);
    const els = app().querySelectorAll('[data-until]');
    if (!els.length) return;
    const tick = () => {
      let zero = false;
      els.forEach((e) => {
        const left = Number(e.dataset.until) - Date.now();
        if (left <= 0) zero = true;
        e.textContent = BH.tx(e.dataset.key, { time: BH.career.countdown(left) });
      });
      if (zero) {
        clearInterval(clock);
        onZero();
      }
    };
    tick();
    clock = setInterval(() => {
      if (!els[0].isConnected) return clearInterval(clock);
      tick();
    }, 1000);
  }

  // NEXT STEP: ASSOCIATE  [██████████░░░░]  1,110 / 1,150 XP
  function xpBar(p) {
    const label = p.top ? tx('topRank', { rank: p.title.toUpperCase() }) : tx('nextStep', { rank: p.next.toUpperCase() });
    const nums = p.top ? tx('xpTotal', { xp: num(p.xp) }) : tx('xpOf', { xp: num(p.xp), target: num(p.target) });
    return `<div class="xp">
      <p class="xp-label">${label}</p>
      <div class="xp-bar"><i style="width:${(p.pct * 100).toFixed(1)}%"></i></div>
      <p class="xp-nums dim">${nums}</p>
    </div>`;
  }

  /* What comes next in a world, as lines of HTML:
     "So close! You're 40 XP from Associate." / "Come back tomorrow..." / countdown */
  /* One line on each world card: when your next case is ready. */
  function worldStatus(save, w) {
    const next = BH.career.nextSlot(save, w);
    if (!next) return `<span class="wc-status">${tx('worldCompleted')}</span>`;
    if (next.state === 'open') return `<span class="wc-status ready">${tx('caseReady', { n: next.n })}</span>`;
    if (next.state === 'countdown') return `<span class="wc-status countdown" data-key="newCaseIn" data-until="${Date.now() + next.msLeft}"></span>`;
    return `<span class="wc-status dim">${tx('moreSoon')}</span>`;
  }

  function nextInfo(save, w) {
    const p = BH.career.progress(save, w);
    const next = BH.career.nextSlot(save, w);
    const out = [];
    if (!next) return `<p class="world-done">${tx('worldCompleted')}</p>`;
    if (!p.top) out.push(`<p>${tx(p.toGo <= BH.rules.soCloseXp ? 'soClose' : 'xpFrom', { n: num(p.toGo), rank: p.next })}</p>`);
    if (next.state === 'countdown') {
      out.push(`<p>${tx('comeBack')}</p>`);
      out.push(`<p class="countdown" data-key="newCaseIn" data-until="${Date.now() + next.msLeft}"></p>`);
    } else if (next.state === 'open') out.push(`<p>${tx('nextReady')}</p>`);
    else out.push(`<p class="dim">${tx('moreSoon')}</p>`);
    return out.join('');
  }

  BH.screens = {
    /* World color: sets the --accent CSS variables on #app.
       null = back to the default (CSS :root). */
    setAccent(hex) {
      const st = app().style;
      const names = ['--accent', '--accent-dim', '--accent-ring', '--accent-bg', '--accent-ink', '--accent-glow'];
      if (!hex) {
        names.forEach((n) => st.removeProperty(n));
        return;
      }
      const rgb = [1, 3, 5].map((i) => parseInt(hex.substr(i, 2), 16));
      const mix = (f) => '#' + rgb.map((v) => Math.round(v * f).toString(16).padStart(2, '0')).join('');
      const rgba = (a) => `rgba(${rgb.join(', ')}, ${a})`;
      st.setProperty('--accent', hex);
      st.setProperty('--accent-dim', mix(0.68));
      st.setProperty('--accent-ring', mix(0.16));
      st.setProperty('--accent-bg', rgba(0.07));
      st.setProperty('--accent-ink', mix(0.08));
      st.setProperty('--accent-glow', rgba(0.3));
    },

    // Visual settings saved in the browser (CRT on/off).
    applySettings() {
      app().classList.toggle('crt', BH.storage.load().settings.crt !== false);
    },

    title() {
      const save = BH.storage.load();
      this.setAccent(null);
      render(
        `<div class="screen title-screen">
          <canvas class="cover"></canvas>
          <div class="title-top">
            <button class="btn btn-small" data-action="sound">${tx(BH.audio.enabled ? 'soundOn' : 'soundOff')}</button>
            <button class="btn btn-small" data-action="crt">${tx(save.settings.crt !== false ? 'crtOn' : 'crtOff')}</button>
            ${save.profile ? `<button class="btn btn-small" data-action="badge">${tx('editBadge')}</button>` : ''}
          </div>
          <div class="title-box">
            <h1 class="logo">${esc(BH.config.gameTitle).replace(' ', '<br>')}</h1>
            <p class="tagline"><span class="pstar"></span> ${tx('taglineTop')} <span class="pstar"></span><br>${tx('taglineBottom')}</p>
          </div>
          <button class="btn btn-big title-start" data-action="start">${tx('pressStart')}</button>
          <div class="title-bottom">
            ${save.money ? `<p class="bank">${tx('bank', { money: BH.money(save.money) })}</p>` : ''}
            <p class="foot">${tx('copyright')}</p>
          </div>
        </div>`,
        {
          start: () => BH.screens.worlds(),
          badge: () => BH.screens.badge({ next: 'title' }),
          sound: () => {
            BH.audio.toggle();
            BH.screens.title();
          },
          crt: () => {
            BH.storage.update((d) => (d.settings.crt = d.settings.crt === false));
            BH.screens.applySettings();
            BH.screens.title();
          },
        }
      );
      BH.cover.start(app().querySelector('.cover'));
    },


    worlds() {
      const save = BH.storage.load();
      this.setAccent(null);
      const open = BH.worlds.filter((w) => !w.locked);
      const locked = BH.worlds.filter((w) => w.locked);
      // the first world with a case to play gets the blinking cursor
      const firstReady = open.find((w) => { const n = BH.career.nextSlot(save, w); return n && n.state === 'open'; });
      const cards = open
        .map((w) => {
          const p = BH.career.progress(save, w);
          const next = BH.career.nextSlot(save, w);
          // the ladder: this rank, the next one, "..." if there are more
          const ladder = `<span class="wc-ladder"><i class="on">${esc(p.title.toUpperCase())}</i>${p.next ? `<i>${esc(p.next.toUpperCase())}</i>` : ''}${w.ladder.length > p.rank + 2 ? '<i>…</i>' : ''}</span>`;
          let button;
          if (next && next.state === 'open')
            button = `<button class="btn wc-play" data-action="play" data-arg="${next.id}">${tx('playCase', { n: next.n })}</button>`;
          else if (next && next.state === 'countdown')
            button = `<button class="btn wc-play wait" data-action="open" data-arg="${w.id}"><span class="countdown" data-key="newCaseIn" data-until="${Date.now() + next.msLeft}"></span></button>`;
          else button = `<button class="btn wc-play wait" data-action="open" data-arg="${w.id}">${tx(next ? 'moreSoonShort' : 'reviewCases')}</button>`;
          const meta = next && next.state === 'open'
            ? `<p class="wc-meta">${tx('upToXp', { xp: num(BH.career.maxScore(next.caseData)) })}</p>` : '';
          return `<li class="world-card${w === firstReady ? ' ready' : ''}" style="--accent:${w.accent}">
            <button class="wc-head" data-action="open" data-arg="${w.id}">
              <canvas class="wc-boss" data-boss="${w.boss || 'partner1'}"></canvas>
              <span class="wc-text">
                <span class="wc-name">${esc(BH.t(w.name)).toUpperCase()}</span>
                <span class="wc-company">${esc(BH.config.companies[w.company])}</span>
                ${ladder}
              </span>
              <span class="wc-more">${tx('casesLink')}</span>
            </button>
            ${p.xp ? xpBar(p) : ''}
            ${meta}
            ${button}
          </li>`;
        })
        .join('');
      const locks = locked.map((w) => `<li class="wc-lock" style="--accent:${w.accent}">🔒 ${esc(BH.t(w.name)).toUpperCase()}</li>`).join('');
      render(
        `<div class="screen">
          <header class="screen-head">
            <button class="btn btn-small" data-action="back">${tx('back')}</button>
            <h2>${tx('chooseWorld')}</h2>
          </header>
          <p class="bank">${tx('bank', { money: BH.money(save.money) })}</p>
          <ul class="world-list">${cards}</ul>
          ${locks ? `<ul class="lock-row">${locks}</ul>` : ''}
        </div>`,
        {
          back: () => BH.screens.title(),
          // (the badge is offered after your first case, not before)
          open: (id) => BH.screens.world(id),
          play: (id) => BH.game.play(id),
        }
      );
      app().querySelectorAll('canvas[data-boss]').forEach((cv) => BH.drawPortrait(cv, cv.dataset.boss));
      startClock(() => BH.screens.worlds()); // when a countdown hits zero, refresh
    },

    world(worldId) {
      const w = BH.career.world(worldId);
      const save = BH.storage.load();
      const p = BH.career.progress(save, w);
      this.setAccent(w.accent);

      // Only cases already out are listed, plus ONE card for the next one, so
      // players never see how many cases are left or when the last one opens.
      const all = BH.career.slots(save, w);
      const firstLocked = all.findIndex((s) => s.state === 'countdown' || s.state === 'soon');
      const shown = firstLocked < 0 ? all : all.slice(0, firstLocked + 1);
      const cards = shown
        .map((slot) => {
          const c = slot.caseData;
          const n = `<p class="dim">${tx(c && c.training ? 'caseTraining' : 'caseN', { n: slot.n })}</p>`;
          if (slot.state === 'soon') return `<li class="case-card locked"><p>${tx('moreSoon')}</p></li>`;
          if (slot.state === 'countdown')
            return `<li class="case-card locked"><p class="countdown" data-key="newCaseIn" data-until="${Date.now() + slot.msLeft}"></p></li>`;
          if (slot.state === 'waitPrev')
            return `<li class="case-card locked">${n}<p>${tx('finishPrev', { n: slot.n - 1 })}</p></li>`;

          const vars = Object.assign(worldVars(w), BH.clientVars(c.client));
          const title = `<h3>${esc(BH.t(c.title, vars))}</h3>`;
          if (slot.state === 'done') {
            const rec = slot.record;
            return `<li class="case-card done">
              <div class="case-row">${n}${rec.fired ? `<span class="fired-tag">${tx('firedTag')}</span>` : ''}</div>
              <div class="case-row">${title}<span class="case-score">${tx('scoreOf', { score: rec.score, max: BH.career.maxScore(c) })}</span></div>
              <button class="btn" data-action="review" data-arg="${c.id}">${tx('review')}</button>
            </li>`;
          }
          return `<li class="case-card">
            ${n}${title}
            ${c.training ? `<p class="training-note">${tx('trainingNote')}</p>` : ''}
            <p class="case-brief">${esc(BH.t(c.brief, vars)).replace(/\n/g, '<br>')}</p>
            <button class="btn" data-action="play" data-arg="${c.id}">${tx('play')}</button>
          </li>`;
        })
        .join('');

      render(
        `<div class="screen world-screen">
          <header class="screen-head">
            <button class="btn btn-small" data-action="back">${tx('back')}</button>
            <h2>${esc(BH.t(w.name))}</h2>
          </header>
          <div class="career">
            <p class="dim">${esc(BH.config.companies[w.company])}</p>
            <p>${tx('rankXp', { rank: p.title, xp: num(p.xp) })}</p>
            ${xpBar(p)}
            <p class="bank">${tx('bank', { money: BH.money(save.money) })}</p>
          </div>
          ${BH.career.completed(save, w) ? `<p class="world-done">${tx('worldCompleted')}</p>` : ''}
          <ul class="case-list">${cards}</ul>
        </div>`,
        {
          back: () => BH.screens.worlds(),
          play: (id) => BH.game.play(id),
          review: (id) => BH.screens.review(id, () => BH.screens.world(worldId)),
        }
      );
      startClock(() => BH.screens.world(worldId));
    },
    /* Badge screen: type a name and pick one of the ready-made interns.
       opts.next = 'title' (editing later), or opts.after = a function: the
       optional form after your first case (no name = "Intern", SKIP allowed). */
    badge(opts) {
      const presets = BH.avatar.presets();
      const draft = BH.avatar.profile() || { name: '', preset: presets[0].id };
      const editing = opts.next === 'title';
      const optional = typeof opts.after === 'function';
      // Optional form: saving with no name (or skipping) keeps "Intern".
      const finish = () => {
        draft.name = BH.avatar.cleanName(input.value).trim();
        BH.avatar.save(draft);
        opts.after();
      };

      const grid = presets
        .map(
          (p) => `<button class="avatar-option" data-action="pick" data-arg="${p.id}" aria-label="${esc(BH.t(p.label))}">
            <canvas data-preset="${p.id}"></canvas>
          </button>`
        )
        .join('');

      render(
        `<div class="screen badge-screen">
          <header class="screen-head">
            <button class="btn btn-small" data-action="back">${tx('back')}</button>
            <h2>${tx(optional ? 'badgeTitleSave' : editing ? 'badgeTitleEdit' : 'badgeTitle')}</h2>
          </header>
          ${optional ? `<p class="badge-ask">${tx('badgeAsk')}</p>` : ''}
          <div class="badge">
            <div class="badge-top"><span>${esc(BH.config.gameTitle)}</span><span>${tx('badgeHeader')}</span></div>
            <div class="badge-body">
              <canvas class="badge-photo"></canvas>
              <dl class="badge-info">
                <dt>${tx('badgeName')}</dt><dd class="badge-name"></dd>
                <dt>${tx('badgeRole')}</dt><dd>${esc(BH.t(BH.config.characters.player.title))}</dd>
                <dt>${tx('badgeIssued')}</dt><dd>${tx('badgeIssuedYear')}</dd>
              </dl>
            </div>
            <div class="badge-barcode"></div>
          </div>
          <input class="name-input" type="text" maxlength="12" autocomplete="off" autocapitalize="words"
            spellcheck="false" placeholder="${tx('namePlaceholder')}" aria-label="${tx('badgeName')}">
          <p class="pick-title">${tx('pickIntern')}</p>
          <div class="avatar-grid">${grid}</div>
          <p class="avatar-caption"><span class="avatar-label"></span><br><span class="avatar-tagline dim"></span></p>
          ${
            optional
              ? `<button class="btn btn-big" data-action="done">${tx('save')}</button>
                 <button class="btn" data-action="back">${tx('skip')}</button>`
              : `<button class="btn btn-big" data-action="done">${tx('done')}</button>`
          }
        </div>`,
        {
          pick: (id) => {
            draft.preset = id;
            refresh();
          },
          back: () => (optional ? finish() : editing ? BH.screens.title() : BH.screens.worlds()),
          done: () => {
            if (optional) return finish();
            draft.name = BH.avatar.cleanName(input.value).trim();
            if (!draft.name) {
              input.classList.remove('error');
              void input.offsetWidth;
              input.classList.add('error');
              input.focus();
              BH.sfx('strike');
              return;
            }
            BH.avatar.save(draft);
            if (opts.next === 'world') BH.screens.world(opts.world);
            else BH.screens.title();
          },
        }
      );

      const root = app();
      const input = root.querySelector('.name-input');
      input.value = draft.name;
      input.addEventListener('input', () => {
        const clean = BH.avatar.cleanName(input.value);
        if (clean !== input.value) input.value = clean;
        draft.name = clean;
        input.classList.remove('error');
        refresh();
      });

      // Draw every choice once
      root.querySelectorAll('canvas[data-preset]').forEach((cv) => {
        BH.drawPortrait(cv, BH.avatar.spriteId(cv.dataset.preset));
      });

      function refresh() {
        const p = BH.avatar.preset(draft.preset);
        root.querySelectorAll('.avatar-option').forEach((b) => {
          b.classList.toggle('selected', b.dataset.arg === p.id);
        });
        root.querySelector('.avatar-label').textContent = BH.t(p.label);
        root.querySelector('.avatar-tagline').textContent = BH.t(p.tagline);
        root.querySelector('.badge-name').textContent = draft.name || '—';
        BH.drawPortrait(root.querySelector('.badge-photo'), BH.avatar.spriteId(p.id));
      }
      refresh();
    },

    /* "PROMOTED TO ANALYST": new title, victory sound, bonus counting up.
       If one case climbs two steps, the last one is shown and both bonuses are paid. */
    promotion(r, next) {
      const top = r.promotions[r.promotions.length - 1];
      render(
        `<div class="screen promotion">
          <p class="dim">${esc(r.company)}</p>
          <canvas class="promo-portrait"></canvas>
          <p class="promo-to">${tx('promotedTo')}</p>
          <h2 class="promo-rank">${esc(top.title.toUpperCase())}</h2>
          <p class="promo-bonus count-bonus">${tx('bonusLine', { money: BH.money(0) })}</p>
          <p class="bank count-bank">${tx('bank', { money: BH.money(r.bank - r.bonus) })}</p>
          <button class="btn btn-big" data-action="next">${tx('continue')}</button>
        </div>`,
        { next }
      );
      BH.drawPortrait(app().querySelector('.promo-portrait'), r.playerSprite, BH.rules.props.promoted);
      BH.sfx('outcome-promoted');
      const ms = r.bonus >= 20000 ? 1800 : 1200;
      setTimeout(() => {
        countUp(app().querySelector('.count-bonus'), 0, r.bonus, (v) => BH.tx('bonusLine', { money: BH.money(v) }), ms);
        countUp(app().querySelector('.count-bank'), r.bank - r.bonus, r.bank, (v) => BH.tx('bank', { money: BH.money(v) }), ms);
      }, 700);
    },

    // Final screen = a 9:16 card made for screenshots + Share button.
    result(r) {
      const save = BH.storage.load();
      const w = BH.career.world(r.worldId);
      const url = BH.config.shareUrl.replace(/^https?:\/\//, '');
      const title = r.fired ? tx('fired') : tx('verdict_' + r.verdict.id);
      const prop = r.fired ? BH.rules.props.fired : r.promotions.length ? BH.rules.props.promoted : null;

      render(
        `<div class="screen result ${r.fired ? 'result-fired' : 'result-' + r.verdict.id}">
          <div class="card-wrap">
            <article class="card">
              <header class="card-head">
                <span>${esc(BH.config.gameTitle)}</span>
                <span class="dim">${esc(r.worldName)}</span>
              </header>
              <p class="card-case dim">${esc(r.company)} · ${tx(r.training ? 'caseTraining' : 'caseN', { n: r.caseNumber })} ${esc(r.caseTitle)}</p>
              <canvas class="card-portrait"></canvas>
              <p class="card-name">${esc(r.playerName)}</p>
              <h2 class="result-title">${title}</h2>
              <p class="card-score">${r.score}<span class="dim">/${r.maxScore}</span></p>
              ${r.grades ? `<p class="card-squares" aria-label="${r.grades.join(', ')}">${r.grades.map((g) => `<i class="sq-${g}"></i>`).join('')}</p>` : ''}
              <p class="card-rank">${tx('rankXp', { rank: r.progress.title.toUpperCase(), xp: num(r.progress.xp) })}</p>
              ${r.lesson ? `<p class="lesson"><span class="dim">${tx('lesson')}:</span> ${esc(r.lesson)}</p>` : ''}
              <p class="card-cta">${tx('canYouBeatMe')}</p>
              <p class="card-url dim">${esc(url)}</p>
            </article>
          </div>
          ${xpBar(r.progress)}
          ${r.fired ? `<p class="reset-info">${tx('firedInfo')}</p>` : ''}
          <div class="next-info">${nextInfo(save, w)}</div>
          <div class="actions">
            ${
              /* Mistakes? Then reviewing them is the big button. A perfect run: sharing is. */
              r.mistakes
                ? `<button class="btn btn-big btn-review" data-action="review">${r.mistakes === 1 ? tx('reviewMistake') : tx('reviewMistakes', { n: r.mistakes })}</button>
                   <div class="actions-row">
                     <button class="btn" data-action="share">${tx('share')}</button>
                     <button class="btn" data-action="next">${tx('continue')}</button>
                   </div>`
                : `<button class="btn btn-big" data-action="share">${tx('share')}</button>
                   <div class="actions-row">
                     <button class="btn" data-action="review">${tx('reviewAnswers')}</button>
                     <button class="btn" data-action="next">${tx('continue')}</button>
                   </div>`
            }
          </div>
        </div>`,
        {
          review: () => BH.screens.review(r.caseId, () => BH.screens.result(Object.assign({}, r, { replay: true }))),
          next: () => BH.screens.world(r.worldId),
          share: async () => {
            const btn = app().querySelector('[data-action="share"]');
            const result = await BH.share.share(r);
            if (result === 'copied' || result === 'failed') {
              btn.textContent = BH.tx(result === 'copied' ? 'copied' : 'shareFail');
              setTimeout(() => btn.isConnected && (btn.textContent = BH.tx('share')), 1600);
            }
          },
        }
      );

      BH.drawPortrait(app().querySelector('.card-portrait'), r.playerSprite, prop);
      // (no fanfare here if the promotion screen just played one)
      if (!r.replay && !r.promotions.length) BH.sfx(r.fired ? 'outcome-fired' : r.verdict.id === 'poor' ? 'outcome-survived' : 'outcome-promoted');
      startClock(() => BH.screens.result(Object.assign({}, r, { replay: true })));
    },

    /* Review answers: every decision, what you chose, the best answer and why.
       back = function to call when leaving. */
    review(caseId, back) {
      const c = BH.cases[caseId];
      const w = BH.career.world(c.world);
      const rec = BH.storage.load().cases[caseId] || { answers: [] };
      const vars = Object.assign(worldVars(w), BH.clientVars(c.client));
      const t = (v) => BH.t(v, vars);
      const T = (v) => esc(t(v)).replace(/\n/g, '<br>');
      this.setAccent(w.accent);

      const K = BH.career;
      const items = K.decisions(c)
        .map((s, i) => {
          const a = rec.answers[i];
          const options = K.optionsOf(s);
          const best = options.find((o) => K.gradeOf(o) === 'best');
          const label = (o) => esc(K.optionText(s, o, t)).replace(/\n/g, '<br>');
          const head = `<p class="dim">${tx('decisionN', { n: i + 1 })}${s.review ? ' · ' + esc(t(s.review.title)) : ''}</p>
            <p class="rv-prompt">${T(s.prompt)}</p>`;
          const why = s.review ? `<p class="rv-why">${T(s.review.why)}</p>` : '';
          if (!a)
            return `<li class="rv-item missed">${head}<p class="dim">${tx('notReached')}</p>
              <p class="rv-answer rv-best"><span class="rv-key">${tx('bestAnswer')}</span> ${label(best)}</p>${why}</li>`;
          const mine = options[a.pick];
          const pts = a.grade === 'trap' ? tx('grade_trap') : '+' + num(a.points);
          return `<li class="rv-item rv-${a.grade}">
            ${head}
            <p class="rv-answer rv-mine"><span class="rv-key">${tx('youChose')}</span> ${label(mine)} <span class="rv-pts">${pts}</span></p>
            ${a.grade !== 'best' ? `<p class="rv-answer rv-best"><span class="rv-key">${tx('bestAnswer')}</span> ${label(best)}</p>` : ''}
            ${why}
          </li>`;
        })
        .join('');

      render(
        `<div class="screen world-screen review">
          <header class="screen-head">
            <button class="btn btn-small" data-action="back">${tx('back')}</button>
            <h2>${tx('reviewTitle')}</h2>
          </header>
          <p class="dim">${tx(c.training ? 'caseTraining' : 'caseN', { n: w.cases.indexOf(caseId) + 1 })} · ${esc(t(c.title))} ·
            ${tx('scoreOf', { score: rec.score || 0, max: BH.career.maxScore(c) })}${rec.fired ? ' · ' + tx('firedTag') : ''}</p>
          ${rec.answers.length ? `<p class="rv-summary">${tx('bestCalls', { n: rec.answers.filter((a) => a.grade === 'best').length, total: K.decisions(c).length })}</p>` : ''}
          <ol class="rv-list">${items}</ol>
          <button class="btn" data-action="back">${tx('back')}</button>
        </div>`,
        { back }
      );
      app().querySelector('.screen').scrollTop = 0;
    },
  };
})();
