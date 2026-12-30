const chart = document.querySelector('.chart');
const reset = chart.querySelector('.reset');
const choices = [...chart.querySelectorAll('[data-answer]')];
const reply = chart.querySelector('.reply');
const glasses = chart.querySelectorAll('.glass');
const wires = chart.querySelector('.connections');
const amounts = chart.querySelectorAll('.note strong');
const stacked = matchMedia('(max-width: 825px)');

function connectNotes() {
  const shared = chart.dataset.choice === 'same';
  const origin = wires.getBoundingClientRect();
  const box = element => {
    const { left, top, width, height } = element.getBoundingClientRect();
    return { x: left - origin.left, y: top - origin.top, width, height };
  };

  amounts.forEach((amount, i) => {
    const source = box(amount);
    const cup = box(glasses[shared ? 0 : i]);
    const x = source.x;
    const y = source.y + source.height + 3;
    let endX, endY;
    let d = `M ${x} ${y} h ${source.width}`;

    if (stacked.matches) {
      // Keep the two paths in the right margin, outside the text.
      const rail = origin.width - 12 - i * 13;
      endX = cup.x + cup.width * (shared ? .35 + .3 * i : .5);
      endY = cup.y + 1;
      const turn = box(chart.querySelector('.total')).y - 8 - i * 12;
      // Break the second line where it crosses the first one.
      const bridge = i ? ' m 0 8' : '';
      d += ` H ${rail - 8} q 8 0 8 8 V ${turn - 8} q 0 8 -8 8 H ${endX + 8} q -8 0 -8 8${bridge} V ${endY}`;
    } else if (i === 1 && !shared) {
      // Approach the second glass from below, clearing the first glass.
      endX = cup.x + cup.width / 2;
      endY = cup.y + cup.height * .94;
      const track = Math.max(y, endY + 14);
      const notes = box(chart.querySelector('.notes'));
      const bend = notes.x + notes.width;
      d += ` H ${bend - 20} C ${bend + 10} ${y} ${bend} ${track} ${bend + 36} ${track} H ${endX - 18} Q ${endX} ${track} ${endX} ${endY}`;
    } else {
      endY = cup.y + cup.height * (i === 0 ? .35 : .71);
      endX = cup.x + cup.width * (i === 0 ? .08 : .11);
      const start = Math.max(x + source.width + 8, endX - 100);
      const mid = (start + endX) / 2;
      d += ` H ${start} C ${mid} ${y} ${mid} ${endY} ${endX} ${endY}`;
    }
    const [path, from, to] = wires.children[i].children;
    path.setAttribute('d', d);
    from.setAttribute('cx', x);
    from.setAttribute('cy', y);
    to.setAttribute('cx', endX);
    to.setAttribute('cy', endY);
  });
}

function update(answer) {
  const state = answer?.dataset.answer ?? 'unknown';
  const resolved = state !== 'unknown';
  const observations = [
    { drink: 'lunch', ml: 240 },
    { drink: resolved ? (state === 'same' ? 'lunch' : 'after-lunch') : null, ml: 240 }
  ];
  const drinks = new Map(observations.map(({ drink, ml }) => [drink, ml]));

  chart.dataset.choice = state;
  for (const button of choices) button.setAttribute('aria-pressed', String(button === answer));
  reset.disabled = !resolved;
  reply.hidden = !resolved;
  reply.querySelector('span').textContent = answer?.querySelector('span').textContent ?? '';
  glasses[1].querySelector('use').setAttribute('href', resolved ? '#juice' : '#uncertain');
  document.querySelector('#volume').textContent = resolved
    ? [...drinks.values()].reduce((sum, ml) => sum + ml, 0) : '—';
  document.querySelector('#reason').textContent = !resolved ? 'Same cup?'
    : drinks.size === 1 ? 'One cup reported twice' : 'Two cups';
  connectNotes();
}

for (const button of choices) button.addEventListener('click', () => update(button));
reset.addEventListener('click', () => {
  update();
  choices[0].focus({ preventScroll: true });
});
const observer = new ResizeObserver(connectNotes);
observer.observe(wires);
observer.observe(chart.querySelector('.notes'));
document.fonts.ready.then(connectNotes);
update();
