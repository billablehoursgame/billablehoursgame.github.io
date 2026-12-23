/* =====================================================================
   CASE 3: Bull & Bao (Consulting) — entering a new market. Pure data.
   Source: Casos consulting/consulting-03-entrada-mercado.md
   One idea: "1% of a huge market" means nothing. Size the market that
   matters, and compare with what you have actually achieved.
   Same structure as consulting-bean-and-gone.js (see the notes there).
   ===================================================================== */
BH.registerCase({
  id: 'consulting-bull-and-bao',
  world: 'consulting',
  client: 'bullAndBao',
  // Opens on launch day + 4 (launchDate is in config.js).
  releaseDay: 1,
  cast: { player: 'player', partner: 'partner1', ceo: 'ceo3' },

  title: { en: '{client}' },
  brief: { en: '15 dumpling spots. The CEO\nwants 5 more in Miami.' },

  locations: {
    office: { label: { en: '{company} · FL 31' }, art: 'office', cast: ['player', 'partner'] },
    meeting: { label: { en: 'MEETING ROOM 31A' }, art: 'meeting', cast: ['partner', 'player', 'ceo'] },
  },

  // Max 3 boxes.
  intro: [
    { type: 'dialog', location: 'office', text: { en: 'Day 3. New client:\n{client}.' } },
    { type: 'dialog', speaker: 'partner', text: { en: '15 spots in NYC. The CEO\nwants 5 in Miami. At once.' } },
    { type: 'dialog', location: 'meeting', speaker: 'ceo', text: { en: 'Half of NYC moved to Miami.\nThey miss our dumplings!' } },
  ],

  scenes: [
    /* ---------- DECISION 1: the CEO's 1% ---------- */
    { type: 'dialog', speaker: 'ceo', text: { en: "Miami's restaurant market:\n$10 billion a year!" } },
    {
      type: 'choice',
      speaker: 'ceo',
      prompt: { en: "We get just 1%.\nThat's $100 million!" },
      options: [
        { grade: 'trap', text: { en: "1% sounds very conservative. Let's go for it." } },
        { grade: 'best', text: { en: "Size only our market: people who eat fast Asian food." } },
        { grade: 'ok', text: { en: "Let's survey Miami people first: do they like dumplings?" } },
      ],
      feedback: { speaker: 'partner', text: { en: "The most dangerous sentence\nin business: 'just 1%'." } },
      review: {
        title: { en: "Mei's $100 million" },
        why: { en: "'1% of a huge market' says nothing about whether people will buy from you. Size only the market you can serve. A survey helps less than you think: everyone 'likes' dumplings in a survey." },
      },
    },

    /* ---------- DECISION 2: size the market ---------- */
    {
      type: 'table',
      title: { en: 'MIAMI STUDY (CLIENT DATA)' },
      columns: ['', ''],
      rows: [
        ['Miami-Dade residents', '2.7M'],
        ['Eat fast Asian food', '10%'],
        ['Visits a year, each', '12'],
        ['Average ticket', '$15'],
        { cells: ['Our market', '???'], style: 'total' },
      ],
      speaker: 'partner',
      caption: { en: '10% eat it about once a\nmonth. Build from there.' },
    },
    {
      type: 'choice',
      speaker: 'partner',
      prompt: { en: 'How big is the market\nthat matters to us?' },
      options: [
        { grade: 'trap', text: '$100M' },
        { grade: 'ok', text: '$4.05M' },
        { grade: 'best', text: '$48.6M' },
      ],
      feedback: { speaker: 'partner', text: { en: 'People × % who care ×\nvisits × ticket. Bottom up.' } },
      review: {
        title: { en: 'Sizing the market' },
        why: { en: "2.7M people × 10% = 270,000 people × 12 visits × $15 = $48.6M a year. $4.05M forgets that each one comes 12 times a year. $100M is just Mei's '1% of everything'." },
      },
    },

    /* ---------- DECISION 3: are 5 restaurants realistic? ---------- */
    {
      type: 'table',
      title: { en: 'WHAT 5 RESTAURANTS NEED' },
      columns: ['', ''],
      rows: [
        ['Sales needed, per store', '$1.2M'],
        ['5 stores', '$6M'],
        ['Our market in Miami', '$48.6M'],
        { cells: ['Share we would need', '12%'], style: 'hl' },
        ['Our NYC share (8 years)', '~4%'],
      ],
      speaker: 'partner',
      caption: { en: 'Each store needs $1.2M a\nyear just to cover costs.' },
    },
    {
      type: 'choice',
      speaker: 'ceo',
      prompt: { en: 'So? Five restaurants!\nWe can do it, right?' },
      options: [
        { grade: 'trap', text: { en: 'Sure. The market is $48.6M and we only need $6M.' } },
        { grade: 'ok', text: { en: 'Probably, with a big marketing launch in Miami.' } },
        { grade: 'best', text: { en: "We'd need 12% of our market. In NY we have ~4%." } },
      ],
      feedback: { speaker: 'partner', text: { en: 'Check your real track record,\nnot what sounds small.' } },
      review: {
        title: { en: 'Are 5 restaurants realistic?' },
        why: { en: '5 × $1.2M = $6M, which is 12% of a $48.6M market. In New York, after 8 years, 15 stores sell ~$19M of a ~$450M market: ~4%. At 4%, Miami is worth about $1.9M: one restaurant, maybe two in time. Never five.' },
      },
    },

    /* ---------- DECISION 4: the recommendation ---------- */
    {
      type: 'choice',
      speaker: 'ceo',
      prompt: { en: "Fine. What's the plan?" },
      options: [
        { grade: 'trap', text: { en: 'Open all 5 at once. Signing 5 leases gets 20% off rent.' } },
        { grade: 'ok', text: { en: 'Forget Miami. Stay in New York and grow there.' } },
        { grade: 'best', text: { en: 'Open 1 test restaurant. Expand only if it hits $1.2M.' } },
      ],
      review: {
        title: { en: 'The recommendation' },
        why: { en: "One test restaurant shows whether Miami buys dumplings before betting on five. Cheaper rent is no help if there aren't customers to fill 5 places. Staying home gives up a market worth ~$1.9M to us." },
      },
    },
    {
      type: 'ending',
      speaker: 'ceo',
      reactions: {
        best: { en: "One store... fine. It'll be\nFlorida's best dumpling spot." },
        ok: { en: 'Stay home? Miami is CALLING.\nBut... okay. For now.' },
        trap: { speaker: 'partner', text: { en: 'Five restaurants. Twelve\npercent. Good luck with that.' } },
      },
    },
  ],
});
