/* =====================================================================
   AUDIT CASE 3: Proof Positive Bakeries — a deal with the CEO's brother.
   Source: Casos audit/audit-03-parte-vinculada.md (+ PROPUESTA_DIFICULTAD.md)
   One idea: doing business with the bosses' family (a "related party")
   isn't illegal, but the auditor must find it and make sure readers of the
   accounts are told. Auditors report; they don't run the company.
   ===================================================================== */
BH.registerCase({
  id: 'audit-proof-positive',
  world: 'audit',
  client: 'proofPositive',
  // Opens on launch day + 4 (launchDate is in config.js).
  releaseDay: 2,
  cast: { player: 'player', partner: 'partner2', acct: 'acct1' },

  title: { en: '{client}' },
  brief: { en: 'Bakeries. A routine audit.\nOr is it?' },

  locations: {
    office: { label: { en: '{company} · FL 22' }, art: 'office', cast: ['player', 'partner'] },
    meeting: { label: { en: 'MANHATTAN · BACK OFFICE' }, art: 'meeting', cast: ['partner', 'player', 'acct'] },
  },

  // Max 3 boxes.
  intro: [
    { type: 'dialog', location: 'office', text: { en: 'Day 3. New client:\n{client}.' } },
    { type: 'dialog', speaker: 'partner', text: { en: 'Routine audit.\nCheck the big contracts.' } },
    { type: 'dialog', location: 'meeting', speaker: 'acct', text: { en: "Everything's in order.\nNothing to see. Really." } },
  ],

  scenes: [
    /* ---------- DECISION 1: where to start ---------- */
    {
      type: 'choice',
      speaker: 'acct',
      prompt: { en: 'Biggest contract: the\nwarehouse. Same rent as ever.' },
      options: [
        { grade: 'trap', text: { en: 'Same rent as last year, nothing changed: no risk here.' } },
        { grade: 'ok', text: { en: 'Get three market quotes for similar warehouses nearby.' } },
        { grade: 'best', text: { en: 'Check the landlord against the related-parties list.' } },
      ],
      feedback: { speaker: 'partner', text: { en: "'Same as last year' can\nmean 'wrong for two years'." } },
      review: {
        title: { en: 'Where to start' },
        why: { en: "'Same as last year' proves nothing: it may have been wrong both years. In a big contract, first ask who is on the other side. If it's someone close to the bosses (a 'related party'), the price may not be fair. Market quotes help later, but they don't tell you why." },
      },
    },
    { type: 'dialog', speaker: 'acct', text: { en: "The landlord? Uh... here's\nthe lease." } },

    /* ---------- DECISION 2: SPOT THE ERROR ---------- */
    {
      type: 'spot',
      speaker: 'partner',
      title: { en: 'WAREHOUSE LEASE' },
      columns: ['Clause', 'Detail'],
      rows: [
        ['Tenant', '{clientShort}'],
        ['Landlord', 'PB Holdings LLC'],
        { cells: ["Landlord's owner", 'Paul Bianchi'], grade: 'best' },
        { cells: ['Rent', '$20,000/month'], grade: 'ok' },
        ['Rent increase', '3% a year'],
        ['Signed by', 'Peter Bianchi, CEO'],
      ],
      prompt: { en: 'Read it like an auditor.\nSpot the problem.' },
      feedback: { speaker: 'partner', text: { en: 'Paul Bianchi. Peter Bianchi.\nSame name. Coincidence?' } },
      review: {
        title: { en: 'The lease' },
        why: { en: "The company that owns the warehouse belongs to Paul Bianchi, and the lease was signed by the CEO, Peter Bianchi: his brother. A deal with the bosses' family is a 'related party' deal. The rent looks high, but the owner line is what explains it. A 3% yearly increase is normal." },
      },
    },
    { type: 'dialog', speaker: 'acct', text: { en: "...Paul is Peter's brother.\nIt's a family thing." } },
    { type: 'dialog', speaker: 'partner', text: { en: "The CEO's brother is the\nlandlord: a related party." } },

    /* ---------- DECISION 3: what readers must be told ---------- */
    {
      type: 'table',
      title: { en: 'RENT VS SIMILAR WAREHOUSES' },
      columns: ['', 'Month', 'Year'],
      rows: [
        ['They pay', '$20,000', '$240,000'],
        ['3 similar, same area', '~$10,000', '~$120,000'],
        { cells: ['Above the market', '~$10,000', '~$120,000'], style: 'hl' },
      ],
      speaker: 'partner',
      caption: { en: 'Same size, same area.\nHalf the price.' },
    },
    {
      type: 'choice',
      speaker: 'partner',
      prompt: { en: 'Not illegal. But what must\nthe accounts tell readers?' },
      options: [
        { grade: 'trap', text: { en: 'Nothing at all: rent is a normal business cost.' } },
        { grade: 'ok', text: { en: 'Only that the rent is above the market price.' } },
        { grade: 'best', text: { en: 'The relationship, the $240k paid, and the terms.' } },
      ],
      feedback: { speaker: 'partner', text: { en: 'If money goes to family,\nreaders must be told.' } },
      review: {
        title: { en: 'What readers must be told' },
        why: { en: "When a company does business with the bosses' family, anyone reading the accounts must be told who the relative is, how much was paid ($240k a year) and on what terms. Saying only that the rent is high hides who gets the money. Rent being a normal cost doesn't matter: what matters is who receives it." },
      },
    },

    /* ---------- DECISION 4: the conclusion ---------- */
    {
      type: 'choice',
      speaker: 'acct',
      prompt: { en: 'So... what happens now?' },
      options: [
        { grade: 'trap', text: { en: 'Resign from the audit at once: the CEO is hiding things.' } },
        { grade: 'ok', text: { en: 'Ask the CEO to cut the rent down to the market price.' } },
        { grade: 'best', text: { en: 'Ask them to disclose it. Flag $120k/year above market.' } },
      ],
      review: {
        title: { en: 'The conclusion' },
        why: { en: "We ask them to disclose the deal, and we point out that they pay about $120k a year more than for similar warehouses. Setting the rent is the bosses' decision, not ours. And a family deal, once disclosed, is no reason to walk away from the audit." },
      },
    },
    {
      type: 'ending',
      speaker: 'partner',
      reactions: {
        best: { en: "We don't run their business.\nWe make sure people see it." },
        ok: { en: 'Lower the rent? Not our job.\nOur job: make them disclose.' },
        trap: { speaker: 'acct', text: { en: "You're... leaving? Oh no.\nWhat a shame. Bye!" }, react: { role: 'partner', kind: 'stare' } },
      },
    },
  ],
});
