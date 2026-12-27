const cards = document.querySelector('#cards');
const filters = document.querySelector('#filters');
const count = document.querySelector('#count');
const empty = document.querySelector('#empty');
const search = document.querySelector('#search');
let areas = [];
let category = 'すべて';
let termPattern;

function searchLink(label) {
  const link = make('a', 'place-link', label);
  link.href = `https://www.google.com/search?q=${encodeURIComponent(`バンコク ${label}`)}`;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', `${label}をGoogleで検索`);
  return link;
}

function linkedText(value) {
  const fragment = document.createDocumentFragment();
  let position = 0;
  termPattern.lastIndex = 0;
  for (const match of value.matchAll(termPattern)) {
    fragment.append(document.createTextNode(value.slice(position, match.index)), searchLink(match[0]));
    position = match.index + match[0].length;
  }
  fragment.append(document.createTextNode(value.slice(position)));
  return fragment;
}

function make(tag, className, value) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (value) el.textContent = value;
  return el;
}

function render() {
  const query = search.value.trim().toLocaleLowerCase('ja');
  const shown = areas.filter(area => (category === 'すべて' || area.category === category) &&
    [area.name, area.category, area.summary, area.guide, AREA_DETAILS[area.id - 1]].some(text => text.toLocaleLowerCase('ja').includes(query)));
  const fragment = document.createDocumentFragment();
  for (const area of shown) {
    const card = make('article', 'card');
    const head = make('div', 'card-head');
    head.append(make('span', 'number', String(area.id).padStart(2, '0')), make('span', 'badge', area.category));
    const title = make('h3');
    title.append(searchLink(area.name));
    const summary = make('p');
    summary.append(linkedText(area.summary));
    card.append(head, title, summary);
    const guide = make('p', 'guide');
    guide.append(make('strong', '', '観光案内　'), linkedText(AREA_DETAILS[area.id - 1]));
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
  const linkTerms = [...new Set([...PLACE_TERMS, ...areas.map(area => area.name)])].sort((a, b) => b.length - a.length);
  termPattern = new RegExp(linkTerms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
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
