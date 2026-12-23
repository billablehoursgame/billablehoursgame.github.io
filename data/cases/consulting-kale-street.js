/* =====================================================================
   CASE 5: Kale Street (Consulting) — growth strategy. Pure data.
   Source: Casos consulting/consulting-05-crecimiento.md
   One idea: what a customer is worth is the margin over their whole life,
   and what matters is what the NEXT dollar of ads buys, not the average.
   Last case of the world: finishing it shows WORLD COMPLETED.
   Same structure as consulting-bean-and-gone.js (see the notes there).
   ===================================================================== */
BH.registerCase({
  id: 'consulting-kale-street',
  world: 'consulting',
  client: 'kaleStreet',
  // Opens on launch day + 8 (launchDate is in config.js).
  releaseDay: 5,
  cast: { player: 'player', partner: 'partner1', founder: 'founder1' },

  title: { en: '{client}' },
  brief: { en: 'Meal kits, $60 a box. Double\nthe ad budget?' },

  locations: {
    office: { label: { en: '{company} · FL 31' }, art: 'office', cast: ['player', 'partner'] },
    meeting: { label: { en: 'MEETING ROOM 31A' }, art: 'meeting', cast: ['partner', 'player', 'founder'] },
  },

  // Max 3 boxes.
  intro: [
    { type: 'dialog', location: 'office', text: { en: 'Day 5. New client:\n{client}.' } },
    { type: 'dialog', speaker: 'partner', text: { en: 'Meal kits. $60 a box.\nFinal case. No pressure.' } },
    { type: 'dialog', location: 'meeting', speaker: 'founder', text: { en: "We're about to go HUGE.\nWe just need more ads." } },
  ],

  scenes: [
    /* ---------- DECISION 1: the founder's $1.20 ---------- */
    { type: 'dialog', speaker: 'founder', text: { en: 'Every $1 in ads brings\n$1.20 in first orders!' } },
    {
      type: 'choice',
      speaker: 'founder',
      prompt: { en: 'Doubling the ad budget is\na no-brainer!' },
      options: [
        { grade: 'trap', text: { en: 'A 20% return on every dollar? Double the budget today.' } },
        { grade: 'ok', text: { en: "Let's test some new ad channels first, then decide." } },
        { grade: 'best', text: { en: 'Careful: extra ads cost more per customer. Check first.' } },
      ],
      feedback: { speaker: 'partner', text: { en: 'Revenue is vanity.\nMargin is sanity.' } },
      review: {
        title: { en: "Jordan's $1.20" },
        why: { en: "$1.20 of first orders per $1 of ads isn't a 20% return: food, box and shipping still have to come out (and customers come back for more boxes). And the next dollar of ads never works as well as the first." },
      },
    },

    /* ---------- DECISION 2: what is a customer worth? ---------- */
    {
      type: 'table',
      title: { en: 'ONE CUSTOMER' },
      columns: ['', ''],
      rows: [
        ['Price per box', '$60'],
        ['Margin per box (30%)', '$18'],
        ['Boxes per customer', '4'],
        { cells: ['One customer is worth', '???'], style: 'total' },
      ],
      speaker: 'partner',
      caption: { en: 'Margin = what is left after\nfood, box and shipping.' },
    },
    {
      type: 'choice',
      speaker: 'partner',
      prompt: { en: 'What is one customer\nworth to us?' },
      options: [
        { grade: 'trap', text: '$240' },
        { grade: 'ok', text: '$18' },
        { grade: 'best', text: '$72' },
      ],
      feedback: { speaker: 'partner', text: { en: 'Margin per box × boxes per\ncustomer. That is the number.' } },
      review: {
        title: { en: 'What a customer is worth' },
        why: { en: "$18 of margin per box × 4 boxes = $72. $240 counts sales, not what's left after costs. $18 forgets that a customer buys 4 boxes before leaving." },
      },
    },

    /* ---------- DECISION 3: spend the extra million? ---------- */
    {
      type: 'table',
      title: { en: 'ADS PER YEAR' },
      columns: ['', 'Spend', 'Customers', 'Each'],
      rows: [
        ['Today', '$1M', '20,000', '$50'],
        { cells: ['Extra', '+$1M', '+11,000', '???'], style: 'hl' },
        { cells: ['Total', '$2M', '31,000', '$64.5'], style: 'total' },
      ],
      speaker: 'partner',
      caption: { en: 'The second million brings\nfewer new customers.' },
    },
    {
      type: 'choice',
      speaker: 'founder',
      prompt: { en: '$64.5 each, worth $72.\nSo we spend it, right?' },
      answer: '$91', // replaces "???" in the table: $1M / 11,000 extra customers
      options: [
        { grade: 'trap', text: { en: 'Yes: on average a customer costs $64.5. Still below $72.' } },
        { grade: 'ok', text: { en: 'Maybe. More ads also build our brand awareness over time.' } },
        { grade: 'best', text: { en: 'No: each EXTRA customer costs $91. That million loses $208k.' } },
      ],
      feedback: { speaker: 'partner', text: { en: 'Forget the average. Look at\nwhat the NEXT dollar buys.' } },
      review: {
        title: { en: 'The extra million' },
        why: { en: 'The extra $1M brings only 11,000 customers: $91 each, worth $72. 11,000 × $72 − $1M = −$208,000. The $64.5 average hides it because the first million works so well.' },
      },
    },

    /* ---------- DECISION 4: the recommendation ---------- */
    {
      type: 'choice',
      speaker: 'founder',
      prompt: { en: "So what's the play?" },
      options: [
        { grade: 'trap', text: { en: 'Double the ad budget to $2M while returns are good.' } },
        { grade: 'ok', text: { en: 'Keep ads at $1M and test better packaging first.' } },
        {
          grade: 'best',
          text: { en: 'Keep ads at $1M. Get people to buy 5 boxes, not 4.' },
          reply: { speaker: 'partner', text: { en: 'One more box: +$18 each. On\n20,000 customers: +$360k.' } },
        },
      ],
      review: {
        title: { en: 'The recommendation' },
        why: { en: 'More ads lose money, so keep them at $1M. A customer who buys 5 boxes instead of 4 is worth $90, not $72: +$360,000 for each year of 20,000 new customers. Better packaging is fine, but moves profit much less.' },
      },
    },
    {
      type: 'ending',
      speaker: 'founder',
      reactions: {
        best: { en: 'So... growing smarter, not\nbigger. I can pitch that.' },
        ok: { en: "Nicer boxes. Okay. But that's\nnot HUGE, is it?" },
        trap: { speaker: 'partner', text: { en: 'Huge growth. And a huge\n$208k loss.' }, react: { role: 'founder', kind: 'hop' } },
      },
    },
  ],
});
