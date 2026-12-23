/* WORLD: M&A — locked for now ("Coming soon"). Same structure as consulting.js.
   XP thresholds and bonuses are placeholders until its cases exist. */
BH.registerWorld({
  id: 'ma',
  name: { en: 'M&A' },
  company: 'ma',
  accent: '#b89cff', // violet
  locked: true,
  caseCount: 5,
  cases: [],
  ladder: [
    { title: { en: 'Intern' }, xp: 0, bonus: 0 },
    { title: { en: 'Analyst' }, xp: 500, bonus: 5000 },
    { title: { en: 'Associate' }, xp: 1150, bonus: 15000 },
    { title: { en: 'VP' }, xp: 1900, bonus: 40000 },
    { title: { en: 'Managing Director' }, xp: 2700, bonus: 100000 },
  ],
});
