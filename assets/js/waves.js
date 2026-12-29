// The slow wave through the name and the dotted lines on the title page.
// Everything rests flat. Hovering makes a wave swell and flow, and nothing runs once it has settled.

import { calm } from './cards.js?v=2';
import { wearName } from './worn.js?v=2';

const WAVE = {
  line: 2, // height in a dotted line, px
  length: 170, // distance between crests, px
  name: .025, // height in the name, em
  speed: .7, // how fast it flows
  ease: 1.5, // how quickly it swells and settles
};

const home = document.querySelector('.home');
const title = home.querySelector('h1');
const name = { letters: [], amp: 0 };
const lines = [...home.querySelectorAll('.contents a')].map(link => {
  const path = link.querySelector('path');
  return { link, path, svg: path.ownerSVGElement, flat: path.getAttribute('d'), amp: 0 };
});

// Letters are measured when they are split, so wait for the real font (or for it to fail)
document.fonts.load('700 1em "Cinzel Decorative"').catch(() => {}).then(() => { name.letters = wearName(title); });

/** Draws one frame. Returns whether anything is still moving. */
function draw(time, step) {
  const ease = 1 - Math.exp(-step * WAVE.ease);
  let moving = false;
  const towards = (amp, goal) => {
    amp += (goal - amp) * ease;
    if (!goal && amp < .01) return 0;
    moving = true;
    return amp;
  };

  name.amp = towards(name.amp, !calm.matches && title.matches(':hover') ? 1 : 0);
  for (const { letter, at, row } of name.letters) {
    const phase = at * 1.05 - time * WAVE.speed + row * .9;
    const lift = Math.sin(phase) * WAVE.name * name.amp;
    const turn = Math.cos(phase) * .7 * name.amp;
    letter.style.transform = name.amp ? `translateY(${lift.toFixed(4)}em) rotate(${turn.toFixed(2)}deg)` : '';
  }

  for (const line of lines) {
    line.amp = towards(line.amp, !calm.matches && line.link.matches(':hover, :focus-visible') ? 1 : 0);
    line.path.setAttribute('d', line.amp ? wave(line, time) : line.flat);
  }
  return moving;
}

function wave({ svg, amp }, time) {
  const width = svg.clientWidth - 1;
  const points = [];
  for (let x = 1; x <= width; x += 4) {
    const ends = Math.min(1, x / 30, (width - x) / 30); // stay joined to the words at both ends
    const y = 16 + Math.sin(x / WAVE.length * 2 * Math.PI - time * WAVE.speed * 1.5) * WAVE.line * amp * ends;
    points.push(`${x} ${y.toFixed(2)}`);
  }
  return `M${points.join('L')}`;
}

let running = false;
let last = 0;

function frame(now) {
  const step = Math.min(.05, (now - last) / 1000);
  last = now;
  running = draw(now / 1000, step);
  if (running) requestAnimationFrame(frame);
}

function start() {
  if (running) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(frame);
}

home.addEventListener('mouseover', start);
home.addEventListener('focusin', start);
