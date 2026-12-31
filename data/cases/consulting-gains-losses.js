/* =====================================================================
   CASE 2: Gains & Losses Fitness (Consulting) — pricing. Pure data.
   Source: Casos consulting/consulting-02-precios.md
   One idea: a price cut for everyone gifts money to people who weren't
   leaving. Find WHO is leaving first.
   Same structure as consulting-bean-and-gone.js (see the notes there).
   ===================================================================== */
BH.registerCase({
  id: 'consulting-gains-losses',
  world: 'consulting',
  client: 'gainsLosses',
  // Opens on launch day + 2 (launchDate is in config.js).
  releaseDay: 0,
  cast: { player: 'player', partner: 'partner1', ceo: 'ceo2' },

  title: { en: '{client}' },
  brief: { en: '8 gyms. A new rival gym\ncharges $25. Cut prices?' },

  locations: {
    office: { label: { en: '{company} · FL 31' }, art: 'office', cast: ['player', 'partner'] },
    meeting: { label: { en: 'MEETING ROOM 31C' }, art: 'meeting', cast: ['partner', 'player', 'ceo'] },
  },

  // Max 3 boxes.
  intro: [
    { type: 'dialog', location: 'office', text: { en: 'Day 2. New client:\n{client}.' } },
    { type: 'dialog', speaker: 'partner', text: { en: '8 gyms. 12,000 members.\nA new rival gym charges $25.' } },
    { type: 'dialog', location: 'meeting', speaker: 'ceo', text: { en: 'Members are LEAVING.\nWE NEED TO ACT. NOW.' } },
  ],

  scenes: [
    /* ---------- DECISION 1: the CEO's price cut ---------- */
    { type: 'dialog', speaker: 'ceo', text: { en: 'They charge $25. We cut 20%,\nto $64. For everyone. Done.' } },
    {
      type: 'choice',
      speaker: 'ceo',
      prompt: { en: 'SIMPLE. RIGHT?' },
      options: [
        { grade: 'trap', text: { en: "Smart. Get closer to their price before it's too late." } },
        { grade: 'best', text: { en: 'Before cutting: how many new members would we need?' } },
        { grade: 'ok', text: { en: "Let's survey our members about the new gym first." } },
      ],
      feedback: { speaker: 'partner', text: { en: 'Never cut a price before\nknowing what it costs you.' } },
      review: {
        title: { en: "Tony's price cut" },
        why: { en: 'A price cut has a cost. First work out how many extra members it needs to pay for itself. A survey is slow and dodges the question.' },
      },
    },

    /* ---------- DECISION 2: how many more members? ---------- */
    {
      type: 'table',
      title: { en: 'THE GYMS TODAY (PER MONTH)' },
      columns: ['', ''],
      rows: [
        ['Members', '12,000'],
        ['Price', '$80'],
        ['Cost per member', '-$10'],
        { cells: ['Margin per member', '$70'], style: 'total' },
        ['Total margin', '$840,000'],
      ],
      speaker: 'partner',
      caption: { en: 'Cost = towels, cleaning,\ncard fees. Each member: $70.' },
    },
    {
      type: 'choice',
      speaker: 'partner',
      prompt: { en: 'At $64, how much must members\ngrow to keep the same margin?' },
      options: [
        { grade: 'trap', text: '+20%' },
        { grade: 'ok', text: '+25%' },
        { grade: 'best', text: '+30%' },
      ],
      feedback: { speaker: 'partner', text: { en: 'We lose $16 of a $70 margin.\nSo we need 30% more, not 20%.' } },
      review: {
        title: { en: 'The math of a price cut' },
        why: { en: 'At $64 each member leaves $54, not $70. To keep $840,000: 840,000 ÷ 54 = 15,556 members, +30%. +25% forgets the $10 cost. +20% just mirrors the 20% price cut.' },
      },
    },

    /* ---------- DECISION 3: who is leaving? ---------- */
    {
      type: 'table',
      title: { en: 'CANCELLATIONS PER MONTH' },
      columns: ['', 'Members', 'Before', 'Now'],
      rows: [
        ['Regulars', '9,000', '180', '180'],
        { cells: ['Occasional', '3,000', '180', '300'], style: 'hl' },
        { cells: ['Total', '12,000', '360', '480'], style: 'total' },
      ],
      speaker: 'partner',
      caption: { en: 'Before = before the rival.\nRegulars: 4+ visits a month.' },
    },
    {
      type: 'choice',
      speaker: 'ceo',
      prompt: { en: 'PEOPLE ARE LEAVING!\nWhat does this tell us?' },
      options: [
        { grade: 'trap', text: { en: "Everyone's leaving. Only a price cut for everyone can fix this." } },
        { grade: 'ok', text: { en: "Let's run a big ad campaign to win lots of new members instead." } },
        { grade: 'best', text: { en: 'Extra leavers are occasional. A cut gifts regulars $144k/month.' } },
      ],
      feedback: { speaker: 'partner', text: { en: 'Find WHO is leaving before\ndeciding WHAT to do.' } },
      review: {
        title: { en: 'Who is leaving' },
        why: { en: 'All 120 extra cancellations are occasional members. A cut for everyone hands $16 × 9,000 = $144,000 a month to regulars who were never leaving.' },
      },
    },

    /* ---------- DECISION 4: the recommendation ---------- */
    {
      type: 'choice',
      speaker: 'ceo',
      prompt: { en: 'FINE. WHAT DO I DO?' },
      options: [
        { grade: 'trap', text: { en: 'Cut the price to $64 for everyone, starting next month.' } },
        { grade: 'ok', text: { en: 'Launch a $45 off-peak plan that all members can join.' } },
        {
          grade: 'best',
          text: { en: 'Test a cheaper plan only for members who try to cancel.' },
          reply: { speaker: 'partner', text: { en: 'A leaver on a $45 plan still\nearns us $35. Not $0.' } },
        },
      ],
      review: {
        title: { en: 'The recommendation' },
        why: { en: 'Offer a $45 off-peak plan only to members who try to cancel: each one saved earns $35 a month instead of $0, and 9,000 regulars keep paying $80. Open to all, regulars would switch to it too.' },
      },
    },
    {
      type: 'ending',
      speaker: 'ceo',
      reactions: {
        best: { en: "So I DON'T cut prices?\nKid, you saved me a fortune." },
        ok: { en: 'Off-peak for everyone? Hmm.\nMy regulars LOVE a deal.' },
        trap: { text: { en: 'Great! 12,000 people get\na discount! EVERYONE WINS!' }, react: { role: 'partner', kind: 'sweat' } },
      },
    },
  ],
});
