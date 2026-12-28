'use strict';

// Audio is handled by the browser's recognition service, never recorded by this site.
(() => {
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  let active=null;
  const el=(tag,text='',className='')=>{const node=document.createElement(tag);node.textContent=text;if(className)node.className=className;return node;};
  const action=(label,handler,className='')=>{const b=el('button',label,className);b.type='button';b.addEventListener('click',handler);return b;};

  function attach(id,label,append=false) {
    const input=document.getElementById(id);if(!input)return;
    const dialog=input.closest('dialog');
    const mic=action('',()=>{
      if(active?.owner===control){stop();return;}
      panel.hidden=false;mic.setAttribute('aria-expanded','true');
      if(draft.value.trim()){say('認識した文章を確認してから入力してください。');return;}
      start();
    },'voice-mic');
    mic.id='voice-'+id;mic.setAttribute('aria-label',label+'を音声入力');mic.title=label+'を音声入力';mic.setAttribute('aria-expanded','false');mic.setAttribute('aria-controls','voice-panel-'+id);mic.setAttribute('aria-pressed','false');
    mic.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/></svg>';
    if(append)mic.append(el('span','音声で追記'));
    const panel=el('section','','voice-panel');panel.id='voice-panel-'+id;panel.hidden=true;panel.setAttribute('aria-label',label+'の音声入力');
    const header=el('div','','voice-panel-heading');header.append(el('strong','音声入力'));
    const close=action('閉じる ×',()=>{cancel();panel.hidden=true;mic.setAttribute('aria-expanded','false');mic.focus({preventScroll:true});},'voice-close');header.append(close);
    const status=el('p','','voice-status');status.id='voice-status-'+id;status.setAttribute('role','status');
    const draftLabel=el('label','認識した文章（確認・修正できます）');draftLabel.htmlFor='voice-draft-'+id;
    const draft=el('textarea','','voice-draft');draft.id='voice-draft-'+id;draft.rows=2;draft.setAttribute('aria-describedby',status.id);draft.placeholder='話した言葉がここに表示されます';
    const controls=el('div','','voice-actions');
    const apply=action(append?'メモの末尾に追記':'検索欄に入力',()=>{
      const text=draft.value.trim();if(!text)return;
      cancel();
      if(!append&&input.maxLength>0&&text.length>input.maxLength){say(`認識した文章が長すぎます。${input.maxLength}文字以内に修正してください。`);return;}
      input.value=append?input.value+(input.value&&!input.value.endsWith('\n')?'\n':'')+text:text;
      input.dispatchEvent(new Event('input',{bubbles:true}));
      draft.value='';panel.hidden=true;mic.setAttribute('aria-expanded','false');
      input.focus({preventScroll:true});input.setSelectionRange(input.value.length,input.value.length);
    },'solid-button');
    const retry=action('もう一度話す',()=>start(),'outline-button');
    const stopButton=action('■ 音声入力を停止',()=>stop(),'voice-stop');stopButton.hidden=true;
    const keyboard=action('キーボードで入力',()=>{cancel();panel.hidden=true;mic.setAttribute('aria-expanded','false');input.focus();},'outline-button');
    controls.append(stopButton,apply,retry,keyboard);
    const help=el('p',append?'確認して「メモの末尾に追記」を押し、最後にメモの「保存」を押してください。':'認識した文章を確認して入力できます。施設の検索は、入力後に「検索」を押してください。','voice-help');
    if(id==='search')help.textContent='認識した文章を確認して「検索欄に入力」を押すと、地域の一覧を絞り込みます。';
    const privacy=el('p','日本語の音声入力です。ブラウザの認識サービスへ音声が送信される場合があります。','voice-help');
    panel.append(header,status,draftLabel,draft,controls,help,privacy);
    if(append){input.before(mic);input.after(panel);}
    else {input.after(mic);input.parentElement.after(panel);}
    function say(message){status.textContent=message;}
    function refresh(){apply.disabled=!draft.value.trim();}
    function ui(recording){mic.setAttribute('aria-pressed',String(recording));mic.classList.toggle('is-listening',recording);mic.setAttribute('aria-label',recording?'音声入力を停止':label+'を音声入力');mic.title=recording?'音声入力を停止':label+'を音声入力';stopButton.hidden=!recording;retry.hidden=recording||!Recognition;draft.readOnly=recording;apply.disabled=recording||!draft.value.trim();}
    const control={cancel};
    function detach(session){
      if(active!==session)return;active=null;clearTimeout(session.timer);clearTimeout(session.stopTimer);ui(false);
    }
    function cancel(){
      const session=active;if(session?.owner!==control)return;
      detach(session);try{session.recognition.abort();}catch{}
      say(draft.value?'音声入力を停止しました。認識した文章を確認できます。':'音声入力を停止しました。');
    }
    function stop(){
      const session=active;if(session?.owner!==control||session.stopping)return;
      session.stopping=true;say('音声入力を停止しています…');
      try{session.recognition.stop();}catch{cancel();return;}
      session.stopTimer=setTimeout(()=>{if(active===session)cancel();},4000);
    }
    function start(){
      active?.owner.cancel();panel.hidden=false;mic.setAttribute('aria-expanded','true');
      if(!Recognition||!window.isSecureContext){
        say(!Recognition?'このブラウザはページ内の音声認識に対応していません。「キーボードで入力」を押し、端末のキーボードのマイクをご利用ください。':'音声入力にはHTTPS接続が必要です。公開サイトを開いてください。');
        draftLabel.hidden=true;draft.hidden=true;apply.hidden=true;retry.hidden=true;privacy.hidden=true;return;
      }
      let recognition;
      try{recognition=new Recognition();}catch{say('音声入力を開始できませんでした。端末のキーボードのマイクでも入力できます。');return;}
      const session={owner:control,recognition,stopping:false};active=session;draft.value='';ui(true);
      recognition.lang='ja-JP';recognition.interimResults=true;recognition.continuous=append;recognition.maxAlternatives=1;
      say('マイクを準備しています。許可を求められた場合は、マイクへのアクセスを許可してください。');
      recognition.onstart=()=>{if(active===session)say('聞き取り中です。話し終わったら停止してください。');};
      recognition.onresult=event=>{
        if(active!==session)return;
        const parts=[];
        for(let i=0;i<event.results.length;i++){const text=event.results[i][0]?.transcript;if(typeof text==='string'&&text.trim())parts.push(text.trim());}
        draft.value=parts.join(append?'\n':' ');
        if(draft.value.length>12000){draft.value=draft.value.slice(0,12000);stop();say('長い音声入力を停止しました。認識した文章を確認してください。');}
      };
      recognition.onerror=event=>{
        if(active!==session)return;
        const messages={
          'not-allowed':'マイクが許可されていません。ブラウザのサイト設定でマイクを許可するか、端末のキーボードのマイクをご利用ください。',
          'service-not-allowed':'このブラウザでは音声認識サービスを利用できません。端末のキーボードのマイクをご利用ください。',
          'audio-capture':'マイクを利用できません。端末のマイク設定や、ほかのアプリで使用中でないか確認してください。',
          'network':'音声認識サービスに接続できませんでした。通信状態を確認して再試行するか、端末のキーボードのマイクをご利用ください。',
          'no-speech':'音声を聞き取れませんでした。「もう一度話す」で再試行できます。',
          'language-not-supported':'このブラウザでは日本語の音声認識を利用できません。端末のキーボードのマイクをご利用ください。'
        };
        detach(session);try{recognition.abort();}catch{}
        say(messages[event.error]||'音声入力を終了しました。認識した文章を確認するか、もう一度お試しください。');
      };
      recognition.onend=()=>{
        if(active!==session)return;detach(session);
        say(draft.value?(append?'認識した文章を確認し、メモに追記してください。':'認識した文章を確認し、検索欄に入力してください。'):'音声を聞き取れませんでした。「もう一度話す」で再試行できます。');
      };
      session.timer=setTimeout(()=>{if(active===session)stop();},60000);
      try{recognition.start();}catch{detach(session);say('音声入力を開始できませんでした。マイクの設定を確認するか、端末のキーボードのマイクをご利用ください。');}
    }
    draft.addEventListener('input',refresh);refresh();
    input.addEventListener('input',cancel);
    dialog?.addEventListener('close',()=>{cancel();panel.hidden=true;mic.setAttribute('aria-expanded','false');});
    // Stop before submitting, saving, clearing, or opening another modal. Do not apply unfinished text.
    document.addEventListener('click',event=>{if(active?.owner===control&&!panel.contains(event.target)&&!mic.contains(event.target))cancel();},true);
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&active?.owner===control){cancel();event.preventDefault();event.stopPropagation();}},true);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});window.addEventListener('pagehide',cancel);
  }
  attach('search','地域検索');attach('hotel-query','施設検索');attach('memo-text','旅メモ',true);
})();
