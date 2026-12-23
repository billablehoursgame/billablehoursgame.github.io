/* =====================================================================
   CORE — shared namespace, registries and small helpers.
   Knows nothing about any specific case or world.
   ===================================================================== */
(function () {
  const BH = (window.BH = window.BH || {});

  BH.lang = 'en';
  BH.worlds = [];
  BH.cases = {};
  BH.sceneTypes = {};

  // Data files call these to plug themselves into the engine.
  BH.registerWorld = (world) => BH.worlds.push(world);
  BH.registerCase = (c) => { BH.cases[c.id] = c; };
  BH.registerSceneType = (name, def) => { BH.sceneTypes[name] = def; };

  /* Translate + fill placeholders.
     value can be a plain string, or { en: '...', es: '...' }.
     vars fills {name} placeholders; unknown ones are left as they are. */
  BH.t = function (value, vars) {
    let out = value;
    if (out && typeof out === 'object' && !Array.isArray(out)) {
      out = out[BH.lang] !== undefined ? out[BH.lang] : out.en;
    }
    if (typeof out !== 'string') return out;
    const all = Object.assign({ game: BH.config.gameTitle }, vars);
    return out.replace(/\{(\w+)\}/g, (m, key) => (all[key] !== undefined ? all[key] : m));
  };

  // Interface text by key (texts/en.js).
  BH.tx = function (key, vars) {
    const dict = BH.texts[BH.lang] || BH.texts.en;
    return BH.t(dict[key] !== undefined ? dict[key] : key, vars);
  };

  // {client} and {clientShort} for a client key from config.js (short falls back to the full name).
  BH.clientVars = (key) => {
    const cl = BH.config.clients[key] || {};
    return { client: cl.name || '', clientShort: cl.short || cl.name || '' };
  };
  BH.money = (n) => '$' + Math.round(n).toLocaleString('en-US');

  // Fisher–Yates shuffle (returns a new array).
  BH.shuffle = function (list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  BH.wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  BH.esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Sound hook: does nothing until engine/audio.js exists (phase 3).
  BH.sfx = (name) => { if (BH.audio) BH.audio.play(name); };
})();
