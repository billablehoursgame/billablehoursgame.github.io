/* =====================================================================
   AUDIT CASE 1: Sole Survivor Sneakers — the stock count. Pure data.
   Source: Casos audit/audit-01-inventario.md (+ PROPUESTA_DIFICULTAD.md)
   One idea: an auditor doesn't trust the system, they test it in the right
   direction. And missing stock is valued at what it cost, not what it sells for.
   Same structure as the Consulting cases (see consulting-bean-and-gone.js).
   New scene type here: "spot" = spot the error (see engine/scenes.js).
   ===================================================================== */
BH.registerCase({
  id: 'audit-sole-survivor',
  world: 'audit',
  client: 'soleSurvivor',
  // Opens on launch day (launchDate is in config.js).
  releaseDay: 0,
  // Training case: labelled TRAINING in the case list.
  training: true,
  cast: { player: 'player', partner: 'partner2', boss: 'boss1' },

  title: { en: '{client}' },
  brief: { en: 'The system says 10,000\npairs. Nobody counted.' },

  locations: {
    office: { label: { en: '{company} · FL 22' }, art: 'office', cast: ['player', 'partner'] },
    site: { label: { en: 'BROOKLYN · WAREHOUSE OFFICE' }, art: 'meeting', cast: ['partner', 'player', 'boss'] },
  },

  // Max 3 boxes.
  intro: [
    { type: 'dialog', location: 'office', text: { en: 'Day 1 at {company}.\nYour desk is a folding chair.' } },
    { type: 'dialog', speaker: 'partner', text: { en: '{client}.\nYear-end stock count. Go.' } },
    { type: 'dialog', location: 'site', speaker: 'boss', text: { en: "Count? The system's never\nwrong, kid." } },
  ],

  scenes: [
    /* ---------- DECISION 1: which way to test ---------- */
    {
      type: 'choice',
      speaker: 'boss',
      prompt: { en: 'No need to count. Just copy\nthe number from the system.' },
      options: [
        { grade: 'trap', text: { en: "Rely on the system: it passed last year's audit." } },
        { grade: 'ok', text: { en: 'Pick pairs on the shelves and find them in the system.' } },
        { grade: 'best', text: { en: 'Pick pairs in the system and find them on the shelves.' } },
      ],
      feedback: { speaker: 'partner', text: { en: "The risk: pairs in the system\nthat aren't really there." } },
      review: {
        title: { en: 'Which way to test' },
        why: { en: "The danger is a system that shows pairs that don't exist. So you start from the system's list and go find each pair on the shelf. Going from shelf to system checks the opposite (that nothing is missing from the list). And last year's audit says nothing about this year." },
      },
    },
    { type: 'dialog', text: { en: 'Two hours and a lot of\nshoe boxes later...' } },

    /* ---------- DECISION 2: SPOT THE ERROR ---------- */
    {
      type: 'spot',
      speaker: 'partner',
      title: { en: 'STOCK COUNT SHEET (PAIRS)' },
      columns: ['Model', 'System', 'Counted'],
      rows: [
        ['Air Runner', '3,000', '3,000'],
        { cells: ['Court Classic', '2,000', '1,200'], grade: 'best' },
        ['Trail King', '2,500', '2,500'],
        ['Street Low', '1,500', '1,500'],
        { cells: ['Kids Mini', '1,000', '1,020'], grade: 'ok' },
      ],
      prompt: { en: 'Spot the error.' },
      feedback: { speaker: 'partner', text: { en: '800 pairs of Court Classic\nare missing. Tick.' } },
      review: {
        title: { en: 'The count' },
        why: { en: "Court Classic: the system says 2,000 but only 1,200 are on the shelves. 800 pairs are missing. Kids Mini has 20 pairs too many: worth asking about, but extra pairs don't make the stock look bigger than it really is." },
      },
    },
    { type: 'dialog', speaker: 'boss', text: { en: '800? Must be a counting\nmistake. Count again!' } },
    { type: 'dialog', speaker: 'partner', text: { en: 'We did. Twice.\nSame 800 pairs missing.' } },
    { type: 'dialog', speaker: 'boss', text: { en: 'The 20 extra Kids Mini? A\ncustomer bought them already.' } },

    /* ---------- DECISION 3: how much to adjust ---------- */
    {
      type: 'table',
      title: { en: 'THE STOCK GAP' },
      columns: ['', ''],
      rows: [
        ['Court Classic missing', '800 pairs'],
        ['Kids Mini extra (sold)', '20 pairs'],
        ['Cost of one pair', '$50'],
        ['Price in store', '$120'],
        { cells: ['Inventory goes down', '???'], style: 'total' },
      ],
      speaker: 'partner',
      caption: { en: 'Now put a number on it.' },
    },
    {
      type: 'choice',
      speaker: 'partner',
      prompt: { en: 'How much should their\ninventory go down?' },
      options: [
        { grade: 'trap', text: '$96,000' },
        { grade: 'ok', text: '$39,000' },
        { grade: 'best', text: '$40,000' },
      ],
      feedback: { speaker: 'partner', text: { en: "Stock is valued at cost.\nSold pairs aren't theirs." } },
      review: {
        title: { en: 'Valuing the gap' },
        why: { en: "800 missing pairs × $50 cost = $40,000. Stock is valued at what it cost, not at the $120 store price ($96,000). The 20 extra Kids Mini already belong to a customer, so they can't fill the gap: taking them off ($39,000) is wrong." },
      },
    },

    /* ---------- DECISION 4: the conclusion ---------- */
    {
      type: 'choice',
      speaker: 'partner',
      prompt: { en: 'Wrap it up.\nWhat do we recommend?' },
      options: [
        { grade: 'trap', text: { en: 'Call the police: Vinnie stole the 800 pairs.' } },
        { grade: 'ok', text: { en: 'Wait for the insurance claim before adjusting anything.' } },
        { grade: 'best', text: { en: 'Propose a $40k adjustment; review warehouse access.' } },
      ],
      review: {
        title: { en: 'The conclusion' },
        why: { en: "The pairs disappeared this year, so the client must adjust now; any insurance money is a separate matter. We propose the adjustment and ask who can get into the warehouse, so it doesn't happen again. Accusing someone without proof isn't our job." },
      },
    },
    {
      type: 'ending',
      speaker: 'partner',
      reactions: {
        best: { en: 'Missing pairs: a number.\nMissing controls: a problem.' },
        ok: { en: 'The loss is this year,\ninsurance or not.' },
        trap: { speaker: 'boss', text: { en: "The POLICE?! Kid, I count\nshoes. I don't steal them." }, react: { role: 'partner', kind: 'stare' } },
      },
    },
  ],
});
