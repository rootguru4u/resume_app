const menuButton = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('#site-nav');

function closeNavigation() {
  if (!menuButton || !siteNav) return;
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  siteNav.classList.remove('is-open');
}

if (menuButton && siteNav) {
  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    siteNav.classList.toggle('is-open', !isOpen);
  });

  siteNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeNavigation));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeNavigation();
  });
}

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

// Animate a short decorative transcript while keeping the complete text available to assistive technology.
const terminal = document.querySelector('.console-body');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (terminal && !reduceMotion) {
  terminal.classList.add('is-typing');
  const terminalWindow = terminal.closest('.hero-console');
  terminalWindow?.classList.add('is-typing');
  const transcript = [];
  terminal.querySelectorAll('.terminal-line>span:not(.prompt),.terminal-output>span').forEach((item) => {
    const fullText = item.textContent;
    item.setAttribute('aria-hidden', 'true');
    transcript.push(fullText);
    item.textContent = '';
    item.dataset.terminalText = fullText;
  });
  const accessibleTranscript = document.createElement('span');
  accessibleTranscript.className = 'sr-only';
  accessibleTranscript.textContent = transcript.join('. ');
  terminal.append(accessibleTranscript);
  const chunks = [...terminal.querySelectorAll('.terminal-line>span:not(.prompt),.terminal-output>span')];
  chunks.forEach((item, index) => item.style.setProperty('--type-order', index));
  let chunkIndex = 0;
  const typeNext = () => {
    if (chunkIndex >= chunks.length) {
      terminal.classList.remove('is-typing');
      terminalWindow?.classList.remove('is-typing');
      return;
    }
    const current = chunks[chunkIndex++];
    current.classList.add('is-current');
    const text = current.dataset.terminalText;
    let position = 0;
    const delay = text.length > 45 ? 7 : 13;
    const type = () => {
      current.textContent = text.slice(0, ++position);
      if (position < text.length) window.setTimeout(type, delay);
      else { current.classList.remove('is-current'); window.setTimeout(typeNext, 110); }
    };
    type();
  };
  window.setTimeout(typeNext, 220);
}

const projectFilters = document.querySelector('.project-filters');
const caseCards = [...document.querySelectorAll('.case-card[data-category]')];

if (projectFilters && caseCards.length) {
  const filterHint = projectFilters.querySelector('.filter-hint');
  projectFilters.addEventListener('click', (event) => {
    const button = event.target.closest('.filter-button');
    if (!button) return;

    const filter = button.dataset.filter;
    let visibleCount = 0;
    projectFilters.querySelectorAll('.filter-button').forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });

    caseCards.forEach((card) => {
      const visible = filter === 'all' || card.dataset.category.split(/\s+/).includes(filter);
      card.hidden = !visible;
      if (visible) {
        visibleCount += 1;
        card.classList.remove('filter-enter');
        requestAnimationFrame(() => card.classList.add('filter-enter'));
      }
    });

    if (filterHint) filterHint.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? 'case study' : 'case studies'}`;
  });
}

// This dashboard is a UI demonstration. Every value below is fictional sample data.
const dashboard = document.querySelector('.dashboard-shell');
if (dashboard) {
  const controls = {
    range: dashboard.querySelector('#dashboard-range'),
    service: dashboard.querySelector('#dashboard-service'),
    environment: dashboard.querySelector('#dashboard-environment')
  };
  const activityGrid = dashboard.querySelector('.activity-heatmap');
  const activityDetail = dashboard.querySelector('.activity-detail');
  const activityCells = [...dashboard.querySelectorAll('.activity-heatmap button')];
  const activityDays = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const activityPeriods = ['00:00–02:59','03:00–05:59','06:00–08:59','09:00–11:59','12:00–14:59','15:00–17:59','18:00–20:59','21:00–23:59'];
  const samples = {
    all: { health: 'Service overview', alerts: 'Alert patterns', pod: 'Ready', bars: ['Ready','Ready','Review'], shape: [0.32,0.38,0.34,0.52,0.45,0.4,0.61,0.54,0.46,0.52,0.43,0.49] },
    api: { health: 'Healthy state', alerts: 'Transaction errors', pod: 'Ready', bars: ['Ready','Ready','Ready'], shape: [0.35,0.4,0.36,0.58,0.51,0.44,0.67,0.59,0.51,0.6,0.53,0.57] },
    web: { health: 'Healthy state', alerts: 'Script signals', pod: 'Ready', bars: ['Ready','Ready','Ready'], shape: [0.24,0.28,0.26,0.33,0.28,0.25,0.39,0.34,0.3,0.28,0.26,0.29] },
    worker: { health: 'Review state', alerts: 'Log error signals', pod: 'Review', bars: ['Ready','Ready','Review'], shape: [0.43,0.47,0.41,0.63,0.56,0.5,0.74,0.66,0.58,0.71,0.62,0.68] }
  };
  const put = (selector, value) => { const el = dashboard.querySelector(selector); if (el) el.textContent = value; };
  const updateDashboard = () => {
    const service = controls.service.value;
    const envFactor = controls.environment.value === 'stage' ? 1.08 : 1;
    const rangeFactor = controls.range.value === '1' ? 0.82 : controls.range.value === '6' ? 0.91 : 1;
    const sample = samples[service];
    put('#metric-health', sample.health);
    put('#metric-errors', sample.alerts);
    put('#metric-latency', 'P50 · P95 · P99');
    const latencyRows = dashboard.querySelectorAll('.latency-bars>div');
    ['Typical','Elevated','Tail'].forEach((label, index) => {
      const row = latencyRows[index];
      if (!row) return;
      const width = [24,57,78][index] * envFactor * (controls.range.value === '1' ? .9 : 1);
      row.querySelector('strong').textContent = label;
      row.querySelector('i').title = `Illustrative ${['P50','P95','P99'][index]} profile · no duration measurement`;
      row.querySelector('b').style.width = `${Math.min(100, width)}%`;
    });
    put('#metric-pods', 'Readiness');
    put('#metric-restarts', sample.pod === 'Review' ? 'Restart review state' : 'Restart activity view');
    put('#pod-ring-label', sample.pod.toUpperCase());
    put('#pod-summary-title', `${sample.pod} workload state`);
    put('#pod-summary-note', 'Restart activity shown by category');
    const ring = dashboard.querySelector('.pod-ring');
    if (ring) ring.classList.toggle('is-review', sample.pod === 'Review');
    dashboard.querySelectorAll('.pod-bars>div').forEach((row,index) => {
      const state = sample.bars[index];
      const status = row.querySelector('.workload-state');
      status.textContent = state;
      status.classList.toggle('state-review', state === 'Review');
      status.classList.toggle('state-ready', state === 'Ready');
    });
    put('#trend-description', `${service === 'all' ? 'All sample services' : controls.service.selectedOptions[0].text} · ${controls.environment.selectedOptions[0].text} · last ${controls.range.value} ${controls.range.value === '1' ? 'hour' : 'hours'}`);
    const values = sample.shape.map((value) => Math.min(.9,value * envFactor * rangeFactor));
    const points = values.map((value, index) => `${48 + index * (612 / (values.length - 1))},${160 - value / .65 * 132}`).join(' ');
    const line = dashboard.querySelector('#trend-line');
    const area = dashboard.querySelector('#trend-area');
    if (line) {
      line.setAttribute('points', points);
      line.classList.remove('chart-in');
      if (!reduceMotion && line.getTotalLength) {
        const length = line.getTotalLength();
        line.style.strokeDasharray = `${length}`;
        line.style.strokeDashoffset = `${length}`;
        requestAnimationFrame(() => requestAnimationFrame(() => { line.style.strokeDashoffset = '0'; line.classList.add('chart-in'); }));
      } else {
        line.style.strokeDasharray = 'none';
        line.style.strokeDashoffset = '0';
      }
    }
    if (area) area.setAttribute('d', `M48 160 L${points.replaceAll(' ', ' L')} L660 160 Z`);
    const pointGroup = dashboard.querySelector('#trend-points');
    if (pointGroup) {
      pointGroup.replaceChildren(...values.map((value, index) => {
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('class', 'chart-point'); circle.setAttribute('cx', String(48 + index * (612 / (values.length - 1))));
        circle.setAttribute('cy', String(160 - value / .65 * 132)); circle.setAttribute('r', '3');
        circle.setAttribute('tabindex', '0'); circle.setAttribute('aria-label', `Illustrative sample signal point ${index + 1}; no measured value`);
        const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
        title.textContent = `Sample signal point ${index + 1} · illustrative only`;
        circle.append(title);
        return circle;
      }));
    }
    dashboard.querySelectorAll('.chart-x-label')[0].textContent = 'Window start';
    const serviceRows = dashboard.querySelectorAll('.service-row');
    serviceRows.forEach((row) => { row.hidden = service !== 'all' && !row.textContent.includes(controls.service.selectedOptions[0].text); });
    const desc = dashboard.querySelector('#trend-desc');
    if (desc) desc.textContent = `Illustrative ${controls.service.selectedOptions[0].text} signal shape · ${controls.environment.selectedOptions[0].text} · no measured values`;
    const activityFactor = (service === 'worker' ? 1.35 : service === 'web' ? .75 : service === 'api' ? 1.05 : 1) * envFactor;
    activityCells.forEach((cell, index) => {
      const dayIndex = Math.floor(index / 8);
      const periodIndex = index % 8;
      const baseline = [.14,.19,.32,.48,.64,.73,.54,.3][periodIndex];
      const dayOffset = ((dayIndex * 11 + periodIndex * 7) % 5) * .035;
      const weekendFactor = dayIndex > 4 ? .78 : 1;
      const score = Math.min(.92,(baseline + dayOffset) * weekendFactor * activityFactor);
      const level = score > .68 ? 'high' : score > .36 ? 'moderate' : 'low';
      const activityLabel = level[0].toUpperCase() + level.slice(1);
      const label = `Last 7 days · ${activityDays[dayIndex]} · ${activityPeriods[periodIndex]} · ${activityLabel} activity · illustrative sample data`;
      cell.setAttribute('aria-label', `${label} · ${controls.service.selectedOptions[0].text} · ${controls.environment.selectedOptions[0].text}`);
      cell.title = `${label} · ${controls.service.selectedOptions[0].text} · ${controls.environment.selectedOptions[0].text}`;
      cell.dataset.level = level;
    });
    if (activityGrid?.contains(document.activeElement) && document.activeElement.matches('.activity-heatmap button') && activityDetail) activityDetail.textContent = document.activeElement.title;
  };
  Object.values(controls).forEach((control) => control.addEventListener('change', updateDashboard));
  activityCells.forEach((cell, index) => {
    cell.setAttribute('aria-rowindex', String(Math.floor(index / 8) + 2));
    cell.setAttribute('aria-colindex', String(index % 8 + 2));
    const showActivity = () => { if (activityDetail) activityDetail.textContent = cell.title; };
    cell.addEventListener('mouseenter', showActivity);
    cell.addEventListener('focus', () => {
      activityCells.forEach((item) => { item.tabIndex = item === cell ? 0 : -1; });
      showActivity();
    });
    cell.addEventListener('click', showActivity);
    cell.addEventListener('keydown', (event) => {
      const row = Math.floor(index / 8);
      const column = index % 8;
      let nextIndex = index;
      if (event.key === 'ArrowLeft' && column > 0) nextIndex -= 1;
      if (event.key === 'ArrowRight' && column < 7) nextIndex += 1;
      if (event.key === 'ArrowUp' && row > 0) nextIndex -= 8;
      if (event.key === 'ArrowDown' && row < 6) nextIndex += 8;
      if (event.key === 'Home') nextIndex = event.ctrlKey ? 0 : row * 8;
      if (event.key === 'End') nextIndex = event.ctrlKey ? activityCells.length - 1 : row * 8 + 7;
      if (nextIndex === index) return;
      event.preventDefault();
      cell.tabIndex = -1;
      activityCells[nextIndex].tabIndex = 0;
      activityCells[nextIndex].focus();
    });
  });
  updateDashboard();
}

const revealTargets = document.querySelectorAll('.case-card,.project-tile,.timeline-entry,.skill-card,.dashboard-panel');

if ('IntersectionObserver' in window && !reduceMotion) {
  document.body.classList.add('motion-ready');
  revealTargets.forEach((item, index) => {
    item.classList.add('reveal-on-scroll');
    item.style.setProperty('--reveal-index', index % 5);
  });
  document.querySelectorAll('.activity-heatmap button').forEach((cell, index) => cell.style.setProperty('--cell-index', index));

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

  revealTargets.forEach((item) => revealObserver.observe(item));
}

// Interactive diagram nodes highlight their neighboring connectors on hover and keyboard focus.
document.querySelectorAll('.motion-diagram .motion-node').forEach((node) => {
  const highlight = (active) => {
    node.classList.toggle('node-active', active);
    const parent = node.parentElement;
    [node.previousElementSibling, node.nextElementSibling].forEach((neighbor) => {
      if (neighbor && (neighbor.matches('.flow-arrow,.signal-connector,.signal-process>b,.assistant-flow>b,.deploy-flow>b,.signal-source-row>b'))) {
        neighbor.classList.toggle('path-active', active);
      }
    });
    if (parent?.matches('.signal-sources')) parent.classList.toggle('source-active', active);
  };
  node.addEventListener('mouseenter', () => highlight(true));
  node.addEventListener('mouseleave', () => highlight(false));
  node.addEventListener('focus', () => highlight(true));
  node.addEventListener('blur', () => highlight(false));
});
document.querySelectorAll('.case-card .motion-diagram').forEach((diagram) => {
  diagram.querySelectorAll('.motion-node').forEach((node, index) => node.style.setProperty('--type-order', index));
});

const sectionLinks = [...document.querySelectorAll('.site-nav a[href^="#"]')];
const observedSections = sectionLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

if ('IntersectionObserver' in window && observedSections.length) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach((link) => {
        if (link.getAttribute('href') === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-25% 0px -65% 0px' });

  observedSections.forEach((section) => navObserver.observe(section));
}
