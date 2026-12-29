// The card is the light and dark switch on every page. Click it and the new theme spreads out from it.
// On computers the spread is a view transition with a growing mask: see "Light and dark" in style.css.
// Phones can't redraw the whole screen that often, so they get wash() instead.

import { calm, setArt, setTheme } from './cards.js';

const phone = matchMedia('(pointer: coarse)');

const root = document.documentElement;
const button = document.querySelector('.flip');

const spin = (theme, element, pseudoElement) => element.animate(
  { transform: ['perspective(600px) rotateY(0deg)', `perspective(600px) rotateY(${theme === 'dark' ? 360 : -360}deg)`] },
  { duration: 800, easing: 'cubic-bezier(.35, .1, .3, 1)', pseudoElement },
).finished;

const wait = ms => new Promise(done => setTimeout(done, ms));
const drawn = () => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));

/**
 * The light version, for phones and older browsers. It only moves and fades, which costs almost nothing:
 * a soft patch of the new paper grows from the card, the page changes underneath, and the patch fades away.
 */
async function wash(theme) {
  const box = button.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height * .3;
  const corner = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  const patch = document.createElement('span');
  patch.className = 'wash';
  patch.style.cssText = `left: ${x}px; top: ${y}px; color-scheme: ${theme}`;
  button.before(patch);
  try {
    const turn = spin(theme, button);
    const cover = patch.animate(
      { transform: ['scale(0)', `scale(${corner / (patch.offsetWidth / 2 * .7)})`] }, // the middle 70% is solid
      { duration: 450, easing: 'cubic-bezier(.4, .1, .6, 1)', fill: 'forwards' },
    ).finished;
    await wait(190); // the card is edge-on now, so nobody sees it change colour
    setArt(theme);
    await cover;
    await setTheme(theme);
    await drawn();
    await patch.animate({ opacity: [1, 0] }, { duration: 350, easing: 'ease-out', fill: 'forwards' }).finished;
    await turn;
  } finally {
    patch.remove();
  }
}

async function change(theme) {
  if (calm.matches) return setTheme(theme);
  if (phone.matches || !document.startViewTransition) return wash(theme);

  const box = button.getBoundingClientRect();
  root.style.setProperty('--x', `${box.left + box.width / 2}px`);
  root.style.setProperty('--y', `${box.top + box.height * .3}px`); // a little above the middle, where the Moon's face is
  const page = document.startViewTransition(() => setTheme(theme));
  await page.ready;
  // Spin the browser's picture of the card, not the card itself: moving the real one
  // makes the browser rebuild the whole transition on every frame, which phones can't keep up with.
  await Promise.all([spin(theme, root, '::view-transition-image-pair(card)'), page.finished]);
}

let turning = false;
button.disabled = false; // it does nothing without this script, so the HTML starts it disabled
button.addEventListener('click', async () => {
  if (turning) return;
  turning = true;
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', theme); } catch { /* storage is blocked, so this visit only */ }
  try { await change(theme); } catch { setTheme(theme); } // for example, the tab was hidden halfway
  turning = false;
});
