// mockup capture only: ?shot=<state> shows the bare 402×874 screen in a chosen state (no effect otherwise)
(() => {
  const s = new URLSearchParams(location.search).get('shot'); if (!s) return;
  document.documentElement.classList.add('shot');
  const W = ms => new Promise(r => setTimeout(r, ms));
  (async () => {
    if (s === 'intro') return;
    document.documentElement.classList.add('shot-app'); await W(300); document.getElementById('obSkip').click(); await W(600);
    if (s === 'see') go('See');
    if (s === 'move') { go('Move'); }
    if (s === 'share') go('Share');
    if (s === 'me') go('Me');
    if (s.startsWith('sp-')) openSpecies(s.slice(3));
    if (s === 'arch') openArchive();
    if (s === 'sound' || s === 'sound-review') openCam('sound');
    if (s === 'sound-review') { await W(4500); document.getElementById('shutter').click(); await W(900); }
    document.querySelectorAll('.scroll').forEach(e => e.scrollTop = 0);
    const at = new URLSearchParams(location.search).get('at');   // scroll so the element starting with this text sits under the status bar
    if (at) { await W(400); const el = [...document.querySelectorAll('#phone *')].find(e => e.offsetParent && e.children.length < 4 && e.textContent.trim().startsWith(at));
      let p = el && el.parentElement; while (p && !(p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY))) p = p.parentElement;
      if (p) { p.style.scrollBehavior = 'auto'; p.scrollTop += el.getBoundingClientRect().top - p.getBoundingClientRect().top - (+new URLSearchParams(location.search).get('off') || 0); } }
  })();
})();
