/* =====================================================================
   WORLD: Consulting
   - company: key in config.js companies (the firm's name lives there)
   - accent: the world's color (answers, frames, tables, final card)
   - caseCount: how many cases this world will have. Playing all of them
     shows "WORLD COMPLETED".
   - cases: case ids in play order (files in data/cases/). Add new ones here.
   - ladder: career ranks. xp = total XP needed, bonus = $ paid on promotion.
     XP = the sum of your scores in all the cases of this world.
   ===================================================================== */
BH.registerWorld({
  id: 'consulting',
  name: { en: 'Consulting' },
  company: 'consulting',
  accent: '#9fdcaf', // soft green
  boss: 'partner1', // the partner on the world card (data/art/sprites.js)
  locked: false,
  caseCount: 6,
  cases: ['consulting-bean-and-gone', 'consulting-gains-losses', 'consulting-bull-and-bao', 'consulting-press-release', 'consulting-kale-street', 'consulting-bear-market'],
  ladder: [
    { title: { en: 'Intern' }, xp: 0, bonus: 0 },
    { title: { en: 'Analyst' }, xp: 500, bonus: 5000 },
    { title: { en: 'Associate' }, xp: 1150, bonus: 15000 },
    { title: { en: 'Manager' }, xp: 1900, bonus: 40000 },
    { title: { en: 'Partner' }, xp: 2700, bonus: 100000 },
  ],
});
