/* =====================================================================
   AUDIT CASE 4: Brake Even Trucking — costs dressed up as investments.
   Source: Casos audit/audit-04-gasto-como-inversion.md (+ PROPUESTA_DIFICULTAD.md)
   One idea: something is an investment only if it makes an asset better or
   last longer. Work that just brings it back to normal is a cost, however
   big. Calling costs "investments" makes this year's profit look bigger.
   (Simplified: depreciation is left out.)
   ===================================================================== */
BH.registerCase({
  id: 'audit-brake-even',
  world: 'audit',
  client: 'brakeEven',
  // Opens on launch day + 6 (launchDate is in config.js).
  releaseDay: 4,
  cast: { player: 'player', partner: 'partner2', ceo: 'ceo4' },

  title: { en: '{client}' },
  brief: { en: 'Profit jumped right when\nthe bank needed it to.' },

  locations: {
    office: { label: { en: '{company} · FL 22' }, art: 'office', cast: ['player', 'partner'] },
    meeting: { label: { en: 'NEW JERSEY · HEAD OFFICE' }, art: 'meeting', cast: ['partner', 'player', 'ceo'] },
  },

  // Max 3 boxes.
  intro: [
    { type: 'dialog', location: 'office', text: { en: 'Day 4. New client:\n{client}.' } },
    { type: 'dialog', speaker: 'partner', text: { en: 'Profit jumped. Their loan\nneeds it above $400k.' } },
    { type: 'dialog', location: 'meeting', speaker: 'ceo', text: { en: 'Best year in company\nhistory, my friend!' } },
  ],

  scenes: [
    {
      type: 'table',
      title: { en: 'PROFIT VS THE BANK' },
      columns: ['', ''],
      rows: [
        ['Profit this year', '$500k'],
        { cells: ['Bank minimum', '$400k'], style: 'hl' },
      ],
      speaker: 'partner',
      caption: { en: 'If profit drops under $400k,\nthe bank can call the loan.' },
    },

    /* ---------- DECISION 1: where to look ---------- */
    {
      type: 'choice',
      speaker: 'ceo',
      prompt: { en: '$500k! The bank will love it.\nWhere do I sign?' },
      options: [
        { grade: 'trap', text: { en: 'Analytical review: margins are in line with peers.' } },
        { grade: 'ok', text: { en: 'Recompute depreciation on every truck in the fleet.' } },
        { grade: 'best', text: { en: "Match this year's new assets to their invoices." } },
      ],
      feedback: { speaker: 'partner', text: { en: 'Profit jumps right when\nthey need it? Look closer.' } },
      review: {
        title: { en: "Ray's best year" },
        why: { en: "Profit jumped just when the bank needed it. The easiest way to inflate profit is to call a cost an 'investment', so check what was added as assets this year against the invoices. Comparing with other firms, or redoing depreciation, won't show it." },
      },
    },

    /* ---------- DECISION 2: SPOT THE ERROR ---------- */
    {
      type: 'spot',
      speaker: 'partner',
      title: { en: "THIS YEAR'S INVESTMENTS" },
      columns: ['Item', 'Effect', 'Amount'],
      rows: [
        ['New truck #14', 'New truck', '$90,000'],
        ['Engine rebuild, truck 12', 'Adds 5 years of life', '$45,000'],
        { cells: ['Servicing & brake repairs, trucks 1-9', 'Back to original state', '$300,000'], grade: 'best' },
        ['GPS, all trucks', 'New capability', '$35,000'],
        { cells: ['Software licence', 'Covers this year only', '$30,000'], grade: 'ok' },
      ],
      prompt: { en: 'One line is a big problem.\nWhich one?' },
      feedback: { speaker: 'partner', text: { en: 'Back to original state =\na cost. $300k of it.' } },
      review: {
        title: { en: 'Not an investment' },
        why: { en: "Something is an investment only if it makes an asset better or last longer. Servicing and brake repairs just bring the trucks back to how they were: a normal cost, $300k of it. The licence only covers this year, so it's a cost too, but much smaller. The engine rebuild (+5 years) and the GPS (something new) are real investments." },
      },
    },

    /* ---------- DECISION 3: the real profit ---------- */
    {
      type: 'table',
      title: { en: 'PROFIT, CORRECTED' },
      columns: ['', ''],
      rows: [
        ['Profit reported', '$500k'],
        ['Bank minimum', '$400k'],
        { cells: ['Real profit', '???'], style: 'total' },
      ],
      speaker: 'ceo',
      caption: { en: "Come on, it's all for\nthe trucks!" },
    },
    {
      type: 'choice',
      speaker: 'partner',
      prompt: { en: "So what's the real profit?" },
      answer: '$170k', // replaces "???" in the table (same format as the table)
      options: [
        { grade: 'trap', text: '$500,000' },
        { grade: 'ok', text: '$200,000' },
        { grade: 'best', text: '$170,000' },
      ],
      feedback: { speaker: 'partner', text: { en: '$170k. Way under the\n$400k the bank needs.' } },
      review: {
        title: { en: 'The real profit' },
        why: { en: '$500k minus $300k (repairs) minus $30k (licence) = $170k, far below the $400k the bank requires. $200k forgets the licence. (Depreciation is left out to keep it simple.)' },
      },
    },

    /* ---------- DECISION 4: the conclusion ---------- */
    {
      type: 'choice',
      speaker: 'ceo',
      prompt: { en: "Come on. We're all friends\nhere, right?" },
      options: [
        { grade: 'trap', text: { en: "Accept it: classifying repairs is management's call." } },
        { grade: 'ok', text: { en: 'Leave the numbers, but add a note explaining the repairs.' } },
        { grade: 'best', text: { en: 'Ask them to expense the $330k: profit drops below $400k.' } },
      ],
      review: {
        title: { en: 'The conclusion' },
        why: { en: "We ask them to move the $330k to costs. A note doesn't fix a wrong number, and the bank relies on the profit figure. Management decides many things, but calling a repair an investment isn't one of them. If they refuse, we can't give a clean opinion." },
      },
    },
    {
      type: 'ending',
      speaker: 'partner',
      reactions: {
        best: { en: "If they refuse, we can't\nsign. The bank relies on us." },
        ok: { en: "A note won't fix a wrong\nnumber. Nobody reads notes." },
        trap: { speaker: 'ceo', text: { en: "You're a real team\nplayer, kid!" }, react: { role: 'partner', kind: 'stare' } },
      },
    },
  ],
});
