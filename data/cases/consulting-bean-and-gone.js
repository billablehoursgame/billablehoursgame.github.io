/* =====================================================================
   CASE: Bean & Gone Coffee (Consulting) — pure data, no logic.

   Scene types (see engine/scenes.js):
     dialog  { speaker, text }
     table   { title, columns, rows, speaker, caption }
     choice  { speaker, prompt, options: [{ grade: best|ok|trap, text }], feedback,
               review: { title, why } }   <- shown on the "Review answers" screen
     ending  { speaker, reactions: { best|ok|trap: text } }  <- reaction to your LAST answer
               (a reaction can also be { speaker, text, react: { role, kind } })

   speaker = a role from "cast" below (or leave it out for the narrator).
   Placeholders: {company} {client} {clientShort} {partner} {ceo} {player} {game}
   {client} = full name (first mention), {clientShort} = after that.
   Rule of thumb: max 2 lines per box, max ~30 characters per line.
   ===================================================================== */
BH.registerCase({
  id: 'consulting-bean-and-gone',
  world: 'consulting',
  client: 'beanAndGone',
  // Opens on launch day + this many days (launchDate is in config.js). 0 = launch day.
  releaseDay: 0,
  // Training case: labelled TRAINING in the case list.
  training: true,
  // Roles used in this file -> characters in config.js. "player" is always you.
  cast: { player: 'player', partner: 'partner1', ceo: 'ceo1' },

  title: { en: '{client}' },
  brief: { en: '10 coffee shops.\nSales +15%. Profit -30%.\nWhy?' },

  // label = text on screen, art = drawing (data/art/locations.js), cast = who is there (left to right)
  locations: {
    office: { label: { en: '{company} · FL 31' }, art: 'office', cast: ['player', 'partner'] },
    meeting: { label: { en: 'MEETING ROOM 31B' }, art: 'meeting', cast: ['partner', 'player', 'ceo'] },
  },

  // Max 3 boxes.
  intro: [
    { type: 'dialog', location: 'office', text: { en: 'Day 1 at {company}.\nThe carpet is older than you.' } },
    { type: 'dialog', speaker: 'partner', text: { en: '{client}.\nSales +15%. Profit -30%.' } },
    { type: 'dialog', speaker: 'partner', text: { en: "The CEO's here, {player}.\nDon't embarrass me." } },
  ],

  scenes: [
    /* ---------- DECISION 1: the CEO's theory ---------- */
    { type: 'dialog', location: 'meeting', speaker: 'ceo', text: { en: "It's the coffee beans.\nPrices are at record highs." } },
    {
      type: 'choice',
      speaker: 'ceo',
      prompt: { en: "It's all over the news." },
      options: [
        { grade: 'trap', text: { en: "You're right. Let's raise prices on every drink." } },
        { grade: 'best', text: { en: "Let's check what the beans actually cost you." } },
        { grade: 'ok', text: { en: "I don't think the beans are the real problem." } },
      ],
      feedback: { speaker: 'partner', text: { en: 'Headlines are hypotheses.\nPut a number on it.' } },
      review: {
        title: { en: "The CEO's theory" },
        why: { en: 'Never accept or reject a theory without data. Beans explained only $30k of the $120k drop.' },
      },
    },
    {
      type: 'table',
      title: { en: 'PROFIT 2025 → 2026 ($k)' },
      columns: ['', ''],
      rows: [
        ['Profit drop', '-120'],
        ['Bean prices', '-30'],
        { cells: ['Everything else', '-90'], style: 'hl' },
      ],
      speaker: 'partner',
      caption: { en: 'Beans: $30k. The hole: $120k.\nKeep digging.' },
    },

    /* ---------- DECISION 2: what one delivery order leaves ---------- */
    {
      type: 'table',
      title: { en: 'SALES BY CHANNEL ($k)' },
      columns: ['', '2025', '2026'],
      rows: [
        ['In-store', '4,000', '3,700'],
        ['Delivery', '0', '900'],
        { cells: ['Total', '4,000', '4,600'], style: 'total' },
      ],
      speaker: 'partner',
      caption: { en: 'All the growth is delivery.\nStore sales actually fell.' },
    },
    {
      type: 'table',
      title: { en: 'ONE DELIVERY ORDER ($)' },
      columns: ['', ''],
      rows: [
        ['Price', '12.00'],
        ['App fee (30%)', '-3.60'],
        ['Ingredients', '-3.60'],
        ['Packaging', '-1.00'],
        ['Free-delivery promo', '-1.20'],
        ['Extra staff', '-1.00'],
        { cells: ['{clientShort} keeps', '???'], style: 'total' },
      ],
      speaker: 'partner',
      caption: { en: 'Follow one $12 order.' },
    },
    {
      type: 'choice',
      speaker: 'partner',
      prompt: { en: 'How much does {clientShort}\nkeep per order?' },
      answer: '1.60', // replaces "???" in the table (same format as the table)
      options: [
        { grade: 'trap', text: '$8.40' },
        { grade: 'best', text: '$1.60' },
        { grade: 'ok', text: '$3.80' },
      ],
      feedback: { speaker: 'partner', text: { en: 'In store, $70 of every $100\nis ours. In delivery, $13.' } },
      review: {
        title: { en: 'One delivery order' },
        why: { en: '$12 minus app fee, ingredients, packaging, promo and staff leaves $1.60. $8.40 is the in-store margin (70%), not delivery. $3.80 forgets the promo and the extra staff.' },
      },
    },

    /* ---------- DECISION 3: the loyalty app clue ---------- */
    {
      type: 'table',
      title: { en: 'DELIVERY SALES 2026 ($k)' },
      columns: ['', ''],
      rows: [
        ['New customers', '600'],
        { cells: ['Ex-store regulars', '300'], style: 'hl' },
        { cells: ['Total', '900'], style: 'total' },
      ],
      speaker: 'partner',
      caption: { en: 'Loyalty app data: a third of\ndelivery used to walk in.' },
    },
    {
      type: 'choice',
      speaker: 'ceo',
      prompt: { en: 'So they order on the app now.\nWhy should I care?' },
      options: [
        { grade: 'trap', text: { en: "A sale is a sale. Channel doesn't matter." } },
        { grade: 'ok', text: { en: "It hurts, but we can't really measure it." } },
        { grade: 'best', text: { en: "They left $210k. Now $40k. That's the leak." } },
      ],
      feedback: { speaker: 'partner', text: { en: 'Cannibalization. We pay 30%\nfor customers we already had.' } },
      review: {
        title: { en: 'The loyalty app clue' },
        why: { en: '$300k of delivery came from regulars. In store they left ~$210k profit; on the app, ~$40k.' },
      },
    },

    /* ---------- DECISION 4: the recommendation ---------- */
    {
      type: 'choice',
      speaker: 'ceo',
      prompt: { en: 'Fine. What do I do?' },
      options: [
        { grade: 'trap', text: { en: "Shut delivery down for good. It's eating all your profit." } },
        { grade: 'ok', text: { en: 'Cut costs instead: cheaper beans, fewer staff per shop.' } },
        { grade: 'best', text: { en: 'Fix delivery: +15% app prices, no promo, pickup for regulars.' } },
      ],
      review: {
        title: { en: 'The recommendation' },
        why: { en: 'Delivery brings $600k from new customers: keep it. Higher app prices, no promo and pickup lift each order from $1.60 to ~$4.' },
      },
    },
    {
      type: 'ending',
      speaker: 'ceo',
      reactions: {
        best: { en: 'Higher prices, no freebies.\nMy CFO will cry. Do it.' },
        ok: { en: "Okay. That's... a start." },
        trap: { en: "I'll get a second opinion.\nFrom someone older." },
      },
    },
  ],
});
