'use strict';

// Shared by Bangkok and Pattaya. Google content stays in memory; only Place IDs
// cross the persistence/sharing boundary. Existing OSM records remain readable.
const MapServices = (() => {
  const root = new URL('.', document.currentScript.src);
  const places = new Map(), pending = new Map();
  let configured = false, active = false, initialization;
  const isGoogle = id => typeof id === 'string' && /^G:[A-Za-z0-9_-]{1,255}$/.test(id);
  const validId = id => typeof id === 'string' && (/^[NWR]\d+$/.test(id) || isGoogle(id));
  const located = p => Number.isFinite(p.lat) && Number.isFinite(p.lng);
  const stopLocated = s => Number.isFinite(s[2]) && Number.isFinite(s[3]);
  const reference = id => ({id, name:'保存した場所（読込待ち）', address:'', kind:'施設・場所', lat:null, lng:null});
  const storedPlace = p => isGoogle(p.id) ? {id:p.id} : p;
  const storedState = s => ({v:1,n:s.n,m:s.m,s:s.s.map(p=>isGoogle(p[0]) ? [p[0],'保存した場所',null,null] : [...p])});
  function message() {
    return configured ? '施設検索を利用できません。時間をおいて再度お試しください。' : 'この共有ルートにはGoogleの施設が含まれます。現在このサイトでは読み込めません。';
  }
  function announce(text) {
    let node = document.querySelector('#map-service-status');
    if (!node) {
      node=document.createElement('p');node.id='map-service-status';node.className='notice';node.setAttribute('role','status');
      document.querySelector('#map').before(node);
    }
    node.textContent=text;
  }
  function timeout(promise, ms=15000) {
    let timer;
    return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),ms);})]).finally(()=>clearTimeout(timer));
  }
  function load(key) {
    return timeout(new Promise((resolve,reject)=>{
      window.__thaiMapGoogleReady=()=>{delete window.__thaiMapGoogleReady;resolve();};
      window.gm_authFailure=()=>{active=false;announce('地図・施設検索を現在利用できません。時間をおいて再度お試しください。');reject(Error('authentication'));};
      const script=document.createElement('script');
      script.src='https://maps.googleapis.com/maps/api/js?'+new URLSearchParams({key,v:'weekly',loading:'async',language:'ja',region:'TH',callback:'__thaiMapGoogleReady'});
      script.async=true;script.onerror=()=>reject(Error('network'));document.head.append(script);
    }));
  }
  async function init() {
    if (initialization) return initialization;
    initialization=(async()=>{
      try {
        const response=await fetch(new URL('maps-config.json',root),{cache:'no-store',signal:AbortSignal.timeout(8000)});
        if(!response.ok)throw Error('config');const config=await response.json();
        configured=config.provider==='google';
        if(!configured)return;
        if(typeof config.googleApiKey!=='string'||!/^AIza[A-Za-z0-9_-]{30,}$/.test(config.googleApiKey))throw Error('key');
        await load(config.googleApiKey);
        await timeout(google.maps.importLibrary('maps'));active=true;
        document.querySelector('.hotel-attribution').textContent='施設検索：Google Maps';
        document.querySelector('#hotel-form + .hotel-hint').textContent='日本語・英語・タイ語の名称で検索できます。検索語はGoogleに送信されます。';
        const about=document.querySelector('.route-about');
        about.querySelectorAll('p')[1].textContent='経路検索時には立ち寄り先の識別IDまたは座標をGoogleに送信します。メモは送信しません。';
        about.querySelectorAll('p')[2].textContent='地図・経路検索：Google Maps。Googleの施設は識別IDと訪問順を保存し、名称・位置は表示時に読み込みます。';
      } catch {announce(configured?'地図・施設検索に接続できません。時間をおいて再度お試しください。':'地図サービスに接続できません。基本の地図を表示しています。');}
    })();return initialization;
  }
  function tiles(target,onError) {
    // Keep Leaflet's saved pins, GPS and routes, but let the native basemap
    // receive gestures and POI clicks. Image-only tiles cannot identify a POI.
    const NativeBasemap=L.Layer.extend({
      onAdd(map) {
        this.host=L.DomUtil.create('div','native-google-map',map.getContainer());
        map.getContainer().classList.add('has-native-google-map');
        this.handlers=['dragging','touchZoom','doubleClickZoom','scrollWheelZoom','boxZoom','keyboard']
          .filter(name=>map[name]?.enabled());
        this.handlers.forEach(name=>map[name].disable());
        this.fromLeaflet=()=>{
          if(!this.native||this.syncing)return;
          const c=map.getCenter(),g=this.native.getCenter(),z=map.getZoom();
          if(g&&this.native.getZoom()===z&&map.project(c,z).distanceTo(map.project([g.lat(),g.lng()],z))<0.75)return;
          this.native.moveCamera({center:{lat:c.lat,lng:c.lng},zoom:z});
        };
        this.resize=()=>{if(this.native){google.maps.event.trigger(this.native,'resize');this.fromLeaflet();}};
        this.ready=()=>{
          if(!this._map)return;
          try {
            const c=map.getCenter();
            this.native=new google.maps.Map(this.host,{
              center:{lat:c.lat,lng:c.lng},zoom:map.getZoom(),mapTypeId:'roadmap',
              renderingType:google.maps.RenderingType.RASTER,isFractionalZoomEnabled:false,
              minZoom:0,maxZoom:20,tilt:0,disableDefaultUI:true,clickableIcons:true,
              gestureHandling:'greedy',scrollwheel:false,keyboardShortcuts:true
            });
            this.listeners=[this.native.addListener('bounds_changed',()=>{
              const c=this.native.getCenter(),z=this.native.getZoom();
              if(!c||!Number.isFinite(z)||!this._map)return;
              const current=map.getCenter();
              if(map.getZoom()===z&&map.project(current,z).distanceTo(map.project([c.lat(),c.lng()],z))<0.75)return;
              this.syncing=true;
              try {map.setView([c.lat(),c.lng()],z,{animate:false,reset:true});}finally{this.syncing=false;}
            }),this.native.addListener('click',event=>{
              if(!event.placeId)return;
              event.stop();
              // A Maps URL uses the clicked ID directly: no search/details call.
              const point=event.latLng;
              const url=placeURL({id:'G:'+event.placeId,lat:point?.lat(),lng:point?.lng()});
              window.open(url,'_blank','noopener,noreferrer');
            })];
          }catch(error){this.fire('error',{error});}
        };
        map.on('move zoomend',this.fromLeaflet);map.on('resize',this.resize);
        map.whenReady(this.ready);
      },
      onRemove(map) {
        map.off('load',this.ready);map.off('move zoomend',this.fromLeaflet);map.off('resize',this.resize);
        (this.listeners||[]).forEach(listener=>listener.remove());
        this.native=null;this.host.remove();map.getContainer().classList.remove('has-native-google-map');
        if(map.getContainer()._leaflet_id)this.handlers.forEach(name=>map[name].enable());
      }
    });
    const layer=new NativeBasemap();layer.on('error',onError);layer.addTo(target);return layer;
  }
  function normalize(place) {
    if(!place?.id||!place.location)return null;
    const p={id:'G:'+place.id,name:String(place.displayName||'名称未登録の施設').slice(0,200),address:String(place.formattedAddress||'').slice(0,360),kind:'施設・場所',lat:place.location.lat(),lng:place.location.lng()};
    if(!validId(p.id)||!located(p)||Math.abs(p.lat)>90||Math.abs(p.lng)>180)return null;
    // Attribution links come from Google, never inserted as HTML.
    p.attributions=(place.attributions||[]).map(a=>({name:a.provider,uri:a.providerURI}));
    places.set(p.id,p);return p;
  }
  async function search(query,config) {
    if(!active)throw Error('unavailable');
    const {Place}=await timeout(google.maps.importLibrary('places'));
    const [west,south,east,north]=config.bbox.split(',').map(Number);
    // Bias, rather than restrict: a hotel outside the city rectangle still appears.
    const result=await timeout(Place.searchByText({textQuery:query,fields:['id','displayName','formattedAddress','location'],language:'ja',region:'th',locationBias:{west,south,east,north},maxResultCount:8}));
    return (result.places||[]).map(normalize).filter(Boolean);
  }
  async function resolve(id) {
    if(places.has(id))return places.get(id);
    if(pending.has(id))return pending.get(id);
    const task=(async()=>{
      if(!isGoogle(id)||!active)throw Error('unavailable');
      const {Place}=await timeout(google.maps.importLibrary('places'));
      const place=new Place({id:id.slice(2),requestedLanguage:'ja'});
      await timeout(place.fetchFields({fields:['id','displayName','formattedAddress','location']}));
      const normalized=normalize(place);if(!normalized)throw Error('missing');return normalized;
    })();pending.set(id,task);
    try{return await task;}finally{pending.delete(id);}
  }
  async function hydrateState(state) {
    const results=await Promise.allSettled(state.s.map(async s=>{
      if(!isGoogle(s[0]))return;
      const p=await resolve(s[0]);s.splice(1,3,p.name,p.lat,p.lng);
    }));return results.every(r=>r.status==='fulfilled');
  }
  function attribution(host,items=[]) {
    host.querySelector(':scope > .google-attribution')?.remove();
    const box=document.createElement('div');box.className='google-attribution';
    const label=document.createElement('span');label.textContent='Google Maps';label.setAttribute('translate','no');box.append(label);
    const seen=new Set();
    for(const p of items)for(const a of p.attributions||[]){
      if(!a.name||seen.has(a.name))continue;seen.add(a.name);
      const el=document.createElement('a');el.textContent=a.name;
      try {const u=new URL(a.uri);if(u.protocol!=='https:')continue;el.href=u.href;}catch{continue;}
      el.target='_blank';el.rel='noopener noreferrer';box.append(el);
    }
    host.append(box);
  }
  function placeURL(p) {
    const url=new URL('https://www.google.com/maps/search/');
    url.search=new URLSearchParams({api:'1',query:located(p)?`${p.lat},${p.lng}`:'施設',...(isGoogle(p.id)?{query_place_id:p.id.slice(2)}:{})});return url.href;
  }
  async function route(stops,mode) {
    if(!active)throw Error('unavailable');
    const [{Route},{Place}]=await timeout(Promise.all([google.maps.importLibrary('routes'),google.maps.importLibrary('places')]));
    const waypoint=s=>isGoogle(s[0])?new Place({id:s[0].slice(2)}):{lat:s[2],lng:s[3]};
    const response=await timeout(Route.computeRoutes({origin:waypoint(stops[0]),destination:waypoint(stops.at(-1)),intermediates:stops.slice(1,-1).map(s=>({location:waypoint(s)})),travelMode:mode==='walking'?'WALKING':'DRIVING',fields:['path','distanceMeters','durationMillis','legs','warnings'],language:'ja'}),20000);
    const r=response.routes?.[0];if(!r?.path?.length||!r.legs)throw Error('no-route');
    const point=p=>[typeof p.lng==='function'?p.lng():p.lng,typeof p.lat==='function'?p.lat():p.lat];
    const result={geometry:{type:'LineString',coordinates:r.path.map(point)},distance:r.distanceMeters,duration:r.durationMillis/1000,legs:r.legs.map(l=>({distance:l.distanceMeters,duration:l.durationMillis/1000})),warnings:r.warnings||[]};
    if(!Number.isFinite(result.distance)||!Number.isFinite(result.duration)||result.legs.length!==stops.length-1||!result.legs.every(l=>Number.isFinite(l.distance)&&Number.isFinite(l.duration))||!result.geometry.coordinates.every(c=>Number.isFinite(c[0])&&Number.isFinite(c[1])))throw Error('format');
    return result;
  }
  return {init,tiles,search,resolve,hydrateState,route,attribution,placeURL,validId,isGoogle,located,stopLocated,reference,storedPlace,storedState,message,timeout,known:ids=>ids.map(id=>places.get(id)).filter(Boolean),get configured(){return configured;},get active(){return active;}};
})();
