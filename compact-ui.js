'use strict';

const UI=(()=>{
  const paths={
    search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>',
    plus:'<path d="M12 4v16M4 12h16"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
    zoom:'<circle cx="10" cy="10" r="7"/><path d="M10 6v8M6 10h8m7 7 6 6"/>',
    map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16m6-14v16"/>',
    list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',
    pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    route:'<circle cx="5" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 5h9a4 4 0 0 1 0 8H8a3 3 0 0 0 0 6h9"/>',
    star:'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>',
    pen:'<path d="M12 4H4v16h16v-8M10 14l1-4 8-8 3 3-8 8Z"/>',
    save:'<path d="M4 3h13l4 4v14H3V3Zm3 0v6h10V3M7 21v-8h10v8"/>',
    trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
    copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
    up:'<path d="M12 20V4m-6 6 6-6 6 6"/>',
    down:'<path d="M12 4v16m-6-6 6 6 6-6"/>',
    swap:'<path d="M7 20V4m-4 4 4-4 4 4m6-4v16m-4-4 4 4 4-4"/>',
    undo:'<path d="M8 5 3 10l5 5M3 10h12a6 6 0 0 1 0 12"/>',
    external:'<path d="M14 3h7v7M21 3 10 14M10 3H3v18h18v-7"/>',
    train:'<rect x="5" y="2" width="14" height="16" rx="3"/><path d="M5 11h14M8 21l2-3m6 3-2-3M8 14h1m6 0h1"/>',
    filter:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>'
  };
  function icon(key){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.innerHTML=paths[key]||paths.plus;return svg;}
  function set(node,key,label,caption=''){
    if(!node)return;node.replaceChildren(icon(key));node.setAttribute('aria-label',label);node.title=label;node.classList.add('icon-action');node.classList.toggle('icon-caption',!!caption);
    if(caption){const span=document.createElement('span');span.textContent=caption;node.append(span);}return node;
  }
  const labels={
    'リンクをコピー':['copy','地域のリンクをコピー'],'✎ メモ':['pen','旅メモを開く'],
    'ホテル・保存した場所':['pin','施設検索・保存した場所を開く'],'ルートを編集':['route','ルートを編集'],
    'バンコク全体':['expand','バンコク全体を表示'],'この地域を拡大':['zoom','この地域を拡大'],
    '選んだ場所を拡大':['zoom','選んだ場所を拡大'],'この場所を拡大':['zoom','この場所を拡大'],
    '削除':['trash','削除'],'地図へ':['map','地図へ移動'],
    '↑':['up','前へ移動'],'↓':['down','後ろへ移動'],
    '+ ルート':['route','ルートに追加'],'追加済み':['route','ルートに追加済み']
  };
  function decorate(node,label){const entry=labels[label];if(entry)set(node,...entry);return node;}
  function fold(nodes,label,id='',open=false){
    const details=document.createElement('details');details.className='compact-disclosure';if(id)details.id=id;details.open=open;
    const summary=document.createElement('summary');summary.textContent=label;details.append(summary);nodes[0].before(details);const body=document.createElement('div');body.className='fold-body';body.append(...nodes);details.append(body);return details;
  }
  const q=s=>document.querySelector(s);
  // Only supplemental content is collapsible. No map container is moved into details.
  fold([q('.filter-row'),q('#themes')],'絞り込み','filter-fold');
  const searchBar=document.createElement('div');searchBar.className='explore-search-bar';q('.search').before(searchBar);searchBar.append(q('.search'));
  const facilitySearch=document.createElement('button');facilitySearch.id='explore-place-search';facilitySearch.type='button';facilitySearch.disabled=true;set(facilitySearch,'pin','ホテル・施設を検索','施設');searchBar.append(facilitySearch);q('#search').placeholder='地域・見どころを検索';
  const hotel=q('.hotel-panel'),heading=q('#saved-hotels-title'),add=q('#open-hotels');
  const saved=fold([q('#hotel-focus-controls'),q('#saved-hotels'),q('#hotel-storage-status')],'','saved-places-fold');
  saved.querySelector('summary').append(icon('pin'),heading);q('.hotel-panel-heading').remove();hotel.append(add);hotel.classList.add('compact-hotels');
  fold([q('#location-message'),q('#location-coordinates')],'現在地','gps-fold');
  for(const [id,title] of [['originals','地図ライブラリ'],['transit','鉄道ガイド'],['about','旅のヒント']]){
    const section=document.getElementById(id),container=id==='transit'?section:section.firstElementChild;
    const nodes=[...container.children];const details=fold(nodes,title,id+'-fold');
    container.classList.add('compact-reference');section.classList.add('compact-reference-section');
    const heading=details.querySelector('.section-heading');
    if(heading){const button=heading.querySelector('[data-source]');if(button)details.querySelector('.fold-body').prepend(button);heading.remove();}
    if(id==='about'){details.querySelector('.eyebrow')?.parentElement.remove();}
  }
  fold([...q('.memo-body').querySelectorAll('.memo-hint')],'保存について','memo-help');
  q('.memo-body>p').remove();
  const hints=[...q('.hotels-body').querySelectorAll('p.hotel-hint')].filter(p=>p.id!=='hotel-search-name');
  fold(hints,'検索・保存について','hotel-help');
  q('.hotels-body').append(q('#hotel-help'));
  q('.hotels-body>p').remove();q('.place-steps').remove();
  // Keep candidate feedback and the preview visible when they are relevant.
  q('#hotel-preview').hidden=true;
  fold([q('#hotel-selected-coordinates')],'座標','hotel-coordinate-fold');
  fold([q('#route-legs')],'区間ごとの距離・時間','route-legs-fold');
  fold([q('.route-name-label'),q('#route-name')],'ルート名を変更','route-name-fold');
  q('#route-reorder-hint').textContent='⠿ をドラッグして順番を変更';
  for(const hint of [...q('.route-map-panel').children].filter(e=>e.matches('p.route-hint:not(#route-google-note)')))q('.route-about').append(hint);
  q('.intro .eyebrow').textContent='BANGKOK';q('.intro h1').textContent='バンコクをめぐる';q('.intro>p').remove();
  q('.map-caption').replaceChildren();
  const legend=document.createElement('span');legend.className='compact-legend';legend.innerHTML='<i class="legend-dot" aria-hidden="true"></i> 現在地 <i class="legend-place" aria-hidden="true">★</i> 保存 <i class="legend-route" aria-hidden="true">1</i> ルート';q('.map-caption').append(legend);
  const staticIcons={
    'map-all':['expand','バンコク全体を表示'],'map-center':['zoom','バンコク中心部を拡大'],'map-results':['filter','検索結果に地図を合わせる'],
    'view-map':['map','地図と一覧を表示'],'view-list':['list','一覧を表示'],
    'saved-only':['star','お気に入りの地域に絞る'],'header-memo':['pen','旅メモを開く'],
    'open-hotels':['plus','施設を検索して保存'],'hotel-submit':['search','施設を検索'],
    'hotel-route-view':['route','ルートを編集'],'save-memo':['save','メモを保存'],'clear-memo':['trash','メモの入力を空にする'],
    'close-detail':['close','地域の詳細を閉じる'],'close-route':['close','ルートを閉じる'],
    'route-search':['search','施設を検索してルートに追加','追加'],'route-use-saved':['pin','保存した場所からルートに追加','保存場所'],
    'route-reverse':['swap','ルートを逆順にする'],'route-fit':['expand','全地点を見る'],
    'route-clear':['trash','ルートの立ち寄り先をすべて削除'],'route-undo':['undo','削除を元に戻す'],
    'source-fit':['expand','地図の全体を表示']
  };
  for(const [id,args] of Object.entries(staticIcons))set(document.getElementById(id),...args);
  const badge=q('#saved-count');set(q('#header-saved'),'star','お気に入り地域を表示');q('#header-saved').append(badge);
  for(const [href,key,title] of [['#originals','map','地図ライブラリ'],['#transit','train','鉄道ガイド']]){
    const a=q('.topbar a[href="'+href+'"]');set(a,key,title);a.addEventListener('click',()=>q(href+'-fold').open=true);
  }
  q('.topbar a[href="#explore"]').remove();
  return {icon,set,decorate,fold};
})();
