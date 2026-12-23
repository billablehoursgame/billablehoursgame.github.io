/* Boot: runs after every other script has loaded. */
(function () {
  BH.screens.applySettings();
  BH.avatar.apply(BH.avatar.profile()); // your saved look (or the default one)
  BH.career.settle(); // a case left half-way last time counts now
  BH.validate(); // checks worlds/cases and reports problems in the console
  if (BH.record.on) return BH.record.start(); // ?record=1: video clips (engine/record.js)
  BH.screens.title();
})();
