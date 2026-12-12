'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const f = window.atlasFederal;
  const topics = window.policyPaths;
  const ids = Object.keys(f.cases);
  const mid = {bear:[15,-40], base:[17,-20], bull:[21,15]};
  const last = {bear:[17,208], base:[19,222], bull:[25,248]};
  const shift = {TX:4, FL:3, AZ:1, GA:1, ID:1, NC:1, UT:1, CA:-4, NY:-2, IL:-1, MN:-1, OR:-1, PA:-1, RI:-1, WI:-1};
  const fields = ['s30','h30','s32','h32'];
  const names = {DC:'District of Columbia',ME1:'Maine 1',ME2:'Maine 2',NE1:'Nebraska 1',NE2:'Nebraska 2',NE3:'Nebraska 3'};
  const node = (tag,text,cls) => {
    const el = document.createElement(tag);
    el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  const button = (text, action) => {
    const el = node('button',text);
    el.onclick = action;
    return el;
  };
  const signed = n => n>0 ? '+'+n : String(n);
  const selectedCase = id => ids.includes(id) ? id : 'base';
  const votes = (code,projected) => f.electoral[code] + (projected ? shift[code] || 0 : 0);
  const count = (model,projected) => f.races.ev.reduce((n,c)=>n+(f.winner(model,'ev',c)==='D'?votes(c,projected):0),0);
  const bounded = (value,max) => Math.max(0,Math.min(value,max));
  let params;

  function read() {
    const a = f.decode(params.get('model')||'') || f.preset(selectedCase(params.get('scenario')));
    const b = selectedCase(params.get('mid'));
    const c = f.preset(selectedCase(params.get('end')));
    const changes = (params.get('flip')||'').split('.').filter(code=>f.races.ev.includes(code));
    for (const code of new Set(changes)) toggle(c.ev,code);
    const projected = params.get('allocation')!=='fixed';
    const topic = topics.find(p=>p.id===params.get('policy')) || topics[0];
    const year = Number(params.get('enact'));
    return {a,b,c,projected,topic,year:[2029,2031,2033].includes(year)?year:0};
  }
  function toggle(set,code) {
    if (set.has(code)) set.delete(code);
    else set.add(code);
  }
  function calculate({a,b,c,projected},presetOnly=false) {
    const first = f.compute(a);
    const classIII = first.senate - 40 - (f.winner(a,'sen','TN')==='D'?1:0);
    const seats = [mid[b][0],bounded(first.house+mid[b][1],435),...last[c.id]];
    const edited = fields.map((key,index)=>{
      const raw = params.get(key);
      if ((presetOnly && index>=2) || !/^\d{1,3}$/.test(raw)) return false;
      seats[index] = bounded(+raw,Number($(key).max));
      return true;
    });
    const [s30,h30,s32,h32] = seats;
    const second = f.government(first.ev,classIII+21+s30,h30);
    const third = f.government(count(c,projected),classIII+s30+s32,h32);
    return {terms:[first,second,third],seats,edited,classIII};
  }
  function restore() {
    params = new URLSearchParams(location.search);
    render();
  }
  function set(settings) {
    for (const [key,value] of Object.entries(settings)) {
      if (value==null || value==='') params.delete(key);
      else params.set(key,value);
    }
    const url = new URL(location.href);
    url.search = params;
    if (url.href!==location.href) history.pushState(null,'',url);
    render();
  }
  const choose = {
    start:scenario=>({scenario,model:null}),
    mid:mid=>({mid,s30:null,h30:null}),
    end:end=>({end,flip:null,s32:null,h32:null})
  };
  for (const [group,settings] of Object.entries(choose)) {
    for (const id of ids) $(group).append(button(f.cases[id].title,()=>set(settings(id))));
  }
  for (const p of topics) {
    const btn = button(p.name,()=>set({policy:p.id,enact:null,x:null,y:null}));
    btn.dataset.policy = p.id;
    $('topics').append(btn);
  }
  for (const key of fields) $(key).onchange = () => {
    const el = $(key);
    if (!el.value || !Number.isInteger(+el.value)) return render();
    set({[key]:bounded(+el.value,+el.max)});
  };
  $('allocation').onchange = e => set({allocation:e.target.value});
  $('enact').onchange = e => set({enact:e.target.value==='none'?null:e.target.value});
  for (const key of ['x','y']) $(key).onchange = () => {
    const el = $(key);
    set({[key]:el.value===''?null:bounded(+el.value,+el.max)});
  };
  $('edit30').onclick = () => { $('adjust').open=true; $('s30').focus(); };
  $('edit32').onclick = () => { $('adjust').open=true; $('unit').focus(); };
  function changeMap(model) {
    const original = f.preset(read().c.id);
    const diff = f.races.ev.filter(code=>model.ev.has(code)!==original.ev.has(code));
    set({flip:diff.join('.')});
  }
  $('flip').onclick = () => {
    const {c} = read();
    toggle(c.ev,$('unit').value);
    changeMap(c);
  };
  $('repeat').onclick = () => changeMap(read().a);
  $('reset-path').onclick = () => {
    history.pushState(null,'',location.pathname);
    $('adjust').open=false;
    restore();
  };
  $('print').onclick = () => window.print();
  $('share').onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      $('feedback').textContent = 'Scenario link copied.';
    } catch {
      $('feedback').textContent = 'Copy the address from your browser to share this path.';
    }
  };
  function showScore(el,term,index,custom) {
    const {ev,president,senate,house,control} = term;
    const intro = node('strong',control);
    const label = index===1 ? (president==='?'?'Unresolved presidency':president+' president continues') : ev+' D · '+(538-ev)+' R';
    el.replaceChildren(intro);
    if (custom) el.append(node('span','Edited','edited'));
    for (const [labelText,n,total,caption] of [['President',ev,538,label],['Senate',senate,100],['House',house,435]]) {
      const row = node('div','','seat');
      row.append(node('span',labelText),node('b',caption||n+' D · '+(total-n)+' R'));
      const bar = node('div','','split-bar');
      const fill = node('div','');
      fill.style.width = (100*n/total)+'%';
      bar.append(fill);
      bar.setAttribute('aria-hidden','true');
      el.append(row,bar);
    }
    if (senate===50) el.append(node('p',president==='?'?'Senate tie · VP unresolved':'Senate tie · '+president+' vice president','hint'));
  }
  function showMap(state,term) {
    const {a,c,projected} = state;
    const same = count(c,false), shifted = count(c,true);
    const delta = shifted-same;
    const fixedWinner = f.government(same,term.senate,term.house).president;
    const altWinner = f.government(shifted,term.senate,term.house).president;
    $('census-title').textContent = fixedWinner===altWinner?'Does reapportionment matter?':'Reapportionment changes the outcome';
    $('effect').textContent = 'With the same 2032 winners, Democrats take '+same+' electoral votes on the old allocation and '+shifted+' under the projection ('+signed(delta)+'). '+(fixedWinner!==altWinner?'The allocation alone changes who reaches 270.':'The winner stays the same.');
    $('allocation').value = projected?'projected':'fixed';
    const previous = $('unit').value || 'AZ';
    const options = f.races.ev.map(code => {
      const name = (names[code]||code)+(['ME','NE'].includes(code)?' statewide':'');
      return new Option(name+' · '+f.winner(c,'ev',code)+' · '+votes(code,projected)+' EV', code);
    });
    $('unit').replaceChildren(...options.sort((a,b)=>a.text.localeCompare(b.text)));
    $('unit').value = previous;
    const diff = f.races.ev.filter(code=>a.ev.has(code)!==c.ev.has(code));
    $('changes').textContent = diff.length ? 'Changes from 2028 · '+diff.map(code=>code+' to '+f.winner(c,'ev',code)).join(', ') : 'All 2032 winners match 2028.';
  }
  function route(term,p) {
    const {president,house,senate} = term;
    if (president==='?') return 'Resolve the contingent election before assigning an executive agenda. The House votes by state delegation.';
    const d = president==='D';
    const h = d?house:435-house;
    const s = d?senate:100-senate;
    const budget = ['qsbs','clean-power-timing','domestic-rd','medicaid'].includes(p.id);
    const needs = [];
    if (h<218) needs.push((218-h)+' for House passage');
    if (s<60) needs.push((60-s)+' for Senate cloture');
    const threshold = needs.length ? 'The president’s party needs outside votes, including '+needs.join(' and ')+'.' : 'The president’s party can reach 218 and 60 if united.';
    return threshold + (budget && term.houseParty===president && term.senateParty===president ? ' Eligible budget provisions might pass through reconciliation.' : '');
  }
  function exposure(p) {
    const [lx,dx,ly,dy,maxY,metric,scale,note] = p.example;
    $('label-x').textContent=lx;
    $('label-y').textContent=ly;
    $('y').max=maxY;
    function input(key,fallback) {
      const raw=params.get(key);
      const n=raw && Number.isFinite(+raw) ? bounded(+raw,+$(key).max) : fallback;
      $(key).value=n;
      return n;
    }
    const x=input('x',dx), y=input('y',dy);
    let total=x*y*scale/100;
    if (p.id==='qsbs') total=Math.min(15000000,x)-Math.min(x,y);
    if (p.id==='grid') total=x*y;
    if (p.id==='stablecoins') total=x*y/10000;
    $('amount').textContent=total.toLocaleString('en-US',p.id==='ai'?{maximumFractionDigits:1}:{style:'currency',currency:'USD',maximumFractionDigits:0});
    $('metric').textContent=total<0?'change in gain exposed':metric;
    $('example-note').textContent=note;
  }
  function showPolicy({topic:p,year},terms) {
    exposure(p);
    for (const btn of $('topics').children) btn.setAttribute('aria-pressed',btn.dataset.policy===p.id);
    $('subject').textContent = p.sector;
    for (const key of ['baseline','action','impact','watch','later']) $(key).textContent = p[key];
    $('sources').replaceChildren();
    for (const [title,url] of p.sources) {
      const link = node('a',title);
      link.href = url;
      $('sources').append(link);
    }
    $('enact').value = year||'none';
    $('stages').replaceChildren();
    terms.forEach((term,i)=>{
      const period = 2029+2*i;
      const past = year && period>year;
      const expired = p.id==='clean-power-timing' && period>2030;
      const kind = term.president==='?'?'tie':term.houseParty===term.president && term.senateParty===term.president?term.president.toLowerCase():'split';
      let text = kind==='tie'?'Neither executive path can be assumed yet.':p[kind];
      if (kind==='split') {
        const opposition = [term.houseParty!==term.president?'House':'',term.senateParty!==term.president?'Senate':''].filter(Boolean);
        text = 'The '+f.partyNames[term.president]+' president needs agreement from the opposition in the '+opposition.join(' and ')+'. '+text;
      }
      if (year===period) text = 'Assume a coalition passes the proposal above in '+year+'. '+p.impact;
      if (past) {
        text = 'The assumed '+year+' law carries forward. '+(terms[(year-2029)/2].president!==term.president?'A change in the White House could change implementation. Repeal still needs legislation.':'Monitor implementation, funding and any amendments.');
      }
      if (expired) text = 'The proposed 2030 deadline has passed. '+(past && year===2029?'Check which projects entered service in time.':'Only retroactive relief could cover prior service dates. New projects need another extension.');
      const article = node('article','');
      const flag = period===year?'Assumed enacted':past?(expired?'Window closed':'Existing law'):'Negotiating case';
      article.append(node('p',period+(i===2?' onward':'–'+(period+1))+' · '+flag,'eyebrow'),node('h3',term.control),node('p',text),node('p',(past?'For a new amendment · ':'')+route(term,p),'hint'));
      $('stages').append(article);
    });
  }
  function matrix(state) {
    $('matrix-intro').textContent = 'Rows set 2028 and columns set 2032. Each cell shows 2033 control and Democratic totals. Keep the chosen 2030 assumptions and census option. Select a cell to replace the presidential cases and their edits.';
    const table = $('matrix');
    table.replaceChildren();
    const heading = table.createTHead().insertRow();
    for (const text of ['2028 ↓  /  2032 →',...ids.map(id=>f.cases[id].title)]) {
      const th = node('th',text);
      th.scope='col';
      heading.append(th);
    }
    const body = table.createTBody();
    for (const start of ids) {
      const row = body.insertRow();
      const title = node('th',f.cases[start].title);
      title.scope='row';
      row.append(title);
      for (const end of ids) {
        const {terms} = calculate({...state,a:f.preset(start),c:f.preset(end)},true);
        const t = terms[2];
        const btn = button('',()=>{
          set({...choose.start(start),...choose.end(end)});
          $('start').children[ids.indexOf(start)].focus();
          $('main').scrollIntoView();
        });
        btn.append(node('strong',t.control),node('span',t.ev+' EV · '+t.senate+' Senate · '+t.house+' House'));
        btn.dataset.end = '2032 · '+f.cases[end].title;
        btn.setAttribute('aria-label',f.cases[start].title+' 2028, '+f.cases[end].title+' 2032, '+t.control+', '+t.ev+' Democratic electors, '+t.senate+' senators, '+t.house+' representatives');
        const matches = start===state.a.id && end===state.c.id && f.label(state.a)===f.cases[start].title && !['s32','h32','flip'].some(k=>params.has(k));
        btn.setAttribute('aria-pressed',matches);
        row.insertCell().append(btn);
      }
    }
  }
  function render() {
    const state = read();
    const {a,b,c} = state;
    const {terms,seats,edited,classIII} = calculate(state);
    $('feedback').textContent='';
    for (const [key,id] of Object.entries({start:a.id,mid:b,end:c.id})) {
      [...$(key).children].forEach((el,i)=>el.setAttribute('aria-pressed',ids[i]===id));
    }
    const custom = [f.label(a)!==f.cases[a.id].title,edited[0]||edited[1],edited[2]||edited[3]||params.has('flip')];
    terms.forEach((t,i)=>showScore($('score'+(28+i*2)),t,i,custom[i]));
    fields.forEach((key,i)=>$(key).value=seats[i]);
    $('carry').textContent = classIII+' Democratic-aligned Class III senators from 2028 stay through both cycles. The 2032 total is '+classIII+' + '+seats[0]+' + '+seats[2]+' = '+terms[2].senate+'.';
    $('edit').href = $('back').href = 'model.html'+location.search;
    showMap(state,terms[2]);
    showPolicy(state,terms);
    matrix(state);
  }
  window.addEventListener('popstate',restore);
  restore();
  fetch('atlas-data.json').then(r=>r.json()).then(data=>{
    for (const s of data.states) names[s.state]=s.name;
    const state=read();
    showMap(state,calculate(state).terms[2]);
  }).catch(()=>{}); // Postal codes remain usable offline.
})();
