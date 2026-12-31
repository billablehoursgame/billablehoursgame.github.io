/* =====================================================================
   STORAGE — progress saved in the browser (localStorage).
   v2 = one try per case. From the v1 save we keep only your badge and
   settings (old scores used a different system).
   ===================================================================== */
(function () {
  const KEY = 'bh_save_v2';
  const OLD_KEY = 'bh_save_v1';

  function fresh() {
    return {
      money: 0, // sum of all promotion bonuses
      profile: null, // { name, preset } from the badge screen
      worlds: {}, // { consulting: { rank: 1 } }  rank = index in the world's ladder
      // { 'consulting-bean-and-gone': { score, fired, strikes, answers: [...], playedAt } }
      cases: {},
      settings: { sound: true, crt: true },
    };
  }

  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }

  BH.storage = {
    load() {
      const saved = read(KEY);
      if (saved) return Object.assign(fresh(), saved);
      const data = fresh();
      const old = read(OLD_KEY);
      if (old) {
        if (old.profile) data.profile = old.profile;
        if (old.settings) data.settings = Object.assign(data.settings, old.settings);
      }
      return data;
    },
    save(data) {
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* private mode: ignore */ }
    },
    // Load, change, save, in one step.
    update(change) {
      const data = this.load();
      change(data);
      this.save(data);
      return data;
    },
  };
})();
