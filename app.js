'use strict';
const $ = selector => document.querySelector(selector);
const areaDialog = $('#area-dialog'), sourceDialog = $('#source-dialog');
const params = new URLSearchParams(location.search);
const THEMES = [
  ['all','すべて',null], ['history','寺院・歴史',/寺院|寺|歴史|宮殿|王宮/],
  ['food','食・市場',/料理|飲食|食堂|市場|屋台|海鮮/], ['shopping','買い物',/モール|買い物|百貨店|雑貨|卸売/],
  ['cafe','カフェ',/カフェ|ベーカリー/], ['nature','緑・水辺',/公園|緑地|運河|河畔|自然|田園|マングローブ/],
  ['transport','交通',/BTS|MRT|鉄道|空港|駅|バス/]
];
const COLORS = {歴史:'#946044',観光:'#a64d7d',商業:'#a46712',業務:'#3f65a1',住宅:'#397859',交通:'#087d85',産業:'#776583',郊外:'#758734'};
const SOURCES = {city:['52地域の全体図',2],center:['中心市街地の拡大図',3],administrative:['都の外形と主要行政区',1],rail:['鉄道接続・検証資料',8]};
let areas=[], shown=[], termPattern, map, detailMap, markerLayer, locationDisplay, savedPlaces, routePlanner;
let category=params.get('category') || 'all';
let theme=THEMES.some(t=>t[0]===params.get('theme')) ? params.get('theme') : 'all';
let savedOnly=params.get('saved')==='1', listOnly=params.get('view')==='list';
let selectedId=null, sourceZoom=100, toastTimer;
const markers=new Map();
let saved=new Set();
try {
  const data=JSON.parse(localStorage.getItem('bangkok-saved-areas') || '[]');
  if(Array.isArray(data)) saved=new Set(data.filter(n=>Number.isInteger(n) && n>=1 && n<=52));
} catch { /* Saving remains available for this visit if storage is disabled. */ }

function make(tag,className='',value='') {
  const el=document.createElement(tag);
  if(className) el.className=className;
  if(value) el.textContent=value;
  return el;
}
function button(label,className,action) {
  const el=make('button',className,label);el.type='button';el.addEventListener('click',action);UI.decorate(el,label);return el;
}
function link(label,href,className='') {
  const el=make('a',className,label);el.href=href;el.target='_blank';el.rel='noopener noreferrer';return el;
}
function linkedText(value) {
  const fragment=document.createDocumentFragment();
  if(!termPattern) return document.createTextNode(value);
  let position=0;termPattern.lastIndex=0;
  for(const match of value.matchAll(termPattern)) {
    const place=link(match[0],`https://www.google.com/search?q=${encodeURIComponent('バンコク '+match[0])}`,'place-link');
    place.setAttribute('aria-label',`${match[0]}をGoogleで検索（新しいタブ）`);
    fragment.append(document.createTextNode(value.slice(position,match.index)),place);
    position=match.index+match[0].length;
  }
  fragment.append(document.createTextNode(value.slice(position)));return fragment;
}
function notify(message) {
  clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').hidden=false;
  toastTimer=setTimeout(()=>{$('#toast').hidden=true;},3500);
}
function normalize(text) {
  return text.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
}
function searchable(a) {const guide=AREA_GUIDES[a.id];return `${a.name} ${a.category} ${a.summary} ${a.guide} ${AREA_DETAILS[a.id-1]} ${VISIT_TIPS[a.id-1]} ${guide.overview} ${guide.highlights.flat().join(' ')} ${guide.walk}`;}
function syncURL() {
  const url=new URL(location.href);
  for(const [key,value] of Object.entries({q:$('#search').value.trim(),category:category==='all'?'':category,theme:theme==='all'?'':theme,saved:savedOnly?'1':'',view:listOnly?'list':''})) {
    if(value) url.searchParams.set(key,value);else url.searchParams.delete(key);
  }
  history.replaceState(null,'',url);
}
function saveButton(area,detailed=false) {
  const el=button('',detailed?'detail-save':'save-button',()=>toggleSaved(area.id));
  el.dataset.save=area.id;updateSaveButton(el);return el;
}
function updateSaveButton(el) {
  const id=Number(el.dataset.save),active=saved.has(id),area=areas.find(a=>a.id===id);
  el.setAttribute('aria-pressed',String(active));
  el.textContent=el.classList.contains('detail-save')?(active?'★ 保存済み':'☆ この地域を保存'):(active?'★':'☆');
  el.setAttribute('aria-label',`${area?.name || ''}を${active?'保存から外す':'保存する'}`);
  UI.set(el,'star',el.getAttribute('aria-label'));
}
function toggleSaved(id) {
  if(saved.has(id)) saved.delete(id);else saved.add(id);
  let persistent=true;
  try {localStorage.setItem('bangkok-saved-areas',JSON.stringify([...saved]));} catch {persistent=false;}
  document.querySelectorAll('[data-save]').forEach(updateSaveButton);$('#saved-count').textContent=saved.size;
  if(savedOnly) render();
  notify(!persistent?'この訪問中のみ保存します（ブラウザの保存領域を利用できません）':saved.has(id)?'気になる地域に保存しました':'保存から外しました');
}
function render() {
  const words=normalize($('#search').value.trim()).split(/\s+/).filter(Boolean),pattern=THEMES.find(t=>t[0]===theme)[2];
  shown=areas.filter(a=>(category==='all'||a.category===category)&&(!savedOnly||saved.has(a.id))&&(!pattern||pattern.test(searchable(a)))&&words.every(w=>/^\d{1,2}$/.test(w)?a.id===Number(w):normalize(searchable(a)).includes(w)));
  const fragment=document.createDocumentFragment();
  for(const area of shown) {
    const card=make('article','card');card.dataset.area=area.id;
    const open=button('','card-open',()=>openArea(area,'list'));
    open.setAttribute('aria-label',`${String(area.id).padStart(2,'0')} ${area.name}の詳細を開く`);
    const heading=make('span','card-heading');heading.append(make('span','number',String(area.id).padStart(2,'0')),make('span','badge',area.category));
    const action=make('span','card-action','詳しく読む');action.append(make('span','','↗'));
    open.append(heading,make('span','card-title',area.name),make('span','card-summary',area.summary),make('span','card-guide',AREA_DETAILS[area.id-1]),action);
    card.append(open,saveButton(area));fragment.append(card);
  }
  $('#cards').replaceChildren(fragment);
  $('#count').replaceChildren(make('strong','',String(shown.length)),document.createTextNode(' / 52 地域'));
  $('#empty').hidden=shown.length!==0;
  $('#empty-message').textContent=savedOnly&&saved.size===0?'カードの☆を押して、気になる地域を保存してください。':'検索語や条件を変えてみてください。';
  $('#clear-search').hidden=!$('#search').value;$('#saved-only').setAttribute('aria-pressed',String(savedOnly));$('#saved-count').textContent=saved.size;$('#category').value=category;
  const filters=[$('#search').value.trim()&&`「${$('#search').value.trim()}」`,category!=='all'&&category,theme!=='all'&&THEMES.find(t=>t[0]===theme)[1],savedOnly&&'お気に入り地域'].filter(Boolean);
  $('#active-filters').hidden=!filters.length;$('#filter-summary').textContent=filters.join(' · ');
  document.querySelectorAll('[data-theme]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.theme===theme)));
  if(markerLayer) {markerLayer.clearLayers();shown.forEach(a=>markerLayer.addLayer(markers.get(a.id)));requestAnimationFrame(layoutMapLabels);}
  syncURL();
}
function icon(area,selected=false) {
  const shell=make('div'),dot=make('span','pin-dot');dot.style.setProperty('--pin-color',COLORS[area.category]);
  dot.append(make('span','',String(area.id).padStart(2,'0')));shell.append(dot,make('span','pin-label',area.name));
  return L.divIcon({className:'area-pin'+(selected?' is-selected':''),html:shell.innerHTML,iconSize:[28,28],iconAnchor:[14,14]});
}
function tileLayer(target,onError) {
  const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'});
  tiles.on('tileerror',onError);tiles.addTo(target);return tiles;
}
function allBounds() {return L.latLngBounds(areas.map(a=>[a.lat,a.lng]));}
function fitResults() {if(map&&shown.length) map.fitBounds(shown.map(a=>[a.lat,a.lng]),{padding:[45,45],maxZoom:14});}
function layoutMapLabels() {
  if(!map||listOnly) return;
  $('#map').classList.toggle('overview-map',map.getZoom()<12);
  const size=map.getSize(),occupied=[],priority=[1,8,16,22,38,41,49,34,35,29];
  const ordered=[...shown].sort((a,b)=>{
    const rank=x=>x.id===selectedId?-100:priority.includes(x.id)?priority.indexOf(x.id):100+x.id;
    return rank(a)-rank(b);
  });
  for(const a of ordered) {
    const label=markers.get(a.id)?.getElement()?.querySelector('.pin-label');if(!label) continue;
    label.style.display='';const p=map.latLngToContainerPoint([a.lat,a.lng]);
    const r={x:p.x+15,y:p.y-12,w:label.offsetWidth+9,h:label.offsetHeight+7};
    const outside=r.x<0||r.y<0||r.x+r.w>size.x||r.y+r.h>size.y;
    const overlap=occupied.some(o=>r.x<o.x+o.w&&r.x+r.w>o.x&&r.y<o.y+o.h&&r.y+r.h>o.y);
    if(outside||overlap) {label.style.display='none';markers.get(a.id).setZIndexOffset(0);}
    else {occupied.push(r);markers.get(a.id).setZIndexOffset(2000-occupied.length);}
  }
}
function initMap() {
  if(!window.L) {$('#map-error').hidden=false;$('#recenter-location').disabled=true;$('#map').addEventListener('click',()=>openSource('city'));document.querySelectorAll('.map-presets button').forEach(b=>b.disabled=true);return;}
  $('#map').replaceChildren();map=L.map('map',{scrollWheelZoom:false,zoomControl:false});
  L.control.zoom({position:'bottomright',zoomInTitle:'地図を拡大',zoomOutTitle:'地図を縮小'}).addTo(map);
  tileLayer(map,()=>{$('#map-error').hidden=false;});markerLayer=L.layerGroup().addTo(map);
  locationDisplay=new LocationDisplay(map);
  savedPlaces=new SavedPlaces(map,tileLayer);$('#open-hotels').disabled=false;
  $('#nav-places').disabled=false;
  routePlanner=new RoutePlanner(map,tileLayer);$('#nav-route').disabled=false;
  savedPlaces.renderSaved();savedPlaces.syncRouteButton();
  $('#explore-place-search').disabled=false;$('#explore-place-search').addEventListener('click',()=>routePlanner.findPlace($('#search').value.trim()));
  for(const a of areas) {
    const marker=L.marker([a.lat,a.lng],{icon:icon(a),title:`${a.name}の詳細を開く`,alt:`${a.name}の詳細を開く`,keyboard:true,riseOnHover:true});
    marker.on('click',()=>openArea(a,'map'));marker.on('add',()=>marker.getElement()?.setAttribute('aria-label',`${a.name}の詳細を開く`));markers.set(a.id,marker);
  }
  map.on('zoomend moveend resize',layoutMapLabels);map.setView([13.752,100.548],12);
  $('#map-all').addEventListener('click',()=>map.fitBounds(allBounds(),{padding:[35,35]}));
  $('#map-center').addEventListener('click',()=>map.setView([13.752,100.548],13));$('#map-results').addEventListener('click',fitResults);
  new ResizeObserver(()=>{map.invalidateSize();layoutMapLabels();}).observe($('#map'));
  locationDisplay.start();
}
function detailSection(title,text,className='') {
  const section=make('details','detail-fold'),summary=make('summary');summary.append(make('h3','',title));section.append(summary);
  if(/歩き|ヒント/.test(title)){
    const list=make('ul','guide-points');for(const sentence of text.match(/[^。]+。?/g)||[text]){const li=make('li');li.append(linkedText(sentence));list.append(li);}section.append(list);
  }else{const p=make('p',className);p.append(linkedText(text));section.append(p);}return section;
}
function openArea(area,origin='link') {
  if(!area) return;
  selectedId=area.id;if(detailMap) {detailMap.remove();detailMap=null;}
  const content=$('#detail-content');content.replaceChildren();
  const hero=make('div','detail-hero'),kicker=make('div','detail-kicker');kicker.append(make('span','number',String(area.id).padStart(2,'0')),make('span','badge',area.category));
  const title=make('h2','',area.name);title.id='detail-title';const actions=make('div','detail-actions');
  $('#area-dialog .dialog-top>span').textContent=area.name;
  actions.append(saveButton(area,true),button('✎ メモ','detail-memo',()=>personalMemo.open()),button('リンクをコピー','',()=>copyAreaLink(area)),link('Google マップで地域を検索 ↗',`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('バンコク '+area.name)}`));
  hero.append(kicker,title,actions);
  if(savedPlaces) actions.append(button('ホテル・保存した場所','',()=>savedPlaces.open()));
  if(routePlanner)actions.append(button('ルートを編集','detail-route',()=>routePlanner.open()));
  const body=make('div','detail-body'),main=make('div','detail-main'),aside=make('aside','detail-aside');
  const guide=AREA_GUIDES[area.id];
  const quick=make('p','detail-quick',guide.overview.split('。')[0]+'。');hero.insertBefore(quick,actions);
  const highlights=make('section','detail-highlights');highlights.append(make('h3','','見どころと楽しみ方'));
  const facilitySearch=make('input');facilitySearch.type='search';facilitySearch.className='facility-filter';facilitySearch.placeholder='この地域の施設を絞り込む';facilitySearch.setAttribute('aria-label',area.name+'の施設・見どころを絞り込む');highlights.append(facilitySearch);
  const facilityEmpty=make('p','facility-empty','一致する施設がありません。検索語を変えてください。');facilityEmpty.hidden=true;
  for(const [highlightIndex,[name,description]] of guide.highlights.entries()) {
    const card=make('article','facility-card');card.dataset.search=normalize(name+' '+description);
    const item=make('details','detail-highlight'),heading=make('h4','',name),summary=make('summary'),paragraph=make('div','facility-description');
    const teaser=make('span','facility-teaser',description.split('。')[0]+'。');summary.append(heading,teaser);
    const sentences=description.match(/[^。]+。?/g)||[description];
    for(const sentence of sentences){const line=make('p');line.append(linkedText(sentence));paragraph.append(line);}
    item.append(summary,paragraph);card.append(item);
    if(routePlanner) {
      termPattern.lastIndex=0;const choices=FACILITY_OPTIONS[name]||[...new Set([...name.matchAll(termPattern)].map(m=>m[0]))];if(!choices.length)choices.push(name);
      const tools=make('div','highlight-route-tools'),select=make('select');select.setAttribute('aria-label',name+'からルートに追加する施設');
      for(const choice of choices){const option=make('option','',choice);option.value=choice;select.append(option);}
      if(choices.length>1)tools.append(select);
      const add=button('＋ 位置を確認してルートへ','',()=>routePlanner.findPlace(select.value));UI.set(add,'route','施設の位置を確認してルートに追加','ルートへ');tools.append(add);item.append(tools);
      const quickAdd=button('','facility-quick-add',()=>{if(choices.length===1)routePlanner.findPlace(choices[0]);else{item.open=true;select.focus({preventScroll:true});tools.scrollIntoView({block:'nearest',behavior:'smooth'});}});UI.set(quickAdd,'plus',name+'をルートに追加');card.append(quickAdd);
      const maps=link('地図で見る',`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(select.value+' Bangkok')}`,'facility-map-link');UI.set(maps,'map',select.value+'をGoogleマップで確認','地図');tools.append(maps);
      select.addEventListener('change',()=>{maps.href=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(select.value+' Bangkok')}`;UI.set(maps,'map',select.value+'をGoogleマップで確認','地図');});
      card.append(facilityCompare.choice({key:area.id+':'+highlightIndex,name,area:area.name,sentences,walk:guide.walk.split('。')[0]+'。',choices}));
    }
    highlights.append(card);
  }
  highlights.append(facilityEmpty);
  facilitySearch.addEventListener('input',()=>{const words=normalize(facilitySearch.value.trim()).split(/\s+/).filter(Boolean);let count=0;for(const card of highlights.querySelectorAll('.facility-card')){card.hidden=!words.every(w=>card.dataset.search.includes(w));if(!card.hidden)count++;}facilityEmpty.hidden=count>0;});
  main.append(highlights,detailSection('この街について',guide.overview),detailSection('街歩きの組み立て方',guide.walk),detailSection('訪ねるときのヒント',VISIT_TIPS[area.id-1]),detailSection('ほかにも立ち寄りたい場所',area.guide,'detail-original'));
  const transport=area.summary.split('。').filter(s=>/BTS|MRT|ARL|空港|駅|バス|鉄道/.test(s));
  main.append(detailSection('移動の手がかり',transport.length?transport.join('。')+'。訪問する施設の名称で、駅からの経路を確認してください。':'訪問したい施設を先に決め、施設名で経路を確認すると移動を組み立てやすくなります。'));
  if(origin==='list') {
    const section=make('section','detail-map-section');section.append(make('h3','','バンコクの中の位置'));
    const host=make('div');host.id='detail-map';host.setAttribute('aria-label',`${area.name}の位置を示すバンコク地図`);section.append(host);
    const controls=make('div','detail-map-actions');controls.append(button('バンコク全体','',()=>detailMap?.fitBounds(allBounds(),{padding:[20,20]})),button('この地域を拡大','',()=>detailMap?.setView([area.lat,area.lng],14)));
    const locate=button('','location-icon',()=>{if(detailMap) locationDisplay?.showOnMap(detailMap);});locate.id='detail-locate';locate.setAttribute('aria-label','現在地を取得');locate.append($('#recenter-location svg').cloneNode(true));controls.append(locate);
    const locationMessage=make('p');locationMessage.id='detail-location-message';locationMessage.setAttribute('role','status');
    const error=make('p','detail-map-error','背景地図を読み込めません。地域検索リンクをご利用ください。');error.id='detail-map-error';error.hidden=true;
    section.append(controls,locationMessage,error,make('p','','ピンは地域の代表地点です。施設の入口を示すものではありません。'));aside.append(section);
  }
  const nearby=[...areas].filter(a=>a.id!==area.id).sort((a,b)=>distance(area,a)-distance(area,b)).slice(0,3);
  const related=make('details','aside-fold'),relatedSummary=make('summary','', '近くの地域');related.append(relatedSummary,make('p','','代表座標が近い地域です。移動時間や経路順を示すものではありません。'));
  for(const next of nearby) related.append(button(`${String(next.id).padStart(2,'0')}  ${next.name}  ↗`,'nearby-button',()=>openArea(next,'link')));
  aside.append(related);
  if(guide.sources?.length) {
    const sources=make('details','aside-fold');sources.append(make('summary','','施設・街の案内'));
    for(const [label,url] of guide.sources) sources.append(link(label+' ↗',url));
    aside.append(sources);
  }
  const contents=make('nav','detail-contents');contents.setAttribute('aria-label','説明の見出しへ移動');
  const destinations=[['見どころ',highlights],['街の紹介',main.children[1]],['歩き方',main.children[2]]];
  if(origin==='list')destinations.push(['地図',aside.querySelector('.detail-map-section')]);
  for(const [label,target] of destinations) {
    target.tabIndex=-1;
    contents.append(button(label,'',()=>{if(target.tagName==='DETAILS')target.open=true;target.focus({preventScroll:true});areaDialog.scrollTo({top:target.getBoundingClientRect().top-areaDialog.getBoundingClientRect().top+areaDialog.scrollTop-80,behavior:'smooth'});}));
  }
  const dock=make('div','detail-dock');
  const back=button('','',()=>areaDialog.close());UI.set(back,'map',origin==='map'?'地図に戻る':'一覧に戻る',origin==='map'?'地図へ':'一覧へ');
  const trip=button('','',()=>routePlanner?.open());UI.set(trip,'route','ルートを編集','ルート');dock.append(back,facilityCompare.launch(),trip);
  body.append(main,aside);content.append(hero,contents,body,dock);facilityCompare.update();
  document.body.classList.add('modal-open');if(!areaDialog.open) areaDialog.showModal();areaDialog.scrollTop=0;$('#close-detail').focus({preventScroll:true});
  history.replaceState(null,'',location.pathname+location.search+`#area-${area.id}`);
  for(const [id,marker] of markers) marker.getElement()?.classList.toggle('is-selected',id===area.id);
  layoutMapLabels();if(origin==='list') requestAnimationFrame(()=>initDetailMap(area));
}
function distance(a,b) {return (a.lat-b.lat)**2+((a.lng-b.lng)*Math.cos(a.lat*Math.PI/180))**2;}
function initDetailMap(area) {
  const host=$('#detail-map');if(!host||!areaDialog.open) return;
  if(!window.L) {host.append(make('p','notice','地図を読み込めません。地域検索リンクをご利用ください。'));return;}
  detailMap=L.map(host,{scrollWheelZoom:false,zoomControl:false});L.control.zoom({position:'bottomright',zoomInTitle:'地図を拡大',zoomOutTitle:'地図を縮小'}).addTo(detailMap);
  tileLayer(detailMap,()=>{const error=$('#detail-map-error');if(error) error.hidden=false;});
  detailMap.fitBounds(allBounds(),{padding:[20,20]});L.marker([area.lat,area.lng],{icon:icon(area,true),title:area.name,alt:area.name}).addTo(detailMap);detailMap.invalidateSize();
  detailMap.areaPoint=[area.lat,area.lng];
  locationDisplay?.addMap(detailMap);
  savedPlaces?.addMap(detailMap);
  if(savedPlaces)host.parentElement.append(savedPlaces.focusControl(detailMap));
  locationDisplay?.syncDetails();
  if(locationDisplay?.position) locationDisplay.center(detailMap);
}
async function copyAreaLink(area) {
  const url=new URL(location.href);url.search='';url.hash=`area-${area.id}`;
  try {await navigator.clipboard.writeText(url.href);notify('地域のリンクをコピーしました');} catch {window.prompt('この地域のURLをコピーしてください',url.href);}
}
function updateBodyLock() {document.body.classList.toggle('modal-open',!!document.querySelector('dialog[open]'));}
areaDialog.addEventListener('close',()=>{if(detailMap) {detailMap.remove();detailMap=null;}updateBodyLock();if(/^#area-\d+$/.test(location.hash)) history.replaceState(null,'',location.pathname+location.search);});
$('#close-detail').addEventListener('click',()=>areaDialog.close());$('#close-source').addEventListener('click',()=>sourceDialog.close());sourceDialog.addEventListener('close',updateBodyLock);
for(const dialog of [areaDialog,sourceDialog]) dialog.addEventListener('click',event=>{const r=dialog.getBoundingClientRect();if(event.target===dialog&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)) dialog.close();});
function openSource(key) {
  const [title]=SOURCES[key];$('#source-title').textContent=title;$('#source-image').src=`assets/${key}.webp`;$('#source-image').alt=title;$('#source-file-link').href=`assets/${key}.webp`;
  sourceZoom=100;applySourceZoom();sourceDialog.showModal();document.body.classList.add('modal-open');$('.source-canvas').scrollTo(0,0);
}
function applySourceZoom() {
  $('#source-image').style.width=`${sourceZoom}%`;$('#source-zoom-level').textContent=`${sourceZoom}%`;$('#source-zoom-out').disabled=sourceZoom<=100;$('#source-zoom-in').disabled=sourceZoom>=400;
}
document.querySelectorAll('[data-source]').forEach(el=>el.addEventListener('click',()=>openSource(el.dataset.source)));
$('#source-zoom-in').addEventListener('click',()=>{sourceZoom=Math.min(400,sourceZoom+50);applySourceZoom();});
$('#source-zoom-out').addEventListener('click',()=>{sourceZoom=Math.max(100,sourceZoom-50);applySourceZoom();});
$('#source-fit').addEventListener('click',()=>{sourceZoom=100;applySourceZoom();$('.source-canvas').scrollTo(0,0);});
function setViewMode(isList) {
  listOnly=isList;$('#explorer').classList.toggle('list-only',isList);$('#view-map').setAttribute('aria-pressed',String(!isList));$('#view-list').setAttribute('aria-pressed',String(isList));
  $('#nav-map').setAttribute('aria-pressed',String(!isList));$('#nav-areas').setAttribute('aria-pressed',String(isList));
  if(map&&!isList) requestAnimationFrame(()=>{map.invalidateSize();layoutMapLabels();});syncURL();
}
$('#view-map').addEventListener('click',()=>setViewMode(false));$('#view-list').addEventListener('click',()=>setViewMode(true));
$('#nav-map').addEventListener('click',()=>{setViewMode(false);$('#map-panel').scrollIntoView({behavior:'smooth',block:'start'});});
$('#nav-areas').addEventListener('click',()=>{setViewMode(true);$('.browse-panel').scrollIntoView({behavior:'smooth',block:'start'});});
$('#nav-memo').addEventListener('click',()=>personalMemo.open());
$('#nav-places').addEventListener('click',()=>{if(savedPlaces){savedPlaces.open();const saved=$('.dialog-saved-places');saved.open=true;}});
$('#search').value=params.get('q')||'';$('#search').addEventListener('input',render);
$('#clear-search').addEventListener('click',()=>{$('#search').value='';render();$('#search').focus();});
$('#category').addEventListener('change',event=>{category=event.target.value;render();});$('#saved-only').addEventListener('click',()=>{savedOnly=!savedOnly;render();});
$('#header-saved').addEventListener('click',()=>{savedOnly=true;category='all';theme='all';$('#search').value='';render();$('.browse-panel').scrollIntoView({behavior:'smooth',block:'start'});});
$('#reset-filters').addEventListener('click',()=>{category='all';theme='all';savedOnly=false;$('#search').value='';render();});
$('#clear-filters').addEventListener('click',()=>{$('#reset-filters').click();$('#search').focus({preventScroll:true});});
function openHash() {const match=location.hash.match(/^#area-(\d+)$/);if(match) openArea(areas.find(a=>a.id===Number(match[1])),'link');}
window.addEventListener('hashchange',openHash);
async function init() {
  try {
    const response=await fetch('areas.json?v=3');if(!response.ok) throw new Error('areas');areas=await response.json();
    const terms=[...new Set([...PLACE_TERMS,...Object.values(AREA_GUIDES).flatMap(guide=>guide.terms||[]),...areas.map(a=>a.name)])].sort((a,b)=>b.length-a.length);
    termPattern=new RegExp(terms.map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
    const categories=[...new Set(areas.map(a=>a.category))];if(!categories.includes(category)) category='all';
    for(const value of categories) {const option=make('option','',value);option.value=value;$('#category').append(option);}
    for(const [key,label] of THEMES) {const el=button(label,'',()=>{theme=key;render();});el.dataset.theme=key;$('#themes').append(el);}
    const quickThemes=make('div','quick-themes');quickThemes.setAttribute('role','group');quickThemes.setAttribute('aria-label','目的から地域を探す');
    for(const key of ['all','history','food','cafe','shopping','nature']){const [,label]=THEMES.find(t=>t[0]===key);const chip=button(label,'',()=>{theme=key;render();});chip.dataset.theme=key;quickThemes.append(chip);}
    $('.search-controls').append(quickThemes);
    initMap();render();setViewMode(listOnly);openHash();
  } catch(error) {console.error(error);$('#load-error').hidden=false;$('#count').textContent='読み込みに失敗しました';}
  try {
    const response=await fetch('source.json');if(!response.ok) throw new Error('source');const source=await response.json(),colors=['#668b35','#3c826c','#3566a3','#a54f4c'];
    source.routes.forEach((route,index)=>{
      const item=make('details','route');item.open=index===0;item.style.setProperty('--route-color',colors[index]);item.append(make('summary','',route.name));
      const content=make('div','route-content'),list=make('ol','station-list');
      for(const station of route.stations) {const li=make('li'),area=areas.find(a=>a.name===station);li.append(area?button(station,'',()=>openArea(area,'link')):document.createTextNode(station));list.append(li);}
      content.append(list,make('p','route-note','下線のある地域名から、街の詳細を開けます。'));item.append(content);$('#routes').append(item);
    });
  } catch {$('#routes-error').hidden=false;}
}
init();
