/* =====================================================================
   AVATAR PARTS — the pieces your character is built from.
   The engine (engine/avatar.js) stacks them into one 12 x 21 sprite:
     head (rows 0-8) + outfit (rows 9-20), then the hair is laid on top.

   Letters: s skin, e eyes, m mouth, h hair, u outfit color,
            w white, t tie, p trousers, o shoes, k belt, y mug.
   In hair rows: 'h' paints hair, '.' leaves what is underneath.
   To add a hairstyle or outfit: copy one block and change the grid.

   PRESETS (at the bottom) are the ready-made interns players choose from.
   Each one picks a position from each list (0 = first).
   ===================================================================== */
BH.avatarParts = {
  head: [
    '............',
    '....ssss....',
    '..ssssssss..',
    '..ssssssss..',
    '..ssssssss..',
    '..ssessess..',
    '..sssmmsss..',
    '...ssssss...',
    '.....ss.....',
  ],

  skins: ['#f2c9a0', '#e0a878', '#c48a5c', '#8e5a34', '#5e3a22'],

  hairColors: ['#1a1414', '#4a2c16', '#8a5a2a', '#d8b040', '#a0401a', '#b8bcb8', '#e06a9a'],

  hairStyles: [
    {
      id: 'messy',
      label: { en: 'Messy' },
      rows: [
        '....hhhh....',
        '..hhhhhhhh..',
        '.hhhhhhhhhh.',
        '.hh......hh.',
      ],
    },
    {
      id: 'neat',
      label: { en: 'Neat' },
      rows: [
        '...hhhhhh...',
        '..hhhhhhhhh.',
        '..hhhhhhhhh.',
        '..h......h..',
      ],
    },
    {
      id: 'long',
      label: { en: 'Long' },
      rows: [
        '...hhhhhh...',
        '..hhhhhhhh..',
        '.hhhhhhhhhh.',
        '.hhh....hhh.',
        '.h........h.',
        '.h........h.',
        '.h........h.',
        '.hh......hh.',
        '.hh......hh.',
        '.hh......hh.',
        '.h........h.',
      ],
    },
    {
      id: 'bun',
      label: { en: 'Bun' },
      rows: [
        '.....hh.....',
        '...hhhhhh...',
        '..hhhhhhhh..',
        '..h......h..',
      ],
    },
    {
      id: 'curly',
      label: { en: 'Curly' },
      rows: [
        '..hhhhhhhh..',
        '.hhhhhhhhhh.',
        'hhhhhhhhhhhh',
        'hhh......hhh',
        'hh........hh',
        'h..........h',
      ],
    },
    {
      id: 'buzz',
      label: { en: 'Buzz' },
      rows: [
        '............',
        '....hhhh....',
        '..hhhhhhhh..',
      ],
    },
  ],

  outfitColors: ['#d8dcd8', '#9cc0e0', '#e0a8b8', '#a0d8b0', '#d8b048', '#2c3a66', '#7a2a3a', '#2e2e2e'],

  outfits: [
    {
      id: 'shirt',
      label: { en: 'Shirt & tie' },
      palette: { t: '#c0303a', p: '#8a7a5a' },
      rows: [
        '..uuuttuuu..',
        '.uuuuttuuuu.',
        '.uuuuttuuuu.',
        '.uuuuutuuuu.',
        '.uuuuutuuuyy',
        '.suuuuuuusyy',
        '..kkkkkkkk..',
        '..pppppppp..',
        '..ppp..ppp..',
        '..ppp..ppp..',
        '..ppp..ppp..',
        '..ooo..ooo..',
      ],
    },
    {
      id: 'blouse',
      label: { en: 'Blouse' },
      palette: { p: '#2a2e3a', w: '#ecece4' },
      rows: [
        '..uuwwwwuu..',
        '.uuuuwwuuuu.',
        '.uuuuuuuuuu.',
        '.uuuuuuuuuu.',
        '.uuuuuuuuuyy',
        '.suuuuuuusyy',
        '..pppppppp..',
        '..pppppppp..',
        '..ppp..ppp..',
        '..ppp..ppp..',
        '..ppp..ppp..',
        '..oo....oo..',
      ],
    },
    {
      id: 'vest',
      label: { en: 'Sweater vest' },
      palette: { t: '#1c2a4a', p: '#5a5048', w: '#d8dcd8' },
      rows: [
        '..wwwttwww..',
        '.wuuuttuuuw.',
        '.wuuuuuuuuw.',
        '.wuuuuuuuuw.',
        '.wuuuuuuuwyy',
        '.suuuuuuusyy',
        '..kkkkkkkk..',
        '..pppppppp..',
        '..ppp..ppp..',
        '..ppp..ppp..',
        '..ppp..ppp..',
        '..ooo..ooo..',
      ],
    },
  ],

  // The interns you can choose. skin/hair/hairColor/outfit/outfitColor = positions in the lists above.
  presets: [
    { id: 'rookie', label: { en: 'THE ROOKIE' }, tagline: { en: 'Still has hope.' }, skin: 1, hair: 0, hairColor: 1, outfit: 0, outfitColor: 0 },
    { id: 'overachiever', label: { en: 'THE OVERACHIEVER' }, tagline: { en: 'Color-coded calendar.' }, skin: 0, hair: 1, hairColor: 0, outfit: 2, outfitColor: 5 },
    { id: 'closer', label: { en: 'THE CLOSER' }, tagline: { en: 'Never loses an argument.' }, skin: 0, hair: 2, hairColor: 3, outfit: 1, outfitColor: 5 },
    { id: 'quant', label: { en: 'THE QUANT' }, tagline: { en: 'Dreams in spreadsheets.' }, skin: 4, hair: 4, hairColor: 0, outfit: 0, outfitColor: 1 },
    { id: 'networker', label: { en: 'THE NETWORKER' }, tagline: { en: "Knows everyone's dog." }, skin: 3, hair: 3, hairColor: 0, outfit: 1, outfitColor: 4 },
    { id: 'legacy', label: { en: 'THE LEGACY' }, tagline: { en: 'Uncle is a partner.' }, skin: 0, hair: 5, hairColor: 3, outfit: 2, outfitColor: 3 },
    { id: 'nightowl', label: { en: 'THE NIGHT OWL' }, tagline: { en: 'Last one out. Every night.' }, skin: 2, hair: 2, hairColor: 0, outfit: 1, outfitColor: 7 },
    { id: 'rebel', label: { en: 'THE REBEL' }, tagline: { en: 'Wore sneakers once.' }, skin: 1, hair: 4, hairColor: 6, outfit: 0, outfitColor: 2 },
  ],
};
