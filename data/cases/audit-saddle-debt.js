/* =====================================================================
   AUDIT CASE 5: Saddle Debt Cycling — will the company survive? Final case.
   Source: Casos audit/audit-05-supervivencia.md (+ PROPUESTA_DIFICULTAD.md)
   One idea: last year's profit won't pay this year's bills. Look ahead at
   cash. If it can't cover what's coming, the auditor must warn readers
   ("substantial doubt about going concern").
   ===================================================================== */
BH.registerCase({
  id: 'audit-saddle-debt',
  world: 'audit',
  client: 'saddleDebt',
  // Opens on launch day + 8 (launchDate is in config.js).
  releaseDay: 6,
  cast: { player: 'player', partner: 'partner2', founder: 'founder2' },

  title: { en: '{client}' },
  brief: { en: 'Spin studios. Made $300k.\nA $2M bank loan.' },

  locations: {
    office: { label: { en: '{company} · FL 22' }, art: 'office', cast: ['player', 'partner'] },
    meeting: { label: { en: 'MANHATTAN · STUDIO 1' }, art: 'meeting', cast: ['partner', 'player', 'founder'] },
  },

  // Max 3 boxes.
  intro: [
    { type: 'dialog', location: 'office', text: { en: 'Day 5. Final case.\nClient: {client}.' } },
    { type: 'dialog', speaker: 'partner', text: { en: 'Spin studios. A $2M bank\nloan. Get this one right.' } },
    { type: 'dialog', location: 'meeting', speaker: 'founder', text: { en: "We made $300k last year!\nWe're CRUSHING it!" } },
  ],

  scenes: [
    /* ---------- DECISION 1: look ahead ---------- */
    {
      type: 'choice',
      speaker: 'founder',
      prompt: { en: "We're profitable. We're fine.\nCan we finish today?" },
      options: [
        { grade: 'trap', text: { en: 'Profitable, no missed payments: no going-concern issue.' } },
        { grade: 'ok', text: { en: "Let's review your budget and plans for next year." } },
        { grade: 'best', text: { en: 'Get a cash forecast for at least the next 12 months.' } },
      ],
      feedback: { speaker: 'partner', text: { en: "Last year's profit won't\npay this year's bills." } },
      review: {
        title: { en: 'Look ahead' },
        why: { en: "To judge whether a company will survive, you look ahead at its cash for at least the next 12 months, not back at last year's profit. No missed payments so far says nothing about the big ones coming. A budget is a wish; a cash forecast shows when the money runs out." },
      },
    },

    /* ---------- DECISION 2: the cash forecast ---------- */
    {
      type: 'table',
      title: { en: 'CASH FORECAST' },
      columns: ['', ''],
      rows: [
        ['Cash today (Jan 1)', '$600k'],
        ['Each month: money in', '$500k'],
        ['Each month: money out', '$700k'],
        ['March: tax refund', '+$300k'],
        { cells: ['Cash at end of April', '???'], style: 'total' },
      ],
      speaker: 'partner',
      caption: { en: 'Two new studios and lower\nprices since last year.' },
    },
    {
      type: 'choice',
      speaker: 'partner',
      prompt: { en: 'How much cash at the end\nof April?' },
      options: [
        { grade: 'trap', text: '$900k' },
        { grade: 'ok', text: '-$200k' },
        { grade: 'best', text: '$100k' },
      ],
      feedback: { speaker: 'partner', text: { en: 'Four months of -$200k, plus\na $300k refund: $100k left.' } },
      review: {
        title: { en: 'The cash forecast' },
        why: { en: 'They lose $200k a month ($500k in, $700k out). Over four months that is -$800k. Add the $300k refund in March: $600k - $800k + $300k = $100k at the end of April. -$200k forgets the refund; $900k forgets the monthly losses.' },
      },
    },

    /* ---------- DECISION 3: SPOT THE ERROR (the biggest risk) ---------- */
    {
      type: 'spot',
      speaker: 'partner',
      title: { en: 'LOAN AGREEMENT' },
      columns: ['Clause', 'Detail'],
      rows: [
        ['Lender', 'Varick Street Bank'],
        { cells: ['Amount', '$2,000,000'], grade: 'ok' },
        ['Interest', '6% a year'],
        { cells: ['Repayment', 'All at once, April 30'], grade: 'best' },
        ['Guarantee', 'The studio bikes'],
      ],
      prompt: { en: 'Today is Jan 1. Which line\nis the biggest risk?' },
      feedback: { speaker: 'partner', text: { en: "$2M due April 30. They'll\nhave $100k. Problem." } },
      review: {
        title: { en: 'The biggest risk' },
        why: { en: "The whole $2M must be repaid on April 30, when the forecast shows only $100k in the bank, and the bank hasn't agreed to renew. The amount is big, but the danger is the date: the money isn't there when it's due." },
      },
    },
    { type: 'dialog', speaker: 'partner', text: { en: "And the bank hasn't agreed\nto renew it." } },

    /* ---------- DECISION 4: the conclusion ---------- */
    {
      type: 'choice',
      speaker: 'founder',
      prompt: { en: "So we're good, right?\nLet's GOOO!" },
      options: [
        { grade: 'trap', text: { en: 'Sign a clean opinion: management swears new funding is coming soon.' } },
        { grade: 'ok', text: { en: 'Tell them to cut costs now, so the loan can be repaid.' } },
        { grade: 'best', text: { en: 'Ask for disclosure, and flag substantial doubt about going concern.' } },
      ],
      review: {
        title: { en: 'The conclusion' },
        why: { en: "If a company may not survive the next year, readers must be warned. We ask them to explain it in their accounts, and our report says there is 'substantial doubt' it can keep going (a 'going concern' warning). A promise of new money isn't proof. Cutting costs is their decision, not our job." },
      },
    },
    {
      type: 'ending',
      speaker: 'partner',
      reactions: {
        best: { en: "That's a going-concern\nwarning. Hard to write." },
        ok: { en: 'Cutting costs is their job.\nWarning readers is ours.' },
        trap: {
          speaker: 'founder',
          text: { en: "Let's GOOOOO!" },
          react: { role: 'partner', kind: 'stare' },
          epilogue: { en: 'Three months later,\n{client} closed.' },
        },
      },
    },
  ],
});
