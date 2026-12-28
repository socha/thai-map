'use strict';

const facilityCompare=(()=>{
  const selected=new Map();
  const el=(tag,text='',className='')=>{const n=document.createElement(tag);n.textContent=text;if(className)n.className=className;return n;};
  const action=(text,fn,className='')=>{const b=el('button',text,className);b.type='button';b.addEventListener('click',fn);return b;};
  const dialog=el('dialog','','compare-dialog');dialog.id='compare-dialog';dialog.setAttribute('aria-labelledby','compare-title');
  const top=el('div','','dialog-top'),title=el('h2','施設を比較');title.id='compare-title';
  const close=action('閉じる',()=>dialog.close(),'close-button');UI.set(close,'close','施設の比較を閉じる');close.id='close-compare';top.append(title,close);
  const body=el('div','','compare-body'),hint=el('p','横にスワイプして比較できます。最大3件の見どころと街歩きを見比べられます。','compare-hint');
  const host=el('div','','compare-table-wrap');host.tabIndex=0;host.setAttribute('role','region');host.setAttribute('aria-label','施設の比較表。横にスクロールできます');
  const footer=el('p','比較候補はこのページを開いている間だけ保持します。旅程として残す場合はルートに追加してください。','compare-hint');
  body.append(hint,host,footer);dialog.append(top,body);document.body.append(dialog);
  const tray=action('',()=>open(),'comparison-tray');tray.id='comparison-tray';tray.hidden=true;document.body.append(tray);
  dialog.addEventListener('close',()=>document.body.classList.toggle('modal-open',!!document.querySelector('dialog[open]')));
  function open(){render();if(!dialog.open)dialog.showModal();document.body.classList.add('modal-open');}
  function update(){
    for(const b of document.querySelectorAll('[data-compare-key]')){
      const active=selected.has(b.dataset.compareKey);b.setAttribute('aria-pressed',String(active));b.textContent=active?'✓ 比較':'比較';b.disabled=!active&&selected.size>=3;
    }
    for(const b of document.querySelectorAll('.compare-open')){b.textContent=`比較 ${selected.size}/3`;b.disabled=!selected.size;}
    tray.textContent=`比較する ${selected.size}/3`;tray.hidden=!selected.size;
  }
  function toggle(entry){if(selected.has(entry.key))selected.delete(entry.key);else if(selected.size<3)selected.set(entry.key,entry);update();}
  function choice(entry){
    const b=action('比較',()=>toggle(entry),'compare-toggle');b.dataset.compareKey=entry.key;b.setAttribute('aria-label',entry.name+'を比較候補に入れる・外す');b.title='比較候補に入れる・外す';
    b.setAttribute('aria-pressed',String(selected.has(entry.key)));b.textContent=selected.has(entry.key)?'✓ 比較':'比較';b.disabled=!selected.has(entry.key)&&selected.size>=3;return b;
  }
  function launch(){const b=action(`比較 ${selected.size}/3`,()=>open(),'compare-open');b.disabled=!selected.size;return b;}
  function render(){
    title.textContent=`施設を比較${selected.size?' · '+selected.size+'件':''}`;
    host.replaceChildren();
    if(!selected.size){host.append(el('p','施設カードの「比較」で、候補を選んでください。','compare-empty'));return;}
    const entries=[...selected.values()],table=el('table');table.style.setProperty('--compare-columns',entries.length);
    const caption=el('caption','施設の見どころ・地域・街歩きを比較');caption.className='sr-only';table.append(caption);
    const head=el('thead'),names=el('tr');names.append(el('th',''));
    for(const entry of entries){const th=el('th');th.scope='col';th.append(el('strong',entry.name));const remove=action('外す',()=>{selected.delete(entry.key);update();render();});remove.setAttribute('aria-label',entry.name+'を比較から外す');th.append(remove);names.append(th);}
    head.append(names);table.append(head);
    const content=el('tbody');
    for(const [label,get] of [['エリア',e=>e.area],['見どころ',e=>e.sentences[0]],['楽しみ方',e=>e.sentences.slice(1).join('')||e.sentences[0]],['周辺の回り方',e=>e.walk]]){
      const row=el('tr'),th=el('th',label);th.scope='row';row.append(th);for(const entry of entries)row.append(el('td',get(entry)));content.append(row);
    }
    const actions=el('tr'),label=el('th','地図・旅程');label.scope='row';actions.append(label);
    for(const entry of entries){
      const td=el('td'),select=el('select');select.setAttribute('aria-label',entry.name+'から追加する施設を選択');
      for(const name of entry.choices){const option=el('option',name);option.value=name;select.append(option);}if(entry.choices.length>1)td.append(select);
      const map=el('a','地図 ↗');map.target='_blank';map.rel='noopener noreferrer';
      const sync=()=>map.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent((entry.city||'パタヤ')+' '+select.value);select.addEventListener('change',sync);sync();
      const add=action('＋ ルート',()=>{routePlanner?.findPlace(select.value);},'compare-add');td.append(map,add);actions.append(td);
    }
    content.append(actions);table.append(content);host.append(table);
  }
  return {choice,launch,update,open};
})();
