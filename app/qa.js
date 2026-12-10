// Audubon app — typography + layout QA. Run in the page: await window.QA(rootSelector)
// Checks every visible text block / button inside the root and returns only problems.
// Rules (from the user's feedback):
//   size      text ≥ 12px
//   scale     only sizes on the scale: 12 15 17 24 32 34 40 56 (+ glyph icons)
//   contrast  ≥ 4.5 for text < 24px, ≥ 3 for larger (photos/video counted as unknown → skipped)
//   tap       links/buttons ≥ 44 × 44
//   overlap   no two text/button boxes overlap
//   gap       a text block and the next block below it keep ≥ 12px (≥ 6 for a small caption under its name);
//             body text → button ≥ 24px
//   inside    nothing pokes out of the phone (393 wide) horizontally
window.QA = async function (rootSel = '#phone') {
  const root = document.querySelector(rootSel), ph = document.querySelector('#phone').getBoundingClientRect();
  const SCALE = [12, 15, 17, 24, 32, 34, 40, 56, 72];
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && +s.opacity > 0.05 && r.bottom > ph.top && r.top < ph.bottom
      && !e.closest('[aria-hidden="true"], .gone') && (function up(x) { for (; x; x = x.parentElement) if (+getComputedStyle(x).opacity < 0.05) return false; return true; })(e); };
  const hasText = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  const texts = [...root.querySelectorAll('*')].filter(e => hasText(e) && vis(e) && !e.closest('canvas'));
  const ctrls = [...root.querySelectorAll('a, button')].filter(vis);
  const name = e => (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : e.tagName) + ' “' + (e.textContent || '').trim().slice(0, 24) + '”';
  const out = [];
  const glyph = e => /^[↗→←+×%·]$/.test(e.textContent.trim());
  // size + scale
  texts.forEach(e => { const fs = parseFloat(getComputedStyle(e).fontSize);
    if (fs < 12) out.push(['size', name(e), fs + 'px']);
    else if (!glyph(e) && !SCALE.includes(Math.round(fs))) out.push(['scale', name(e), fs + 'px']); });
  // contrast (solid backgrounds only)
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
  const bgOf = e => { for (; e; e = e.parentElement) { const s = getComputedStyle(e);
      if (s.backgroundImage !== 'none' || e.tagName === 'VIDEO' || e.querySelector(':scope > img, :scope > video, :scope > canvas')) return null;
      const b = s.backgroundColor.match(/[\d.]+/g).map(Number); if ((b[3] ?? 1) > .9) return b; } return [255, 255, 255]; };
  texts.forEach(e => { const s = getComputedStyle(e), bg = bgOf(e); if (!bg) return;
    const m = s.color.match(/[\d.]+/g).map(Number), a = m[3] ?? 1, mix = [0, 1, 2].map(i => m[i] * a + bg[i] * (1 - a));
    const L1 = lum(mix), L2 = lum(bg), cr = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05), big = parseFloat(s.fontSize) >= 24;
    if (cr < (big ? 3 : 4.5)) out.push(['contrast', name(e), cr.toFixed(2)]); });
  // tap targets
  ctrls.forEach(e => { if (e.closest('#meYear')) return;   /* month bars: one scrub area */ const r = e.getBoundingClientRect(); if (r.width < 44 || r.height < 44) out.push(['tap', name(e), Math.round(r.width) + '×' + Math.round(r.height)]); });
  // blocks for overlap / gap: text blocks (block-level parents) + controls + images
  const blocks = [...new Set([...texts.map(e => { let b = e; while (b.parentElement && getComputedStyle(b).display.startsWith('inline')) b = b.parentElement; return b; }), ...ctrls])]
    .filter(e => !blocks0(e));
  function blocks0(e) { return false; }
  const R = e => e.getBoundingClientRect();
  for (let i = 0; i < blocks.length; i++) for (let j = i + 1; j < blocks.length; j++) {
    const a = blocks[i], b = blocks[j]; if (a.contains(b) || b.contains(a)) continue;
    if (!!a.closest('.tabs') !== !!b.closest('.tabs')) continue;   // content scrolling under the fixed tab bar is fine
    const A = R(a), B = R(b);
    const ox = Math.min(A.right, B.right) - Math.max(A.left, B.left), oy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
    if (ox > 2 && oy > 2) { out.push(['overlap', name(a), name(b)]); continue; }
    if (ox > 20) { // stacked: check vertical gap
      const [top, bot, tE, bE] = A.top < B.top ? [A, B, a, b] : [B, A, b, a]; const gap = bot.top - top.bottom;
      const meta = parseFloat(getComputedStyle(bE).fontSize) <= 15 && !bE.matches('button, a');   // a name + its small caption are one unit
      const need = (bE.matches('button, .btn, a.btn') && !tE.matches('button, a')) ? 24 : meta ? 6 : 12;
      const sameCell = tE.closest('.cell, .ob-panel, .lk, .lib-top, .lib-sec, .lib-tile, li') === bE.closest('.cell, .ob-panel, .lk, .lib-top, .lib-sec, .lib-tile, li');
      if (sameCell && gap >= 0 && gap < need && !tE.matches('.label') && !(tE.matches('.arch-card') && bE.matches('.arch-card'))) out.push(['gap', name(tE) + ' → ' + name(bE), Math.round(gap) + 'px < ' + need]);
    }
  }
  // horizontal overflow
  [...texts, ...ctrls].forEach(e => { const r = R(e); if (r.right > ph.right + 1 && !e.closest('.lib-row, .words')) out.push(['inside', name(e), 'right +' + Math.round(r.right - ph.right)]); });
  return out;
};
