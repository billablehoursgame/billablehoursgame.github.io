/* Interface texts (menus, buttons, labels). Case dialogue lives in each case file.
   To add Spanish later: create texts/es.js with the same keys. */
BH.texts = BH.texts || {};

BH.texts.en = {
  taglineTop: 'INTERN SIMULATOR',
  taglineBottom: 'NEW YORK • CARPET FROM 2003',
  pressStart: 'PRESS START',
  bank: 'BANK {money}',
  copyright: '© 2026 BILLABLE HOURS',
  soundOn: 'SOUND: ON',
  soundOff: 'SOUND: OFF',
  crtOn: 'CRT: ON',
  crtOff: 'CRT: OFF',
  editBadge: 'EDIT BADGE',

  // Badge screen (name + avatar)
  badgeTitle: 'NEW HIRE FORM',
  badgeTitleEdit: 'YOUR BADGE',
  badgeHeader: 'STAFF ID',
  badgeName: 'NAME',
  badgeRole: 'TITLE',
  badgeIssued: 'ISSUED',
  badgeIssuedYear: '2003',
  namePlaceholder: 'TYPE YOUR NAME',
  pickIntern: 'PICK YOUR INTERN',
  done: 'DONE >',
  // Optional badge, shown after your first case
  badgeTitleSave: 'SAVE YOUR PROGRESS',
  badgeAsk: "What's your name?",
  save: 'SAVE >',
  skip: 'SKIP',

  chooseWorld: 'CHOOSE YOUR WORLD',
  comingSoon: 'COMING SOON',
  back: '<',
  play: 'PLAY >',

  // XP bar and career
  nextStep: 'NEXT STEP: {rank}',
  topRank: 'TOP RANK: {rank}',
  xpOf: '{xp} / {target} XP',
  xpTotal: '{xp} XP',
  rankXp: '{rank} · {xp} XP',
  soClose: "So close! You're {n} XP from {rank}.",
  xpFrom: "You're {n} XP from {rank}.",
  comeBack: 'More work is on its way.',
  newCaseIn: 'NEW CASE IN {time}',
  caseReady: 'CASE {n} READY',
  playCase: '▶ PLAY CASE {n}',
  upToXp: 'UP TO +{xp} XP',
  reviewCases: 'REVIEW YOUR CASES',
  moreSoonShort: 'MORE CASES SOON',
  casesLink: 'CASES ›',
  nextReady: 'Your next case is ready.',
  moreSoon: 'New cases coming soon.',
  worldCompleted: 'ALL CAUGHT UP · MORE SOON',
  firedInfo: 'Fired = 0 XP for this case.\nYou keep your rank, XP and bank.',
  and: '{a} and {b}',

  // Case list
  caseN: 'CASE {n}',
  caseTraining: 'CASE {n} · TRAINING',
  trainingNote: 'Warm-up. It gets harder from case 2.',
  scoreOf: '{score}/{max}',
  firedTag: 'FIRED',
  finishPrev: 'FINISH CASE {n} FIRST',
  review: 'REVIEW',

  // In the case
  pts: 'PTS {n}',
  tapLine: 'TAP THE LINE ON THE SHEET',
  speed: 'SPEED +{n}',
  grade_best: 'GREAT CALL +{pts}',
  grade_ok: 'OKAY +{pts}',
  grade_trap: 'STRIKE!',
  fast: 'FAST +{pts}',

  // Final screen
  verdict_great: 'NAILED IT',
  verdict_fine: 'NOT BAD',
  verdict_poor: 'ROUGH DAY',
  fired: "YOU'RE FIRED",
  firedStrikes: 'Two strikes.\nSecurity will walk you out.',
  strikes: 'STRIKES',
  lesson: 'LESSON',
  canYouBeatMe: 'CAN YOU BEAT ME?',
  share: 'SHARE',
  copied: 'COPIED!',
  shareFail: 'COPY FAILED',
  reviewAnswers: 'REVIEW ANSWERS',
  reviewMistakes: 'SEE MISTAKES ({n})',
  reviewMistake: 'SEE YOUR MISTAKE',
  bestCalls: 'BEST CALLS: {n} OF {total}',
  continue: 'CONTINUE >',

  // Promotion screen
  promotedTo: 'PROMOTED TO',
  bonusLine: 'BONUS +{money}',

  // Review screen
  reviewTitle: 'YOUR ANSWERS',
  decisionN: 'DECISION {n}',
  youChose: 'YOU',
  bestAnswer: 'BEST',
  notReached: 'Not reached. You were fired.',

  // Text copied by the Share button. {url} is the game link (config.js).
  share_case: 'I scored {score}/{max} on my case at {company} 💼 {rank}, {xp} XP. Can you beat me?',
  share_fired: "Got fired from {company} 📦 {score}/{max}. Can you beat me?",
  shareFooter: '{game} → {url}',
};
