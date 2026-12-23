/* =====================================================================
   RULES — scoring for every case. A case can override any of these
   with its own "rules" field.
   ===================================================================== */
BH.rules = {
  // Points per decision. Each decision is worth up to 250:
  // best 200 + up to 50 for speed. A case with 4 decisions = 1,000.
  points: { best: 200, ok: 80, trap: 0 },

  // Speed bonus (not given on a trap): full points if you answer within
  // "fullUntil" seconds after the options appear, then down to 0 at "zeroAt".
  speedBonus: { max: 50, fullUntil: 10, zeroAt: 30 },

  // Traps give a strike. This many strikes = fired on the spot.
  strikesToFire: 2,

  // The client's last line depends on your case score (first match from the top).
  verdicts: [
    { id: 'great', min: 750 },
    { id: 'fine', min: 400 },
    { id: 'poor', min: 0 },
  ],

  // What your character wears on the final card (data/art/sprites.js).
  props: { promoted: 'prop-shades', fired: 'prop-box' },

  // Below this distance to the next rank, the final screen says "So close!".
  soCloseXp: 100,
};
