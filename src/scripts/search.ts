import { createCity, type Plot } from '../lib/city';
import type { Zone } from '../lib/listings';

const find = <T extends Element>(selector: string) =>
  document.querySelector<T>(selector)!;
const form = find<HTMLFormElement>('.sentence');
const [deal, what, where, limit] = ['deal', 'what', 'where', 'limit'].map(
  (name) => form.elements.namedItem(name) as HTMLSelectElement,
);
const found = find<HTMLElement>('.found');
const more = find<HTMLButtonElement>('.more');
const rows = [...document.querySelectorAll<HTMLElement>('.ads li')];
const ads = rows.map((row) => ({
  row,
  ...(row.dataset as { id: string; kind: Plot['kind']; zone: Zone }),
  price: Number(row.dataset.price),
  rent: row.dataset.rent === 'true',
}));
const FIRST = 9;

let city: ReturnType<typeof createCity> | undefined;
let all = false;

function update() {
  for (const option of limit.options)
    option.hidden = option.disabled =
      !!option.dataset.deal && option.dataset.deal !== deal.value;
  if (limit.selectedOptions[0]?.disabled) limit.value = '';

  const match = ads.filter(
    (ad) =>
      ad.rent === (deal.value === 'rent') &&
      (!what.value || ad.kind === what.value) &&
      (!where.value || ad.zone === where.value) &&
      (!limit.value || ad.price <= Number(limit.value)),
  );
  for (const { row } of ads) row.hidden = true;
  match.forEach(({ row }, i) => (row.hidden = !all && i >= FIRST));
  more.hidden = all || match.length <= FIRST;
  const text = match.length > 1 ? 'many' : match.length ? 'one' : 'none';
  found.textContent = found.dataset[text]!.replace('{}', `${match.length}`);
  document.body.classList.toggle('nothing', !match.length);
  choose();
  city?.light(
    new Set(match.map((ad) => ad.id)),
    (where.value || undefined) as Zone | undefined,
  );
}

form.addEventListener('submit', (event) => event.preventDefault());
form.addEventListener('change', () => {
  all = false;
  update();
});
more.addEventListener('click', () => {
  const next = rows.filter((row) => !row.hidden).length;
  all = true;
  update();
  // Go on from the first new one, for whoever uses the keyboard.
  rows
    .filter((row) => !row.hidden)
    [next]?.querySelector('a')
    ?.focus({ preventScroll: true });
});

/* The card of one building */
const card = find<HTMLElement>('.card');
function choose(id?: string) {
  const ad = ads.find((one) => one.id === id);
  card.hidden = !ad;
  if (ad) card.querySelector('div')!.innerHTML = ad.row.innerHTML;
  city?.mark(id);
}
card.querySelector('button')!.addEventListener('click', () => choose());

const canvas = find<HTMLCanvasElement>('canvas');
const labels = new Map(
  [...document.querySelectorAll<HTMLElement>('.zone')].map((label) => [
    label.dataset.zone as Zone,
    label,
  ]),
);
try {
  city = createCity(
    canvas,
    ads,
    labels,
    matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  document.body.classList.add('drawn');
} catch {
  // Without WebGL, the sentence and the list still work.
  document.body.classList.add('flat');
}

let from: { x: number; last: number; moved: boolean } | undefined;
canvas.addEventListener('pointerdown', (event) => {
  from = { x: event.clientX, last: event.clientX, moved: false };
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', (event) => {
  if (!from) {
    if (event.pointerType === 'mouse')
      canvas.style.cursor = city?.at(event.clientX, event.clientY)
        ? 'pointer'
        : 'grab';
    return;
  }
  if (Math.abs(event.clientX - from.x) > 6) from.moved = true;
  if (from.moved) city?.spin((from.last - event.clientX) * 0.006);
  from.last = event.clientX;
});
canvas.addEventListener('pointerup', (event) => {
  if (from && !from.moved) choose(city?.at(event.clientX, event.clientY));
  from = undefined;
});
canvas.addEventListener('pointercancel', () => (from = undefined));

/* The math */
const sum = find<HTMLFormElement>('.sum form');
const calculate = () => {
  const value = (name: string) =>
    (sum.elements.namedItem(name) as HTMLInputElement).valueAsNumber;
  const price = value('price');
  const year = value('rent') * 12;
  const good = price > 0 && year > 0;
  const show = (selector: string, number: number, unit = '') =>
    (find(selector).textContent = good
      ? number.toLocaleString(document.documentElement.lang, {
          maximumFractionDigits: 1,
        }) + unit
      : '–');
  show('.yield', (year / price) * 100, '%');
  show('.years', price / year);
};
sum.addEventListener('input', calculate);
sum.addEventListener('submit', (event) => event.preventDefault());

update();
calculate();
