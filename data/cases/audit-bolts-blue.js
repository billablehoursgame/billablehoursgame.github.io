/* =====================================================================
   AUDIT CASE 6: Bolts From The Blue Supply — customers who won't pay.
   Source: Casos Audit/audit-06-cobros-dudosos.md
   One idea: a customer confirming a debt proves it exists, not that it
   will be paid. What won't be collected comes off receivables.
   The spot the error: the oldest balance (Harbor) was paid in January;
   the real problem is Kowalczyk, late AND $0 paid since.
   ===================================================================== */
BH.registerCase({
  id: 'audit-bolts-blue',
  world: 'audit',
  client: 'boltsBlue',
  // Opens on launch day + 8 (launchDate is in config.js): January 5.
  releaseDay: 8,
  cast: { player: 'player', partner: 'partner2', cfo: 'cfo2' },

  title: { en: '{client}' },
  brief: { en: 'Customers owe $2M. All\nconfirmed in writing.' },

  locations: {
    office: { label: { en: '{company} · FL 22' }, art: 'office', cast: ['player', 'partner'] },
    meeting: { label: { en: 'NEW JERSEY · WAREHOUSE' }, art: 'meeting', cast: ['partner', 'player', 'cfo'] },
  },

  // Max 3 boxes.
  intro: [
    { type: 'dialog', location: 'office', text: { en: 'Day 6. New client:\n{client}.' } },
    { type: 'dialog', speaker: 'partner', text: { en: 'Hardware for builders. They\nsay customers owe $2M.' } },
    { type: 'dialog', location: 'meeting', speaker: 'cfo', text: { en: 'Every customer confirmed\ntheir balance. In writing.' } },
  ],

  scenes: [
    /* ---------- DECISION 1: confirmed is confirmed? ---------- */
    {
      type: 'choice',
      speaker: 'cfo',
      prompt: { en: 'All confirmed. $2 million,\ndone. Can we move on?' },
      options: [
        { grade: 'trap', text: { en: 'Good. Written confirmations are strong evidence.' } },
        { grade: 'ok', text: { en: "Let's confirm a few more customers by phone." } },
        { grade: 'best', text: { en: "Let's check which customers have paid since." } },
      ],
      feedback: { speaker: 'partner', text: { en: "Confirmed proves the debt\nexists. Not that they'll pay." } },
      review: {
        title: { en: "Doug's confirmations" },
        why: { en: "A customer confirming its balance proves the debt exists, not that it will be paid. The best evidence of that is what customers paid after year end. More confirmations, by letter or by phone, only prove the same thing again." },
      },
    },

    /* ---------- DECISION 2: SPOT THE ERROR ---------- */
    {
      type: 'spot',
      speaker: 'partner',
      title: { en: 'OWED AT DEC 31' },
      columns: ['Customer', 'Owed', 'Days late', 'Paid Jan'],
      rows: [
        ['Ridgeline Roofing', '$250k', '0', '$250k'],
        ['Harbor Plumbing', '$150k', '150', '$150k'],
        { cells: ['Kowalczyk Builders', '$300k', '90', '$0'], grade: 'best' },
        { cells: ['Summit Electric', '$200k', '45', '$100k'], grade: 'ok' },
        ['40 others', '$1.1M', '<60', '$900k'],
      ],
      prompt: { en: 'Which balance worries you?' },
      feedback: { speaker: 'partner', text: { en: "Late isn't the problem. Not\npaying is. Kowalczyk: $0." } },
      review: {
        title: { en: "The customer who won't pay" },
        why: { en: "Kowalczyk is 90 days late and paid nothing in January. Harbor is the oldest (150 days), yes, but they paid it all in January, so there's no problem. Summit paid half: worth watching, but not the big risk." },
      },
    },

    /* ---------- DECISION 3: how much comes off? ---------- */
    { type: 'dialog', speaker: 'partner', text: { en: 'Kowalczyk went bankrupt\nin November.' } },
    {
      type: 'table',
      title: { en: 'KOWALCZYK BUILDERS' },
      columns: ['', ''],
      rows: [
        ['Owed at Dec 31', '$300k'],
        ['Creditors get back', '20 cents per $1'],
        { cells: ['Receivables go down by', '???'], style: 'total' },
      ],
      speaker: 'partner',
      caption: { en: 'Creditors expect 20 cents\nper dollar.' },
    },
    {
      type: 'choice',
      speaker: 'partner',
      prompt: { en: 'How much should receivables\ngo down?' },
      answer: '$240k', // replaces "???" in the table: 80% of $300k
      options: [
        { grade: 'trap', text: '$60,000' },
        { grade: 'ok', text: '$300,000' },
        { grade: 'best', text: '$240,000' },
      ],
      feedback: { speaker: 'partner', text: { en: "They'll recover $60k. The\nother $240k is gone." } },
      review: {
        title: { en: 'How much comes off' },
        why: { en: "20 cents per dollar of $300k = $60k will come back. The other 80%, $240k, won't: receivables go down by $240k and profit falls from $1.0M to $760k. $60k is what they'll recover, not what's lost; $300k forgets that $60k." },
      },
    },

    /* ---------- DECISION 4: the conclusion ---------- */
    {
      type: 'choice',
      speaker: 'cfo',
      prompt: { en: 'Come on. Confirmed is\nconfirmed, right?' },
      options: [
        { grade: 'trap', text: { en: 'No adjustment: Kowalczyk confirmed the full $300k.' } },
        { grade: 'ok', text: { en: 'Write off the full $300k.' } },
        { grade: 'best', text: { en: 'Reduce what customers owe by $240k.' } },
      ],
      review: {
        title: { en: 'The conclusion' },
        why: { en: "Receivables must show only what will really be collected: $2.0M minus $240k. Kowalczyk's confirmation proves it owes $300k, not that it can pay. Writing off all $300k goes too far: about $60k will still come back." },
      },
    },
    {
      type: 'ending',
      speaker: 'partner',
      reactions: {
        best: { en: "A bankrupt customer's debt\nisn't an asset. It's a hope." },
        ok: { en: "They'll get $60k back. Don't\nwrite off what will be paid." },
        trap: { speaker: 'cfo', text: { en: 'See? Confirmed is\nconfirmed.' }, react: { role: 'partner', kind: 'stare' } },
      },
    },
  ],
});
