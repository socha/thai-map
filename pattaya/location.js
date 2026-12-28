'use strict';

class LocationDisplay {
  constructor(primaryMap) {
    this.primaryMap = primaryMap;
    this.maps = new Map();
    this.watchId = null;
    this.active = false;
    this.position = null;
    this.stale = false;
    this.generation = 0;
    this.pendingCenters = new Set();
    this.button = document.querySelector('#recenter-location');
    this.status = document.querySelector('#location-status');
    this.message = document.querySelector('#location-message');
    this.coordinates = document.querySelector('#location-coordinates');
    this.button.addEventListener('click', () => this.showOnMap(this.primaryMap));
    window.addEventListener('pagehide', () => this.stop());
    this.addMap(primaryMap);
  }

  addMap(target) {
    if (this.maps.has(target)) return;
    this.maps.set(target, {marker:null, circle:null});
    target.once('unload', () => this.maps.delete(target));
    if (this.position) this.draw(target);
  }

  syncDetails() {
    const fold=document.querySelector('#gps-fold');
    if(fold){fold.querySelector('summary').textContent=this.position&&!this.stale?'現在地を表示中':this.active&&!this.position?'現在地を取得中…':'現在地の状態';if(this.stale||(!this.active&&!this.status.hidden))fold.open=true;}
    const button = document.querySelector('#detail-locate');
    const message = document.querySelector('#detail-location-message');
    const busy=this.active&&!this.position;
    this.button.classList.toggle('has-position',!!this.position&&!this.stale);
    this.button.setAttribute('aria-label',this.position?'現在地に戻る':'現在地を取得');
    this.button.title=this.position?'現在地に戻る':'現在地を取得';
    if (button) {
      const label=this.position?'現在地と地域を表示':'現在地を取得';
      button.setAttribute('aria-label',label);button.title=label;
      button.setAttribute('aria-busy',String(busy));button.classList.toggle('has-position',!!this.position&&!this.stale);
    }
    if (message) message.textContent = this.active || this.position || !this.status.hidden ? this.message.textContent : '現在地を表示すると、この地図にも青い点が表示されます。';
  }

  showOnMap(target) {
    if (this.position) this.center(target);
    else {
      this.pendingCenters.add(target);
      if (!this.active) this.start();
    }
  }

  start() {
    if (this.active) return;
    this.status.hidden = false;
    if (!window.isSecureContext || !navigator.geolocation) {
      this.message.textContent = 'このブラウザでは現在地を取得できません。HTTPSでサイトを開くか、位置情報に対応したブラウザをお使いください。';
      this.syncDetails();return;
    }
    this.active = true;
    const generation = ++this.generation;
    this.button.setAttribute('aria-busy', 'true');
    this.message.textContent = '現在地を取得しています。確認画面が出たら、位置情報の利用を許可してください。';
    this.syncDetails();
    try {
      this.watchId = navigator.geolocation.watchPosition(
        position => {
          if (!this.active || generation !== this.generation) return;
          const {latitude, longitude, accuracy} = position.coords;
          if (![latitude,longitude,accuracy].every(Number.isFinite) || Math.abs(latitude)>90 || Math.abs(longitude)>180 || accuracy<0) {
            this.fail(2); return;
          }
          const firstFix = !this.position;
          this.stale = false;
          this.position = {latitude,longitude,accuracy};
          for (const target of this.maps.keys()) this.draw(target);
          this.button.setAttribute('aria-busy', 'false');
          this.message.textContent = '青い点が現在地です。移動すると更新されます。淡い円は位置の精度の目安です。';
          this.coordinates.textContent = `緯度 ${latitude.toFixed(6)} / 経度 ${longitude.toFixed(6)} · 精度の目安 ±${Math.round(accuracy).toLocaleString('ja-JP')} m`;
          this.coordinates.hidden = false;
          if (firstFix) {
            for (const target of this.maps.keys()) if (target !== this.primaryMap) this.center(target);
            for (const target of this.pendingCenters) if (this.maps.has(target)) this.center(target);
            this.pendingCenters.clear();
          }
          this.syncDetails();
        },
        error => { if (this.active && generation === this.generation) this.fail(error.code); },
        {enableHighAccuracy:true, maximumAge:10000, timeout:20000}
      );
    } catch { this.fail(2); }
  }

  draw(target) {
    const entry = this.maps.get(target);
    if (!entry || !this.position) return;
    const {latitude,longitude,accuracy} = this.position;
    const point = [latitude,longitude];
    if (!entry.circle) {
      entry.circle = L.circle(point, {radius:accuracy, color:'#2478dc', weight:1, fillColor:'#2478dc', fillOpacity:0.12, interactive:false, className:'gps-accuracy'}).addTo(target);
      entry.marker = L.marker(point, {
        icon:L.divIcon({className:'gps-marker',html:'<span class="gps-dot"></span><span class="gps-label">現在地</span>',iconSize:[22,22],iconAnchor:[11,11]}),
        title:'あなたの現在地',alt:'あなたの現在地',zIndexOffset:6000
      }).addTo(target);
    } else {
      entry.circle.setLatLng(point).setRadius(accuracy);
      entry.marker.setLatLng(point);
    }
    const element = entry.marker.getElement();
    element?.classList.toggle('is-stale', this.stale);
    if (element) element.querySelector('.gps-label').textContent = this.stale ? '前回の位置' : '現在地';
  }

  center(target=this.primaryMap) {
    const entry = this.maps.get(target);
    if (!this.position || !entry?.circle) return;
    const bounds=entry.circle.getBounds();
    if (target.areaPoint) bounds.extend(target.areaPoint);
    target.fitBounds(bounds, {padding:[35,35],maxZoom:target.areaPoint?13:15,animate:false});
  }

  stop(message='現在地の表示と取得を停止しました。') {
    this.active = false;
    this.generation++;
    if (this.watchId !== null) navigator.geolocation.clearWatch(this.watchId);
    this.watchId = null;
    this.position = null;
    this.stale = false;
    this.pendingCenters.clear();
    for (const [target, entry] of this.maps) {
      if (entry.marker) target.removeLayer(entry.marker);
      if (entry.circle) target.removeLayer(entry.circle);
      entry.marker = entry.circle = null;
    }
    this.button.setAttribute('aria-busy', 'false');
    this.coordinates.hidden = true;
    this.coordinates.textContent = '';
    this.message.textContent = message;
    this.syncDetails();
  }

  fail(code) {
    if (this.position && code !== 1) {
      this.stale = true;
      this.message.textContent = '現在地の更新を待っています。表示している点と精度は、最後に取得した位置のものです。';
      for (const entry of this.maps.values()) {
        const element = entry.marker?.getElement();
        element?.classList.add('is-stale');
        if (element) element.querySelector('.gps-label').textContent = '前回の位置';
      }
      this.syncDetails();return;
    }
    const messages = {
      1:'位置情報の利用が許可されていません。ブラウザと端末の位置情報設定を確認し、地図の照準アイコンを押してください。',
      2:'現在地を取得できませんでした。端末の位置情報を有効にして、電波の届く場所でもう一度お試しください。',
      3:'現在地の取得に時間がかかっています。場所を変えるか、少し待って地図の照準アイコンを押してください。'
    };
    this.stop(messages[code] || messages[2]);
  }
}
