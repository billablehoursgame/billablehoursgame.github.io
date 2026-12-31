/* =====================================================================
   CONFIG — the ONLY place where names live.
   Change a name here and it changes everywhere in the game.
   Case texts use placeholders like {company}, {client}, {clientShort}, {ceo}, {partner}.
   ===================================================================== */
window.BH = window.BH || {};

BH.config = {
  gameTitle: 'BILLABLE HOURS',
  shareUrl: 'https://billablehoursgame.com/',

  // Launch day (YYYY-MM-DD). Each case says on which day after it it opens
  // (releaseDay: 0 = launch day, 1 = the day after...). Launch-day cases are
  // open from 00:00; the rest open at releaseHour (24 h clock), in the
  // player's own time zone.
  launchDate: '2026-12-28',
  releaseHour: 7,

  // Visits and events (case started/finished, fired, promoted) are counted
  // with GoatCounter: https://billablehoursgame.goatcounter.com
  // (engine/vendor/goatcounter.js; it never counts when opened from the computer).
  stats: 'https://billablehoursgame.goatcounter.com/count',

  // One invented firm per world (key = world id in data/worlds/)
  companies: {
    consulting: 'Oakridge & Vale',
    audit: 'Footnote & Finch',
    ib: 'Leverage & Lane',
    ma: 'Brennan Stoll',
  },

  // Clients (key used by each case file).
  // name = full name ({client}), short = after the first mention ({clientShort}).
  clients: {
    beanAndGone: { name: 'Brew & Broke Coffee', short: 'Brew & Broke' },
    gainsLosses: { name: 'Gains & Losses Fitness', short: 'Gains & Losses' },
    bullAndBao: { name: 'Bull & Bao', short: 'Bull & Bao' },
    pressRelease: { name: 'Press Release Cleaners', short: 'Press Release' },
    kaleStreet: { name: 'Kale Street', short: 'Kale Street' },
    bearMarket: { name: 'Bear Market Bakery', short: 'Bear Market' },
    // Audit
    soleSurvivor: { name: 'Sole Survivor Sneakers', short: 'Sole Survivor' },
    plugPray: { name: 'Plug & Pray Electronics', short: 'Plug & Pray' },
    proofPositive: { name: 'Proof Positive Bakeries', short: 'Proof Positive' },
    brakeEven: { name: 'Brake Even Trucking', short: 'Brake Even' },
    saddleDebt: { name: 'Saddle Debt Cycling', short: 'Saddle Debt' },
    boltsBlue: { name: 'Bolts From The Blue Supply', short: 'Bolts From The Blue' },
  },

  // Characters (key used by each case file's "cast").
  // "sprite" = which drawing to use (data/art/sprites.js).
  characters: {
    // The player picks their own name and look (badge screen).
    // This name is only used if they leave it empty; "avatar" is built by engine/avatar.js.
    player: { name: 'Intern', title: { en: 'Intern' }, sprite: 'avatar' },
    partner1: { name: 'Marcus', title: { en: 'Partner' }, sprite: 'partner1' },
    ceo1: { name: 'Dana Russo', title: { en: 'CEO' }, sprite: 'ceo1' },
    ceo2: { name: 'Tony Reyes', title: { en: 'CEO' }, sprite: 'ceo2' },
    ceo3: { name: 'Mei Lin', title: { en: 'CEO' }, sprite: 'ceo3' },
    owner1: { name: 'Sal Moretti', title: { en: 'Owner' }, sprite: 'owner1' },
    founder1: { name: 'Jordan Blake', title: { en: 'Founder' }, sprite: 'founder1' },
    owner2: { name: 'Gloria Fenwick', title: { en: 'Owner' }, sprite: 'owner2' },
    // Audit
    partner2: { name: 'Ruth Kessler', title: { en: 'Partner' }, sprite: 'partner2' },
    boss1: { name: 'Vinnie', title: { en: 'Warehouse Boss' }, sprite: 'boss1' },
    cfo1: { name: 'Karen Cho', title: { en: 'CFO' }, sprite: 'cfo1' },
    acct1: { name: 'Lou Fenwick', title: { en: 'Accountant' }, sprite: 'acct1' },
    ceo4: { name: 'Ray Donnelly', title: { en: 'CEO' }, sprite: 'ceo4' },
    founder2: { name: 'Chloe Park', title: { en: 'Founder' }, sprite: 'founder2' },
    cfo2: { name: 'Doug Brenner', title: { en: 'CFO' }, sprite: 'cfo2' },
  },
};
