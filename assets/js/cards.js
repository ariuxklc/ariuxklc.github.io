// Every page has one tarot card. This keeps it in the right colour and lets it lean toward the cursor.

export const calm = matchMedia('(prefers-reduced-motion: reduce)');
const dark = matchMedia('(prefers-color-scheme: dark)');

const card = document.querySelector('.card');
const art = card.querySelector('img');
const file = art.getAttribute('src');

/* ---- Theme ---- */

export function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  return setArt(theme);
}

/** Redraws only the card in the new colour. */
export function setArt(theme) {
  // Each drawing holds both colours. It follows the system by itself, so only name one
  // when the visitor chose the other: that way most people download the card once.
  art.style.colorScheme = theme; // some browsers take "the system" from here
  const src = theme === (dark.matches ? 'dark' : 'light') ? file : `${file}#${theme}`;
  if (art.getAttribute('src') !== src) art.src = src;
  return art.decode().catch(() => {});
}

function refresh() {
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch { /* storage is blocked */ }
  return setTheme(saved === 'light' || saved === 'dark' ? saved : dark.matches ? 'dark' : 'light');
}

refresh();
dark.addEventListener('change', refresh);
addEventListener('storage', refresh); // switched in another tab
addEventListener('pageshow', e => e.persisted && refresh()); // switched, then came here with the Back button

/* ---- Tilt ---- */

const TILT = 10; // the most a card can lean, in degrees

function lean(x, y) {
  card.style.setProperty('--tilt-x', `${x.toFixed(2)}deg`);
  card.style.setProperty('--tilt-y', `${y.toFixed(2)}deg`);
}

card.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || calm.matches) return;
  const box = card.getBoundingClientRect();
  const across = (e.clientX - box.left) / box.width - .5; // -.5 at the left edge, .5 at the right
  const down = (e.clientY - box.top) / box.height - .5;
  lean(-down * 2 * TILT, across * 2 * TILT);
});
card.addEventListener('pointerleave', () => lean(0, 0));
