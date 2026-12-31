/* =====================================================================
   SPRITES — characters drawn as grids of letters. Each letter = a color.
   '.' = transparent. Shared colors are in BH.art.palette (engine/pixel.js);
   each sprite can override any letter in its own "palette".

   Two special letters the engine animates on its own:
     e = eyes   (closed when blinking)
     m = mouth  (opens while the character is talking)
   ===================================================================== */

// You: built from your choices by engine/avatar.js (parts in avatar-parts.js).

// The partner: grey hair, charcoal suit, navy tie. A bit taller.
BH.registerSprite('partner1', {
  palette: { h: '#b8bcb8', c: '#3a3f44', C: '#262a2e', t: '#1c2a4a' },
  rows: [
    '...hhhhhh...',
    '..hhhhhhhh..',
    '.hhhhhhhhhh.',
    '.hhsssssshh.',
    '..ssssssss..',
    '..ssessess..',
    '..sssmmsss..',
    '...ssssss...',
    '.....ss.....',
    '..ccwttwcc..',
    '.cccwttwccc.',
    '.ccccttcccc.',
    '.ccccttcccc.',
    '.ccccttcccc.',
    '.sccccccccs.',
    '..CCCCCCCC..',
    '..CCCCCCCC..',
    '..CCC..CCC..',
    '..CCC..CCC..',
    '..CCC..CCC..',
    '..CCC..CCC..',
    '..ooo..ooo..',
  ],
});

// The CEO: auburn bob, burgundy blazer, red lipstick.
BH.registerSprite('ceo1', {
  palette: { h: '#8a3418', b: '#6a2232', B: '#2e1a20', m: '#b8323c' },
  rows: [
    '...hhhhhh...',
    '..hhhhhhhh..',
    '.hhhhhhhhhh.',
    '.hhsssssshh.',
    '.hssssssssh.',
    '.hssessessh.',
    '.hsssmmsssh.',
    '.hhssssssh..',
    '.....ss.....',
    '..bbbwwbbb..',
    '.bbbbwwbbbb.',
    '.bbbbwwbbbb.',
    '.bbbbbbbbbb.',
    '.bbbbbbbbbb.',
    '.sbbbbbbbbs.',
    '..BBBBBBBB..',
    '..BBBBBBBB..',
    '..BBB..BBB..',
    '..BBB..BBB..',
    '..BBB..BBB..',
    '..oo....oo..',
  ],
});

// Tony (case 2): ex-trainer. Buzz cut, white headband, red tracksuit.
BH.registerSprite('ceo2', {
  palette: { h: '#1a1a1a', W: '#e8e8e8', r: '#b02828', g: '#20283a' },
  rows: [
    '...hhhhhh...',
    '..hhhhhhhh..',
    '..WWWWWWWW..',
    '..ssssssss..',
    '..ssessess..',
    '..ssssssss..',
    '..sssmmsss..',
    '...ssssss...',
    '....ssss....',
    '.rrrrWWrrrr.',
    'rrrrrWWrrrrr',
    'rrrrrWWrrrrr',
    'rrrrrWWrrrrr',
    'rrrrrrrrrrrr',
    's.rrrrrrrr.s',
    '..gggggggg..',
    '..gggggggg..',
    '..gWg..gWg..',
    '..gWg..gWg..',
    '..gWg..gWg..',
    '..ggg..ggg..',
    '..WWW..WWW..',
  ],
});

// Mei (case 3): founder. Black bob with bangs, mustard blazer.
BH.registerSprite('ceo3', {
  palette: { h: '#141414', y: '#d8a020' },
  rows: [
    '...hhhhhh...',
    '..hhhhhhhh..',
    '.hhhhhhhhhh.',
    '.hhhhhhhhhh.',
    '.hhsssssshh.',
    '.hssessessh.',
    '.hssssssssh.',
    '.hsssmmsssh.',
    '.hh.ssss.hh.',
    '.....ss.....',
    '..yyywwyyy..',
    '.yyyywwyyyy.',
    '.yyyywwyyyy.',
    '.yyyyyyyyyy.',
    '.syyyyyyyys.',
    '..BBBBBBBB..',
    '..BBBBBBBB..',
    '..BBB..BBB..',
    '..BBB..BBB..',
    '..BBB..BBB..',
    '..oo....oo..',
  ],
});

// Sal (case 4): old-school owner. Bald, grey sides, bushy brows,
// moustache, brown vest over a white shirt.
BH.registerSprite('owner1', {
  palette: { h: '#a8a8a8', H: '#5a5a5a', v: '#6a4a2a' },
  rows: [
    '...ssssss...',
    '..ssssssss..',
    '.hssssssssh.',
    '.hssssssssh.',
    '.hsHHssHHsh.',
    '.hssessessh.',
    '..ssssssss..',
    '..sHHHHHHs..',
    '..sssmmsss..',
    '...ssssss...',
    '....ssss....',
    '.vvvwwwwvvv.',
    'wvvvwwwwvvvw',
    'wvvvwwwwvvvw',
    'wvvvvvvvvvvw',
    'svvvvvvvvvvs',
    '..CCCCCCCC..',
    '..CCCCCCCC..',
    '..CCC..CCC..',
    '..CCC..CCC..',
    '..CCC..CCC..',
    '..ooo..ooo..',
  ],
});

// Jordan (case 5): 26-year-old founder. Messy hair, kale-green hoodie,
// jeans, white sneakers.
BH.registerSprite('founder1', {
  palette: { h: '#6a4022', g: '#3a8a4a', G: '#2a6a38', j: '#3a5a8a', W: '#e8e8e8' },
  rows: [
    '...hhhhh....',
    '..hhhhhhhh..',
    '.hhhhhhhhhh.',
    '..hssssssh..',
    '..ssessess..',
    '..ssssssss..',
    '..sssmmsss..',
    '...ssssss...',
    '....ssss....',
    '.ggggwwgggg.',
    'gggggwwggggg',
    'gggggggggggg',
    'gggggggggggg',
    'ggggGGGGgggg',
    's.gggggggg.s',
    '..jjjjjjjj..',
    '..jjjjjjjj..',
    '..jjj..jjj..',
    '..jjj..jjj..',
    '..jjj..jjj..',
    '..WWW..WWW..',
  ],
});

/* ---------- AUDIT ---------- */

// Ruth Kessler, audit partner: silver bun, black glasses, navy suit, gold pin.
BH.registerSprite('partner2', {
  palette: { h: '#c4c4c8', k: '#141414', n: '#22304a', N: '#161e30', g: '#e2c26a' },
  rows: [
    '....hhhh....',
    '...hhhhhh...',
    '..hhhhhhhh..',
    '.hhhhhhhhhh.',
    '.hhsssssshh.',
    '..ssssssss..',
    '.skeksskeks.',
    '..ssssssss..',
    '..sssmmsss..',
    '...ssssss...',
    '.....ss.....',
    '..nnnwwnnn..',
    '.nnnnwwnnnn.',
    '.nngnwwnnnn.',
    '.nnnnnnnnnn.',
    '.snnnnnnnns.',
    '..NNNNNNNN..',
    '..NNNNNNNN..',
    '..NNN..NNN..',
    '..NNN..NNN..',
    '..NNN..NNN..',
    '..oo....oo..',
  ],
});

// Vinnie (audit case 1): warehouse boss. Red cap, stubble, orange safety vest.
BH.registerSprite('boss1', {
  palette: { r: '#b02828', R: '#7a1a1a', H: '#5a4632', v: '#ff7a1a', y: '#f0f0b0', g: '#6a6a6a', j: '#2a3a5a', b: '#4a3020' },
  rows: [
    '...rrrrrr...',
    '..rrrrrrrr..',
    '..rrrrrrrRRR',
    '..ssssssss..',
    '..ssessess..',
    '..ssssssss..',
    '..sHHHHHHs..',
    '..sHHmmHHs..',
    '...ssssss...',
    '....ssss....',
    '.vvvggggvvv.',
    'vvvvggggvvvv',
    'vyyvggggvyyv',
    'vvvvggggvvvv',
    'svvvggggvvvs',
    '..jjjjjjjj..',
    '..jjjjjjjj..',
    '..jjj..jjj..',
    '..jjj..jjj..',
    '..jjj..jjj..',
    '..bbb..bbb..',
  ],
});

// Karen Cho (audit case 2): CFO. Long black hair, grey blazer, dark skirt.
BH.registerSprite('cfo1', {
  palette: { h: '#101010', g: '#7a7f88', k: '#2a2a30' },
  rows: [
    '...hhhhhh...',
    '..hhhhhhhh..',
    '.hhhhhhhhhh.',
    '.hhsssssshh.',
    '.hssessessh.',
    '.hssssssssh.',
    '.hsssmmsssh.',
    '.hh.ssss.hh.',
    '.hh..ss..hh.',
    '.hgggwwgggh.',
    '.ggggwwgggg.',
    '.ggggwwgggg.',
    '.gggggggggg.',
    '.sggggggggs.',
    '..kkkkkkkk..',
    '..kkkkkkkk..',
    '...ss..ss...',
    '...ss..ss...',
    '...ss..ss...',
    '..oo....oo..',
  ],
});

// Lou Fenwick (audit case 3): nervous accountant. Comb-over, round glasses,
// beige cardigan, brown tie.
BH.registerSprite('acct1', {
  palette: { h: '#5a4030', k: '#2a2a2a', c: '#c8b48a', t: '#6a3a1a', P: '#4a4a40' },
  rows: [
    '...h.hhh....',
    '..ssssssss..',
    '.hssssssssh.',
    '.hssssssssh.',
    '.skeksskeks.',
    '..ssssssss..',
    '..sssmmsss..',
    '...ssssss...',
    '....ssss....',
    '.cccwttwccc.',
    'ccccwttwcccc',
    'ccccwttwcccc',
    'cccccttccccc',
    'cccccccccccc',
    's.cccccccc.s',
    '..PPPPPPPP..',
    '..PPPPPPPP..',
    '..PPP..PPP..',
    '..PPP..PPP..',
    '..PPP..PPP..',
    '..ooo..ooo..',
  ],
});

// Ray Donnelly (audit case 4): trucking CEO, talks like a car salesman.
// Slicked hair with grey sides, moustache, tan suit, loud yellow tie.
BH.registerSprite('ceo4', {
  palette: { h: '#2a1a10', G: '#9a9a9a', H: '#3a2414', b: '#a07a42', B: '#6a5030', t: '#f0c020' },
  rows: [
    '...hhhhhh...',
    '..hhhhhhhh..',
    '.GhhhhhhhhG.',
    '.GssssssssG.',
    '..ssessess..',
    '..ssssssss..',
    '..sHHHHHHs..',
    '..sssmmsss..',
    '...ssssss...',
    '....ssss....',
    '.bbbwttwbbb.',
    'bbbbwttwbbbb',
    'bbbbbttbbbbb',
    'bbbbbttbbbbb',
    'bbbbbbbbbbbb',
    's.bbbbbbbb.s',
    '..BBBBBBBB..',
    '..BBBBBBBB..',
    '..BBB..BBB..',
    '..BBB..BBB..',
    '..BBB..BBB..',
    '..ooo..ooo..',
  ],
});

// Chloe Park (audit case 5): spin-studio founder. Blond ponytail, headset mic,
// pink top, black leggings.
BH.registerSprite('founder2', {
  palette: { h: '#e8c050', k: '#1a1a1a', p: '#ff5a9a', W: '#f0f0f0' },
  rows: [
    '..........hh',
    '...hhhhhhhh.',
    '..hhhhhhhhh.',
    '.hhhhhhhhhh.',
    '.hhsssssshh.',
    '.kssessesss.',
    '.kssssssss..',
    '..kkssmmss..',
    '...ssssss...',
    '....ssss....',
    '..pppppppp..',
    '.spppppppps.',
    '.spppppppps.',
    '.spppppppps.',
    '..pppppppp..',
    '..kkkkkkkk..',
    '..kkkkkkkk..',
    '..kkk..kkk..',
    '..kkk..kkk..',
    '..kkk..kkk..',
    '..WWW..WWW..',
  ],
});

// Gloria Fenwick (consulting case 6): bakery owner, decisive. Auburn hair
// up in a bun, white baker's apron over a teal dress.
BH.registerSprite('owner2', {
  palette: { h: '#b4502a', d: '#2a7a8a', D: '#1e5a66', W: '#f4f0e6' },
  rows: [
    '....hhhh....',
    '...hhhhhh...',
    '..hhhhhhhh..',
    '.hhhhhhhhhh.',
    '.hhsssssshh.',
    '.hssessessh.',
    '..ssssssss..',
    '..sssmmsss..',
    '...ssssss...',
    '....ssss....',
    '.ddWWWWWWdd.',
    'dddWWWWWWddd',
    'dddWWWWWWddd',
    'dddWWWWWWddd',
    'sddWWWWWWdds',
    '..WWWWWWWW..',
    '..DDDDDDDD..',
    '..DDD..DDD..',
    '...ss..ss...',
    '...ss..ss...',
    '..oo....oo..',
  ],
});

// Doug Brenner (audit case 6): confident CFO, "confirmed is confirmed".
// Slicked-back hair, light blue shirt, red braces, charcoal trousers.
BH.registerSprite('cfo2', {
  palette: { h: '#4a3a2a', u: '#9ec4e8', r: '#b02828' },
  rows: [
    '...hhhhhh...',
    '..hhhhhhhh..',
    '..hhhhhhhh..',
    '..hssssssh..',
    '..ssessess..',
    '..ssssssss..',
    '..sssmmsss..',
    '...ssssss...',
    '....ssss....',
    '.uuruuuuruu.',
    'uuuruuuuruuu',
    'uuuruuuuruuu',
    'uuuruuuuruuu',
    'uuuruuuuruuu',
    's.urrrrrru.s',
    '..CCCCCCCC..',
    '..CCCCCCCC..',
    '..CCC..CCC..',
    '..CCC..CCC..',
    '..CCC..CCC..',
    '..ooo..ooo..',
  ],
});

/* ---------------------------------------------------------------------
   PROPS — drawn on top of a character on the final card.
   "at" = [x, y] offset from the character's top-left corner.
   Which prop goes with which outcome is set in data/rules.js.
   --------------------------------------------------------------------- */

// Promoted: deal-with-it sunglasses
BH.registerSprite('prop-shades', {
  at: [0, 4],
  palette: { k: '#0a0a0a', l: '#3a5a4a' },
  rows: [
    '.kkkkkkkkkk.',
    '..kllkkllk..',
    '...kk..kk...',
  ],
});

// Fired: the cardboard box (with the sad office plant inside)
BH.registerSprite('prop-box', {
  at: [0, 10],
  palette: { b: '#a87c48', B: '#6a4a28', g: '#1f8a3a' },
  rows: [
    '...g..g.....',
    '..gg.ggg....',
    'BBBBBBBBBBBB',
    'bbbbbbbbbbbb',
    'bbbbBBBBbbbb',
    'bbbbbbbbbbbb',
    'bbbbbbbbbbbb',
    'BBBBBBBBBBBB',
  ],
});
