/* =====================================================================
   AVATAR — your intern: a name + one of the ready-made presets.
   Presets live in data/art/avatar-parts.js; each one is built from the
   parts there and registered as a sprite. Yours is also "avatar".
   ===================================================================== */
(function () {
  // Darker version of a color (for shadows).
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v * (f || 0.72)));
    return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
  }

  const A = () => BH.avatarParts;

  // Stack head + outfit, lay the hair on top, color it.
  function build(preset) {
    const a = A();
    const outfit = a.outfits[preset.outfit];
    const grid = a.head.concat(outfit.rows).map((row) => row.split(''));
    a.hairStyles[preset.hair].rows.forEach((row, y) => {
      row.split('').forEach((ch, x) => {
        if (ch === 'h') grid[y][x] = 'h';
      });
    });
    const skin = a.skins[preset.skin];
    const color = a.outfitColors[preset.outfitColor];
    return {
      rows: grid.map((r) => r.join('')),
      palette: Object.assign({}, outfit.palette, {
        s: skin,
        S: shade(skin),
        h: a.hairColors[preset.hairColor],
        u: color,
        U: shade(color),
      }),
    };
  }

  BH.avatar = {
    presets: () => A().presets,

    preset(id) {
      const list = A().presets;
      return list.find((p) => p.id === id) || list[0];
    },

    // Saved profile { name, preset } or null if the player hasn't made one.
    profile() {
      const p = BH.storage.load().profile;
      if (!p) return null;
      return { name: p.name || '', preset: this.preset(p.preset).id };
    },

    save(p) {
      BH.storage.update((d) => (d.profile = { name: p.name, preset: p.preset }));
      this.apply(p);
    },

    // Sprite id for a preset (used to draw the choices).
    spriteId(presetId) {
      return 'avatar-' + presetId;
    },

    // Register every preset as a sprite, plus "avatar" = your choice.
    apply(p) {
      A().presets.forEach((pr) => BH.registerSprite(this.spriteId(pr.id), build(pr)));
      BH.registerSprite('avatar', build(this.preset(p && p.preset)));
    },

    // Your name, or the default from config.js if you haven't chosen one.
    name() {
      const p = this.profile();
      return (p && p.name) || BH.config.characters.player.name;
    },

    // Keep names simple: letters, numbers, spaces, . ' -   (max 12)
    cleanName(raw) {
      return String(raw).replace(/[^\p{L}\p{N} .'-]/gu, '').replace(/\s+/g, ' ').slice(0, 12);
    },
  };
})();
