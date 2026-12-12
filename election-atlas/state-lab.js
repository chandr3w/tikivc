(() => {
  const section = document.getElementById('state-lab');
  if (!section) return;

  const defaultState = 'GA';
  const labels = { D: 'Democratic', R: 'Republican' };
  const parameterNames = ['local', 'upper', 'lower', 'gov'];
  const affiliationLabels = { I: 'Independent', P: 'Progressive' };
  let states;

  function element(tag, text) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  }

  function control(parent, label, field) {
    const caption = element('label', label);
    caption.htmlFor = field.id;
    parent.append(caption, field);
  }

  function option(value, title) {
    return new Option(title, value);
  }

  function readTransfer(chamber, value) {
    if (!chamber || !/^[+-]?\d+$/.test(String(value))) return 0;
    const d = chamber.counts.D || 0;
    const r = chamber.counts.R || 0;
    return Math.max(-d, Math.min(r, Number(value)));
  }

  function counts(chamber, change) {
    return { ...chamber.counts, D: (chamber.counts.D || 0) + change, R: (chamber.counts.R || 0) - change };
  }

  function majority(chamber, projected) {
    return Object.keys(labels).find(party => projected[party] > chamber.total / 2);
  }

  const title = element('h2', 'State policy stress test');
  const description = element('p', 'Move seats between Democrats and Republicans or change the governor’s party to see how control and veto power respond. The starting point is projected incoming 2027 government. This exercise holds other affiliations fixed and does not model an election calendar or predict a governor’s race.');
  const layout = element('div');
  layout.className = 'state-lab-grid';
  const editor = element('div');
  editor.className = 'state-lab-controls';
  const result = element('div');
  result.className = 'state-lab-result';
  result.setAttribute('aria-live', 'polite');
  result.setAttribute('aria-atomic', 'true');
  const state = element('select');
  state.id = 'state-lab-state';
  const governor = element('select');
  governor.id = 'state-lab-governor';
  const upper = element('input');
  upper.id = 'state-lab-upper';
  const lower = element('input');
  lower.id = 'state-lab-lower';
  for (const input of [upper, lower]) {
    input.type = 'number';
    input.step = '1';
    input.value = '0';
    input.setAttribute('aria-describedby', 'state-lab-transfer');
  }
  const note = element('p', 'Positive shifts move Republican seats to Democrats. Negative shifts move Democratic seats to Republicans.');
  note.id = 'state-lab-transfer';
  const upperLabel = element('span');
  const lowerFields = element('div');
  lowerFields.className = 'state-lab-lower';
  control(editor, 'State', state);
  control(editor, 'Governor’s party', governor);
  control(editor, 'Upper-chamber shift', upper);
  editor.append(upperLabel);
  control(lowerFields, 'Lower-chamber shift', lower);
  editor.append(lowerFields, note);
  const reset = element('button', 'Reset state inputs');
  reset.type = 'button';
  reset.id = 'state-lab-reset';
  editor.append(reset);
  layout.append(editor, result);
  section.append(title, description, layout);
  editor.hidden = true;
  result.textContent = 'Loading projected state government…';

  function setBounds(input, chamber, value) {
    input.min = String(-(chamber?.counts.D || 0));
    input.max = String(chamber?.counts.R || 0);
    input.value = String(readTransfer(chamber, value));
  }

  function syncURL() {
    const url = new URL(location.href);
    for (const name of parameterNames) url.searchParams.delete(name);
    url.searchParams.set('local', state.value);
    if (+upper.value) url.searchParams.set('upper', upper.value);
    if (!lowerFields.hidden && +lower.value) url.searchParams.set('lower', lower.value);
    if (governor.value !== states.get(state.value).governor.party) url.searchParams.set('gov', governor.value);
    history.replaceState(history.state, '', url);
  }

  function setInputs(stateRecord, params = new URLSearchParams()) {
    const [first, second] = stateRecord.chambers;
    state.value = stateRecord.state;
    const incumbent = stateRecord.governor.party;
    governor.replaceChildren(...Object.entries(labels).map(([party, label]) => option(party, party === incumbent ? label + ' (baseline)' : label)));
    if (!Object.hasOwn(labels, incumbent)) governor.add(option(incumbent, stateRecord.governor.party_label + ' (baseline)'));
    const selected = params.get('gov');
    governor.value = Object.hasOwn(labels, selected) ? selected : incumbent;
    setBounds(upper, first, params.get('upper'));
    setBounds(lower, second, params.get('lower'));
    upper.previousElementSibling.textContent = second ? first.label + ' shift' : 'Unicameral legislature shift';
    upperLabel.textContent = 'Allowed range ' + upper.min + ' to +' + upper.max;
    lowerFields.hidden = !second;
    lower.disabled = !second;
    if (second) lower.previousElementSibling.textContent = second.label + ' shift (' + lower.min + ' to +' + lower.max + ')';
  }

  function votesLine(count, threshold) {
    return count >= threshold ? count + ' seats meet the threshold' : (threshold - count) + ' more needed (' + count + ' seats)';
  }

  function render() {
    const record = states.get(state.value);
    const { chambers, override_record: rule } = record;
    const projected = chambers.map((chamber, index) => counts(chamber, +(index ? lower.value : upper.value)));
    const heading = element('h3', record.name);
    const majorities = chambers.map((chamber, index) => majority(chamber, projected[index]));
    const opposing = governor.value === 'D' ? 'R' : 'D';
    const joint = rule.joint_threshold;
    const governorship = (labels[governor.value] || record.governor.party_label) + ' governor';
    let controlSummary;
    if (record.state === 'AK') {
      controlSummary = governorship + '. Both chambers start with bipartisan governing coalitions. Seat transfers show party strength while coalition leadership and membership would need separate negotiation.';
    } else if (record.state === 'NE') {
      controlSummary = governorship + '. Nebraska has a formally nonpartisan unicameral legislature. Seat transfers describe personal affiliations.';
    } else if (majorities.every(party => party === governor.value)) {
      controlSummary = governorship + ' and same-party chamber majorities. This gives that party a clearer path to ordinary bills, subject to chamber rules and member votes.';
    } else {
      controlSummary = governorship + ' with divided or unresolved chamber control. Bills on incentives, permitting or procurement may require cross-party negotiation.';
    }
    const grid = element('dl');
    const appendRow = (label, text) => grid.append(element('dt', label), element('dd', text));
    chambers.forEach((chamber, index) => {
      const affiliations = Object.entries(projected[index]).map(([party, count]) => count + ' ' + (affiliationLabels[party] || party));
      appendRow(chamber.label, affiliations.join(' · ') + ' — ' + (record.state === 'AK' || record.state === 'NE' ? 'affiliation totals' : majorities[index] ? labels[majorities[index]] + ' numerical majority' : 'neither party has a numerical majority'));
      if (!joint) appendRow('Override ' + chamber.threshold + ' of ' + chamber.total, 'D ' + votesLine(projected[index].D, chamber.threshold) + '. R ' + votesLine(projected[index].R, chamber.threshold) + '.');
    });
    const jointCount = (party) => projected.reduce((total, seats) => total + seats[party], 0);
    if (joint) appendRow('Joint override ' + joint + ' of ' + rule.joint_members, 'D ' + votesLine(jointCount('D'), joint) + '. R ' + votesLine(jointCount('R'), joint) + '. Alaska uses a joint vote on ordinary bills.');
    const canOverride = joint ? jointCount(opposing) >= joint : chambers.every((chamber, index) => projected[index][opposing] >= chamber.threshold);
    const effect = labels[opposing] + ' seats ' + (canOverride ? 'could supply the votes to override an ordinary veto if every member of the party voted yes.' : 'alone would fall short of an ordinary veto override. An override would need votes from outside that party.');
    const rules = element('p', rule.rule_text + (rule.attendance_sensitive ? ' The threshold can change with attendance or voting.' : ''));
    if (record.state === 'VT') rules.append(' Progressive and independent members are displayed separately. They are never assigned automatically to a major-party vote.');
    if (record.state === 'AK') rules.append(' Revenue and appropriation measures have a separate rule.');
    const atlas = element('a', 'Open ' + record.name + ' in the election atlas');
    atlas.href = './?view=government&state=' + encodeURIComponent(record.state) + '#atlas';
    const assumption = element('small', 'Override thresholds use the full authorized membership and full attendance. Vacancies contribute no party votes. Results show voting capacity by affiliation.');
    result.replaceChildren(heading, element('p', controlSummary), grid, element('p', effect), rules, assumption, atlas);
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    const selected = params.get('local')?.toUpperCase();
    setInputs(states.get(selected) || states.get(defaultState), params);
    render();
  }

  function update() {
    syncURL();
    render();
  }

  fetch(new URL('atlas-data.json', document.baseURI)).then(response => {
    if (!response.ok) throw new Error('State data unavailable');
    return response.json();
  }).then(data => {
    states = new Map(data.states.map(row => [row.state, row]));
    state.replaceChildren(...data.states.slice().sort((a, b) => a.name.localeCompare(b.name)).map(row => option(row.state, row.name)));
    restore();
    editor.hidden = false;
    // The fetched map, ledger and state results all change the anchor positions.
    const hash = location.hash;
    if (['#state-lab', '#methods', '#coalition', '#discussion'].includes(hash)) {
      window.federalReady.then(() => {
        if (location.hash === hash) document.getElementById(hash.slice(1)).scrollIntoView();
      });
    }
    state.addEventListener('change', () => {
      setInputs(states.get(state.value));
      update();
    });
    governor.addEventListener('change', update);
    for (const [index, field] of [upper, lower].entries()) {
      field.addEventListener('change', () => {
        setBounds(field, states.get(state.value).chambers[index], field.value);
        update();
      });
    }
    reset.addEventListener('click', () => {
      setInputs(states.get(state.value));
      update();
    });
    window.addEventListener('popstate', restore);
  }).catch(() => {
    result.textContent = 'The state government dataset could not be loaded.';
  });
})();
