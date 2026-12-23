/* =====================================================================
   AUDIT CASE 2: Plug & Pray Electronics — sales in the wrong year.
   Source: Casos audit/audit-02-corte-ventas.md (+ PROPUESTA_DIFICULTAD.md)
   One idea: a sale belongs to the year the goods are delivered under the
   terms, not the year it's invoiced. Test both sides of the year-end,
   and look hardest where someone has a reason to push.
   ===================================================================== */
BH.registerCase({
  id: 'audit-plug-pray',
  world: 'audit',
  client: 'plugPray',
  // Opens on launch day + 2 (launchDate is in config.js).
  releaseDay: 0,
  cast: { player: 'player', partner: 'partner2', cfo: 'cfo1' },

  title: { en: '{client}' },
  brief: { en: 'Record sales. Just over\nthe bonus line. Hmm.' },

  locations: {
    office: { label: { en: '{company} · FL 22' }, art: 'office', cast: ['player', 'partner'] },
    meeting: { label: { en: 'QUEENS · CFO OFFICE' }, art: 'meeting', cast: ['partner', 'player', 'cfo'] },
  },

  // Max 3 boxes.
  intro: [
    { type: 'dialog', location: 'office', text: { en: 'Day 2. New client:\n{client}.' } },
    { type: 'dialog', speaker: 'partner', text: { en: "Record sales. Just over the\nsales director's bonus line." } },
    { type: 'dialog', location: 'meeting', speaker: 'cfo', text: { en: '$5.05 million! Best year\never. Just sign, please.' } },
  ],

  scenes: [
    {
      type: 'table',
      title: { en: 'THIS YEAR ($M)' },
      columns: ['', ''],
      rows: [
        ['Sales', '5.05'],
        ['Bonus target', '5.00'],
        { cells: ['Over the line by', '0.05'], style: 'hl' },
      ],
      speaker: 'partner',
      caption: { en: 'The bonus kicks in at $5M.\nThey cleared it by 1%.' },
    },

    /* ---------- DECISION 1: where to look ---------- */
    {
      type: 'choice',
      speaker: 'cfo',
      prompt: { en: "Everything's in order.\nCan you sign by Friday?" },
      options: [
        { grade: 'trap', text: { en: 'Analytical review: sales grew 5%, like the market.' } },
        { grade: 'ok', text: { en: "Let's test a random sample of sales from the year." } },
        { grade: 'best', text: { en: 'Test the sales just before AND just after Dec 31.' } },
      ],
      feedback: { speaker: 'partner', text: { en: "Test both sides of Dec 31:\nthat's where sales slip." } },
      review: {
        title: { en: 'The bonus line' },
        why: { en: 'When sales land just above a bonus line, the risk is a sale counted in the wrong year. So check the invoices just before and just after Dec 31. Comparing totals with the market, or a random sample, will almost never catch one misplaced invoice.' },
      },
    },

    /* ---------- DECISION 2: SPOT THE ERROR ---------- */
    {
      type: 'spot',
      speaker: 'partner',
      title: { en: 'INVOICES AROUND DEC 31\nTERMS: FOB SHIPPING POINT\n(goods belong to the customer once shipped)' },
      columns: ['#', 'Billed', 'Shipped', 'Amount'],
      rows: [
        ['4481', 'Dec 27', 'Dec 27', '$18,000'],
        ['4482', 'Dec 28', 'Dec 30', '$9,500'],
        { cells: ['4483', 'Dec 30', 'Jan 3', '$120,000'], grade: 'best' },
        ['4484', 'Dec 31', 'Dec 31', '$64,000'],
        ['4485', 'Dec 31', 'Dec 31', '$6,000'],
        { cells: ['4486', 'Jan 2', 'Dec 29', '$22,000'], grade: 'ok' },
      ],
      prompt: { en: 'The year ends Dec 31.\nSpot the error.' },
      feedback: { speaker: 'partner', text: { en: "Billed in December, shipped\nin January: next year's sale." } },
      review: {
        title: { en: 'Wrong year' },
        why: { en: "Under these terms a sale belongs to the year the goods ship. 4483 was billed Dec 30 but shipped Jan 3: it's next year's sale, counted this year. 4486 is the opposite (shipped in December, billed in January): a real slip, but it makes this year look smaller, not bigger. 4482 and the big 4484 are fine." },
      },
    },

    /* ---------- DECISION 3: real sales ---------- */
    {
      type: 'table',
      title: { en: 'THIS YEAR ($M)' },
      columns: ['', ''],
      rows: [
        ['Sales booked', '5.05'],
        ['Bonus target', '5.00'],
        { cells: ['Real sales', '???'], style: 'total' },
      ],
      speaker: 'cfo',
      caption: { en: "It's just a few days.\nWho cares?" },
    },
    {
      type: 'choice',
      speaker: 'partner',
      prompt: { en: "So what are this year's\nreal sales?" },
      answer: '4.95', // replaces "???" in the table (same format as the table)
      options: [
        { grade: 'trap', text: { en: "$5.05M: it's only a timing issue." } },
        { grade: 'ok', text: '$4.93M: take out the Jan 3 invoice.' },
        { grade: 'best', text: { en: '$4.95M: still below the $5M line.' } },
      ],
      feedback: { speaker: 'partner', text: { en: "Small amount, big\nconsequence: that's material." } },
      review: {
        title: { en: 'Real sales' },
        why: { en: "$5.05M, minus $0.12M (4483 moves to next year), plus $0.022M (4486 belongs to this year) = about $4.95M: below the $5M target, so no bonus. $4.93M forgets 4486. A mistake 'matters' (it's material) when it changes a decision, like a bonus, even if it's small." },
      },
    },

    /* ---------- DECISION 4: the conclusion ---------- */
    {
      type: 'choice',
      speaker: 'cfo',
      prompt: { en: 'Fine. What do you want\nfrom us?' },
      options: [
        { grade: 'trap', text: { en: 'Let them fix it quietly: 2% of sales is immaterial.' } },
        { grade: 'ok', text: { en: 'Ask them to correct both invoices before we sign off.' } },
        { grade: 'best', text: { en: 'Ask them to fix both, and tell the board about the bonus.' } },
      ],
      review: {
        title: { en: 'The conclusion' },
        why: { en: "We ask the client to fix both invoices. And because this error is exactly what pushed sales over the bonus line, the board has to know. 'Only 2%' isn't small when it decides a bonus." },
      },
    },
    {
      type: 'ending',
      speaker: 'partner',
      reactions: {
        best: { en: 'A $120k invoice that just\nsaves a bonus. Always report.' },
        ok: { en: "Corrected. But the board\nstill doesn't know why." },
        trap: { speaker: 'cfo', text: { en: 'Pleasure doing business\nwith you!' }, react: { role: 'partner', kind: 'stare' } },
      },
    },
  ],
});
