const cards = document.querySelector('#cards');
const filters = document.querySelector('#filters');
const count = document.querySelector('#count');
const empty = document.querySelector('#empty');
const search = document.querySelector('#search');
let areas = [];
let category = 'すべて';

function make(tag, className, value) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (value) el.textContent = value;
  return el;
}

function render() {
  const query = search.value.trim().toLocaleLowerCase('ja');
  const shown = areas.filter(area => (category === 'すべて' || area.category === category) &&
    [area.name, area.category, area.summary, area.guide].some(text => text.toLocaleLowerCase('ja').includes(query)));
  const fragment = document.createDocumentFragment();
  for (const area of shown) {
    const card = make('article', 'card');
    const head = make('div', 'card-head');
    head.append(make('span', 'number', String(area.id).padStart(2, '0')), make('span', 'badge', area.category));
    card.append(head, make('h3', '', area.name), make('p', '', area.summary));
    const guide = make('p', 'guide');
    guide.append(make('strong', '', '立ち寄り案内　'), document.createTextNode(area.guide));
    card.append(guide);
    fragment.append(card);
  }
  cards.replaceChildren(fragment);
  count.textContent = `${shown.length} 地域を表示`;
  empty.hidden = shown.length !== 0;
}

fetch('areas.json').then(response => {
  if (!response.ok) throw new Error('地域データを読み込めません');
  return response.json();
}).then(data => {
  areas = data;
  for (const item of ['すべて', ...new Set(areas.map(area => area.category))]) {
    const button = make('button', '', item);
    button.type = 'button';
    button.setAttribute('aria-pressed', item === category);
    button.addEventListener('click', () => {
      category = item;
      filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
      render();
    });
    filters.append(button);
  }
  render();
}).catch(() => { count.textContent = '地域データを読み込めませんでした。'; });
search.addEventListener('input', render);
