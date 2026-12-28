'use strict';

const personalMemo = (() => {
  const dialog = document.querySelector('#memo-dialog');
  const input = document.querySelector('#memo-text');
  const status = document.querySelector('#memo-status');
  const capacity = document.querySelector('#memo-capacity');
  const save = document.querySelector('#save-memo');
  const name = 'pattaya_personal_memo_v1';
  const path = new URL('.', location.href).pathname;
  const limit = 3500;
  let baseline = '', dirty = false, initialized = false;

  function encode(text) {
    const bytes = new TextEncoder().encode(text);
    return btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(''));
  }
  function rawCookie() {
    return document.cookie.split(';').map(part => part.trim()).find(part => part.startsWith(name + '='))?.slice(name.length + 1) || '';
  }
  function read() {
    const encoded = rawCookie();
    return encoded ? new TextDecoder('utf-8', {fatal:true}).decode(Uint8Array.from(atob(encoded), char => char.charCodeAt(0))) : '';
  }
  function update() {
    dirty = input.value !== baseline;
    const size = encode(input.value).length;
    capacity.textContent = `${Array.from(input.value).length}文字 · 保存容量 ${Math.ceil(size / limit * 100)}%`;
    save.disabled = size > limit;
    input.setAttribute('aria-invalid', String(size > limit));
    if (size > limit) status.textContent = '保存容量を超えています。文章を短くしてください。保存済みのメモは変更されていません。';
    else status.textContent = dirty ? '未保存の変更があります。「保存」を押してください。' : baseline ? '保存済みのメモです。' : '行きたい場所や旅の予定を自由に書けます。';
  }
  function open() {
    let error = false;
    if (!initialized || !dirty) {
      try { baseline = read(); input.value = baseline; initialized = true; }
      catch { error = true; }
    }
    update();
    if (error) status.textContent = '保存済みのメモを読み込めませんでした。新しく保存すると上書きされます。';
    if (!dialog.open) dialog.showModal();
    document.body.classList.add('modal-open');
    input.focus({preventScroll:true});
  }
  save.addEventListener('click', () => {
    const encoded = encode(input.value);
    if (encoded.length > limit) { update(); return; }
    try {
      const secure = location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `${name}=${encoded}; Path=${path}; Max-Age=${encoded ? 31536000 : 0}; SameSite=Lax${secure}`;
      if (rawCookie() !== encoded) throw new Error('Cookie was not stored');
      baseline = input.value;
      initialized = true;
      update();
      status.textContent = encoded ? 'メモを保存しました。' : '保存済みのメモを削除しました。';
    } catch {
      status.textContent = '保存できませんでした。ブラウザのCookie設定を確認してください。入力内容はこの画面に残っています。';
    }
  });
  input.addEventListener('input', update);
  document.querySelector('#clear-memo').addEventListener('click', () => { input.value = ''; update(); input.focus(); });
  document.querySelector('#close-memo').addEventListener('click', () => dialog.close());
  document.querySelector('#header-memo').addEventListener('click', open);
  dialog.addEventListener('close', () => document.body.classList.toggle('modal-open', !!document.querySelector('dialog[open]')));
  window.addEventListener('beforeunload', event => { if (dirty) { event.preventDefault(); event.returnValue = ''; } });
  return {open};
})();
