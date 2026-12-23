/* WORLD: Audit — same structure as consulting.js (see the notes there).
   Same XP thresholds and bonuses as Consulting; each world has its own XP.
   Its cases use the "spot the error" scene (engine/scenes.js). */
BH.registerWorld({
  id: 'audit',
  name: { en: 'Audit' },
  company: 'audit',
  accent: '#7ab8ff', // steel blue
  locked: false,
  caseCount: 5,
  cases: ['audit-sole-survivor', 'audit-plug-pray', 'audit-proof-positive', 'audit-brake-even', 'audit-saddle-debt'],
  ladder: [
    { title: { en: 'Intern' }, xp: 0, bonus: 0 },
    { title: { en: 'Junior' }, xp: 500, bonus: 5000 },
    { title: { en: 'Senior' }, xp: 1150, bonus: 15000 },
    { title: { en: 'Manager' }, xp: 1900, bonus: 40000 },
    { title: { en: 'Partner' }, xp: 2700, bonus: 100000 },
  ],
});
