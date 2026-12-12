'use strict';

(() => {
  const byId = id => document.getElementById(id);
  const electoral = {
    AL:9, AK:3, AZ:11, AR:6, CA:54, CO:10, CT:7, DE:3, DC:3, FL:30, GA:16,
    HI:4, ID:4, IL:19, IN:11, IA:6, KS:6, KY:8, LA:8, ME:2, ME1:1, ME2:1,
    MD:10, MA:11, MI:15, MN:10, MS:6, MO:10, MT:4, NE:2, NE1:1, NE2:1, NE3:1,
    NV:6, NH:4, NJ:14, NM:5, NY:28, NC:16, ND:3, OH:17, OK:7, OR:8, PA:19,
    RI:4, SC:9, SD:3, TN:11, TX:40, UT:6, VT:3, VA:13, WA:12, WV:4, WI:10, WY:3
  };
  const dElectors = new Set('CA CO CT DE DC HI IL ME ME1 MD MA MN NE2 NH NJ NM NY OR RI VT VA WA'.split(' '));
  const dSeats = new Set('AZ CA CO CT GA HI IL MD NV NH NY OH OR PA VT WA'.split(' '));
  const rSeats = 'AL AK AR FL ID IN IA KS KY LA MO NC ND OK SC SD TN UT WI'.split(' ');
  const races = {
    ev: Object.keys(electoral),
    sen: [...dSeats, ...rSeats].sort()
  };
  const focus = {
    ev: ['PA','MI','WI','NV','AZ','GA','NC'],
    sen: ['AZ','GA','NH','NV','OH','PA','IA','NC','WI']
  };
  const cases = {
    bear: { title: 'Bear', senate: ['AZ','GA','NH','NV','OH','PA'], house: 214 },
    base: { title: 'Base', senate: ['GA','OH'], house: 235 },
    bull: { title: 'Bull', senate: ['IA','NC','WI'], house: 265 }
  };
  const names = { DC: 'District of Columbia' };
  const shapes = new Map();
  const partyNames = { D:'Democratic', R:'Republican', '?':'Unresolved' };
  let working, pinned, layer, topic, runoff;
  const defections = [byId('house-no'), byId('senate-no')];
  function normalize(field, value) {
    field.value = /^\d{1,3}$/.test(value) ? Math.min(Number(value), Number(field.max)) : 0;
  }
  const picks = new Map();
  const flipped = (model, type, code) => model[type].has(code);
  function winner(model, type, code) {
    const baseline = type === 'ev' ? dElectors : dSeats;
    return baseline.has(code) !== flipped(model,type,code) ? 'D' : 'R';
  }
  function preset(id) {
    const path = window.ATLAS_INSIGHTS.scenarios.find(row => row.id === id);
    return {id, ev:new Set(path.gains.split(' ')), sen:new Set(cases[id].senate), house:cases[id].house};
  }
  const sorted = set => [...set].sort().join('.');
  const encode = model => [model.id, sorted(model.ev), sorted(model.sen), model.house].join('~');
  function decode(value) {
    const [id, ev, sen, house] = value.split('~');
    if (!Object.hasOwn(cases,id) || !/^\d{1,3}$/.test(house) || Number(house)>435) return null;
    const model = { id, house:Number(house) };
    for (const [type, codes] of Object.entries({ev,sen})) {
      model[type] = new Set(codes ? codes.split('.') : []);
      if ([...model[type]].some(code => !races[type].includes(code))) return null;
    }
    return model;
  }
  function label(model) {
    return cases[model.id].title + (encode(model) === encode(preset(model.id)) ? '' : ' + edits');
  }
  function compute(model) {
    const ev = races.ev.reduce((n,code) => n + (winner(model,'ev',code) === 'D' ? electoral[code] : 0),0);
    const senate = 40 + races.sen.filter(code => winner(model,'sen',code) === 'D').length;
    const president = ev === 269 ? '?' : ev >= 270 ? 'D' : 'R';
    const senateParty = senate === 50 ? president : senate > 50 ? 'D' : 'R';
    const houseParty = model.house >= 218 ? 'D' : 'R';
    const control = president === '?' ? 'Contingent election' :
      president === houseParty && president === senateParty ? partyNames[president]+' trifecta' : 'Divided government';
    return {ev, senate, house:model.house, president, senateParty, houseParty, control, topic};
  }
  function updateURL(replace = false) {
    const url = new URL(location.href);
    const settings = {
      scenario: working.id,
      model: encode(working)===encode(preset(working.id)) ? '' : encode(working),
      pin: pinned ? encode(pinned) : '',
      layer: layer === 'ev' ? '' : layer,
      topic: topic === 'ai' ? '' : topic,
      la: runoff === 'x' ? '' : runoff
    };
    for (const field of defections) settings[field.id] = Number(field.value) || '';
    for (const [key,value] of Object.entries(settings)) {
      if (value) url.searchParams.set(key,value);
      else url.searchParams.delete(key);
    }
    if (url.href !== location.href) history[replace?'replaceState':'pushState'](null,'',url);
  }
  function restore() {
    const params = new URLSearchParams(location.search);
    for (const field of defections) normalize(field, params.get(field.id));
    const id = params.get('scenario');
    working = decode(params.get('model')||'') || preset(Object.hasOwn(cases,id) ? id : 'base');
    pinned = decode(params.get('pin')||'');
    topic = ['power','funding'].includes(params.get('topic')) ? params.get('topic') : 'ai';
    layer = params.get('layer')==='sen' ? 'sen' : 'ev';
    runoff = ['0','1','2'].includes(params.get('la')) ? params.get('la') : 'x';
    buildChoices();
    render();
  }
  function flip(code) {
    if (!races[layer].includes(code)) return;
    const changes = working[layer];
    if (changes.has(code)) changes.delete(code);
    else changes.add(code);
    commit();
  }
  function commit(replace = false) {
    updateURL(replace);
    render();
  }
  function unit(code) {
    if (code.length===3) return names[code.slice(0,2)]+' district '+code[2];
    if (layer==='ev' && ['ME','NE'].includes(code)) return names[code]+' statewide';
    if (layer==='sen' && code==='TN') return 'Tennessee special';
    return names[code] || code;
  }
  function buildChoices() {
    picks.clear();
    for (const group of ['close-races','other-races']) {
      const root = byId(group);
      root.replaceChildren();
      const primary = group==='close-races';
      const codes = primary ? focus[layer] : races[layer].filter(code=>!focus[layer].includes(code)).sort((a,b)=>unit(a).localeCompare(unit(b)));
      for (const code of codes) {
        const button = document.createElement('button');
        button.type='button';
        button.dataset.unit=code;
        const title=document.createElement('span');
        title.textContent=unit(code);
        const badge=document.createElement('b');
        button.append(title,badge);
        button.onclick=()=>flip(code);
        root.append(button);
        picks.set(code,button);
      }
    }
    byId('more').open=false;
  }
  function buildMap(xml) {
    const svg=byId('lab-map');
    const make=(tag,attrs={})=>{
      const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
      for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
      return node;
    };
    const defs=make('defs');
    for(const party of ['D','R']) {
      const pattern=make('pattern',{id:'flip-'+party,width:10,height:10,patternUnits:'userSpaceOnUse',patternTransform:'rotate(35)'});
      pattern.append(make('rect',{width:10,height:10,fill:party==='D'?'#315e90':'#a63d40'}),make('path',{d:'M0 0V10',stroke:'white','stroke-width':3,opacity:0.46}));
      defs.append(pattern);
    }
    const geography=make('g'), labels=make('g'), markers=make('g');
    svg.append(defs,geography,labels,markers);
    const outside='VT NH MA RI CT NJ DE MD'.split(' ');
    const manual={ID:[201,156], MI:[657,170], FL:[770,510],LA:[555,450],CA:[76,300],NY:[841,145],HI:[306,542]};
    for(const original of xml.querySelectorAll('g.state > path')) {
      const code=original.getAttribute('class').toUpperCase();
      if (!electoral[code] || code === 'DC') continue;
      names[code]=original.querySelector('title').textContent;
      const path=make('path',{d:original.getAttribute('d'),class:'area'});
      const tip=make('title');
      path.append(tip);
      geography.append(path);
      const b=path.getBBox();
      const [x,y]=manual[code]||[b.x+b.width/2,b.y+b.height/2];
      const index=outside.indexOf(code);
      const text=make('text',{x,y});
      const hit=[path];
      if(index>=0) {
        const cy=80+index*35;
        const box=make('rect',{x:990,y:cy-14,width:54,height:28,rx:4});
        markers.append(make('line',{x1:x,y1:y,x2:990,y2:cy,stroke:'#687e76'}),box);
        text.setAttribute('x',1017);text.setAttribute('y',cy);
        hit.push(box);
        markers.append(text);
      } else labels.append(text);
      text.textContent=code;
      for(const el of hit) el.addEventListener('click',()=>flip(code));
      shapes.set(code,{hit,text,tip});
    }
  }
  function drawMap() {
    const isEV=layer==='ev';
    byId('map-title').textContent=isEV?'Electoral College':'Senate races';
    byId('instruction').textContent=isEV?'Select a state to change its statewide winner.':'Select a colored state to change the winning caucus.';
    byId('choices-title').textContent=isEV?'Swing states':'Senate battlegrounds';
    byId('choices-hint').textContent=isEV?'Each button shows the winner and electoral votes.':'Each selection changes one seat. D includes aligned independents.';
    byId('more-title').textContent=isEV?'All other states, D.C. and split electors':'Other Senate races, including Tennessee';
    byId('off-year').hidden=isEV;
    byId('map-note').textContent=isEV?'Maine and Nebraska show their statewide votes. Change individual districts and D.C. in the full list.':'34 regular elections and the expected Tennessee special. The remaining 65 seats stay fixed.';
    for(const [code,{hit,text,tip}] of shapes) {
      const active=picks.has(code);
      const party=active?winner(working,layer,code):'none';
      const changed=flipped(working,layer,code);
      tip.textContent=unit(code)+' · '+(active?partyNames[party]+' '+(isEV?electoral[code]+' EV':'seat'):'No scheduled race');
      text.setAttribute('fill',code==='HI'?'#16382f':active?'white':'#40544f');
      for (const element of hit) {
        element.setAttribute('fill',changed?'url(#flip-'+party+')':party==='D'?'#386897':party==='R'?'#ac4447':'#d9e0dc');
        element.style.cursor=active?'pointer':'default';
      }
    }
    for (const [code,button] of picks) {
      const party=winner(working,layer,code);
      button.dataset.party=party;
      button.lastChild.textContent=party+(isEV?' · '+electoral[code]:'');
      button.setAttribute('aria-label',unit(code)+', '+partyNames[party]+(isEV?', '+electoral[code]+' electoral votes':'')+'. Change winner');
    }
  }
  function stat(id,name,d,total,milestone,note) {
    const root=byId(id);
    root.innerHTML='<h2></h2><div class="count"><b></b><b></b></div><div class="bar" aria-hidden="true"><span></span></div><p></p>';
    root.querySelector('h2').textContent=name+' · '+milestone;
    const counts=root.querySelectorAll('b');
    counts[0].textContent=d+' D';
    counts[1].textContent=(total-d)+' R';
    root.querySelector('.bar span').style.width=(d/total*100)+'%';
    root.querySelector('p').textContent=note;
  }
  function changes(model,type) {
    return [...model[type]].sort().map(code=>code+' to '+winner(model,type,code)).join(', ')||'No flips';
  }
  function difference(value) { return value>0?'+'+value:String(value); }
  function comparison(result) {
    const benchmark=pinned || preset(working.id);
    const old=compute(benchmark);
    byId('compare').hidden=!pinned;
    byId('versus').textContent='Pinned · '+label(benchmark)+' · '+old.control;
    byId('deltas').textContent='Democratic change from pin · '+difference(result.ev-old.ev)+' electors, '+difference(result.senate-old.senate)+' senators, '+difference(result.house-old.house)+' representatives.';
    const differences=[];
    for (const type of ['ev','sen']) {
      const codes=races[type].filter(code=>winner(benchmark,type,code)!==winner(working,type,code));
      if(codes.length) differences.push((type==='ev'?'President':'Senate')+' · '+codes.map(code=>code+' to '+winner(working,type,code)).join(', '));
    }
    byId('differences').textContent=differences.join(' / ');
    const rows=[
      ['Federal case',label(benchmark),label(working)],
      ['Democratic electors',old.ev,result.ev],
      ['Presidential flips vs. 2024',changes(benchmark,'ev'),changes(working,'ev')],
      ['D-aligned senators',old.senate,result.senate],
      ['Senate flips vs. incoming 2027',changes(benchmark,'sen'),changes(working,'sen')],
      ['Democratic House seats',old.house,result.house],
      ['January 20, 2029',old.control,result.control]
    ];
    const table=document.createElement('table');
    const header=table.createTHead().insertRow();
    const comparing = pinned || encode(working) !== encode(benchmark);
    const headers = comparing ? ['Assumption',pinned?'Pinned':'Starting case','Working case'] : ['Assumption','Working case'];
    for (const name of headers) {
      const th=document.createElement('th');th.scope='col';th.textContent=name;header.append(th);
    }
    const body=table.createTBody();
    for(const row of rows) {
      const tr=body.insertRow();
      const th=document.createElement('th');th.scope='row';th.textContent=row[0];tr.append(th);
      if(comparing) tr.insertCell().textContent=row[1];
      tr.insertCell().textContent=row[2];
      if(row[1]!==row[2])tr.className='different';
    }
    byId('ledger-content').replaceChildren(table);
  }
  function coalition() {
    const [houseNo, senateNo] = defections.map(field => Number(field.value));
    const table = document.createElement('table');
    table.createCaption().textContent = 'Minimum Republican votes needed at each step';
    const head = table.createTHead().insertRow();
    for (const title of ['Case', 'House passage', 'Senate passage', 'Senate cloture']) {
      const cell = document.createElement('th');
      cell.scope = 'col';
      cell.textContent = title;
      head.append(cell);
    }
    const body = table.createTBody();
    const examples = Object.keys(cases).map(preset);
    if (pinned && !examples.some(m => encode(m) === encode(pinned))) examples.push(pinned);
    if (!examples.some(m => encode(m) === encode(working))) examples.push(working);
    for (const model of examples) {
      const row = body.insertRow();
      const title = document.createElement('th');
      title.scope = 'row';
      title.textContent = label(model);
      if (pinned && encode(model) === encode(pinned)) title.textContent += ' · pinned';
      if (encode(model) === encode(working)) {
        title.textContent += ' · current';
        row.className = 'current';
      }
      row.append(title);
      const {house, senate, president} = compute(model);
      const houseYes = Math.max(0, house - houseNo);
      const senateYes = Math.max(0, senate - senateNo);
      const gap = (target, yes, available) => target - yes > available ? 'Impossible' : String(Math.max(0, target - yes));
      const passage = target => gap(target, senateYes, 100 - senate);
      row.insertCell().textContent = gap(218, houseYes, 435 - house);
      row.insertCell().textContent = president === '?' && passage(50) !== passage(51)
        ? passage(50) + ' with D VP, ' + passage(51) + ' otherwise'
        : passage(president === 'D' ? 50 : 51);
      row.insertCell().textContent = passage(60);
    }
    byId('votes').replaceChildren(table);
  }
  function leverage(result) {
    const needed=result.ev>=270?result.ev-269:270-result.ev;
    const leading=result.ev>=270?'D':'R';
    const change=races.ev.filter(code=>winner(working,'ev',code)===leading&&electoral[code]>=needed)
      .sort((a,b)=>electoral[a]-electoral[b]);
    const hinge=result.ev===269 ? change[0] : change.find(code=>focus.ev.includes(code)) || change[0];
    const fullName=code=>code.length===3?names[code.slice(0,2)]+' district '+code[2]:names[code];
    const houseDistance=result.house>=218?result.house-217:218-result.house;
    const senateDistance=result.senate>=51?result.senate-50:result.senate<50?50-result.senate:1;
    const parts=[];
    if(result.ev===269) parts.push('One electoral vote breaks the tie. A contingent election gives each House state delegation one vote.');
    else if (hinge) parts.push('Switch '+fullName(hinge)+' and Democrats move from '+result.ev+' to '+(result.ev+(leading==='D'?-1:1)*electoral[hinge])+' electors.');
    else parts.push('No single state can change the presidential winner. The trailing side needs '+needed+' more electors to win.');
    parts.push(houseDistance+' House seat'+(houseDistance===1?'':'s')+' would change control.');
    parts.push(result.senate===50?'The vice presidency matters at 50–50.':senateDistance+' Senate seat'+(senateDistance===1?'':'s')+' would produce a tie.');
    byId('hinge').textContent=parts.join(' ');
    const root=byId('try');root.replaceChildren();
    if (hinge) {
      const button=document.createElement('button');
      button.textContent='Test '+fullName(hinge);
      button.onclick=()=>{layer='ev';buildChoices();flip(hinge);};
      root.append(button);
    }
  }
  function render() {
    const r=compute(working);
    for (const [key,value] of Object.entries({case:working.id,topic,layer})) {
      document.querySelectorAll('[data-'+key+']').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset[key]===value)));
    }
    byId('result').textContent=label(working)+' · '+r.control;
    byId('reset').disabled=encode(working)===encode(preset(working.id)) && runoff==='x' && defections.every(field=>!Number(field.value));
    stat('electors','President',r.ev,538,'270 to win',r.ev===269?'House delegations decide':partyNames[r.president]+' win · '+(Math.max(r.ev,538-r.ev)-270)+' above 270');
    stat('senators','Senate',r.senate,100,'51 for control',r.senate===50?(r.president==='?'?'Vice presidency unresolved':r.president+' vice president breaks ties'):partyNames[r.senateParty]+' control · '+(Math.max(r.senate,100-r.senate)>=60?'60 votes reached':(60-Math.max(r.senate,100-r.senate))+' short of 60'));
    stat('representatives','House',r.house,435,'218 for control',partyNames[r.houseParty]+' control · '+(Math.max(r.house,435-r.house)-218)+' above 218');
    byId('house').value=working.house;
    byId('seats').value=working.house;
    byId('la').value=runoff;
    const change=runoff==='x'?difference(r.house-262)+' to '+difference(r.house-260):difference(r.house-260-Number(runoff));
    byId('house-note').textContent='Change from 2026 · '+change+' Democratic seats'+(runoff==='x'?' depending on Louisiana.':'.');
    drawMap();comparison(r);leverage(r);coalition();
    window.renderDiscussion(r,byId('analysis'));
    byId('feedback').textContent='';
  }
  const setHouse=(value,replace)=>{
    if(value===''||!Number.isInteger(+value)||value<0||value>435){byId('house').value=working.house;return;}
    working.house=Number(value);commit(replace);
  };
  byId('house').onchange=event=>setHouse(event.target.value,false);
  byId('seats').oninput=event=>setHouse(event.target.value,true);
  byId('la').onchange=event=>{runoff=event.target.value;commit();};
  byId('pin').onclick=()=>{pinned=structuredClone(working);commit();};
  byId('unpin').onclick=()=>{pinned=null;commit();};
  byId('swap').onclick=()=>{[pinned,working]=[working,pinned];commit();};
  for (const field of defections) field.onchange=()=>{normalize(field, field.value);commit();};
  byId('reset').onclick=()=>{working=preset(working.id);runoff='x';for(const field of defections) field.value=0;commit();};
  byId('copy').onclick=async()=>{
    try {await navigator.clipboard.writeText(location.href);byId('feedback').textContent='Scenario link copied.';}
    catch {byId('feedback').textContent='Copy the address from your browser to share this scenario.';}
  };
  byId('print').onclick=()=>window.print();
  document.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>{working=preset(b.dataset.case);commit();});
  document.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>{topic=b.dataset.topic;commit();});
  document.querySelectorAll('[data-layer]').forEach(b=>b.onclick=()=>{layer=b.dataset.layer;buildChoices();commit();});
  addEventListener('popstate',restore);
  async function start() {
    try {
      const response=await fetch('geography.svg');
      if(!response.ok) throw new Error('Map unavailable');
      buildMap(new DOMParser().parseFromString(await response.text(),'image/svg+xml'));
      if(shapes.size!==50) throw new Error('Missing state boundaries');
    } catch {
      byId('lab-map').setAttribute('hidden','');
      byId('key').hidden=true;
      byId('key').after('Map unavailable. Use the full list to change any race.');
      for (const code of races.ev) names[code] ||= code;
    }
    restore();
  }
  window.federalReady = start();
})();
