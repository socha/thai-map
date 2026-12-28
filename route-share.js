'use strict';

class RouteShare {
  constructor(planner) {
    this.planner=planner;this.pending=null;
    const panel=document.createElement('details');panel.className='route-sharing';
    panel.innerHTML=`<summary>共有・読み込み</summary><p>ルートをリンクやファイルで友だちに渡せます。メモ・現在地は含みません。</p>
      <div class="route-share-actions"><button type="button" id="route-share-link">↗ リンクを共有</button><button type="button" id="route-export">↓ ファイルに保存</button><button type="button" id="route-import-open">↑ 受け取ったルート</button></div>
      <p id="route-share-status" role="status"></p><div id="route-link-fallback" hidden><label for="route-share-url">共有リンク（コピーして送信）</label><textarea id="route-share-url" readonly rows="3"></textarea><button type="button" id="route-copy-link">リンクをコピー</button></div>`;
    document.querySelector('.route-save-state').after(panel);
    this.dialog=document.createElement('dialog');this.dialog.id='route-import-dialog';this.dialog.className='route-transfer-dialog';this.dialog.setAttribute('aria-labelledby','route-import-title');
    this.dialog.innerHTML=`<div class="dialog-top"><h2 id="route-import-title">ルートを読み込む</h2><button type="button" id="route-import-close" aria-label="閉じる">×</button></div>
      <div class="route-transfer-body"><label class="route-file-label" for="route-import-file">ルートファイルを選ぶ</label><input id="route-import-file" type="file" accept=".json,application/json">
      <label for="route-import-text">共有リンク、またはルートのJSONを貼り付け</label><textarea id="route-import-text" rows="3" placeholder="共有されたリンクを貼り付け"></textarea><button type="button" id="route-import-check">内容を確認</button>
      <p id="route-import-status" role="status"></p><section id="route-import-preview" hidden><h3 id="route-import-name"></h3><p id="route-import-mode"></p><ol id="route-import-stops"></ol><p id="route-import-warning"></p><button type="button" id="route-import-confirm">このルートを取り込む</button></section></div>`;
    document.body.append(this.dialog);
    this.bind('route-share-link',()=>this.share());this.bind('route-copy-link',()=>this.copy());this.bind('route-export',()=>this.export());
    this.bind('route-import-open',()=>this.open());this.bind('route-import-close',()=>this.dialog.close());
    this.bind('route-import-check',()=>this.read(document.querySelector('#route-import-text').value));
    this.bind('route-import-confirm',()=>this.import());
    document.querySelector('#route-import-text').addEventListener('input',()=>this.reset());
    document.querySelector('#route-import-file').addEventListener('change',async e=>{
      const file=e.target.files[0];this.reset();if(!file)return;
      const ticket=this.ticket;
      try {if(file.size>16000)throw Error('size');const value=await file.text();if(ticket===this.ticket&&this.dialog.open)this.read(value);}
      catch {this.message('ファイルを読み込めません。16KB以下のルートJSONを選んでください。');}
      e.target.value='';
    });
    this.dialog.addEventListener('close',()=>{this.reset();document.body.classList.toggle('modal-open',!!document.querySelector('dialog[open]'));});
    document.addEventListener('triproutechange',()=>{document.querySelector('#route-link-fallback').hidden=true;});
    document.querySelector('#route-name').addEventListener('input',()=>{document.querySelector('#route-link-fallback').hidden=true;});
    window.addEventListener('hashchange',()=>this.readHash());this.readHash();
  }
  bind(id,fn) {document.getElementById(id).addEventListener('click',fn);}
  message(text) {document.querySelector('#route-import-status').textContent=text;}
  reset() {this.ticket=(this.ticket||0)+1;this.pending=null;document.querySelector('#route-import-preview').hidden=true;this.message('');}
  open() {this.reset();document.querySelector('#route-import-text').value='';if(!this.dialog.open)this.dialog.showModal();document.body.classList.add('modal-open');}
  clean(state) {if(!this.planner.validState(state)||!state.s.length)throw Error('format');return {v:1,n:state.n,m:state.m,s:state.s.map(s=>[...s])};}
  encode(state) {return btoa(Array.from(new TextEncoder().encode(JSON.stringify(MapServices.storedState(state))),b=>String.fromCharCode(b)).join(''));}
  link() {const state=this.clean(this.planner.state),url=new URL(location.href);url.search='';url.hash='trip='+this.encode(state).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');return url.href;}
  readHash() {if(!location.hash.startsWith('#trip='))return;const value=location.href;this.open();this.read(value);history.replaceState(null,'',location.pathname+location.search);}
  async read(value) {
    this.reset();const ticket=this.ticket;
    try {
      if(typeof value!=='string'||value.length>16000)throw Error('size');value=value.trim();
      let state;
      if(value.startsWith('{'))state=JSON.parse(value);
      else {
        const url=new URL(value);if(!['https:','http:'].includes(url.protocol)||!url.hash.startsWith('#trip='))throw Error('link');
        const encoded=url.hash.slice(6);if(!/^[A-Za-z0-9_-]+$/.test(encoded))throw Error('encoding');
        state=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(encoded.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))));
      }
      const incoming=MapServices.storedState(this.clean(state));if(this.encode(incoming).length>3500)throw Error('capacity');
      this.message('共有された場所を確認しています…');
      const loaded=await MapServices.hydrateState(incoming);if(ticket!==this.ticket)return;
      this.pending=incoming;
      if(MapServices.active)MapServices.attribution(document.querySelector('#route-import-preview'),MapServices.known(incoming.s.map(s=>s[0])));
      document.querySelector('#route-import-name').textContent=incoming.n||'名前のないルート';
      document.querySelector('#route-import-mode').textContent=`${incoming.m==='walking'?'徒歩':'車'} · ${incoming.s.length}地点`;
      document.querySelector('#route-import-stops').replaceChildren(...incoming.s.map(s=>{const li=document.createElement('li');li.textContent=s[1];return li;}));
      document.querySelector('#route-import-warning').textContent=this.planner.state.s.length?'取り込むと現在のルートが置き換わります。残したいルートは先にファイルへ保存してください。':'確認したルートをこのブラウザのCookieに保存します。';
      document.querySelector('#route-import-preview').hidden=false;this.message(loaded?'まだ取り込んでいません。訪問順を確認してください。':'一部の施設名を読み込めませんでした。順序と識別IDは保存できます。');
    } catch(error) {this.message(error.message==='capacity'?'Cookieの保存容量を超えています。送り主に地点名や地点数を減らしてもらってください。':'読み込めません。このサイトで共有したリンクかルートJSONを確認してください（1〜10地点）。');}
  }
  import() {
    if(!this.pending)return;
    const p=this.planner,previous=p.state,oldDirty=p.dirty;p.state=this.clean(this.pending);p.save();
    if(p.dirty){p.state=previous;p.dirty=oldDirty;p.saveStatus.textContent=oldDirty?'現在のルートは未保存です。':'読み込みは中止しました。現在のルートは変更していません。';p.saveStatus.classList.toggle('is-error',oldDirty);document.querySelector('#route-save-retry').hidden=!oldDirty;this.message('Cookieに保存できませんでした。現在のルートは変更していません。ブラウザのCookie設定を確認して再試行してください。');return;}
    p.undo=null;document.querySelector('#route-name').value=p.state.n;document.querySelector('#route-mode').value=p.state.m;p.changed('共有ルートを取り込みました。',false);this.dialog.close();p.open();p.restorePlaces();
  }
  export() {
    try {const data=this.clean(this.planner.state),blob=new Blob([JSON.stringify(MapServices.storedState(data),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='bangkok-route.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);document.querySelector('#route-share-status').textContent='ルートファイルを書き出しました。相手にファイルを送ってください。';}
    catch {document.querySelector('#route-share-status').textContent='地点を追加すると書き出せます。';}
  }
  async share() {
    let url;try {url=this.link();}catch {document.querySelector('#route-share-status').textContent='地点を追加すると共有できます。';return;}
    document.querySelector('#route-share-url').value=url;document.querySelector('#route-link-fallback').hidden=false;
    if(navigator.share){try {await navigator.share({title:this.planner.state.n||'バンコクのルート',url});document.querySelector('#route-share-status').textContent='共有操作が完了しました。';return;}catch(error){if(error.name==='AbortError'){document.querySelector('#route-share-status').textContent='共有をキャンセルしました。リンクのコピーもできます。';return;}}}
    await this.copy();
  }
  async copy() {try {await navigator.clipboard.writeText(document.querySelector('#route-share-url').value);document.querySelector('#route-share-status').textContent='リンクをコピーしました。相手に送ってください。';}catch {document.querySelector('#route-share-status').textContent='リンクを選択してコピーし、相手に送ってください。';document.querySelector('#route-share-url').select();}}
}
