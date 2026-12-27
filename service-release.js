/* Code Collectives: guided service discovery, optional intake context and branded Nexus handoff. */
(() => {
  'use strict';
  const services = {
    launch: ['Launch', 'Website or web application'],
    grow: ['Grow', 'Website or web application'],
    scale: ['Scale', 'Website or web application'],
    ecommerce: ['Ecommerce', 'Website or web application'],
    pwa: ['PWA / MVP', 'Custom software or internal tool'],
    business: ['Business Software', 'Custom software or internal tool'],
    automation: ['Automation', 'Automation or integration'],
    maintenance: ['Maintenance', 'Website or web application']
  };
  const goals = [
    ['website', 'Website', 'Launch a new website or expand an existing one.'],
    ['store', 'Online store', 'Sell products with a defined storefront and checkout.'],
    ['software', 'Software or app', 'Create an application, prototype or internal system.'],
    ['automation', 'Automation', 'Connect tools and streamline recurring work.'],
    ['support', 'Ongoing support', 'Maintain or improve an existing project.']
  ];
  const paths = {
    website: [
      ['launch', 'Start with one focused page', 'Introduce an offer or validate a new idea.'],
      ['grow', 'Build a multi-page website', 'Show more content and serve a larger customer journey.'],
      ['scale', 'Create a connected web experience', 'Plan custom workflows and integrations.']
    ],
    store: [['ecommerce', 'Build an online storefront', 'Discuss catalog, product pages and checkout requirements.']],
    software: [
      ['pwa', 'Validate an app or MVP', 'Build a focused first product with a defined core feature set.'],
      ['business', 'Build software for a business', 'Plan workflows, permissions and integrations.']
    ],
    automation: [['automation', 'Automate a defined workflow', 'Identify the repeatable steps and tools that need to connect.']],
    support: [['maintenance', 'Review a monthly support plan', 'Choose coverage based on the existing project.']]
  };
  const timings = [
    ['Within 1 month', 'Within one month', 'A near-term target; we will confirm feasibility.'],
    ['1–3 months', 'In one to three months', 'Time to plan the scope and prepare the launch.'],
    ['3–6 months', 'In three to six months', 'Build toward a longer-term milestone.'],
    ['Exploratory', 'Just exploring', 'No fixed date yet.']
  ];
  const finder = document.querySelector('[data-code-finder]');
  const results = document.querySelector('[data-code-results]');
  let timing = '';
  if (finder && results) {
    const stage = finder.querySelector('[data-code-stage]');
    const progress = finder.querySelector('[data-code-progress]');
    const progressBar = finder.querySelector('.finder-progress');
    const segments = [...finder.querySelectorAll('[data-code-segment]')];
    const resultParent = results.parentNode;
    const resultAnchor = document.createComment('service results position');
    resultParent.insertBefore(resultAnchor, results);
    const back = finder.querySelector('[data-code-back]');
    const restart = finder.querySelector('[data-code-restart]');
    const compare = finder.querySelector('[data-code-all]');
    const status = finder.querySelector('[data-code-status]');
    const cards = Array.from(results.querySelectorAll('[data-code-service]'));
    let goal = '', selected = '', all = false;
    finder.hidden = false;
    function create(tag, cls, label) {
      const el = document.createElement(tag);
      if (cls) el.className = cls;
      if (label) el.textContent = label;
      return el;
    }
    function title(text, caption, focus) {
      stage.replaceChildren();
      const h = create('h3', 'finder-title', text);
      h.tabIndex = -1;
      stage.append(h, create('p', 'finder-description', caption));
      if (focus) { h.focus({ preventScroll: true }); const rect = h.getBoundingClientRect(); if (rect.top < 90 || rect.bottom > innerHeight - 45) h.scrollIntoView({block:'start',behavior:'instant'}); }
      return h;
    }
    function options(rows, choose) {
      const grid = create('div', 'finder-options');
      grid.dataset.count = String(rows.length);
      rows.forEach(([id, text, caption]) => {
        const button = create('button', 'finder-option');
        button.type = 'button';
        button.dataset.finderChoice = id;
        button.append(create('strong', '', text), create('span', '', caption));
        button.addEventListener('click', () => choose(id));
        grid.append(button);
      });
      stage.append(grid);
    }
    function showCards(ids) {
      results.hidden = ids.length === 0;
      // The recommendation is integrated into the same card as the three questions.
      if (ids.length === 1) stage.append(results);
      else resultAnchor.after(results);
      results.classList.toggle('focused-result', ids.length === 1);
      cards.forEach(card => {
        card.hidden = !ids.includes(card.dataset.codeService);
        const link = card.querySelector('[data-service-inquiry]');
        if (link) {
          const url = new URL(link.href, location.href);
          url.searchParams.delete('timeline');
          if (!all && timing && card.dataset.codeService === selected) url.searchParams.set('timeline', timing);
          link.href = url.href;
        }
      });
    }
    function updateControls() {
      back.hidden = !goal;
      restart.hidden = !goal && !all;
      compare.setAttribute('aria-expanded', String(all));
      compare.textContent = all ? 'Hide full comparison' : 'Compare all services';
    }
    function render(focus = true) {
      // Move the results out before replacing the stage content.
      resultAnchor.after(results);
      updateControls();
      const answered = timing ? 3 : selected ? 2 : goal ? 1 : 0;
      finder.dataset.finderState = all ? 'compare' : timing ? 'result' : String(answered);
      progressBar.setAttribute('aria-valuenow', String(answered));
      progressBar.setAttribute('aria-valuetext', answered + ' of 3 questions answered');
      segments.forEach((segment, i) => segment.dataset.state = i < answered ? 'done' : i === answered ? 'current' : 'upcoming');
      if (all) {
        progress.textContent = 'ALL SERVICES';
        title('Compare the complete guide', 'All service ranges are visible below. Return to the guided experience whenever you are ready.', focus);
        showCards(cards.map(card => card.dataset.codeService));
        status.textContent = 'All eight service categories and packages are shown.';
      } else if (timing && selected) {
        progress.textContent = '3 OF 3 COMPLETE';
        title(services[selected][0] + ' may fit your brief.', 'Review the relevant starting range and select Discuss to continue with your project inquiry.', focus);
        showCards([selected]);
        status.textContent = services[selected][0] + ' pricing and scope are shown. Your timing is not a delivery commitment.';
      } else if (selected) {
        progress.textContent = 'STEP 3 OF 3';
        title('When would you like to start?', 'Your timing helps us plan the project. It does not change the published starting range.', focus);
        options(timings, id => { timing = id; render(); });
        showCards([]);
        status.textContent = 'Choose your target timeline to see the recommendation.';
      } else if (goal) {
        progress.textContent = 'STEP 2 OF 3';
        const name = goals.find(row => row[0] === goal)[1];
        title('What kind of ' + name.toLowerCase() + ' project?', 'Choose the closest match. You can go back at any point.', focus);
        options(paths[goal], id => { selected = id; render(); });
        showCards([]);
        status.textContent = 'Choose the scope that best fits your project.';
      } else {
        progress.textContent = 'STEP 1 OF 3';
        title('What would you like to build?', 'Select your goal to see only the services that are relevant to you.', focus);
        options(goals, id => { goal = id; render(); });
        showCards([]);
        status.textContent = '';
      }
    }
    back.addEventListener('click', () => {
      all = false;
      if (timing) timing = '';
      else if (selected) selected = '';
      else goal = '';
      render();
    });
    restart.addEventListener('click', () => { all = false; goal = ''; selected = ''; timing = ''; render(); });
    compare.addEventListener('click', () => { all = !all; render(); });
    render(false);
  }
  // Preselect the actual existing inquiry fields only. Never submit or overwrite
  // a message the visitor entered. The URL contains the service slug, no PII.
  function setInquiry(id, target = '') {
    if (!Object.hasOwn(services, id)) return;
    const [label, type] = services[id];
    const input = document.getElementById('contactType');
    const message = document.getElementById('contactMessage');
    const timeline = document.getElementById('contactTimeline');
    if (timeline && timeline.value === 'Not specified' && timings.some(row => row[0] === target) &&
      [...timeline.options].some(option => option.value === target)) {
      timeline.value = target;
      timeline.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (input && [...input.options].some(option => option.value === type)) {
      input.value = type;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (message && (!message.value.trim() || message.value === message.dataset.codePrefill)) {
      message.value = 'I would like to discuss the ' + label + ' service and get a scoped proposal. ';
      message.dataset.codePrefill = message.value;
      message.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
  if (document.getElementById('contactForm')) {
    const currentQuery = new URLSearchParams(location.search);
    setInquiry(currentQuery.get('service') || '', currentQuery.get('timeline') || '');
    for (const link of document.querySelectorAll('[data-service-inquiry]')) {
      link.addEventListener('click', e => {
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        const id = link.dataset.serviceInquiry;
        const picked = new URL(link.href).searchParams.get('timeline') || '';
        setInquiry(id, picked);
        const url = new URL(location.href);
        url.searchParams.set('service', id);
        url.searchParams.delete('timeline');
        if (picked) url.searchParams.set('timeline', picked);
        url.hash = 'contact';
        history.pushState(null, '', url.href);
        document.getElementById('contact')?.scrollIntoView({behavior:'instant'});
      });
    }
  }

  // Links retain their real href for no-JS, copy-link, keyboard and new-tab use.
  let handoff = null;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
    || document.documentElement.dataset.atStatic === 'true'
    || document.documentElement.dataset.atMotion === '0';
  const clearHandoff = () => { handoff?.remove(); handoff = null; };
  addEventListener('pageshow', clearHandoff);
  document.addEventListener('click', e => {
    const link = e.target.closest?.('a[data-nexus-entry]');
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target === '_blank' || handoff) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== 'https://ourcollectives.github.io' || !url.pathname.startsWith('/Nexus/app/')) return;
    if (reduced()) return;
    e.preventDefault();
    handoff = document.createElement('div');
    handoff.className = 'nexus-handoff';
    handoff.setAttribute('role', 'status');
    handoff.setAttribute('aria-live', 'polite');
    const logo = document.createElement('img');
    logo.src = 'assets/nexus-fivecolor-mark.png';
    logo.alt = '';
    const text = document.createElement('span');
    text.textContent = 'Opening Nexus…';
    handoff.append(logo, text);
    document.body.append(handoff);
    setTimeout(() => location.assign(url.href), 550);
  });
})();
