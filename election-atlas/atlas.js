'use strict';

const byId = id => document.getElementById(id);
const el = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
};
const svg = (tag, attributes = {}) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
};
const words = { D: 'Democratic', R: 'Republican', I: 'Independent', P: 'Progressive', Other: 'Other', Vacant: 'Vacant' };
const views = {
  government: { title: 'Projected 2027 state government', hint: 'Trifectas, divided governments, and veto-override strength.', neutral: 'Divided or nonpartisan', hatch: 'Override strength in both chambers' },
  governor: { title: 'Incoming and continuing governors', hint: '2026 results and governors continuing in office.' },
  senate: { title: 'Projected 2027 State Senate control', hint: 'Upper-chamber control and ordinary-bill veto thresholds.', neutral: 'Coalition or nonpartisan', hatch: 'Meets chamber override threshold' },
  house: { title: 'Projected 2027 State House control', hint: 'Lower-chamber control and ordinary-bill veto thresholds.', neutral: 'Coalition or nonpartisan', hatch: 'Meets chamber override threshold' },
  us_senate: { title: '2026 U.S. Senate election results', hint: 'Regular and special elections. Select a state to see each race.', neutral: 'No election', hatch: 'Partisan flip' }
};
const callouts = {
  VT: [1018, 81], NH: [1018, 114], MA: [1018, 147],
  RI: [1018, 180], CT: [1018, 213], NJ: [1018, 246],
  DE: [1018, 279], MD: [1018, 312]
};
const mapLabelPositions = { ID: [201, 156], MI: [657, 170], FL: [770, 510] };
const number = new Intl.NumberFormat('en-US');
let atlas;
let states = new Map();
let sourceIndex = new Map();
let mapSource;
let coverage;
let currentView = 'government';
let selectedState = '';
let currentMode = 'map';
let flipsOnly = false;
const mapControls = new Map();

function formatDate(value) {
  if (!value) return '';
  const day = new Date(value.slice(0, 10) + 'T12:00:00Z');
  return Number.isNaN(day.valueOf()) ? value : day.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function appendField(list, label, value) {
  if (value === undefined || value === null || value === '') return;
  const row = el('div');
  row.append(el('dt', label), el('dd', value));
  list.append(row);
}

function link(label, url) {
  if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) return el('span', label);
  const a = el('a', label);
  a.href = url;
  return a;
}

function recordsFor(ids = []) {
  return ids.map(id => sourceIndex.get(id)).filter(Boolean);
}

function sourcesSection(sources, label = 'Sources', expanded = false) {
  const details = el('details', undefined, 'sources-details');
  details.append(el('summary', label));
  details.open = expanded;
  const list = el('ul', undefined, 'sourcelist');
  const seen = new Set();
  const prioritized = [...sources].sort((a, b) => Number(Boolean(b?.evidence_id)) - Number(Boolean(a?.evidence_id)));
  for (const source of prioritized) {
    if (!source?.url || seen.has(source.url)) continue;
    const item = el('li');
    item.append(link(source.title || source.label || source.url, source.url));
    const authority = sourceIndex.get(source.evidence_id) || source;
    const stamp = authority.as_of || authority.retrieved || authority.accessed;
    if (stamp) item.append(' · ' + formatDate(stamp));
    list.append(item);
    seen.add(source.url);
  }
  if (seen.size) details.append(list);
  return seen.size ? details : document.createDocumentFragment();
}

function describe(state) {
  const { party, category } = state.views[currentView];
  if (currentView === 'government') {
    if (state.state === 'NE') return 'Nonpartisan legislature';
    return words[party] ? words[party] + ' trifecta' : 'Divided government';
  }
  if (currentView === 'governor') return state.governor.name + ' · ' + state.governor.party_label;
  if (currentView === 'us_senate') return category;
  return state.chambers.find(chamber => chamber.key === currentView)?.controller || 'No separate house';
}

function hasChange(state) {
  const record = state.source_record || {};
  if (currentView === 'us_senate') return state.us_senate_record?.races.some(race => /flip/i.test(race.outcome));
  if (currentView === 'government') return [record.trifecta, record.senate, record.house].some((row, index) => {
    if (!row) return false;
    return index === 0 ? Boolean(row.before && row.before !== row.after) : Boolean(row.control_before && row.control_before !== row.control);
  }) || /flip/i.test(record.governor?.change_summary || '');
  if (currentView === 'governor') return /flip/i.test(record.governor?.change_summary || '');
  const chamber = record[currentView];
  return Boolean(chamber?.control_before && chamber.control_before !== chamber.control);
}

function setParams(values, replace = false) {
  const url = new URL(location.href);
  for (const [name, value] of Object.entries(values)) {
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  if (url.href !== location.href) history[replace ? 'replaceState' : 'pushState'](null, '', url);
}

function readParams() {
  const params = new URLSearchParams(location.search);
  currentView = Object.hasOwn(views, params.get('view')) ? params.get('view') : 'government';
  const state = params.get('state')?.toUpperCase();
  selectedState = states.has(state) ? state : '';
  currentMode = params.get('mode') === 'list' ? 'list' : 'map';
  flipsOnly = params.get('changes') === '1';
}

function selectState(code, focusDetails = false) {
  selectedState = states.has(code) ? code : '';
  setParams({ state: selectedState });
  update();
  if (focusDetails) byId('inspector-title').focus({ preventScroll: window.innerWidth > 780 });
}

function addMapControl(node, state) {
  const code = state.state;
  node.dataset.mapState = code;
  node.setAttribute('role', 'button');
  node.setAttribute('tabindex', '0');
  node.addEventListener('click', () => selectState(code, window.innerWidth <= 780));
  node.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    selectState(code, true);
  });
  return node;
}

function buildMap() {
  const map = byId('map');
  const definitions = svg('defs');
  for (const [party, color] of Object.entries({ D: '#406e9b', R: '#af484e', neutral: '#d0d5ce' })) {
    const pattern = svg('pattern', { id: 'hatch-' + party, width: 10, height: 10, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(42)' });
    pattern.append(svg('rect', { width: 10, height: 10, fill: color }),
      svg('path', { d: 'M 0 0 V 10', stroke: party === 'neutral' ? '#465c55' : '#fff', 'stroke-width': 3, opacity: .43 }));
    definitions.append(pattern);
  }
  const shapes = svg('g');
  const labels = svg('g', { class: 'map-labels', 'aria-hidden': 'true' });
  const calloutGroup = svg('g');
  map.append(definitions, shapes, labels, calloutGroup);
  for (const state of states.values()) {
    const code = state.state;
    const original = mapSource.querySelector('path.' + code.toLowerCase());
    if (!original) continue;
    const path = svg('path', { class: 'state-path', d: original.getAttribute('d') });
    const tip = svg('title');
    path.append(tip);
    addMapControl(path, state);
    shapes.append(path);
    let label;
    let marker;
    if (callouts[code]) {
      path.setAttribute('tabindex', '-1');
      const [x, y] = callouts[code];
      const box = path.getBBox();
      marker = addMapControl(svg('g', { class: 'map-callout' }), state);
      const line = svg('line', { x1: box.x + box.width / 2, y1: box.y + box.height / 2, x2: x - 18, y2: y, 'pointer-events': 'none' });
      marker.append(line, svg('rect', { x: x - 18, y: y - 13, width: 36, height: 26, rx: 4 }));
      label = svg('text', { x, y, 'pointer-events': 'none' });
      marker.append(label);
      calloutGroup.append(marker);
    } else {
      const box = path.getBBox();
      const [x, y] = mapLabelPositions[code] || [box.x + box.width / 2, box.y + box.height / 2];
      label = svg('text', { x, y });
      labels.append(label);
    }
    label.textContent = code;
    mapControls.set(code, { path, tip, label, marker });
  }
}

function refreshMap() {
  for (const [code, { path, tip, label, marker }] of mapControls) {
    const state = states.get(code);
    const { party, hatched } = state.views[currentView];
    const name = state.name + ' — ' + describe(state) + (hasChange(state) ? ', 2026 control change' : '');
    tip.textContent = name;
    label.setAttribute('class', party);
    for (const node of [path, marker].filter(Boolean)) {
      node.setAttribute('aria-label', name);
      node.setAttribute('aria-pressed', String(selectedState === code));
      node.classList.remove('D', 'R', 'neutral', 'hatched', 'filtered');
      node.classList.add(party);
      node.classList.toggle('hatched', Boolean(hatched));
      node.classList.toggle('filtered', flipsOnly && !hasChange(state));
    }
  }
}

function stateList() {
  const list = byId('state-list');
  const focus = list.contains(document.activeElement) ? document.activeElement.dataset.listState : '';
  const query = byId('state-search').value.trim().toLowerCase();
  const fragment = document.createDocumentFragment();
  for (const state of states.values()) {
    if (query && !state.name.toLowerCase().includes(query) && state.state.toLowerCase() !== query) continue;
    if (flipsOnly && !hasChange(state)) continue;
    const row = el('button');
    row.type = 'button';
    row.dataset.listState = state.state;
    row.setAttribute('aria-pressed', String(selectedState === state.state));
    const name = el('span', undefined, 'state-name');
    name.append(el('span', undefined, 'swatch ' + state.views[currentView].party), el('strong', state.name));
    row.append(name, el('span', describe(state)));
    row.addEventListener('click', () => selectState(state.state, window.innerWidth <= 780));
    fragment.append(row);
  }
  if (!fragment.childNodes.length) fragment.append(el('p', 'No states match the current search and filter.'));
  list.replaceChildren(fragment);
  if (focus) list.querySelector('[data-list-state="' + focus + '"]')?.focus({ preventScroll: true });
}

function chamberCard(chamber, compact = false) {
  const box = el('section', undefined, 'detail-card');
  box.append(el('h4', chamber.label + ' · ' + chamber.controller));
  const counts = Object.entries(chamber.counts || {}).filter(([, value]) => value > 0).map(([key, value]) => value + ' ' + (words[key] || key));
  if (counts.length) box.append(el('p', counts.join(' · '), 'details-meta'));
  if (chamber.override_line) box.append(el('p', chamber.override_line, 'key-result'));
  if (chamber.margin_line) box.append(el('p', chamber.margin_line, 'details-meta'));
  if (chamber.coalition_composition) {
    const coalition = Object.entries(chamber.coalition_composition).map(([key, value]) => value + ' ' + key.replaceAll('_', '/'));
    box.append(el('p', 'Coalition · ' + coalition.join(' · '), 'details-meta'));
  }
  const rule = chamber.rule;
  if (!compact && rule) {
    if (rule.rule_text) box.append(el('p', rule.rule_text, 'muted'));
    if (rule.notes) box.append(el('p', rule.notes, 'muted'));
    box.append(sourcesSection([...recordsFor(chamber.source_ids), ...rule.rule_sources || [], rule.cross_check_source], 'Chamber and rule sources'));
  }
  return box;
}

function raceCard(race, title) {
  const box = el('section', undefined, 'detail-card');
  box.append(el('h4', title));
  const status = [race.outcome, race.status?.replaceAll('_', ' ')].filter(Boolean).join(' · ');
  if (status) box.append(el('p', status, 'race-status'));
  const candidates = [race.winner, race.runner_up, ...race.other_candidates || []].filter(candidate => candidate?.name);
  if (candidates.length) {
    const wrap = el('div', undefined, 'table-scroll');
    const table = el('table', undefined, 'candidates');
    const head = el('thead');
    const columns = el('tr');
    for (const label of ['Candidate', 'Votes', 'Share']) {
      const heading = el('th', label);
      heading.scope = 'col';
      columns.append(heading);
    }
    head.append(columns);
    const body = el('tbody');
    for (const candidate of candidates) {
      const row = el('tr');
      const name = el('td', candidate.name);
      if (candidate.party) name.append(el('small', candidate.party));
      const votes = Number.isFinite(candidate.votes) ? number.format(candidate.votes) : '—';
      const percent = Number.isFinite(candidate.percent) ? candidate.percent.toFixed(2) + '%' : '—';
      row.append(name, el('td', votes), el('td', percent));
      body.append(row);
    }
    table.append(head, body);
    wrap.append(table);
    box.append(wrap);
  }
  const results = [];
  if (Number.isFinite(race.margin_pp)) results.push(race.margin_pp.toFixed(2) + ' pp margin');
  if (Number.isFinite(race.margin_votes)) results.push(number.format(race.margin_votes) + ' vote margin');
  if (Number.isFinite(race.vote_total)) results.push(number.format(race.vote_total) + ' votes counted');
  if (results.length) box.append(el('p', results.join(' · '), 'key-result details-meta'));
  if (race.display_basis) box.append(el('p', race.display_basis, 'muted'));
  if (race.display_notes) box.append(el('p', race.display_notes, 'muted'));
  const raceDate = formatDate(race.as_of || race.checked_date);
  if (raceDate) box.append(el('p', 'Result snapshot · ' + raceDate, 'muted'));
  const evidence = (race.sources || []).map(source => sourceIndex.get(source.evidence_id)).filter(Boolean);
  const observations = [...new Set(evidence.map(source => source.status_observation).filter(Boolean))];
  const notes = el('details', undefined, 'sources-details');
  notes.append(el('summary', 'Count basis and qualifications'));
  for (const value of [race.count_basis, race.notes]) if (value) notes.append(el('p', value));
  if (notes.childElementCount > 1) box.append(notes);
  if (observations.length) {
    const review = el('details', undefined, 'sources-details');
    review.append(el('summary', 'Primary-source review'));
    for (const value of observations) review.append(el('p', value));
    box.append(review);
  }
  box.append(sourcesSection(race.sources || [], 'Election sources'));
  return box;
}

function heading(value) {
  const h = el('h3', value);
  h.id = 'inspector-title';
  h.tabIndex = -1;
  return h;
}

function swatch(party) {
  const badge = el('span', undefined, 'swatch ' + party);
  badge.setAttribute('aria-hidden', 'true');
  return badge;
}

function nationalOverview() {
  const result = document.createDocumentFragment();
  result.append(heading('National overview'));
  const counts = new Map();
  for (const state of states.values()) {
    const party = state.views[currentView].party;
    counts.set(party, (counts.get(party) || 0) + 1);
  }
  const list = el('dl', undefined, 'overview-stats');
  for (const party of ['D', 'R', 'neutral']) {
    if (!counts.has(party)) continue;
    const row = el('div');
    const name = el('dt');
    const viewLabel = currentView === 'government' ? ' trifecta' : '';
    name.append(swatch(party), words[party] ? words[party] + viewLabel : views[currentView].neutral);
    row.append(name, el('dd', counts.get(party)));
    list.append(row);
  }
  result.append(list);
  if (currentView === 'us_senate') {
    const races = [...states.values()].flatMap(state => state.us_senate_record?.races || []);
    const flipCount = races.filter(race => /flip/i.test(race.outcome)).length;
    result.append(el('p', races.length + ' races · ' + flipCount + ' partisan flips', 'details-meta'));
  } else if (currentView !== 'governor') {
    const count = [...states.values()].filter(state => state.views[currentView].hatched).length;
    result.append(el('p', count + ' state' + (count === 1 ? '' : 's') + ' meet the displayed override threshold.', 'details-meta'));
  }
  const changes = [...states.values()].filter(hasChange).length;
  if (changes) result.append(el('p', changes + ' states show a documented 2026 control change in this view.', 'muted'));
  return result;
}

function inspector() {
  const container = byId('inspector-content');
  const state = states.get(selectedState);
  if (!state) {
    container.replaceChildren(nationalOverview());
    return;
  }
  const result = document.createDocumentFragment();
  result.append(heading(state.name), el('p', describe(state), 'key-result'));
  const related = el('div', undefined, 'state-research');
  const model = new URL('model.html', location.href);
  model.searchParams.set('local', selectedState);
  model.hash = 'state-lab';
  related.append(link('Test control and veto power in ' + state.name, model.href));
  const policyCount = window.ATLAS_INSIGHTS?.policies.filter(row => row.state === selectedState).length || 0;
  if (policyCount) {
    const target = new URL(location.href);
    target.searchParams.set('policy-state', selectedState);
    target.searchParams.delete('policy-sector');
    target.hash = 'policy';
    related.append(link('Startup policy in ' + state.name + ' (' + policyCount + ')', target.href));
  }
  if (coverage?.layers.some(layer => selectedState in layer.states)) {
    const target = new URL(location.href);
    target.searchParams.set('change-state', selectedState);
    target.searchParams.delete('change-search');
    target.searchParams.delete('change-layer');
    target.hash = 'changes';
    related.append(link('Changes and upcoming decisions in ' + state.name, target.href));
  }
  if (related.childElementCount) result.append(related);
  const change = state.source_record?.changes2026?.[currentView];
  if (currentView === 'government') {
    if (state.lead) result.append(el('p', state.lead));
    if (state.interpretation) result.append(el('p', state.interpretation, 'muted'));
    result.append(el('p', 'Governor · ' + state.governor.name + ' (' + state.governor.party + ')'));
    for (const chamber of state.chambers) result.append(chamberCard(chamber, true));
  } else if (currentView === 'governor') {
    if (change) result.append(el('p', change, 'muted'));
    if (state.governor_election) result.append(raceCard(state.governor_election, '2026 governor election'));
    else result.append(el('p', 'Continuing governor. The state held no regular gubernatorial election in 2026.', 'muted'));
  } else if (currentView === 'us_senate') {
    const races = state.us_senate_record?.races || [];
    if (!races.length) result.append(el('p', 'No U.S. Senate election in this state in 2026.', 'muted'));
    for (const race of races) result.append(raceCard(race, race.label || '2026 U.S. Senate race'));
  } else {
    const chamber = state.chambers.find(row => row.key === currentView);
    if (change) result.append(el('p', change, 'muted'));
    if (chamber) result.append(chamberCard(chamber));
    else result.append(el('p', 'Nebraska has a single, formally nonpartisan legislature. See State Senate for the unicameral chamber.', 'muted'));
  }
  if (currentView !== 'us_senate') {
    if (currentView !== 'governor' && state.assumption_short) result.append(el('p', state.assumption_short, 'muted'));
    const ruleSources = state.override_record?.rule_sources || [];
    result.append(sourcesSection([
      ...recordsFor(state.source_record?.source_ids),
      ...recordsFor(state.source_record?.[currentView]?.source_ids),
      ...recordsFor(state.source_record?.changes2026?.source_ids),
      ...ruleSources
    ], 'State record sources'));
  }
  const share = el('div', undefined, 'share');
  const copy = el('button', 'Copy link');
  copy.type = 'button';
  copy.addEventListener('click', async () => {
    try {
      const url = new URL(location.href);
      url.hash = 'atlas';
      await navigator.clipboard.writeText(url.href);
      copy.textContent = 'Link copied';
    } catch {
      copy.replaceWith(link('Link to this view', location.href));
    }
  });
  const clear = el('button', 'Clear state');
  clear.type = 'button';
  clear.addEventListener('click', () => selectState('', true));
  share.append(copy, clear);
  result.append(share);
  container.replaceChildren(result);
}

function update() {
  const view = views[currentView];
  for (const button of byId('view-nav').querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.view === currentView));
  }
  for (const button of document.querySelectorAll('[data-mode]')) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === currentMode));
  }
  byId('state-picker').value = selectedState;
  byId('view-title').textContent = view.title;
  byId('view-caption').textContent = view.hint;
  byId('search-row').hidden = currentMode !== 'list';
  byId('map-pane').hidden = currentMode !== 'map';
  byId('list-pane').hidden = currentMode !== 'list';
  byId('toggle-flips').setAttribute('aria-pressed', String(flipsOnly));
  const labels = [['D', 'Democratic'], ['R', 'Republican']];
  if (view.neutral) labels.push(['neutral', view.neutral]);
  if (view.hatch) labels.push(['hatched', view.hatch]);
  byId('legend').replaceChildren(...labels.map(([value, title]) => {
    const item = el('li');
    item.append(swatch(value), title);
    return item;
  }));
  refreshMap();
  if (currentMode === 'list') stateList();
  inspector();
  byId('announcement').textContent = view.title + ' · ' + (states.get(selectedState)?.name || 'National overview');
}

function filterOptions(target, values, label = value => value) {
  for (const value of [...new Set(values)].sort()) target.add(new Option(label(value), value));
}

function insightsCard(record, fields, meta, permalink = false) {
  const card = el('article', undefined, 'editorial-card');
  card.id = record.id;
  card.append(el('p', meta, 'meta'), el('h3', record.title));
  const list = el('dl');
  for (const [label, key] of fields) appendField(list, label, record[key]);
  card.append(list, sourcesSection(record.sources || []));
  if (permalink) {
    const url = new URL(location.href);
    url.searchParams.delete('policy-state');
    url.searchParams.delete('policy-sector');
    url.hash = record.id;
    const anchor = link('Link to this policy', url.href);
    anchor.className = 'policy-permalink';
    anchor.setAttribute('aria-label', 'Link to ' + record.title);
    card.append(anchor);
  }
  return card;
}

function setupInsights() {
  const { policies = [], scenarios = [] } = window.ATLAS_INSIGHTS || {};
  const policyState = byId('policy-state');
  const policySector = byId('policy-sector');
  const stateName = code => states.get(code)?.name || code;
  filterOptions(policyState, policies.map(row => row.state), stateName);
  filterOptions(policySector, policies.map(row => row.sector));
  function policyList() {
    const rows = policies.filter(row => (!policyState.value || row.state === policyState.value) && (!policySector.value || row.sector === policySector.value));
    const fields = [['Authority', 'authority'], ['Who it applies to', 'applies'], ['Startup exposure', 'exposure'], ['Next milestone', 'next']];
    const cards = rows.map(row => insightsCard(row, fields, [stateName(row.state), row.sector, row.status].filter(Boolean).join(' · '), true));
    byId('policy-records').replaceChildren(...cards.length ? cards : [el('p', policies.length ? 'No matching policy records.' : 'The policy records could not be loaded.')]);
  }
  for (const control of [policyState, policySector]) {
    control.addEventListener('change', () => {
      setParams({ 'policy-state': policyState.value, 'policy-sector': policySector.value });
      policyList();
    });
  }
  const restore = () => {
    const params = new URLSearchParams(location.search);
    for (const control of [policyState, policySector]) {
      const value = params.get(control.id);
      control.value = [...control.options].some(option => option.value === value) ? value : '';
    }
    const target = policies.find(row => '#' + row.id === location.hash);
    if (target && ((policyState.value && target.state !== policyState.value) ||
      (policySector.value && target.sector !== policySector.value))) {
      policyState.value = '';
      policySector.value = '';
    }
    policyList();
  };
  restore();
  addEventListener('popstate', restore);
  addEventListener('hashchange', () => {
    const target = policies.find(row => '#' + row.id === location.hash);
    if (!target) return;
    restore();
    byId(target.id)?.scrollIntoView();
  });
  const fields = [['Assumptions', 'assumptions'], ['Seat arithmetic', 'arithmetic'], ['Timing', 'timing'], ['Implications', 'implications']];
  const scenarioCards = scenarios.map(row => insightsCard(row, fields, 'Conditional scenario'));
  byId('scenario-records').replaceChildren(...scenarioCards.length ? scenarioCards : [el('p', 'The scenarios could not be loaded.')]);
}

function buildScenarioMap(scenarios) {
  if (!mapSource || !scenarios.length) return;
  const map = byId('scenario-map');
  const controls = byId('scenario-switch');
  const democratic2024 = new Set('CA CO CT DE HI IL ME MD MA MN NH NJ NM NY OR RI VT VA WA'.split(' '));
  const baseElectors = 226;
  const electoralVotes = { AZ: 11, GA: 16, MI: 15, NC: 16, NV: 6, PA: 19, WI: 10 };
  const paths = new Map();
  for (const code of states.keys()) {
    const original = mapSource.querySelector('path.' + code.toLowerCase());
    if (!original) continue;
    const shape = svg('path', { class: 'scenario-shape', d: original.getAttribute('d') });
    shape.append(svg('title'));
    map.append(shape);
    paths.set(code, shape);
  }
  function showScenario(id, write = true) {
    const row = scenarios.find(scenario => scenario.id === id) || scenarios[0];
    const gains = (row.gains || '').split(/\s+/).filter(code => states.has(code));
    const total = gains.reduce((sum, code) => sum + (electoralVotes[code] || 0), baseElectors);
    const gainNames = gains.map(code => states.get(code).name).join(', ');
    for (const [code, shape] of paths) {
      const label = gains.includes(code) ? 'gain' : democratic2024.has(code) ? 'D' : 'R';
      shape.setAttribute('class', 'scenario-shape ' + label);
      shape.firstElementChild.textContent = states.get(code).name + ' · ' + (label === 'gain' ? 'Democratic gain' : words[label] + ' statewide baseline');
    }
    for (const button of controls.children) button.setAttribute('aria-pressed', String(button.dataset.scenario === row.id));
    const summary = total + ' Democratic electoral votes. ' + (gainNames ? 'Gains from 2024: ' + gainNames + '. ' : '') +
      'The 226-vote baseline includes the District of Columbia and Nebraska’s 2nd District. Maine and Nebraska are shaded by their statewide 2024 winner. Their district-level allocations stay at the 2024 baseline in these cases.';
    byId('scenario-map-caption').textContent = summary;
    byId('edit-case').href = 'model.html?scenario=' + row.id;
    map.setAttribute('aria-label', row.title + ' · ' + total + ' Democratic electoral votes');
    if (write) setParams({ scenario: row.id });
  }
  for (const row of scenarios) {
    const button = el('button', row.title.split(' · ')[0]);
    button.type = 'button';
    button.dataset.scenario = row.id;
    button.addEventListener('click', () => showScenario(row.id));
    controls.append(button);
  }
  const restore = () => showScenario(new URLSearchParams(location.search).get('scenario'), false);
  restore();
  addEventListener('popstate', restore);
  byId('scenario-map-panel').hidden = false;
}

function setupRegister() {
  const list = byId('register-results');
  const layerSelect = byId('register-layer');
  const stateSelect = byId('register-state');
  const search = byId('register-search');
  if (!coverage?.layers?.length) {
    list.append(el('p', 'The change register could not be loaded.'));
    return;
  }
  const layerNames = new Map(coverage.layers.map(layer => [layer.id, layer.title]));
  for (const layer of coverage.layers) layerSelect.add(new Option(layer.title, layer.id));
  const covered = coverage.layers.flatMap(layer => Object.keys(layer.states));
  filterOptions(stateSelect, covered, code => states.get(code)?.name || code);
  function renderRegister() {
    const text = search.value.trim().toLowerCase();
    const sections = [];
    for (const layer of coverage.layers) {
      if (layerSelect.value && layerSelect.value !== layer.id) continue;
      const items = Object.entries(layer.states).filter(([code, description]) => {
        if (stateSelect.value && stateSelect.value !== code) return false;
        return [code, states.get(code)?.name, description].some(value => value?.toLowerCase().includes(text));
      });
      if (!items.length) continue;
      const section = el('details', undefined, 'register-layer');
      section.id = 'register-' + layer.id;
      section.open = Boolean(layerSelect.value || stateSelect.value || text || location.hash.startsWith('#' + section.id));
      section.append(el('summary', layer.title + ' · ' + items.length + ' states'));
      section.append(el('p', 'Snapshot · ' + formatDate(layer.as_of || coverage.as_of), 'register-date'));
      if (layer.note) section.append(el('p', layer.note));
      const rows = el('dl', undefined, 'register-rows');
      for (const [code, description] of items) {
        const row = el('div');
        row.id = section.id + '-' + code;
        const name = el('dt');
        const url = new URL(location.href);
        url.searchParams.set('state', code);
        url.hash = 'atlas';
        name.append(link(states.get(code)?.name || code, url.href));
        row.append(name, el('dd', description));
        rows.append(row);
      }
      section.append(rows, sourcesSection(layer.sources || [], 'Sources for ' + layer.title));
      sections.push(section);
    }
    list.replaceChildren(...sections.length ? sections : [el('p', 'No changes match the selected filters.')]);
  }
  const restore = () => {
    const params = new URLSearchParams(location.search);
    const layer = params.get('change-layer');
    const state = params.get('change-state');
    layerSelect.value = layerNames.has(layer) ? layer : '';
    stateSelect.value = covered.includes(state) ? state : '';
    search.value = params.get('change-search') || '';
    renderRegister();
  };
  function filterRegister(replace) {
    setParams({ 'change-layer': layerSelect.value, 'change-state': stateSelect.value, 'change-search': search.value.trim() }, replace);
    renderRegister();
  }
  for (const select of [layerSelect, stateSelect]) select.addEventListener('change', () => filterRegister(false));
  search.addEventListener('input', () => filterRegister(true));
  addEventListener('popstate', restore);
  restore();
}

async function fetchAsset(name, type = 'json') {
  const result = await fetch('./' + name);
  if (!result.ok) throw new Error(name + ' HTTP ' + result.status);
  return result[type]();
}

function wireAtlas() {
  byId('view-nav').addEventListener('click', event => {
    const view = event.target.closest('[data-view]')?.dataset.view;
    if (!Object.hasOwn(views, view)) return;
    currentView = view;
    setParams({ view: currentView });
    update();
  });
  for (const button of document.querySelectorAll('[data-mode]')) {
    button.addEventListener('click', () => {
      currentMode = button.dataset.mode;
      setParams({ mode: currentMode });
      update();
    });
  }
  byId('state-picker').addEventListener('change', event => selectState(event.target.value, window.innerWidth <= 780));
  byId('skip-state-choices').addEventListener('click', event => {
    event.preventDefault();
    byId('inspector-title').focus();
  });
  byId('state-search').addEventListener('input', stateList);
  byId('toggle-flips').addEventListener('click', () => {
    flipsOnly = !flipsOnly;
    setParams({ changes: flipsOnly ? '1' : '' });
    update();
  });
  addEventListener('popstate', () => {
    readParams();
    update();
  });
}

async function start() {
  byId('print').addEventListener('click', () => window.print());
  const [data, geography, register, inventory] = await Promise.allSettled([
    fetchAsset('atlas-data.json'),
    fetchAsset('geography.svg', 'text'),
    fetchAsset('coverage.json'),
    fetchAsset('evidence/source_inventory.json')
  ]);
  const scenarios = window.ATLAS_INSIGHTS?.scenarios || [];
  coverage = register.status === 'fulfilled' ? register.value : null;
  if (data.status === 'fulfilled') {
    atlas = data.value;
    states = new Map(atlas.states.map(row => [row.state, row]));
    sourceIndex = new Map(atlas.sources.map(row => [row.id, row]));
    if (inventory.status === 'fulfilled') {
      for (const [id, record] of Object.entries(inventory.value.sources_by_id || {})) sourceIndex.set(id, record);
    }
    const date = formatDate(atlas.as_of);
    const reviewDate = formatDate(atlas.evidence_inventory?.as_of);
    byId('snapshot').textContent = 'Election snapshot ' + date + (reviewDate ? ' · Targeted source review ' + reviewDate : '') + ' · Projected chamber counts';
    byId('source-summary').textContent = atlas.status;
    const picker = byId('state-picker');
    for (const state of states.values()) picker.add(new Option(state.name, state.state));
    readParams();
    if (geography.status === 'fulfilled') {
      mapSource = new DOMParser().parseFromString(geography.value, 'image/svg+xml');
      buildMap();
      buildScenarioMap(scenarios);
    } else {
      byId('map-status').textContent = 'The map could not be loaded. Select List or use Jump to a state.';
      byId('map').hidden = true;
      currentMode = 'list';
    }
    wireAtlas();
    update();
  } else {
    byId('snapshot').textContent = 'Election data could not be loaded. Use the full text atlas in Sources & downloads.';
    byId('map-status').textContent = 'Election data temporarily unavailable.';
  }
  setupRegister();
  setupInsights();
  const anchor = location.hash.slice(1);
  if (anchor) byId(anchor)?.scrollIntoView();
}

let printDisclosures = [];
addEventListener('beforeprint', () => {
  printDisclosures = [...document.querySelectorAll('details.sources-details:not([open])')];
  for (const detail of printDisclosures) detail.open = true;
});
addEventListener('afterprint', () => {
  for (const detail of printDisclosures) detail.open = false;
  printDisclosures = [];
});

start().catch(error => {
  byId('snapshot').textContent = 'Part of the atlas could not be displayed. The full text atlas is available under Sources & downloads.';
  console.error(error);
});
