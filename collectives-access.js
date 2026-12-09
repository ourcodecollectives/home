/* Universal Collectives Access v2.2 — content-sized hover label, one instance per page.
 * Configure window.COLLECTIVES_MASTER_URL to the verified official production URL.
 * Without it, a helpful button is shown but NO unverified site is linked.
 */
(function () {
  'use strict';
  const script = document.querySelector('script[data-collectives-access]');
  if (!script || document.querySelector('[data-collectives-access-button]')) return;
  const target = window.COLLECTIVES_MASTER_URL || '';
  function isVerifiedURL(value) {
    if (typeof value !== 'string' || !value.trim()) return false;
    try {
      const u = new URL(value);
      return u.protocol === 'https:' && Boolean(u.hostname) &&
        !/^(localhost|example\.(com|org|net)|127\.0\.0\.1)$/i.test(u.hostname);
    } catch (_) {return false;}
  }
  function source(name) {
    if (window.COLLECTIVES_ACCESS_INLINE_ASSETS && window.COLLECTIVES_ACCESS_INLINE_ASSETS[name])
      return window.COLLECTIVES_ACCESS_INLINE_ASSETS[name];
    return new URL('assets/collectives-' + name + '.png', script.src).href;
  }
  const wrapper = document.createElement('aside');
  wrapper.className = 'tc-access';
  wrapper.setAttribute('data-collectives-access-button','');
  wrapper.setAttribute('aria-label','The Collectives ecosystem access');
  const isReady = isVerifiedURL(target);
  const action = document.createElement(isReady ? 'a' : 'button');
  action.className = 'tc-access__pill';
  if (isReady) action.href = new URL(target).href;
  else action.type = 'button';
  action.setAttribute('aria-label','Discover Our Creatives');
  // The visible expanded label already explains the link; suppress native hover tooltips.
  const mark = document.createElement('span');
  mark.className = 'tc-access__mark';
  mark.setAttribute('aria-hidden','true');
  const solid = new Image(29,29);
  solid.className = 'tc-access__logo-solid';
  solid.alt = '';
  solid.decoding = 'async';
  solid.src = source('parent-mark');
  mark.appendChild(solid);
  const keys = ['job','creative','code','civic','orbit'];
  const images = keys.map(function(key){
    const img = new Image(29,29);
    img.className = 'tc-access__layer tc-access__layer-' + key;
    img.alt = '';
    img.decoding='async';
    img.src = source('mark-' + key);
    mark.appendChild(img);
    return img;
  });
  Promise.all(images.map(function(img){return img.decode ? img.decode() : new Promise(function(resolve,reject){img.onload=resolve;img.onerror=reject;});}))
    .then(function(){mark.classList.add('is-layered');})
    .catch(function(){ /* keep the composite mark when a segment fails */ });
  const label = document.createElement('span');
  label.className = 'tc-access__label';
  label.textContent='Discover Our Creatives';
  action.append(mark,label);
  wrapper.appendChild(action);
  if (!isReady) {
    const note = document.createElement('div');
    note.className = 'tc-access__notice';
    note.textContent = 'The Collectives website link has not been configured yet.';
    note.hidden = true;
    note.setAttribute('role','status');
    action.setAttribute('aria-describedby','collectives-link-status');
    note.id='collectives-link-status';
    wrapper.appendChild(note);
    action.addEventListener('click',function(){note.hidden = !note.hidden;});
    document.addEventListener('pointerdown',function(e){if(!wrapper.contains(e.target)) note.hidden=true;});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')note.hidden=true;});
  }
  document.body.appendChild(wrapper);
  // Size the expanded pill to its rendered content rather than leaving a fixed
  // empty tail. This accounts for Inter fallback fonts and font loading.
  function sizeExpandedPill() {
    const style = getComputedStyle(action);
    const numeric = (value) => parseFloat(value) || 0;
    const gap = numeric(style.columnGap);
    const padding = numeric(style.paddingLeft) + numeric(style.paddingRight);
    const borders = numeric(style.borderLeftWidth) + numeric(style.borderRightWidth);
    const markWidth = mark.getBoundingClientRect().width;
    const labelWidth = label.getBoundingClientRect().width;
    // A small trailing optical allowance keeps both ends visually balanced.
    const ideal = Math.ceil(markWidth + labelWidth + gap + padding + borders + 5);
    if (ideal > 46) wrapper.style.setProperty('--tc-expanded-width', ideal + 'px');
  }
  sizeExpandedPill();
  if (document.fonts && document.fonts.ready)
    document.fonts.ready.then(sizeExpandedPill).catch(function(){});
  window.addEventListener('resize', sizeExpandedPill, { passive: true });
  let requested = false;
  function updatePlacement(){
    requested=false;
    // Dialogs take precedence; never cover product details or full-screen search.
    const openDialog = document.querySelector('dialog[open], [aria-modal="true"]:not([hidden])');
    wrapper.classList.toggle('is-obscured',!!openDialog);
    if (openDialog) return;
    const rect = wrapper.getBoundingClientRect();
    const viewportH = window.innerHeight;
    const prevLift = parseFloat(wrapper.style.getPropertyValue('--tc-lift')) || 0;
    const baseTop = rect.top + prevLift;
    const baseBottom = rect.bottom + prevLift;
    let lift = 0;
    const obstacles = document.querySelectorAll(
      '[data-chat-widget],.chat-widget,.intercom-lightweight-app,iframe[src*="tawk"],iframe[src*="intercom"],iframe[src*="crisp"],#contact button[type="submit"],#contact input[type="submit"]'
    );
    for (const el of obstacles) {
      if (wrapper.contains(el)) continue;
      const b = el.getBoundingClientRect();
      if (!b.width || !b.height || b.top >= viewportH || b.bottom <= 0) continue;
      const overlapX = b.left < rect.right+8 && b.right > rect.left-8;
      const overlapY = b.top < baseBottom+8 && b.bottom > baseTop-8;
      if (overlapX && overlapY) lift = Math.max(lift,Math.ceil(baseBottom-b.top+12));
    }
    wrapper.style.setProperty('--tc-lift',Math.min(170,lift) + 'px');
  }
  function schedule(){if(!requested){requested=true;requestAnimationFrame(updatePlacement);}}
  document.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  action.addEventListener('mouseenter', schedule);
  action.addEventListener('mouseleave', schedule);
  action.addEventListener('focusin', schedule);
  action.addEventListener('focusout', schedule);
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(action);
  new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','aria-hidden']});
  schedule();
})();
