/* =====================================================================
   SHARE — builds the brag text and shares it.
   On phones: the system share menu (navigator.share).
   Elsewhere: copies the text to the clipboard.
   ===================================================================== */
(function () {
  function buildText(r) {
    const num = (n) => n.toLocaleString('en-US');
    const vars = {
      rank: r.progress.title,
      xp: num(r.progress.xp),
      company: r.company,
      score: r.score,
      max: r.maxScore,
      url: BH.config.shareUrl,
    };
    return BH.tx(r.fired ? 'share_fired' : 'share_case', vars) + '\n' + BH.tx('shareFooter', vars);
  }

  // Old-school fallback when the modern clipboard API is not allowed.
  function legacyCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  // Resolves with 'shared', 'copied', 'cancelled' or 'failed'.
  async function share(r) {
    const text = buildText(r);
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (navigator.share && isTouch) {
      try {
        await navigator.share({ title: BH.config.gameTitle, text });
        return 'shared';
      } catch (e) {
        if (e.name === 'AbortError') return 'cancelled';
        // otherwise fall through to copying
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      return 'copied';
    } catch (e) {
      return legacyCopy(text) ? 'copied' : 'failed';
    }
  }

  BH.share = { buildText, share };
})();
