// Makes the name look like worn ink: patches of a second colour and slightly eaten edges.
// It is all SVG noise, so there are no texture images. The colours are --worn and --worn-bright in style.css.

const SEEDS = [3, 21, 48]; // three patterns, so repeated letters don't wear the same way

const filter = (seed, i) => `
  <filter id="worn-${i}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="4" seed="${seed}" result="noise"/>
    <feColorMatrix in="noise" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  7 0 0 0 -4.15" result="patches"/>
    <feColorMatrix in="noise" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 9 0 0 -6.25" result="specks"/>
    <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="${seed + 9}" result="fine"/>
    <feDisplacementMap in="SourceGraphic" in2="fine" scale="1.6" xChannelSelector="R" yChannelSelector="G" result="ink"/>
    <feFlood style="flood-color:var(--worn)"/>
    <feComposite in2="patches" operator="in" result="wear"/>
    <feFlood style="flood-color:var(--worn-bright)"/>
    <feComposite in2="specks" operator="in" result="shine"/>
    <feComposite in="wear" in2="ink" operator="atop" result="worn"/>
    <feComposite in="shine" in2="worn" operator="atop"/>
  </filter>`;

/** Splits the name into letters, wears each one, and returns them for the wave to move. */
export function wearName(title) {
  document.body.insertAdjacentHTML('beforeend',
    `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${SEEDS.map(filter).join('')}</svg>`);

  return [...title.querySelectorAll('.line')].flatMap((line, row) => {
    const text = line.textContent;
    const em = parseFloat(getComputedStyle(line).fontSize);

    // Where each letter sits now, so splitting them up keeps the font's own spacing
    const left = [...text].map((_, i) => {
      const range = document.createRange();
      range.setStart(line.firstChild, i);
      range.setEnd(line.firstChild, i + 1);
      return range.getBoundingClientRect().left;
    });

    line.textContent = '';
    return [...text].map((char, i) => {
      const letter = document.createElement('span');
      const ink = document.createElement('i');
      letter.className = 'letter';
      ink.textContent = char;
      ink.style.filter = `url(#worn-${(i + row) % SEEDS.length})`;
      letter.append(ink);
      line.append(letter);
      if (i < text.length - 1) {
        letter.style.marginRight = `${((left[i + 1] - left[i] - letter.getBoundingClientRect().width) / em).toFixed(4)}em`;
      }
      return { letter, at: (left[i] - left[0]) / em, row };
    });
  });
}
