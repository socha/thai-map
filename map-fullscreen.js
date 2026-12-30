'use strict';

// Viewport fullscreen also works on mobile browsers without the Fullscreen API.
L.Map.addInitHook(function () {
  if (this.getContainer().id !== 'map') return;
  const map = this, panel = document.querySelector('#map-panel');
  let expanded = false, placeholder, scrollY, previousOverflow;
  const control = L.control({position:'topright'});
  let button;
  function render() {
    const label = expanded ? '全画面を解除' : '地図を全画面表示';
    button.title = label;
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed', String(expanded));
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
      (expanded ? 'M9 3v6H3m12-6v6h6M3 15h6v6m12-6h-6v6' : 'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6') +
      '"/></svg>';
  }
  function toggle() {
    const center = map.getCenter(), zoom = map.getZoom();
    expanded = !expanded;
    if (expanded) {
      scrollY = window.scrollY;
      previousOverflow = document.body.style.overflow;
      placeholder = document.createElement('div');
      placeholder.style.height = panel.getBoundingClientRect().height + 'px';
      panel.before(placeholder);
      document.body.append(panel);
      document.body.style.overflow = 'hidden';
      panel.classList.add('map-expanded');
    } else {
      panel.classList.remove('map-expanded');
      placeholder.replaceWith(panel);
      document.body.style.overflow = previousOverflow;
      window.scrollTo({top:scrollY, behavior:'instant'});
    }
    render();
    map.invalidateSize({animate:false});
    map.setView(center,zoom,{animate:false,reset:true});
    button.focus({preventScroll:true});
  }
  control.onAdd = () => {
    const host = L.DomUtil.create('div','leaflet-control map-fullscreen-control');
    button = document.createElement('button');
    button.type = 'button';
    host.append(button);
    render();
    L.DomEvent.disableClickPropagation(host);
    L.DomEvent.disableScrollPropagation(host);
    button.addEventListener('click',toggle);
    return host;
  };
  control.addTo(map);
  const escape = event => {
    if (expanded && event.key === 'Escape' && !document.querySelector('dialog[open]')) {
      event.preventDefault(); toggle();
    }
  };
  document.addEventListener('keydown',escape);
  map.on('unload',()=>{
    if (expanded) toggle();
    document.removeEventListener('keydown',escape);
  });
});
