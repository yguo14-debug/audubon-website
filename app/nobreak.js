/* Never break a line at a hyphen or dash inside a word ("Bee-eater", "AUD-512", "Sep–Dec"):
   every such word is wrapped in a no-wrap span, also in content the app renders later. */
(function () {
  const RE = /[^\s]*[A-Za-z0-9’'][‐‑\-–—][^\s]*/g, SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|SVG|svg|OPTION|CODE)$/;
  function fix(node) {
    const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, { acceptNode(t) {
      const p = t.parentNode; if (!p || SKIP.test(p.nodeName) || p.closest('svg,[data-nb]')) return NodeFilter.FILTER_REJECT;
      RE.lastIndex = 0; return RE.test(t.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    const list = []; while (walk.nextNode()) list.push(walk.currentNode);
    list.forEach(t => {
      const s = t.nodeValue, frag = document.createDocumentFragment(); let i = 0; RE.lastIndex = 0; let m;
      while ((m = RE.exec(s))) { if (m.index > i) frag.append(s.slice(i, m.index));
        const sp = document.createElement('span'); sp.dataset.nb = ''; sp.style.whiteSpace = 'nowrap'; sp.textContent = m[0]; frag.append(sp); i = m.index + m[0].length; }
      if (i < s.length) frag.append(s.slice(i));
      t.parentNode.replaceChild(frag, t);
    });
  }
  const root = document.getElementById('phone') || document.body;
  fix(root);
  let q = false;
  new MutationObserver(() => { if (q) return; q = true; requestAnimationFrame(() => { q = false; fix(root); }); })
    .observe(root, { childList: true, subtree: true, characterData: true });
})();
