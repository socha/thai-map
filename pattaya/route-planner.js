'use strict';

class RoutePlanner {
  constructor(primaryMap, tiles) {
    this.primaryMap=primaryMap;this.tiles=tiles;this.maps=new Map();this.preview=null;
    this.state={v:1,n:'パタヤ・近郊のルート',m:'driving',s:[]};this.undo=null;
    this.result=null;this.request=null;this.serial=0;this.lastRequest=0;this.cache=new Map();this.drag=null;
    this.cookieName='pattaya_trip_route_v1';this.cookiePath=new URL('.',location.href).pathname;this.dirty=false;
    this.dialog=document.querySelector('#route-dialog');this.list=document.querySelector('#route-stops');
    this.list.addEventListener('pointermove',e=>this.moveDrag(e));
    this.list.addEventListener('pointerup',()=>this.finishDrag(true));
    this.list.addEventListener('pointercancel',()=>this.finishDrag(false));
    this.list.addEventListener('lostpointercapture',()=>this.finishDrag(false));
    this.status=document.querySelector('#route-status');this.saveStatus=document.querySelector('#route-save-status');
    this.config=fetch('routing.json').then(r=>{if(!r.ok)throw Error('config');return r.json();}).catch(()=>null);
    let invalid=false;
    try {const raw=this.cookie();if(raw){const state=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(raw),c=>c.charCodeAt(0))));if(!this.validState(state))throw Error('format');this.state=MapServices.storedState(state);}}
    catch {invalid=true;}
    this.addMap(primaryMap);this.render();
    this.saveStatus.textContent=invalid?'保存済みルートを読み込めませんでした。編集すると新しい内容で保存します。':this.state.s.length?'保存済みのルートを読み込みました。':'追加・並べ替えは自動で保存されます。';
    document.querySelector('#route-name').value=this.state.n;document.querySelector('#route-mode').value=this.state.m;
    this.bind('nav-route',()=>this.open());this.bind('close-route',()=>this.dialog.close());
    for(const [id,selector] of [['route-view-list','.route-editor'],['route-view-map','.route-map-panel']])this.bind(id,()=>{const target=document.querySelector(selector);const host=this.scrollHost();host.scrollTo({top:target.getBoundingClientRect().top-host.getBoundingClientRect().top+host.scrollTop-(host===this.dialog?this.dialog.querySelector('.dialog-top').offsetHeight:0)-12,behavior:'smooth'});});
    this.bind('route-search',()=>this.findPlace(''));
    this.bind('route-use-saved',()=>{savedPlaces.open();document.querySelector('.dialog-saved-places').open=true;document.querySelector('.dialog-saved-places').scrollIntoView({block:'nearest'});});
    this.bind('route-calculate',()=>this.calculate());this.bind('route-fit',()=>this.fit());this.bind('route-save-retry',()=>this.save());
    this.bind('route-reverse',()=>{if(this.state.s.length>1){this.state.s.reverse();this.changed('立ち寄る順番を逆にしました。');}});
    this.bind('route-clear',()=>{if(this.state.s.length){this.undo=this.state.s.map(s=>[...s]);this.state.s=[];this.changed('立ち寄り先を削除しました。「削除を元に戻す」で戻せます。');}});
    this.bind('route-undo',()=>{if(this.undo){this.state.s=this.undo;this.undo=null;this.changed('削除前の立ち寄り先に戻しました。');}});
    document.querySelector('#route-name').addEventListener('input',e=>{this.state.n=e.target.value;this.save();});
    document.querySelector('#route-mode').addEventListener('change',e=>{this.state.m=e.target.value;this.changed();});
    this.dialog.addEventListener('close',()=>{this.finishDrag(false);document.body.classList.toggle('modal-open',!!document.querySelector('dialog[open]'));});
    this.dialog.addEventListener('cancel',e=>{if(this.drag){e.preventDefault();this.finishDrag(false);}});
    window.addEventListener('beforeunload',e=>{if(this.dirty){e.preventDefault();e.returnValue='';}});
    this.sharing=new RouteShare(this);queueMicrotask(()=>this.restorePlaces());
  }
  el(tag,text='',className='') {const e=document.createElement(tag);e.textContent=text;if(className)e.className=className;return e;}
  button(text,action,className='') {const b=this.el('button',text,className);b.type='button';b.addEventListener('click',action);UI.decorate(b,text);return b;}
  bind(id,action) {document.getElementById(id).addEventListener('click',action);}
  cookie() {return document.cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith(this.cookieName+'='))?.slice(this.cookieName.length+1)||'';}
  validStop(s) {return Array.isArray(s)&&s.length===4&&typeof s[0]==='string'&&MapServices.validId(s[0])&&typeof s[1]==='string'&&s[1].trim().length>0&&s[1].length<=200&&((MapServices.isGoogle(s[0])&&s[2]===null&&s[3]===null)||(Number.isFinite(s[2])&&Math.abs(s[2])<=90&&Number.isFinite(s[3])&&Math.abs(s[3])<=180));}
  validState(s) {return s&&s.v===1&&typeof s.n==='string'&&s.n.length<=40&&['walking','driving'].includes(s.m)&&Array.isArray(s.s)&&s.s.length<=10&&s.s.every(p=>this.validStop(p))&&new Set(s.s.map(p=>p[0])).size===s.s.length;}
  save() {
    this.dirty=true;
    try {
      if(!this.validState(this.state))throw Error('format');
      const value=btoa(Array.from(new TextEncoder().encode(JSON.stringify(MapServices.storedState(this.state))),b=>String.fromCharCode(b)).join(''));
      if(value.length>3500)throw Error('capacity');
      document.cookie=`${this.cookieName}=${value}; Path=${this.cookiePath}; Max-Age=31536000; SameSite=Lax${location.protocol==='https:'?'; Secure':''}`;
      if(this.cookie()!==value)throw Error('cookie');
      this.dirty=false;this.saveStatus.textContent='✓ このブラウザに保存済み';
    } catch(error) {
      this.saveStatus.textContent=error.message==='capacity'?'未保存：保存容量を超えました。立ち寄り先を減らしてください。前回保存したルートは残っています。':'未保存：Cookieに保存できませんでした。現在の編集内容はこの画面に残っています。';
    }
    this.saveStatus.classList.toggle('is-error',this.dirty);document.querySelector('#route-save-retry').hidden=!this.dirty;
  }
  has(id) {return this.state.s.some(s=>s[0]===id);}
  add(place) {
    const stop=[place.id,place.name,Number(place.lat.toFixed(6)),Number(place.lng.toFixed(6))];
    if(!this.validStop(stop))return {ok:false,message:'この候補を追加できません。別の検索候補を選んでください。'};
    if(this.has(place.id))return {ok:false,message:'この場所はルートに追加済みです。'};
    if(this.state.s.length>=10)return {ok:false,message:'ルートは最大10地点です。ルートを編集して不要な地点を削除してください。'};
    this.undo=null;this.state.s.push(stop);this.changed();
    return {ok:true,message:this.dirty?`${place.name}を追加しましたが、Cookieには未保存です。ルート画面で保存状態を確認してください。`:`${this.state.s.length}番目に ${place.name} を追加しました。保存済みです。`};
  }
  remove(id) {this.undo=this.state.s.map(s=>[...s]);this.state.s=this.state.s.filter(s=>s[0]!==id);this.changed('立ち寄り先を削除しました。');}
  move(id,delta) {
    const index=this.state.s.findIndex(s=>s[0]===id),next=index+delta;
    if(index<0||next<0||next>=this.state.s.length)return;
    const [stop]=this.state.s.splice(index,1);this.state.s.splice(next,0,stop);this.changed(`${stop[1]}を${next+1}番目に移動しました。`);
    this.list.querySelector(`[data-stop-id="${id}"] .route-drag-handle`)?.focus({preventScroll:true});
  }
  changed(message='',persist=true) {
    this.finishDrag(false);this.serial++;this.request?.abort();this.request=null;this.result=null;
    this.render();if(persist)this.save();
    if(message)this.status.textContent=message+(this.state.s.length>=2?' 「ルートを検索」で経路を更新できます。':'');
    document.dispatchEvent(new Event('triproutechange'));
  }
  findPlace(name) {
    savedPlaces.open();savedPlaces.input.value=name;savedPlaces.input.dispatchEvent(new Event('input'));
    savedPlaces.message.textContent=name?'施設名を確認して「検索」を押し、候補を選ぶとルートに追加できます。':'行きたい施設を検索し、候補を選んで「ルートに追加」を押してください。';
    savedPlaces.input.focus({preventScroll:true});
  }
  open() {
    if(!this.dialog.open)this.dialog.showModal();document.body.classList.add('modal-open');
    if(!this.preview){this.preview=L.map('route-map',{scrollWheelZoom:false}).setView([12.923,100.89],12);this.tiles(this.preview,()=>{document.querySelector('#route-tile-error').hidden=false;});this.addMap(this.preview);}
    requestAnimationFrame(()=>{this.preview.invalidateSize();this.fit();});
  }
  render() {
    this.list.replaceChildren();
    this.state.s.forEach((stop,index)=>{
      const [id,name]=stop,item=this.el('li','','route-stop');item.dataset.stopId=id;
      const handle=this.button('⠿',()=>{},'route-drag-handle');handle.setAttribute('aria-label',`${name}をドラッグして並べ替え`);handle.title='ドラッグして並べ替え';
      handle.addEventListener('pointerdown',e=>this.startDrag(e,item,handle));
      const number=this.el('span',String(index+1),'route-stop-number');
      const body=this.el('div','','route-stop-body'),tag=index===0?'出発':index===this.state.s.length-1?'到着':'立ち寄り';
      const show=this.button(name,()=>{if(!MapServices.stopLocated(stop)){this.restorePlaces();return;}this.preview?.setView([stop[2],stop[3]],16);document.querySelector('#route-map').scrollIntoView({block:'center',behavior:'smooth'});},'route-stop-name');
      body.append(this.el('span',tag,'route-stop-tag'),show);
      const actions=this.el('div','','route-stop-actions');
      for(const [text,delta] of [['↑',-1],['↓',1]]) {
        const b=this.button(text,()=>this.move(id,delta));b.setAttribute('aria-label',name+(delta<0?'を前へ':'を後ろへ'));b.disabled=index+delta<0||index+delta>=this.state.s.length;actions.append(b);
      }
      const remove=this.button('削除',()=>this.remove(id));remove.setAttribute('aria-label',`${name}をルートから削除`);actions.append(remove);
      item.append(handle,number,body,actions);this.list.append(item);
    });
    document.querySelector('#route-count').textContent=this.state.s.length;
    document.querySelector('#route-stop-count').textContent=`${this.state.s.length} / 10`;
    document.querySelector('#route-empty').hidden=!!this.state.s.length;
    document.querySelector('#route-reverse').disabled=this.state.s.length<2;
    document.querySelector('#route-clear').disabled=!this.state.s.length;
    document.querySelector('#route-undo').hidden=!this.undo;
    document.querySelector('#route-calculate').disabled=this.state.s.length<2;
    document.querySelector('#route-calculate').textContent='ルートを検索';
    this.status.textContent=this.state.s.length<2?'2か所以上追加すると、道路に沿ったルートを検索できます。':'立ち寄り先の番号は訪問順です。「ルートを検索」で道路に沿った経路を表示します。';
    document.querySelector('#route-legs').replaceChildren();document.querySelector('#route-warnings')?.remove();
    this.drawAll();this.googleLinks();
    if(MapServices.active)MapServices.attribution(document.querySelector('.route-editor'),MapServices.known(this.state.s.map(s=>s[0])));

    if(this.result)this.showResult(this.result);
  }
  scrollHost() {return this.dialog.classList.contains('mobile-action-sheet')?this.dialog.querySelector('.dialog-scroll'):this.dialog;}
  startDrag(e,item,handle) {
    if(e.button!==0||this.state.s.length<2)return;e.preventDefault();
    this.drag={item,handle,pointer:e.pointerId,y:e.clientY,x:e.clientX,changed:false};item.classList.add('is-dragging');this.list.setPointerCapture(e.pointerId);
    const scroll=()=>{
      if(!this.drag)return;
      const host=this.scrollHost(),r=host.getBoundingClientRect(),y=this.drag.y;
      if(y<r.top+20)host.scrollTop-=12;else if(y>r.bottom-45)host.scrollTop+=12;
      this.placeDrag();this.dragFrame=requestAnimationFrame(scroll);
    };this.dragFrame=requestAnimationFrame(scroll);
  }
  moveDrag(e) {if(!this.drag||e.pointerId!==this.drag.pointer)return;e.preventDefault();this.drag.y=e.clientY;this.drag.x=e.clientX;this.placeDrag();}
  placeDrag() {
    const d=this.drag;if(!d)return;
    const over=document.elementFromPoint(d.x,d.y)?.closest('#route-stops > li');
    if(!over||over===d.item)return;
    const r=over.getBoundingClientRect();this.list.insertBefore(d.item,d.y<r.top+r.height/2?over:over.nextSibling);d.changed=true;
  }
  finishDrag(commit) {
    const d=this.drag;if(!d)return;this.drag=null;cancelAnimationFrame(this.dragFrame);d.item.classList.remove('is-dragging');
    if(this.list.hasPointerCapture(d.pointer))this.list.releasePointerCapture(d.pointer);
    if(commit&&d.changed){const ids=[...this.list.children].map(el=>el.dataset.stopId);this.state.s.sort((a,b)=>ids.indexOf(a[0])-ids.indexOf(b[0]));this.changed('立ち寄る順番を変更しました。');this.list.querySelector(`[data-stop-id="${d.item.dataset.stopId}"] .route-drag-handle`)?.focus({preventScroll:true});}
    else if(d.changed)this.render();
  }
  addMap(target) {if(this.maps.has(target))return;this.maps.set(target,L.layerGroup().addTo(target));this.draw(target);}
  drawAll() {for(const target of this.maps.keys())this.draw(target);}
  draw(target) {
    const group=this.maps.get(target);group.clearLayers();
    if(this.result)L.geoJSON(this.result.geometry,{style:{color:'#ca542a',weight:5,opacity:0.85},interactive:false}).addTo(group);
    this.state.s.forEach((stop,index)=>{
      if(!MapServices.stopLocated(stop))return;
      const label=this.el('span',String(index+1),'trip-pin-number');
      const marker=L.marker([stop[2],stop[3]],{icon:L.divIcon({className:'trip-pin',html:label,iconSize:[32,32],iconAnchor:[16,16]}),title:`ルート ${index+1}: ${stop[1]}`,alt:`ルート ${index+1}: ${stop[1]}`,zIndexOffset:8000}).addTo(group);
      marker.bindTooltip(this.el('span',`${index+1}. ${stop[1]}`),{direction:'top'});
      marker.on('click',()=>{if(target===this.primaryMap)this.open();const item=this.list.querySelector(`[data-stop-id="${stop[0]}"]`);item?.scrollIntoView({behavior:'smooth',block:'center'});});
    });
  }
  fit() {
    if(!this.preview)return;this.preview.invalidateSize();
    if(!this.state.s.length)this.preview.setView([12.923,100.89],12);
    else {const points=this.result?this.result.geometry.coordinates.map(c=>[c[1],c[0]]):this.state.s.filter(MapServices.stopLocated).map(s=>[s[2],s[3]]);if(!points.length)return;this.preview.fitBounds(points,{padding:[30,30],maxZoom:16,animate:false});}
  }
  key() {return JSON.stringify([this.state.m,this.state.s.map(s=>[s[2],s[3]])]);}
  async calculate() {
    if(this.state.s.length<2||this.request)return;
    if(!this.state.s.every(MapServices.stopLocated)){this.status.textContent='保存した場所の読み込みが必要です。';await this.restorePlaces();return;}
    const island=s=>s[2]>12.88&&s[2]<12.96&&s[3]>100.74&&s[3]<100.81;
    if(this.state.s.some(island)&&this.state.s.some(s=>!island(s))){this.status.textContent='ラン島と本土の間は船で移動します。道路ルートは一括検索できません。島内と本土の行程を分け、船の運航・乗り場は別に確認してください。';return;}
    const key=this.key();if(this.cache.has(key)){this.showResult(this.cache.get(key));return;}
    if(Date.now()-this.lastRequest<1200){this.status.textContent='少し待ってから、もう一度検索してください。';return;}
    const serial=++this.serial,controller=new AbortController();this.request=controller;
    const button=document.querySelector('#route-calculate');button.disabled=true;button.textContent='検索中…';this.status.textContent='道路に沿ったルートを検索しています…';
    const timeout=setTimeout(()=>controller.abort(),20000);
    try {
      if(MapServices.configured){
        this.lastRequest=Date.now();const route=await MapServices.route(this.state.s,this.state.m);
        if(serial===this.serial){this.cache.set(key,route);this.showResult(route);}return;
      }
      if(this.state.s.some(s=>MapServices.isGoogle(s[0])))throw Error('unavailable');
      const config=await this.config;if(serial!==this.serial)return;if(!config?.[this.state.m])throw Error('config');
      const coords=this.state.s.map(s=>`${s[3]},${s[2]}`).join(';'),url=new URL(config[this.state.m]+coords);
      url.search=new URLSearchParams({overview:'full',geometries:'geojson',steps:'false',alternatives:'false',radiuses:this.state.s.map(()=>'200').join(';')}).toString();
      this.lastRequest=Date.now();
      const response=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'strict-origin-when-cross-origin'});
      if(!response.ok)throw Error('http');const data=await response.json();if(serial!==this.serial)return;
      if(data.code!=='Ok'||!data.routes?.length)throw Error('no-route');
      const route=data.routes[0];
      if(route.geometry?.type!=='LineString'||!Array.isArray(route.geometry.coordinates)||route.geometry.coordinates.length<2||route.geometry.coordinates.length>100000||!route.geometry.coordinates.every(c=>Array.isArray(c)&&c.length>=2&&Number.isFinite(c[0])&&Math.abs(c[0])<=180&&Number.isFinite(c[1])&&Math.abs(c[1])<=90)||!Number.isFinite(route.distance)||route.distance<0||!Number.isFinite(route.duration)||route.duration<0||!Array.isArray(route.legs)||route.legs.length!==this.state.s.length-1||!route.legs.every(l=>Number.isFinite(l.distance)&&l.distance>=0&&Number.isFinite(l.duration)&&l.duration>=0))throw Error('format');
      if(this.cache.size>=12)this.cache.delete(this.cache.keys().next().value);this.cache.set(key,route);this.showResult(route);
    } catch(error) {
      if(serial===this.serial){this.result=null;this.drawAll();document.querySelector('#route-legs').replaceChildren();this.status.textContent=error.message==='no-route'?'この移動方法でつながる道路が見つかりませんでした。施設の位置や移動方法を確認するか、Googleマップで経路を確認してください。':'経路を取得できませんでした。通信状態を確認して再検索するか、Googleマップで開いてください。立ち寄り先はそのまま残っています。';}
    } finally {clearTimeout(timeout);if(serial===this.serial){this.request=null;button.disabled=this.state.s.length<2;button.textContent='ルートを検索';}}
  }
  distance(meters) {return meters<1000?`${Math.round(meters)} m`:`${(meters/1000).toFixed(1)} km`;}
  time(seconds) {const m=Math.max(1,Math.round(seconds/60));return m<60?`約${m}分`:`約${Math.floor(m/60)}時間${m%60?m%60+'分':''}`;}
  showResult(route) {
    this.result=route;this.status.textContent=`${this.state.m==='walking'?'徒歩':'車・タクシー'} · 合計 ${this.distance(route.distance)} · ${this.time(route.duration)}（移動のみ）`;
    const list=document.querySelector('#route-legs');list.replaceChildren();
    route.legs.forEach((leg,i)=>list.append(this.el('li',`${i+1} → ${i+2}　${this.distance(leg.distance)} · ${this.time(leg.duration)}`)));
    this.drawAll();if(this.dialog.open)this.fit();
    if(MapServices.active){MapServices.attribution(document.querySelector('.route-map-panel'));document.querySelector('#route-warnings')?.remove();if(route.warnings?.length){const warning=this.el('p',route.warnings.join(' '),'notice');warning.id='route-warnings';this.status.after(warning);}}
  }
  googleLinks() {
    const host=document.querySelector('#route-google-links');host.replaceChildren();const stops=this.state.s;
    document.querySelector('#route-google-note').hidden=stops.length<=5;
    if(stops.length<2||!stops.every(MapServices.stopLocated))return;
    for(let start=0;start<stops.length-1;start+=4) {
      const part=stops.slice(start,start+5),coord=s=>`${s[2]},${s[3]}`;
      const url=new URL('https://www.google.com/maps/dir/');url.search=new URLSearchParams({api:'1',origin:coord(part[0]),destination:coord(part.at(-1)),travelmode:this.state.m,...(part.length>2?{waypoints:part.slice(1,-1).map(coord).join('|')}:{})}).toString();
      if(MapServices.isGoogle(part[0][0]))url.searchParams.set('origin_place_id',part[0][0].slice(2));
      if(MapServices.isGoogle(part.at(-1)[0]))url.searchParams.set('destination_place_id',part.at(-1)[0].slice(2));
      if(part.length>2&&part.slice(1,-1).every(s=>MapServices.isGoogle(s[0])))url.searchParams.set('waypoint_place_ids',part.slice(1,-1).map(s=>s[0].slice(2)).join('|'));
      const a=this.el('a',stops.length<=5?'Googleマップでこのルートを開く ↗':`Googleマップで ${start+1} → ${start+part.length} を開く ↗`);a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';host.append(a);
    }
  }
  async restorePlaces() {
    const state=this.state,ok=await MapServices.hydrateState(state);
    if(this.state!==state)return;
    this.render();
    let retry=document.querySelector('#route-refresh-places');
    if(!retry){retry=this.button('保存した場所を再読み込み',()=>this.restorePlaces());retry.id='route-refresh-places';this.status.after(retry);}
    retry.hidden=ok;
    if(!ok)this.status.textContent='一部の場所を読み込めませんでした。保存した順序は保持されています。再読み込みできます。';
  }

}
