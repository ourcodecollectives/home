(() => {
  'use strict';
  document.documentElement.classList.remove('no-js');
  const $ = (q, context = document) => context.querySelector(q);
  const $$ = (q, context = document) => Array.from(context.querySelectorAll(q));
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const smooth = (start, end, value) => { const x = clamp((value - start) / (end - start)); return x * x * x * (x * (x * 6 - 15) + 10); };
  const icon = id => `<svg aria-hidden="true" class="icon"><use href="#icon-${id}"></use></svg>`;
  const escapeHTML = value => String(value || '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const products = JSON.parse($('#productData').textContent);
  const productMap = Object.fromEntries(products.map(p => [p.id, p]));
  const mediaReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = mediaReduced.matches;
  let latestGreeting = 'world';

  // Mobile navigation: keyboard and outside-click friendly.
  const menu = $('#primaryNav'), menuButton = $('#menuButton');
  function closeMenu() {
    menu.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
  }
  menuButton.addEventListener('click', () => {
    const open = !menu.classList.contains('open');
    menu.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  $$('.site-nav a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('pointerdown', e => { if (!menu.contains(e.target) && !menuButton.contains(e.target)) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  // Hello, world -> Hello, You. No name is stored or sent.
  const visitorName = $('#visitorName'), personalHello = $('#personalHello');
  let pristine = true;
  function syncGreeting() {
    const safe = visitorName.value.replace(/[<>\u0000-\u001f]/g, '').slice(0, 24);
    if (safe !== visitorName.value) visitorName.value = safe;
    // Measure the *rendered* text in the input's own font. A rough ch count
    // clipped the final letter in some browsers, especially on smaller screens.
    const style = getComputedStyle(visitorName);
    const canvas = syncGreeting.measureCanvas || (syncGreeting.measureCanvas = document.createElement('canvas'));
    const context = canvas.getContext('2d');
    if (context) {
      context.font = style.font;
      const textWidth = context.measureText(safe || ' ').width;
      visitorName.style.width = `${Math.ceil(textWidth + 12)}px`;
    } else {
      visitorName.style.width = `${safe.length + 2}ch`;
    }
    latestGreeting = safe.trim();
    personalHello.textContent = latestGreeting && latestGreeting.toLowerCase() !== 'world' ? `HELLO, ${latestGreeting.toUpperCase()}. NICE TO MEET YOU.` : '';
  }
  visitorName.addEventListener('focus', () => { if (pristine && visitorName.value === 'world') visitorName.select(); pristine = false; });
  visitorName.addEventListener('input', syncGreeting);
  visitorName.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      visitorName.blur();
      // Enter is an optional guided reveal, not a forced scroll takeover.
      // Use a longer easing curve than the browser's short native smooth-scroll.
      glideToBrand();
    }
  });
  syncGreeting();
  // Recalculate after a responsive font change or a delayed web-font load.
  window.addEventListener('resize', syncGreeting, {passive: true});
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncGreeting).catch(() => {});

  // Scroll-story: deterministic vertical code streams. No scroll hijacking.
  const story = $('#hello'), stage = $('.hello-stage'), rain = $('#codeRain');
  const tokenLines = [
    'const / build / idea / return / design',
    '0101 { } => ( ) const ship //',
    'function solve() { create(); }',
    '010 / 101 / [ ] / < / > /',
    'design(); build(); improve();',
    'if (idea) { prototype(); }',
    'let future = people + purpose;',
    'commit / merge / launch / iterate',
    '00110 / npm / components / UI',
    '<Code /> 010001 / return',
    'export default curiosity;',
    '/* build something meaningful */',
    'while (learning) improve();',
    'const together = true;',
    'git push origin next',
    'create / refine / test / repeat',
  ];
  tokenLines.slice(0, 12).forEach((str, i) => {
    const div = document.createElement('div');
    div.className = 'rain-column';
    div.style.setProperty('--left', `${(i + .6) / 12 * 100}%`);
    div.style.setProperty('--speed', (0.76 + (i * 11 % 9) * .095).toFixed(2));
    div.style.setProperty('--op', (.24 + (i % 5) * .115).toFixed(2));
    const s = document.createElement('span'); s.textContent = str; div.append(s); rain.append(div);
  });
  const claimWord = $('#claimWord'), wordSequence = ['BUILDING', 'DESIGNING', 'DEVELOPING', 'IMPROVING'];
  let claimIndex = 0;
  const rotateClaim = () => {
    if (reduced || document.hidden || window.scrollY < story.offsetTop + (story.offsetHeight - innerHeight) * .54) return;
    claimWord.classList.add('changing');
    setTimeout(() => { claimIndex = (claimIndex + 1) % wordSequence.length; claimWord.textContent = wordSequence[claimIndex]; claimWord.classList.remove('changing'); }, 250);
  };
  setInterval(rotateClaim, 12000);
  // Slower, scroll-controlled opening. More physical travel per visual change,
  // with a short frame-rate-independent easing tail to eliminate visual jumps.
  // A visitor can always scroll backwards; nothing is locked or hijacked.
  let targetProgress = 0;
  let displayProgress = null;
  let storyFrame = 0;
  let previousFrameTime = 0;
  const storyDistance = () => Math.max(1, story.offsetHeight - innerHeight);

  function paintStory(progress) {
    const termOut = smooth(.19, .51, progress);
    const brandIn = smooth(.40, .84, progress);
    const rainIn = smooth(.11, .42, progress);
    const rainOut = 1 - smooth(.63, .91, progress);
    stage.style.setProperty('--term-opacity', (1 - termOut).toFixed(3));
    const progressBar = $('#introProgressBar');
    if (progressBar) progressBar.style.width = `${(progress * 100).toFixed(1)}%`;
    const newStep = progress < .32 ? '01 / HELLO' : progress < .65 ? '02 / CODE' : '03 / BUILD';
    const progressLabel = $('#introStepLabel');
    if (progressLabel && progressLabel.textContent !== newStep) progressLabel.textContent = newStep;
    stage.style.setProperty('--term-y', `${(-92 * termOut).toFixed(1)}px`);
    stage.style.setProperty('--term-scale', (1 - termOut * .085).toFixed(3));
    stage.style.setProperty('--identity-opacity', brandIn.toFixed(3));
    stage.style.setProperty('--identity-y', `${((1 - brandIn) * 74).toFixed(1)}px`);
    stage.style.setProperty('--rain-opacity', (rainIn * rainOut * .86).toFixed(3));
    stage.style.setProperty('--rain-shift', `${(progress * 510).toFixed(1)}px`);
    stage.style.setProperty('--horizon-opacity', (smooth(.55, .91, progress) * .88).toFixed(3));
    stage.style.setProperty('--horizon-y', `${(35 - smooth(.55, .98, progress) * 22).toFixed(2)}%`);
    stage.style.setProperty('--hint-opacity', (1 - smooth(.13, .34, progress)).toFixed(3));
    $('#terminalSubline').textContent = progress < .24 ? 'a good place to start something.' : progress < .45 ? 'writing the next line...' : 'products / people / purpose';
  }

  function animateStory(now) {
    storyFrame = 0;
    if (reduced) return;
    const delta = previousFrameTime ? Math.min(70, now - previousFrameTime) : 16;
    previousFrameTime = now;
    // 130ms damping removes hard changes without an artificial delayed feeling.
    const easing = 1 - Math.exp(-delta / 130);
    displayProgress += (targetProgress - displayProgress) * easing;
    if (Math.abs(targetProgress - displayProgress) < .00055) {
      displayProgress = targetProgress;
    }
    paintStory(displayProgress);
    if (displayProgress !== targetProgress) storyFrame = requestAnimationFrame(animateStory);
    else previousFrameTime = 0;
  }

  function updateStory() {
    if (reduced || story.classList.contains('out-of-view')) return;
    targetProgress = clamp((window.scrollY - story.offsetTop) / storyDistance());
    if (displayProgress === null) {
      displayProgress = targetProgress;
      paintStory(displayProgress);
      return;
    }
    if (!storyFrame) storyFrame = requestAnimationFrame(animateStory);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      const entry = entries[0];
      story.classList.toggle('out-of-view', !entry.isIntersecting);
      if (entry.isIntersecting) updateStory();
    }, {rootMargin:'200px 0px 200px 0px'}).observe(story);
  }
  window.addEventListener('scroll', updateStory, {passive: true});
  window.addEventListener('resize', updateStory, {passive: true});
  updateStory();

  let guidedFrame = 0;
  function glideToBrand() {
    const target = story.offsetTop + storyDistance() * .90;
    if (reduced) {
      window.scrollTo({top:target, behavior:'instant'});
      return;
    }
    if (guidedFrame) cancelAnimationFrame(guidedFrame);
    const initial = window.scrollY;
    const duration = 2050;
    let initialTime = null;
    let cancelled = false;
    const cancel = () => { cancelled = true; cancelAnimationFrame(guidedFrame); cleanup(); };
    const cancelOnKey = event => { if (event.key !== 'Enter') cancel(); };
    const cleanup = () => {
      window.removeEventListener('wheel', cancel);
      window.removeEventListener('touchstart', cancel);
      window.removeEventListener('pointerdown', cancel);
      window.removeEventListener('keydown', cancelOnKey);
    };
    window.addEventListener('wheel', cancel, {passive:true});
    window.addEventListener('touchstart', cancel, {passive:true});
    window.addEventListener('pointerdown', cancel, {passive:true});
    window.addEventListener('keydown', cancelOnKey);
    const frame = now => {
      if (cancelled) return;
      if (initialTime === null) initialTime = now;
      const ratio = clamp((now - initialTime) / duration);
      const eased = ratio < .5 ? 4 * ratio * ratio * ratio : 1 - Math.pow(-2 * ratio + 2, 3) / 2;
      window.scrollTo({top:initial + (target - initial) * eased, behavior:'instant'});
      if (ratio < 1) guidedFrame = requestAnimationFrame(frame);
      else { guidedFrame = 0; cleanup(); }
    };
    guidedFrame = requestAnimationFrame(frame);
  }
  const scrollObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('is-visible'); }), {threshold:.08, rootMargin:'0px 0px -36px 0px'}) : null;
  if (scrollObserver && !reduced) {
    $$('.section-heading, .case-study, .principle-grid > div, .product-card').forEach(el => { el.classList.add('scroll-reveal');scrollObserver.observe(el); });
    document.documentElement.classList.add('motion-ready');
  }
  // Atmosphere owns the global motion preference: Eco and Reduce Motion must
  // stop the host-owned greeting/reveal loops too, not merely the SDK effects.
  function syncHostMotion() {
    const p = window.Atmosphere?.getEffective?.();
    const shouldReduce = mediaReduced.matches || Boolean(p && (p.reduce || p.motion === 0 || p.performance === 'eco'));
    if (shouldReduce === reduced) return;
    reduced = shouldReduce;
    if (reduced) {
      cancelAnimationFrame(storyFrame); storyFrame = 0;
      cancelAnimationFrame(guidedFrame); guidedFrame = 0;
      displayProgress = null;
      document.documentElement.classList.remove('motion-ready');
      $$('.scroll-reveal').forEach(el => el.classList.add('is-visible'));
      stage.removeAttribute('style');
    } else {
      displayProgress = null;
      updateStory();
    }
  }
  mediaReduced.addEventListener?.('change', syncHostMotion);
  document.addEventListener('atmosphere:change', syncHostMotion);
  syncHostMotion();

  // Filter and product detail views. The index is already semantic HTML without JS.
  const productGrid = $('#productGrid'), filterResult = $('#filterResult');
  $$('.filter-chips .chip').forEach(button => button.addEventListener('click', () => {
    $$('.filter-chips .chip').forEach(chip => { const active=chip===button;chip.classList.toggle('active', active);chip.setAttribute('aria-pressed', String(active)); });
    const group = button.dataset.filter;
    let count = 0;
    $$('.product-card').forEach(card => { const visible = group==='all' || card.dataset.group.split(' ').includes(group);card.hidden=!visible;if(visible)count++; });
    filterResult.textContent = group==='all' ? 'Showing all 10 products' : `${count} ${count===1?'product':'products'} in ${button.textContent.trim()}`;
  }));
  const productDialog = $('#productDialog'), dialogBody = $('#dialogBody');
  let priorFocus = null;
  function openProduct(id) {
    const p = productMap[id]; if (!p) return;
    priorFocus = document.activeElement;
    const features = p.features.map((x,i) => `<li class="cc22-feature"><span class="cc22-feature-index">0${i+1}</span><span>${escapeHTML(x)}</span>${icon('check')}</li>`).join('');
    const artSrc = window.CODE_COLLECTIVES_STANDALONE_ASSETS?.[p.art] || 'assets/'+escapeHTML(p.art);
    const logoSrc = p.logo ? (window.CODE_COLLECTIVES_STANDALONE_LOGOS?.[p.logo] || 'assets/'+escapeHTML(p.logo)) : '';
    dialogBody.innerHTML = `<div class="cc22-project" style="--cc22-accent:${escapeHTML(p.color)}">
      <section class="cc22-media" aria-label="${escapeHTML(p.name)} editorial imagery">
        <img src="${artSrc}" alt="${escapeHTML(p.visual)}" loading="eager" decoding="async">
        <div class="cc22-media-top"><span>CC / SELECTED WORK</span><span>PROJECT ${escapeHTML(p.number)} — 10</span></div>
        <div class="cc22-media-bottom"><span class="cc22-visual-tag">CONCEPT VISUAL</span><span class="cc22-media-title">${escapeHTML(p.tag)}</span></div>
      </section>
      <section class="cc22-info">
        <div class="cc22-eyebrow"><span>/${escapeHTML(p.number)} &nbsp; ${escapeHTML(p.category).toUpperCase()}</span><span class="cc22-state"><i></i> IN DEVELOPMENT</span></div>
        <div class="cc22-identity">
          ${p.logo?`<img class="cc22-mark" src="${logoSrc}" alt="${escapeHTML(p.name)} official brand logo" loading="eager" width="76" height="76">`:''}
          <div><span class="cc22-brand-caption">CODE COLLECTIVES / PRODUCT</span><h2 id="dialogTitle">${escapeHTML(p.name)}</h2></div>
        </div>
        <p class="cc22-tagline">${escapeHTML(p.tag)}</p>
        <p class="cc22-description">${escapeHTML(p.desc)}</p>
        <div class="cc22-feature-heading"><span>WHAT WE'RE EXPLORING</span><span>01 — 03</span></div>
        <ol class="cc22-features">${features}</ol>
        ${p.safety?`<p class="dialog-warning cc22-warning">${escapeHTML(p.safety)}</p>`:''}
        <details class="dialog-source-details cc22-details"><summary>About this image and development status</summary><p>${escapeHTML(p.note)}</p><p>Status: ${escapeHTML(p.status)}.</p></details>
        <div class="cc22-actions"><button class="button primary" type="button" id="dialogContact">Discuss a related project ${icon('arrow-up-right')}</button><a class="button outline" href="products/${encodeURIComponent(p.id)}.html">View project page ${icon('arrow-up-right')}</a><button class="cc22-back" type="button" id="dialogBack">${icon('arrow-left')} All projects</button></div>
      </section>
    </div>`;
    if (typeof productDialog.showModal==='function') productDialog.showModal(); else productDialog.setAttribute('open','');
    $('#dialogContact').addEventListener('click', () => { productDialog.close(); $('#contact').scrollIntoView({behavior:reduced?'auto':'smooth'}); });
    $('#dialogBack').addEventListener('click', () => productDialog.close());
  }
  productGrid.addEventListener('click', e => { const card=e.target.closest('[data-product]');if(!card || e.button!==0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault();openProduct(card.dataset.product); });
  $$('[data-product]', $('#stories')).forEach(button => button.addEventListener('click', () => openProduct(button.dataset.product)));
  $('#dialogClose').addEventListener('click', () => productDialog.close());
  productDialog.addEventListener('close', () => priorFocus?.focus?.());
  productDialog.addEventListener('click', e => { if (e.target===productDialog) productDialog.close(); });

  // Search runs on real local product metadata; no external service or data sharing.
  const searchDialog=$('#searchDialog'), searchField=$('#searchField'), searchResults=$('#searchResults');
  const searchItems = query => {
    const normalized = String(query).trim().toLowerCase();
    return products.filter(p => [p.name,p.category,p.desc,...p.features].join(' ').toLowerCase().includes(normalized));
  };
  function renderSearch() {
    const items = searchItems(searchField.value);
    searchResults.innerHTML = items.map(p => `<button type="button" class="search-result" data-search-id="${escapeHTML(p.id)}"><span><strong>${escapeHTML(p.name)}</strong><small>${escapeHTML(p.category)}</small></span>${icon('arrow-up-right')}</button>`).join('') || '<p>No matching products. Try another term.</p>';
  }
  $('#searchOpen').addEventListener('click', () => { searchField.value='';renderSearch();searchDialog.showModal();setTimeout(() => searchField.focus(),40); });
  $('#searchClose').addEventListener('click', () => searchDialog.close());
  searchField.addEventListener('input',renderSearch);
  searchResults.addEventListener('click',e=>{const item=e.target.closest('[data-search-id]'); if(item){searchDialog.close();openProduct(item.dataset.searchId);} });
  searchDialog.addEventListener('click',e => {if(e.target===searchDialog)searchDialog.close();});

  // Three interaction studies; no external APIs, financial accounts or production audio.
  const tabs=$$('.lab-tabs [role="tab"]');
  function switchDemo(name, focus=false) {
    tabs.forEach(tab => { const active=tab.dataset.demo===name; tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;if(active&&focus)tab.focus(); });
    $$('.lab-panel').forEach(panel => panel.hidden=panel.dataset.panel!==name);
  }
  tabs.forEach((tab,index) => {
    tab.addEventListener('click',()=>switchDemo(tab.dataset.demo));
    tab.addEventListener('keydown',e=>{
      if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
      e.preventDefault();
      let n=e.key==='Home'?0:e.key==='End'?tabs.length-1:(index+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
      switchDemo(tabs[n].dataset.demo,true);
    });
  });
  let audioContext;
  $$('.sound-pad').forEach(pad => pad.addEventListener('click', () => {
    const frequency=Number(pad.dataset.tone), status=$('#soundStatus');
    pad.classList.add('pressed');setTimeout(()=>pad.classList.remove('pressed'),180);
    status.textContent=`PLAYING — ${pad.querySelector('b').textContent.toUpperCase()} · SYNTHETIC DEMO`;
    try {
      audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state==='suspended') audioContext.resume();
      const osc=audioContext.createOscillator(),gain=audioContext.createGain(),now=audioContext.currentTime;
      osc.type='sine';osc.frequency.setValueAtTime(frequency,now);osc.frequency.exponentialRampToValueAtTime(frequency*1.18,now+.18);
      gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.095,now+.015);gain.gain.exponentialRampToValueAtTime(.0001,now+.24);
      osc.connect(gain);gain.connect(audioContext.destination);osc.start(now);osc.stop(now+.25);
    } catch {status.textContent='AUDIO PREVIEW UNAVAILABLE IN THIS BROWSER';}
  }));
  $$('[data-theme]').forEach(button=>button.addEventListener('click',()=>{const v=button.dataset.theme;$('#haloPreview').dataset.theme=v;$$('[data-theme]').forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});}));
  const dockSize=$('#dockSize');dockSize.addEventListener('input',()=>{const scales=[.8,1,1.16],labels=['Compact','Medium','Large'];$('#haloDock').style.setProperty('--dock-scale',scales[Number(dockSize.value)]);$('#dockSizeOutput').textContent=labels[Number(dockSize.value)];});
  $$('[data-wallet]').forEach(button=>button.addEventListener('click',()=>{const shared=button.dataset.wallet==='together';$$('[data-wallet]').forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});$('#walletLabel').textContent=shared?'TOGETHER BALANCE':'YOUR BALANCE';$('#walletAmount').textContent=shared?'₱30,800.00':'₱12,450.00';$('#walletIncome').textContent=shared?'₱48,000':'₱24,000';$('#walletSpent').textContent=shared?'₱17,200':'₱11,550';}));

  // A scroll-responsive product-workflow story (also manually selectable).
  const processSection=$('#process'),processCanvas=$('#processCanvas');
  let activePhase=-1,manualUntil=0;
  function setPhase(index) {
    if(index===activePhase)return;
    activePhase=index;
    $$('.process-step').forEach((button,i)=>{const active=i===index;button.classList.toggle('active',active);if(active)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');});
    $$('.process-view').forEach((view,i)=>{const active=i===index;view.classList.toggle('active',active);view.setAttribute('aria-hidden',String(!active));view.inert=!active;});
    processCanvas.dataset.phase=index;
    $('#processCounter').textContent=`0${index+1} / 04`;
    $('#processProgress').style.width=`${25*(index+1)}%`;
    $('.process-steps').style.setProperty('--step-track',`${(index+1)*25}%`);
  }
  setPhase(0);
  $$('.process-step').forEach((button,i)=>button.addEventListener('click',()=>{
    manualUntil=Date.now()+3000;
    setPhase(i);
    if(innerWidth<641)processCanvas.scrollIntoView({behavior:reduced?'auto':'smooth',block:'center'});
  }));
  let processQueued=false;
  function updateProcess(){
    processQueued=false;
    if(Date.now() < manualUntil)return;
    const steps=$$('.process-step');
    if(!steps.length)return;
    const reference=innerHeight*.52;
    // Find the step nearest the reading line, and clamp around the process section.
    const rect=processSection.getBoundingClientRect();
    if(rect.bottom<0||rect.top>innerHeight)return;
    let best=0,delta=Infinity;
    steps.forEach((step,i)=>{const box=step.getBoundingClientRect();const d=Math.abs((box.top+box.bottom)/2-reference);if(d<delta){delta=d;best=i;}});
    setPhase(best);
    if(!reduced){const offset=clamp((innerHeight-rect.top)/(rect.height+innerHeight));processSection.style.setProperty('--moon-y',`${(offset-.5)*38}px`);}
  }
  function scheduleProcess(){if(!processQueued){processQueued=true;requestAnimationFrame(updateProcess);}}
  window.addEventListener('scroll',scheduleProcess,{passive:true});
  window.addEventListener('resize',scheduleProcess,{passive:true});
  updateProcess();

  // Initial load: no background calls or access to visitor details.
  addEventListener('load',()=>{updateStory();updateProcess();});
})();
