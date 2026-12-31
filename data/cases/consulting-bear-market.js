/* =====================================================================
   CASE 6: Bear Market Bakery (Consulting) — profitability: close the shift
   that "loses money"? Pure data.
   Source: Casos consulting/consulting-06-cerrar-por-la-tarde.md
   One idea: a cost that doesn't go away when you close doesn't count when
   you decide whether to close. The afternoon's "loss" is a share of rent
   on 10-year leases, paid anyway.
   Same structure as consulting-bean-and-gone.js (see the notes there).
   ===================================================================== */
BH.registerCase({
  id: 'consulting-bear-market',
  world: 'consulting',
  client: 'bearMarket',
  // Opens on launch day + 7 (launchDate is in config.js): January 4.
  releaseDay: 7,
  cast: { player: 'player', partner: 'partner1', owner: 'owner2' },

  title: { en: '{client}' },
  brief: { en: 'Afternoons "lose" $50k.\nClose at 2pm?' },

  locations: {
    office: { label: { en: '{company} · FL 31' }, art: 'office', cast: ['player', 'partner'] },
    meeting: { label: { en: 'BROOKLYN · BACK OFFICE' }, art: 'meeting', cast: ['partner', 'player', 'owner'] },
  },

  // Max 3 boxes.
  intro: [
    { type: 'dialog', location: 'office', text: { en: 'Day 6. {client}:\n6 bakeries in Brooklyn.' } },
    { type: 'dialog', speaker: 'partner', text: { en: 'Their accountant says\nafternoons lose $50k a year.' } },
    { type: 'dialog', location: 'meeting', speaker: 'owner', text: { en: 'So we close at 2pm. I\nalready printed the signs.' } },
  ],

  scenes: [
    /* ---------- DECISION 1: the owner's plan ---------- */
    {
      type: 'choice',
      speaker: 'owner',
      prompt: { en: 'Afternoons lose money. We\nclose at 2pm. Agreed?' },
      options: [
        { grade: 'trap', text: { en: 'Agreed. A shift losing $50k a year should close.' } },
        { grade: 'ok', text: { en: "Let's compare afternoon sales shop by shop." } },
        { grade: 'best', text: { en: "Let's see which of those costs we'd stop paying." } },
      ],
      feedback: { speaker: 'partner', text: { en: "Before closing anything, ask\nwhat you'd really save." } },
      review: {
        title: { en: "Gloria's $50k loss" },
        why: { en: "A report that says a shift 'loses' money mixes costs that go away when you close with costs that stay. Before closing anything, ask which costs you'd really stop paying. Comparing shops shows where afternoons sell less, not what closing would save." },
      },
    },

    /* ---------- DECISION 2: which costs go away? ---------- */
    {
      type: 'table',
      title: { en: 'THE AFTERNOON SHIFT, A YEAR' },
      columns: ['', ''],
      rows: [
        ['Afternoon sales', '$600k'],
        ['Ingredients', '-$240k'],
        ['Afternoon staff', '-$210k'],
        ['Share of rent & central kitchen (10-year leases)', '-$200k'],
        { cells: ['Afternoon result', '-$50k'], style: 'total' },
      ],
      speaker: 'partner',
      caption: { en: "The accountant's report.\nShops open 7am to 8pm." },
    },
    {
      type: 'choice',
      speaker: 'partner',
      prompt: { en: 'If we close afternoons, how\nmuch cost goes away?' },
      options: [
        { grade: 'trap', text: { en: '$650k: every cost in the afternoon report.' } },
        { grade: 'ok', text: { en: '$550k: ingredients, staff and half the rent.' } },
        { grade: 'best', text: { en: '$450k: ingredients and afternoon staff.' } },
      ],
      feedback: { speaker: 'partner', text: { en: '10-year leases. Close at 2pm\nor not, the rent stays.' } },
      review: {
        title: { en: 'What really goes away' },
        why: { en: 'Close at 2pm and you stop buying afternoon ingredients ($240k) and paying afternoon staff ($210k): $450k. The rent and the central kitchen are 10-year leases for the whole shop, all day: that $200k is paid whether you open in the afternoon or not.' },
      },
    },

    /* ---------- DECISION 3: the number ---------- */
    {
      type: 'choice',
      speaker: 'partner',
      prompt: { en: 'So if we close afternoons,\ntotal profit...' },
      options: [
        { grade: 'trap', text: { en: 'Goes up $50k.' } },
        { grade: 'ok', text: { en: 'Goes down $50k.' } },
        { grade: 'best', text: { en: 'Goes down $150k.' } },
      ],
      feedback: { speaker: 'partner', text: { en: 'We lose $600k of sales and\nsave only $450k.' } },
      review: {
        title: { en: 'The effect on profit' },
        why: { en: 'Closing loses $600k of afternoon sales and saves only $450k of costs: profit falls by $150k, from $400k to $250k. The $50k "loss" only exists because the report hands the afternoon $200k of rent that stays anyway.' },
      },
    },
    { type: 'dialog', speaker: 'partner', text: { en: 'Profit drops from $400k\nto $250k.' } },

    /* ---------- DECISION 4: the recommendation ---------- */
    {
      type: 'choice',
      speaker: 'owner',
      prompt: { en: 'So what do I do with\nthose signs?' },
      options: [
        { grade: 'trap', text: { en: 'Close afternoons and move the staff to mornings.' } },
        { grade: 'ok', text: { en: 'Close afternoons only in the 2 quietest shops.' } },
        {
          grade: 'best',
          text: { en: 'Keep every shop open in the afternoon.' },
          reply: { speaker: 'partner', text: { en: "Afternoons don't lose money.\nThey pay $150k of the rent." } },
        },
      ],
      review: {
        title: { en: 'The recommendation' },
        why: { en: "Afternoons bring in $600k and cost only $450k to run, so they add $150k toward rent paid anyway: keep every shop open. Moving the staff to mornings sounds kind, but you lose the sales and keep paying the staff. Closing the 2 quietest shops repeats the same mistake on a smaller scale." },
      },
    },
    {
      type: 'ending',
      speaker: 'owner',
      reactions: {
        best: { en: 'So I almost paid $150k to\nprint those signs. Lovely.' },
        ok: { speaker: 'partner', text: { en: 'Fewer signs, same mistake.\nThose shops pay rent too.' } },
        trap: { text: { en: 'Great, we closed. Why is\nprofit down?' }, react: { role: 'partner', kind: 'stare' } },
      },
    },
  ],
});
