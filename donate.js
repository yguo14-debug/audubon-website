// Donate page — logo, header live count + clock, frequency / amount picker

// logo, live count and clock come from page.js (shared with every page)

// amounts read from Audubon's donate form (monthly / one-time)
const SETS = {
  month: { amounts: [15, 20, 25, 30, 50], pick: 25, unit: ' / month', note: 'Your monthly gift makes you a powerful source of support for birds and their habitats.' },
  year:  { amounts: [50, 75, 100, 250, 500], pick: 100, unit: ' / year', note: 'One gift a year keeps you a member and keeps the work going.' },
  once:  { amounts: [50, 75, 100, 250, 500], pick: 100, unit: '', note: 'A single gift goes straight to science, advocacy and conservation.' },
};
const box = document.getElementById('amounts'), sum = document.getElementById('sum'), note = document.getElementById('freqNote');
let freq = 'month', amount = 25;

const cont = document.getElementById('continue');
function setSum() { sum.textContent = amount ? `$${amount}${SETS[freq].unit}` : 'enter an amount'; cont.classList.toggle('off', !amount); cont.setAttribute('aria-disabled', String(!amount)); }
cont.addEventListener('click', e => { if (!amount) { e.preventDefault(); const i = box.querySelector('.other input'); if (i) i.focus(); } });
function select(btn) {
  box.querySelectorAll('.d-amt').forEach(b => { b.classList.remove('on', 'tf'); b.setAttribute('aria-pressed', 'false'); });
  btn.classList.add('on', 'tf'); btn.setAttribute('aria-pressed', 'true');
}
function render() {
  const s = SETS[freq]; if (note) note.textContent = s.note; amount = s.pick;
  box.innerHTML = s.amounts.map(a => `<button type="button" class="d-amt" data-a="${a}" aria-pressed="false"><span class="lock">AUD-${String(a).padStart(3, '0')} · LOCKED</span>$${a}<small>${{month:'Per month',year:'Per year',once:'One time'}[freq]}</small></button>`).join('')
    + `<label class="d-amt other"><small>Your amount</small><span class="d-other-row">$<input type="number" min="1" inputmode="decimal" placeholder="Amount" aria-label="Other amount"></span></label>`;
  select(box.querySelector(`[data-a="${s.pick}"]`)); setSum();
}
box.addEventListener('click', e => {
  const b = e.target.closest('.d-amt'); if (!b) return;
  select(b);
  if (b.classList.contains('other')) { const v = +b.querySelector('input').value; amount = v > 0 ? v : 0; } else amount = +b.dataset.a;
  setSum();
});
box.addEventListener('input', e => { if (e.target.matches('input')) { select(e.target.closest('.d-amt')); const v = +e.target.value; amount = v > 0 ? v : 0; setSum(); } });
document.querySelectorAll('.d-freq button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.d-freq button').forEach(x => x.setAttribute('aria-checked', x === b ? 'true' : 'false'));
  freq = b.dataset.f; render();
}));
render();


// member feedback rotates: the highlight wipes off, the next quote comes in and is highlighted again
// (quotes as shown on Audubon's own donate page)
(() => { const q = document.getElementById('quotes'); if (!q) return;
  const Q = [['“No other organization does the work Audubon does.”', 'Julia A. · Member of Audubon'],
             ['“I look to Audubon as a leader in the fight against climate change.”', 'Stefan J. · Monthly supporter'],
             ['“I love birds and am grateful for Audubon’s conservation and protection efforts.”', 'Kris R. · Friend of Audubon']];
  const m = q.querySelector('mark'), who = q.querySelector('.tag'), n = q.querySelector('.d-qn'); let i = 0, hover = false;
  q.addEventListener('mouseenter', () => hover = true); q.addEventListener('mouseleave', () => hover = false);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  setInterval(() => { if (hover || document.hidden || !m.classList.contains('on')) return;
    m.classList.remove('on'); q.classList.add('swap');
    setTimeout(() => { i = (i + 1) % Q.length; m.textContent = Q[i][0]; who.textContent = Q[i][1]; n.textContent = `0${i + 1} / 0${Q.length}`;
      q.classList.remove('swap'); requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add('on'))); }, 700);
  }, 6000); })();
