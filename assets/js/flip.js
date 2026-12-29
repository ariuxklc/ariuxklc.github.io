// The card is the light and dark switch on every page. Click it and the new theme spreads out from it.
// The spread is a view transition with a growing mask: see "Light and dark" in style.css.

import { calm, setTheme } from './cards.js';

const root = document.documentElement;
const button = document.querySelector('.flip');

const spin = theme => button.animate(
  { transform: ['perspective(600px) rotateY(0deg)', `perspective(600px) rotateY(${theme === 'dark' ? 360 : -360}deg)`] },
  { duration: 800, easing: 'cubic-bezier(.35, .1, .3, 1)' },
).finished;

async function change(theme) {
  if (calm.matches) return setTheme(theme);

  if (!document.startViewTransition) { // older browsers get a quick fade
    root.classList.add('fade');
    await setTheme(theme);
    await spin(theme);
    root.classList.remove('fade');
    return;
  }

  const box = button.getBoundingClientRect();
  root.style.setProperty('--x', `${box.left + box.width / 2}px`);
  root.style.setProperty('--y', `${box.top + box.height * .3}px`); // a little above the middle, where the Moon's face is
  const page = document.startViewTransition(() => setTheme(theme));
  await page.ready;
  await Promise.all([spin(theme), page.finished]);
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
