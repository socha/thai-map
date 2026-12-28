'use strict';

class SavedPlaces {
  constructor(primaryMap, tiles) {
    this.primaryMap=primaryMap;this.tiles=tiles;this.maps=new Map();this.focusControls=new Map();this.saved=[];
    this.selected=null;this.preview=null;this.previewMarker=null;this.cache=new Map();
    this.request=null;this.serial=0;this.lastSearch=0;
    this.cookieName='pattaya_saved_places_v1';this.cookiePath=new URL('.',location.href).pathname;
    this.dialog=document.querySelector('#hotels-dialog');
    this.input=document.querySelector('#hotel-query');this.results=document.querySelector('#hotel-results');
    this.message=document.querySelector('#hotel-message');this.saveButton=document.querySelector('#hotel-save');
    this.config=fetch('hotel-search.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('config');return r.json();}).catch(()=>null);
    try {
      const value=this.cookie();
      if(value) {
        const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(value),c=>c.charCodeAt(0))));
        if(!Array.isArray(data)||data.length>5||data.some(p=>!this.valid(p)))throw Error('invalid');
        this.saved=data.map(p=>MapServices.isGoogle(p.id)?MapServices.reference(p.id):p);
      }
    } catch { document.querySelector('#hotel-storage-status').textContent='保存した場所を読み込めませんでした。新しく保存すると上書きされます。'; }
    this.addMap(primaryMap);document.querySelector('#hotel-focus-controls').append(this.focusControl(primaryMap));this.renderSaved();queueMicrotask(()=>this.restorePlaces());
    document.querySelector('#open-hotels').addEventListener('click',()=>this.open());
    document.querySelector('#close-hotels').addEventListener('click',()=>this.dialog.close());
    document.querySelector('#hotel-form').addEventListener('submit',event=>{event.preventDefault();this.search();});
    this.input.addEventListener('input',()=>{this.cancelSearch();this.results.replaceChildren();this.select(null);document.querySelector('#hotel-search-name').textContent='';this.message.textContent='検索ボタンを押して候補を探してください。';});
    this.saveButton.addEventListener('click',()=>this.saveSelected());
    document.querySelector('#hotel-route-add').addEventListener('click',()=>{if(this.selected)this.addToRoute(this.selected);});
    document.querySelector('#hotel-route-view').addEventListener('click',()=>{this.dialog.close();routePlanner?.open();});
    document.addEventListener('triproutechange',()=>{this.syncRouteButton();this.renderSaved();});
    this.dialog.addEventListener('close',()=>{this.cancelSearch();document.body.classList.toggle('modal-open',!!document.querySelector('dialog[open]'));});
  }
  el(tag,text='',className='') {const node=document.createElement(tag);node.textContent=text;if(className)node.className=className;return node;}
  action(text,fn) {const b=this.el('button',text);b.type='button';b.addEventListener('click',fn);UI.decorate(b,text);return b;}
  valid(p) {if(p&&MapServices.isGoogle(p.id)&&Object.keys(p).length===1)return true;return p&&typeof p.id==='string'&&MapServices.validId(p.id)&&typeof p.name==='string'&&p.name.length>0&&p.name.length<=200&&typeof p.address==='string'&&p.address.length<=360&&typeof p.kind==='string'&&p.kind.length<=40&&Number.isFinite(p.lat)&&Math.abs(p.lat)<=90&&Number.isFinite(p.lng)&&Math.abs(p.lng)<=180;}
  cookie() {return document.cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith(this.cookieName+'='))?.slice(this.cookieName.length+1)||'';}
  persist(next) {
    const value=next.length?btoa(Array.from(new TextEncoder().encode(JSON.stringify(next.map(MapServices.storedPlace))),b=>String.fromCharCode(b)).join('')):'';
    if(value.length>3500)throw Error('capacity');
    document.cookie=`${this.cookieName}=${value}; Path=${this.cookiePath}; Max-Age=${value?31536000:0}; SameSite=Lax${location.protocol==='https:'?'; Secure':''}`;
    if(this.cookie()!==value)throw Error('cookie');
    this.saved=next;
    for(const target of this.maps.keys())this.draw(target);
    this.renderSaved();
  }
  marker(place,target,number=null) {
    const anchor=this.el('a','','saved-place-link');
    anchor.href=MapServices.placeURL(place);
    anchor.target='_blank';anchor.rel='noopener noreferrer';anchor.title=place.name+' — Googleマップで開く';anchor.setAttribute('aria-label',place.name+'の位置をGoogleマップで開く（新しいタブ）');
    anchor.append(this.el('span',number===null?'★':'★'+number,'hotel-symbol'),this.el('span',place.name,'hotel-name'));
    L.DomEvent.disableClickPropagation(anchor);
    return L.marker([place.lat,place.lng],{title:place.name,alt:place.name,keyboard:false,zIndexOffset:6500,icon:L.divIcon({className:'hotel-pin',html:anchor,iconSize:[36,36],iconAnchor:[18,36]})}).addTo(target);
  }
  addMap(target) {
    if(this.maps.has(target))return;
    this.maps.set(target,L.layerGroup().addTo(target));
    target.once('unload',()=>{this.maps.delete(target);this.focusControls.delete(target);});this.draw(target);
  }
  draw(target) {const group=this.maps.get(target);group.clearLayers();this.saved.forEach((place,index)=>{if(!MapServices.located(place))return;const marker=this.marker(place,group,index+1);marker.placeId=place.id;});this.highlight(target);}
  highlight(target) {
    for(const marker of this.maps.get(target)?.getLayers()||[]) {
      const focused=marker.placeId===target.savedPlaceId;
      marker.getElement()?.classList.toggle('is-focused',focused);marker.setZIndexOffset(focused?10000:6500);
    }
  }
  async focusPlace(place,target=this.primaryMap) {
    if(!MapServices.located(place)){try{place=await MapServices.resolve(place.id);}catch{notify(MapServices.message());return;}}
    if(target===this.primaryMap&&typeof setViewMode==='function')setViewMode(false);
    target.savedPlaceId=place.id;target.invalidateSize();target.setView([place.lat,place.lng],17,{animate:false});this.highlight(target);this.renderFocus(target);
    if(target===this.primaryMap)document.querySelector('#map').scrollIntoView({block:'center',behavior:'smooth'});
  }
  focusControl(target) {
    const host=this.el('div','','saved-place-focus');this.focusControls.set(target,host);this.renderFocus(target);return host;
  }
  renderFocus(target) {
    const host=this.focusControls.get(target);if(!host)return;
    const previous=host.querySelector('select')?.value;
    host.replaceChildren();host.hidden=!this.saved.length;if(!this.saved.length)return;
    const label=this.el('label','保存した場所へ移動');
    const select=this.el('select');select.id='saved-place-select-'+target.getContainer().id;label.htmlFor=select.id;
    this.saved.forEach((place,index)=>{const option=this.el('option',`${index+1}. ${place.name}`);option.value=place.id;select.append(option);});
    select.value=this.saved.some(p=>p.id===target.savedPlaceId)?target.savedPlaceId:this.saved.some(p=>p.id===previous)?previous:this.saved[0].id;
    select.hidden=this.saved.length<2;
    const single=this.el('span',this.saved[0].name,'saved-place-single');single.hidden=this.saved.length!==1;
    const focus=this.action(this.saved.length>1?'選んだ場所を拡大':'この場所を拡大',()=>{const place=this.saved.find(p=>p.id===select.value);if(place)this.focusPlace(place,target);});
    focus.classList.add('focus-saved-place');host.append(label,select,single,focus);
  }
  renderSaved() {
    for(const target of this.focusControls.keys())this.renderFocus(target);
    if(MapServices.active){MapServices.attribution(document.querySelector('.dialog-saved-places'),this.saved);MapServices.attribution(document.querySelector('#saved-hotels').parentElement,this.saved);}
    document.querySelector('#hotel-count').textContent=`${this.saved.length} / 5件`;
    for(const list of [document.querySelector('#saved-hotels'),document.querySelector('#dialog-saved-hotels')]) {
    list.replaceChildren();
    if(!this.saved.length){list.append(this.el('li','宿泊先や行きたい場所を検索して保存できます。','hotel-empty'));continue;}
    for(const place of this.saved) {
      const item=this.el('li');
      const show=this.action(place.name,()=>{if(list.id==='dialog-saved-hotels'){this.select(place);return;}this.focusPlace(place);});
      show.className='saved-hotel-name';show.setAttribute('aria-label',place.name+'を地図で表示');
      const remove=this.action('削除',()=>{
        try{this.persist(this.saved.filter(p=>p.id!==place.id));document.querySelector('#hotel-storage-status').textContent=place.name+'を削除しました。';this.message.textContent=place.name+'を削除しました。';if(this.selected?.id===place.id)this.select(null);}
        catch{document.querySelector('#hotel-storage-status').textContent='削除を保存できませんでした。Cookieの設定を確認してください。';this.message.textContent='削除を保存できませんでした。Cookieの設定を確認してください。';}
      });remove.setAttribute('aria-label',place.name+'を保存から削除');
      item.append(show);
      if(list.id==='dialog-saved-hotels') {
        const go=this.action('地図へ',()=>{this.dialog.close();document.querySelector('#area-dialog').close();document.querySelector('#route-dialog').close();document.querySelector('#compare-dialog')?.close();this.focusPlace(place);});
        go.setAttribute('aria-label',place.name+'へ移動して拡大');item.append(go);
      }
      const route=this.action(routePlanner?.has(place.id)?'追加済み':'+ ルート',()=>this.addToRoute(place));route.classList.add('route-add-saved');route.disabled=!!routePlanner?.has(place.id);route.setAttribute('aria-label',place.name+'をルートに追加');
      item.append(route,remove);list.append(item);
    }
    }
  }
  open() {
    if(!this.dialog.open)this.dialog.showModal();document.body.classList.add('modal-open');
    if(!this.preview) {
      this.preview=L.map('hotel-preview',{scrollWheelZoom:false}).setView([12.923,100.89],11);
      this.tiles(this.preview,()=>{document.querySelector('#hotel-preview-error').hidden=false;});
    }
    requestAnimationFrame(()=>this.preview.invalidateSize());this.input.focus({preventScroll:true});
    if(this.selected)this.select(this.selected);
  }
  cancelSearch() {this.serial++;this.request?.abort();this.request=null;document.querySelector('#hotel-submit').disabled=false;this.results.removeAttribute('aria-busy');}
  normalizeFeature(feature) {
    const p=feature?.properties,c=feature?.geometry?.coordinates;
    if(!p||feature?.geometry?.type!=='Point'||!Array.isArray(c)||!p.name)return null;
    const address=[p.housenumber,p.street,p.locality,p.district,p.city,p.state,p.postcode,p.country].filter(v=>typeof v==='string'&&v.trim());
    const labels={hotel:'ホテル',resort:'リゾート',hostel:'ホステル',guest_house:'ゲストハウス',motel:'モーテル',apartments:'アパートメント',restaurant:'飲食店'};
    const result={id:String(p.osm_type)+String(p.osm_id),name:Array.from(String(p.name)).slice(0,100).join(''),address:Array.from([...new Set(address)].join(', ')).slice(0,180).join(''),kind:labels[p.osm_value]||'施設・場所',lat:c[1],lng:c[0]};
    return this.valid(result)?result:null;
  }
  async search() {
    const input=this.input.value.trim();if(input.length<2){this.message.textContent='ホテル名・施設名を2文字以上入力してください。';return;}
    const translated=MapServices.configured?{query:input,changed:false}:japanesePlaceQuery(input),query=translated.query;
    document.querySelector('#hotel-search-name').textContent=translated.changed?`検索名：${query}${translated.untranslated?'（一部は入力した名称のまま検索します）':''}`:'';
    this.cancelSearch();const serial=this.serial;this.select(null);this.results.replaceChildren();
    const key=query.toLocaleLowerCase();
    if(this.cache.has(key)){this.renderResults(this.cache.get(key));return;}
    if(Date.now()-this.lastSearch<2000){this.message.textContent='少し待ってから検索してください。';return;}
    this.lastSearch=Date.now();document.querySelector('#hotel-submit').disabled=true;this.results.setAttribute('aria-busy','true');this.message.textContent='候補を検索しています…';
    const controller=new AbortController();this.request=controller;const timeout=setTimeout(()=>controller.abort(),15000);
    try {
      const config=await this.config;if(serial!==this.serial)return;if(!config)throw Error('config');
      if(MapServices.configured){const places=await MapServices.search(input,config);if(serial===this.serial){if(this.cache.size>=20)this.cache.delete(this.cache.keys().next().value);this.cache.set(key,places);this.renderResults(places);}return;}
      const url=new URL(config.endpoint);url.search=new URLSearchParams({q:query,lat:'12.923',lon:'100.89',limit:String(config.limit),lang:'en',bbox:config.bbox}).toString();
      const response=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'strict-origin-when-cross-origin'});
      if(!response.ok)throw Error(String(response.status));const data=await response.json();
      if(!Array.isArray(data.features))throw Error('format');if(serial!==this.serial)return;
      const unique=new Map();for(const feature of data.features){const p=this.normalizeFeature(feature);if(p)unique.set(p.id,p);}
      const places=[...unique.values()].slice(0,8);
      if(this.cache.size>=20)this.cache.delete(this.cache.keys().next().value);
      this.cache.set(key,places);this.renderResults(places);
    } catch {
      if(serial===this.serial)this.message.textContent='検索できませんでした。通信状態を確認し、少し待って再検索してください。保存済みの場所は引き続き表示できます。';
    } finally {
      clearTimeout(timeout);if(serial===this.serial){this.request=null;document.querySelector('#hotel-submit').disabled=false;this.results.removeAttribute('aria-busy');}
    }
  }
  renderResults(places) {
    document.querySelector('.dialog-saved-places').open=false;
    this.message.textContent=places.length?`${places.length}件の候補があります。名称と住所を確認し、候補を選んでください。`:'候補が見つかりませんでした。支店名や地域名を加えて検索してください。';
    this.results.replaceChildren();
    if(MapServices.active)MapServices.attribution(this.results.parentElement,places);
    for(const place of places) {
      const item=this.el('li'),choose=this.action('',()=>this.select(place));choose.className='hotel-result';choose.dataset.placeId=place.id;
      choose.append(this.el('span',place.kind,'hotel-kind'),this.el('strong',place.name),this.el('span',place.address||'住所情報なし。地図で位置を確認してください。'),this.el('span','地図で確認 →','hotel-result-action'));
      choose.setAttribute('aria-pressed','false');item.append(choose);this.results.append(item);
    }
  }
  async select(place) {
    const ticket=this.selectionTicket=(this.selectionTicket||0)+1;
    if(place&&!MapServices.located(place)){try{place=await MapServices.resolve(place.id);if(ticket!==this.selectionTicket)return;}catch{this.message.textContent=MapServices.message();return;}}
    this.selected=place;if(this.previewMarker){this.previewMarker.remove();this.previewMarker=null;}
    document.querySelector('#hotel-selection').hidden=!place;this.saveButton.disabled=!place;
    if(!place)UI.set(this.saveButton,'pin','候補を選んでから保存','保存');
    document.querySelector('#hotel-preview').hidden=!place;
    this.syncRouteButton();
    for(const b of this.results.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.placeId===place?.id));
    if(!place)return;
    document.querySelector('#hotel-selected-name').textContent=place.name;
    document.querySelector('#hotel-selected-address').textContent=place.address;
    document.querySelector('#hotel-selected-coordinates').textContent=`緯度 ${place.lat.toFixed(6)} / 経度 ${place.lng.toFixed(6)}`;
    this.preview.invalidateSize();this.previewMarker=this.marker(place,this.preview);this.preview.setView([place.lat,place.lng],16,{animate:false});
    const existing=this.saved.some(p=>p.id===place.id);this.saveButton.textContent=existing?'保存済み':'この場所を保存';this.saveButton.disabled=existing;
    UI.set(this.saveButton,'pin',existing?'この場所は保存済み':'この場所を保存',existing?'保存済み':'保存');
    document.querySelector('#hotel-selection').scrollIntoView({block:'nearest',behavior:'smooth'});
  }
  saveSelected() {
    const place=this.selected;if(!place||this.saved.some(p=>p.id===place.id))return;
    if(this.saved.length>=5){this.message.textContent='保存は5件までです。不要な場所を削除してから追加してください。';return;}
    try {
      this.persist([...this.saved,place]);this.select(place);
      this.message.textContent=place.name+'を保存しました。紫のピンで表示します。';
      document.querySelector('#hotel-storage-status').textContent='場所をCookieに保存しました。';
      this.primaryMap.setView([place.lat,place.lng],15,{animate:false});
    } catch(error) {this.message.textContent=error.message==='capacity'?'保存容量を超えています。不要な場所を削除してから追加してください。':'保存できませんでした。ブラウザのCookie設定を確認してください。候補はこの画面に残っています。';}
  }
  syncRouteButton() {
    const added=!!routePlanner?.has(this.selected?.id),b=document.querySelector('#hotel-route-add');
    b.disabled=!this.selected||added;b.textContent=added?'✓ ルートに追加済み':'＋ ルートに追加';
    if(!this.selected)UI.set(this.saveButton,'pin','候補を選んでから保存','保存');
    UI.set(b,'route',added?'ルートに追加済み':'ルートに追加',added?'追加済み':'ルートへ');
    document.querySelector('#hotel-route-view').hidden=!routePlanner?.state.s.length;
  }
  async addToRoute(place) {
    if(!MapServices.located(place)){try{place=await MapServices.resolve(place.id);}catch{this.message.textContent=MapServices.message();return;}}
    if(!routePlanner)return;
    const result=routePlanner.add(place);this.message.textContent=result.message;
    document.querySelector('#hotel-storage-status').textContent=result.message;
    this.syncRouteButton();if(!this.dialog.open)notify(result.message);
  }
  async restorePlaces() {
    let failed=false;
    await Promise.all(this.saved.map(async original=>{
      if(!MapServices.isGoogle(original.id))return;
      try {const p=await MapServices.resolve(original.id);const i=this.saved.indexOf(original);if(i>=0)this.saved[i]=p;}
      catch {failed=true;}
    }));
    for(const target of this.maps.keys())this.draw(target);this.renderSaved();
    const host=document.querySelector('#hotel-storage-status');
    if(failed){host.textContent='保存した場所の一部を読み込めませんでした。';const b=this.action('再読み込み',()=>{b.disabled=true;this.restorePlaces();});host.append(b);}
    else if(this.saved.length)host.textContent='保存した場所を読み込みました。';
  }

}
