'use strict';

// Keep the original controls and listeners; only move them on narrow screens.
// Dialog content scrolls independently of the header and primary actions.
(() => {
  const q=s=>document.querySelector(s),media=matchMedia('(max-width:760px)');
  const sheets=[];
  function sheet(dialog,body,controls,label) {
    const dock=document.createElement('div');dock.className='mobile-action-dock';dock.setAttribute('role','group');dock.setAttribute('aria-label',label);
    const slots=controls.map(node=>{const slot=document.createComment('original action position');node.before(slot);return {node,slot};});
    body.classList.add('dialog-scroll');
    const item={dialog,body,dock,slots};sheets.push(item);return item;
  }
  const hotel=sheet(q('#hotels-dialog'),q('.hotels-body'),[q('#hotel-save'),q('#hotel-route-add'),q('#hotel-route-view')],'選んだ場所の操作');
  const selection=document.createElement('p');selection.className='dock-selection';selection.id='hotel-dock-selection';
  const hotelButtons=document.createElement('div');hotelButtons.className='dock-buttons';hotel.dock.append(selection,hotelButtons);
  hotel.target=hotelButtons;
  const memo=sheet(q('#memo-dialog'),q('.memo-body'),[q('#memo-status'),q('.memo-actions')],'メモの保存');
  const route=sheet(q('#route-dialog'),q('.route-layout'),[q('.route-mode-row')],'ルートの検索');
  function updateSelection() {
    const selected=!q('#hotel-selection').hidden;
    selection.textContent=selected?q('#hotel-selected-name').textContent:'候補を選ぶと保存できます';
    selection.title=selection.textContent;
  }
  new MutationObserver(updateSelection).observe(q('#hotel-selection'),{attributes:true,childList:true,subtree:true,characterData:true});
  updateSelection();
  function mount() {
    for(const item of sheets){
      item.dialog.classList.toggle('mobile-action-sheet',media.matches);
      if(media.matches){
        for(const {node} of item.slots)(item.target||item.dock).append(node);
        item.dialog.append(item.dock);
      } else {
        for(const {node,slot} of item.slots)slot.after(node);
        item.dock.remove();
      }
    }
    UI.set(q('#save-memo'),'save','メモを保存','保存');
    UI.set(q('#hotel-route-view'),'route','保存したルートを編集','ルート');
    // Closing a soft keyboard after search/selection leaves room for the preview.
    if(media.matches)requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
  }
  media.addEventListener('change',mount);mount();
  q('#hotel-form').addEventListener('submit',()=>{if(media.matches)q('#hotel-query').blur();});
  q('#hotel-results').addEventListener('click',()=>{if(media.matches)q('#hotel-query').blur();});
  q('#route-calculate').addEventListener('click',()=>{if(media.matches)q('.route-map-panel').scrollIntoView({block:'start',behavior:'smooth'});});
  function importActions() {
    const dialog=q('#route-import-dialog');if(!dialog)return false;
    const item=sheet(dialog,q('.route-transfer-body'),[q('#route-import-confirm')],'共有ルートを取り込む');
    const preview=q('#route-import-preview');
    const update=()=>{item.dock.hidden=preview.hidden;};
    new MutationObserver(update).observe(preview,{attributes:true,attributeFilter:['hidden']});
    update();mount();return true;
  }
  if(!importActions()){
    const observer=new MutationObserver(()=>{if(importActions())observer.disconnect();});
    observer.observe(document.body,{childList:true});
  }
  let frame;
  function viewport() {
    cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
      const v=window.visualViewport;
      if(v&&v.scale>1.05)return;
      const height=v?.height||innerHeight,bottom=Math.max(0,innerHeight-height-(v?.offsetTop||0));
      document.documentElement.style.setProperty('--sheet-height',Math.max(120,height-8)+'px');
      document.documentElement.style.setProperty('--sheet-bottom',bottom+'px');
    });
  }
  window.visualViewport?.addEventListener('resize',viewport);
  window.visualViewport?.addEventListener('scroll',viewport);
  window.addEventListener('resize',viewport);viewport();
})();
