'use strict';

// Shared by both editions: scan, read and search without opening each entry.
function facilityReadingCard({name,description,area,index,guide,city}) {
  const card=make('article','facility-card facility-reading-card');
  card.dataset.search=normalize(name+' '+description);
  // Only curated place names are destinations; descriptive headings are plain text.
  const choices=FACILITY_OPTIONS[name]||[];
  const heading=make('h4','facility-name-links');
  if(!choices.length)heading.textContent=name;
  for(const choice of choices){
    const search=link(choice,`https://www.google.com/search?q=${encodeURIComponent(city+' '+choice)}`,'facility-google-link');
    search.setAttribute('aria-label',choice+'をGoogleで検索（新しいタブ）');
    heading.append(search);
  }
  const paragraph=make('p','facility-reading-description',description);
  card.append(heading,paragraph);
  if(!choices.length)return card;
  const sentences=description.match(/[^。]+。?/g)||[description];
  const tools=make('div','facility-reading-actions'),select=make('select');
  select.setAttribute('aria-label',name+'のGoogle検索・地図・ルートの対象施設');
  for(const choice of choices){const option=make('option','',choice);option.value=choice;select.append(option);}
  if(choices.length>1)tools.append(select);
  const google=link('Google検索',`https://www.google.com/search?q=${encodeURIComponent(city+' '+select.value)}`,'facility-google-button');
  UI.set(google,'search',select.value+'をGoogleで検索（新しいタブ）','Google検索');tools.append(google);
  const maps=link('地図',`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(city+' '+select.value)}`,'facility-map-link');
  UI.set(maps,'map',select.value+'をGoogleマップで確認','地図');tools.append(maps);
  select.addEventListener('change',()=>{google.href=`https://www.google.com/search?q=${encodeURIComponent(city+' '+select.value)}`;UI.set(google,'search',select.value+'をGoogleで検索（新しいタブ）','Google検索');maps.href=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(city+' '+select.value)}`;UI.set(maps,'map',select.value+'をGoogleマップで確認','地図');});
  if(routePlanner){
    const add=button('','facility-add-route',()=>routePlanner.findPlace(select.value));
    UI.set(add,'plus','選択した施設の位置を確認してルートに追加','ルート');tools.append(add);
    tools.append(facilityCompare.choice({key:area.id+':'+index,name,city,area:area.name,sentences,walk:guide.walk.split('。')[0]+'。',choices}));
  }
  card.append(tools);return card;
}
