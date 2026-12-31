/* =====================================================================
   CASE 4: Press Release Cleaners (Consulting) — cost reduction. Pure data.
   Source: Casos consulting/consulting-04-reduccion-costes.md
   One idea: the biggest cost isn't the problem; the one that CHANGED is.
   Same structure as consulting-bean-and-gone.js (see the notes there).
   ===================================================================== */
BH.registerCase({
  id: 'consulting-press-release',
  world: 'consulting',
  client: 'pressRelease',
  // Opens on launch day + 6 (launchDate is in config.js).
  releaseDay: 3,
  cast: { player: 'player', partner: 'partner1', owner: 'owner1' },

  title: { en: '{client}' },
  brief: { en: '20 dry cleaners. Same sales,\nprofit down 60%.' },

  locations: {
    office: { label: { en: '{company} · FL 31' }, art: 'office', cast: ['player', 'partner'] },
    meeting: { label: { en: 'MEETING ROOM 31B' }, art: 'meeting', cast: ['partner', 'player', 'owner'] },
  },

  // Max 3 boxes.
  intro: [
    { type: 'dialog', location: 'office', text: { en: 'Day 4. New client:\n{client}.' } },
    { type: 'dialog', speaker: 'partner', text: { en: '20 stores. Same sales.\nProfit: $1.5M to $0.6M.' } },
    { type: 'dialog', location: 'meeting', speaker: 'owner', text: { en: "I don't trust consultants.\nMake it quick." } },
  ],

  scenes: [
    /* ---------- DECISION 1: the owner's layoffs ---------- */
    { type: 'dialog', speaker: 'owner', text: { en: 'Staff is my biggest cost.\n$4 million.' } },
    {
      type: 'choice',
      speaker: 'owner',
      prompt: { en: 'We let 15% of the staff go.' },
      options: [
        { grade: 'trap', text: { en: 'Agreed. Staff is our biggest cost. Cut there.' } },
        { grade: 'ok', text: { en: "Let's renegotiate all the store leases first." } },
        { grade: 'best', text: { en: "First, let's compare every cost with last year." } },
      ],
      feedback: { speaker: 'partner', text: { en: "Biggest isn't the problem.\nWhat CHANGED usually is." } },
      review: {
        title: { en: "Sal's layoffs" },
        why: { en: "Cutting the biggest cost feels logical, but it doesn't touch the cause. First find what changed since last year. Rent didn't move at all, so leases aren't the problem either." },
      },
    },

    /* ---------- DECISION 2: which cost changed? ---------- */
    {
      type: 'table',
      title: { en: 'SALES & COSTS ($M)' },
      columns: ['', 'Last yr', 'This yr'],
      rows: [
        ['Sales', '10.0', '10.0'],
        ['Staff', '3.7', '4.0'],
        ['Rent & other', '3.6', '3.6'],
        ['Delivery vans', '0.9', '1.0'],
        ['Redos & refunds', '0.3', '0.8'],
        { cells: ['Profit', '1.5', '0.6'], style: 'total' },
      ],
      speaker: 'partner',
      caption: { en: 'Sales flat. Profit -$0.9M.\nCompare the two years.' },
    },
    {
      type: 'choice',
      speaker: 'partner',
      prompt: { en: 'Which line explains most\nof the $0.9M drop?' },
      options: [
        { grade: 'trap', text: { en: 'Staff' } },
        { grade: 'ok', text: { en: 'Delivery vans' } },
        { grade: 'best', text: { en: 'Redos & refunds' } },
      ],
      feedback: { speaker: 'partner', text: { en: 'Staff is big, but grew $0.3M.\nRedos & refunds grew $0.5M.' } },
      review: {
        title: { en: 'What changed' },
        why: { en: 'Compare years, not sizes. Staff is the biggest cost but rose only $0.3M. Redos & refunds (clothes cleaned again, money back) rose $0.5M, more than half the drop. Vans: just $0.1M.' },
      },
    },
    // Same table, now with the change column (shown after answering).
    {
      type: 'table',
      title: { en: 'WHAT CHANGED ($M)' },
      columns: ['', 'Last', 'Now', '+/-'],
      rows: [
        ['Staff', '3.7', '4.0', '+0.3'],
        ['Rent & other', '3.6', '3.6', '0'],
        ['Delivery vans', '0.9', '1.0', '+0.1'],
        { cells: ['Redos & refunds', '0.3', '0.8', '+0.5'], style: 'hl' },
        { cells: ['Profit', '1.5', '0.6', '-0.9'], style: 'total' },
      ],
      speaker: 'partner',
      caption: { en: 'All three jumped in March,\nwhen free 24h Express began.' },
    },

    /* ---------- DECISION 3: the root cause ---------- */
    {
      type: 'choice',
      speaker: 'owner',
      prompt: { en: "So what's really going on?" },
      options: [
        { grade: 'trap', text: { en: 'Staff got careless. We need stricter supervision.' } },
        { grade: 'ok', text: { en: "The vans are inefficient. Let's optimize routes." } },
        { grade: 'best', text: { en: 'Free Express: $0.9M extra costs, zero extra sales.' } },
      ],
      feedback: { speaker: 'partner', text: { en: 'One cause. Express is 30% of\norders: 13% errors vs 2%.' } },
      review: {
        title: { en: 'One cause' },
        why: { en: 'Overtime, redos & refunds and van trips all jumped in March, when free 24h Express launched. 30% of orders are now Express, with 13% errors vs 2% for normal ones. It costs $0.9M a year and brings no extra sales.' },
      },
    },

    /* ---------- DECISION 4: the recommendation ---------- */
    {
      type: 'choice',
      speaker: 'owner',
      prompt: { en: 'Fine. What do I do?' },
      options: [
        { grade: 'trap', text: { en: 'Cut 15% of the staff, as you wanted from the start.' } },
        { grade: 'ok', text: { en: 'Cancel the Express service completely, starting today.' } },
        {
          grade: 'best',
          text: { en: 'Keep Express, but charge $10 for it. 48h stays free.' },
          reply: { speaker: 'partner', text: { en: 'Each Express order costs $10.\nCharge it: we win either way.' } },
        },
      ],
      review: {
        title: { en: 'The recommendation' },
        why: { en: 'Each Express order costs $10 extra ($0.9M ÷ 90,000 orders). Charge it and you win either way: those who pay cover the cost, the rest go back to 48h. Cancelling loses customers who need it; layoffs mean even more errors.' },
      },
    },
    {
      type: 'ending',
      speaker: 'owner',
      reactions: {
        best: { en: "Huh. Maybe consultants\naren't useless." },
        ok: { en: 'No more Express? Half my\nbest customers will walk.' },
        trap: { en: 'Fewer people, same mess.\nThanks for nothing.' },
      },
    },
  ],
});
