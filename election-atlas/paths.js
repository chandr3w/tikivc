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
  // Keep the race picker independent of the full atlas data download.
  const names = {
    AK:'Alaska',AL:'Alabama',AR:'Arkansas',AZ:'Arizona',CA:'California',CO:'Colorado',CT:'Connecticut',
    DE:'Delaware',FL:'Florida',GA:'Georgia',HI:'Hawaii',IA:'Iowa',ID:'Idaho',IL:'Illinois',IN:'Indiana',
    KS:'Kansas',KY:'Kentucky',LA:'Louisiana',MA:'Massachusetts',MD:'Maryland',ME:'Maine',MI:'Michigan',
    MN:'Minnesota',MO:'Missouri',MS:'Mississippi',MT:'Montana',NC:'North Carolina',ND:'North Dakota',
    NE:'Nebraska',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NV:'Nevada',NY:'New York',
    OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',
    SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VA:'Virginia',VT:'Vermont',WA:'Washington',
    WI:'Wisconsin',WV:'West Virginia',WY:'Wyoming',DC:'District of Columbia',ME1:'Maine 1',ME2:'Maine 2',NE1:'Nebraska 1',NE2:'Nebraska 2',NE3:'Nebraska 3'};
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
  let params, rendered, responseFrame=0;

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
      if (presetOnly==='all' || (presetOnly && index>=2) || !/^\d{1,3}$/.test(raw)) return false;
      seats[index] = bounded(+raw,Number($(key).max));
      return true;
    });
    const [s30,h30,s32,h32] = seats;
    const second = f.government(first.ev,classIII+21+s30,h30);
    const third = f.government(count(c,projected),classIII+s30+s32,h32);
    return {terms:[first,second,third],seats,edited,classIII};
  }
  function restore() {
    cancelResponseRender();
    params = new URLSearchParams(location.search);
    syncLinks();
    render();
  }
  function syncLinks() {
    $('feedback').textContent='';
    $('edit').href = $('back').href = 'model.html'+location.search;
  }
  function cancelResponseRender() {
    if (!responseFrame) return false;
    cancelAnimationFrame(responseFrame);
    responseFrame=0;
    return true;
  }
  function flushResponseRender() {
    if (cancelResponseRender()) render(true);
  }
  // Announce the result of this interaction once, even when several panels update.
  function announce(source) {
    const region=source.closest('.chapter,#economy,#studio')?.id;
    const result={
      studio:'path-weight',economy:'labor-effect','job-quality':'incumbency',
      elections:'path-weight',adoption:source.closest('#sales-impact')?'impact-total':'forecast-note',
      'policy-odds':'decision-stats',policy:source.closest('.exposure')?'amount':'subject'
    }[region];
    if(!result) return;
    const text=$(result).textContent;
    if($('input-feedback').textContent!==text) $('input-feedback').textContent=text;
  }
  document.addEventListener('change',e=>{
    if(e.target.matches('input,select')) announce(e.target);
  });
  function set(settings,replace=false,section) {
    const changes=Object.entries(settings);
    const previousCompany=params.get('company');
    const action=document.activeElement;
    for (const [key,value] of changes) {
      if (value==null || value==='') params.delete(key);
      else params.set(key,value);
    }
    const url = new URL(location.href);
    url.search = params;
    if(section) url.hash=section;
    if (url.href!==location.href) history[replace?'replaceState':'pushState'](null,'',url);
    syncLinks();
    if (replace && !section && changes.length===1 && changes[0][0]==='response') {
      responseFrame ||= requestAnimationFrame(flushResponseRender);
      return;
    }
    const pending=cancelResponseRender();
    if (!pending && rendered && replace && !section && Object.hasOwn(settings,'find') &&
        changes.every(([key])=>key==='find'||key==='company')) {
      const {state,data,terms,custom}=rendered;
      // Clearing an explicit company can also change the selected sales forecast.
      if (!params.get('firm') && !params.has('focus') && previousCompany!==params.get('company')) {
        rendered.forecast=outlook(params,state,data,terms,custom);
      }
      work.companies(params,state,data,terms,rendered.forecast);
    } else render();
    if(section) {
      const target=$(section);
      if (target.tabIndex<0 && !target.hasAttribute('tabindex')) target.tabIndex=-1;
      target.focus({preventScroll:true});
      target.scrollIntoView();
    } else if(action.matches('button')) announce(action);
  }
  const choose = {
    start:scenario=>({scenario,model:null}),
    mid:mid=>({mid,s30:null,h30:null}),
    end:end=>({end,flip:null,s32:null,h32:null})
  };
  for (const [group,settings] of Object.entries(choose)) {
    for (const id of ids) $(group).append(button(f.cases[id].title,()=>set(settings(id))));
  }
  const odds = window.createOddsPanel({set,choose,calculate,node,button});
  const layers = window.policyLayers;
  const outlook = window.createPolicyOutlook({node,set,button,topics,layers});
  const work = window.createWorkPanel({node,set,button,topics,layers});
  const studio = window.createStudio({set,node,button,choose});
  $('policy-count').textContent=Object.keys(layers).length+' layers · '+topics.length+' policy models';
  for(const [id,name] of Object.entries(layers)) {
    const policies=topics.filter(p=>p.layer===id);
    const b=button(name,()=>set({policy:policies[0].id,enact:null,x:null,y:null}));
    b.append(node('span',policies.length));
    b.dataset.layer=id;
    $('layers').append(b);
  }
  for (const p of topics) {
    const btn = button(p.name,()=>set({policy:p.id,enact:null,x:null,y:null}));
    btn.dataset.policy = p.id;
    $('topics').append(btn);
  }
  for (const key of fields) $(key).onchange = () => {
    const el = $(key);
    if (!el.value || !Number.isInteger(+el.value)) return restore();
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
  for (const id of ['export','export-impact','more-firms','draw-path','likeliest','pin-results']) $(id).addEventListener('click',flushResponseRender,true);
  window.addEventListener('beforeprint',flushResponseRender);
  $('print').onclick = () => {
    flushResponseRender();
    window.print();
  };
  $('share').onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      $('feedback').textContent = 'Scenario link copied.';
    } catch {
      $('feedback').textContent = 'Copy the address from your browser to share this path.';
    }
  };
  const motion=matchMedia('(prefers-reduced-motion:no-preference)');
  function showScore(el,term,index,custom,caseName) {
    const previous=Array.from(el.querySelectorAll('.split-bar div'),f=>parseFloat(f.style.width));
    const {ev,president,senate,house,control} = term;
    const intro = node('strong',control);
    const label = index===1 ? (president==='?'?'Unresolved presidency':president+' president continues') : ev+' D · '+(538-ev)+' R';
    el.replaceChildren(intro);
    el.append(node('span',caseName+' case','paper'));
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
      const was=previous.shift(), now=100*n/total;
      if(motion.matches && was!=null && now>0 && Math.abs(was-now)>.01) {
        fill.animate?.([{transform:'scaleX('+was/now+')'},{transform:'scaleX(1)'}],{duration:380,easing:'cubic-bezier(.22,1,.36,1)'});
      }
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
    if (p.route==='fed') return 'The FOMC votes independently. Election results cannot determine its rate decision.';
    if (p.route==='agency') return 'Presidential action under delegated authority. Check the proclamation and customs guidance before pricing imports.';
    if (president==='?') return 'Resolve the contingent election before assigning an executive agenda. The House votes by state delegation.';
    const d = president==='D';
    const h = d?house:435-house;
    const s = d?senate:100-senate;
    const budget = p.route==='budget';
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
    if (p.calc==='insurance') total=x*Math.min(10000,y/2);
    if (p.calc==='restored') total=x*Math.min(10,y)*3*26;
    if (p.calc==='cap') total=Math.min(15000000,x)-Math.min(x,y);
    if (p.calc==='multiply') total=x*y;
    if (p.calc==='bps') total=x*y/10000;
    $('amount').textContent=total.toLocaleString('en-US',p.calc==='hours'?{maximumFractionDigits:1}:{style:'currency',currency:'USD',maximumFractionDigits:0});
    $('metric').textContent=total<0?'change in gain exposed':metric;
    $('example-note').textContent=note;
  }
  function showPolicyWeights(p,data) {
    const stats=data.control[2], probability=n=>(n*100).toFixed(1)+'%';
    $('policy-weight').textContent=p.route==='fed'?'The rate change is an independent assumption. FOMC decisions do not require congressional approval.':
      p.route==='agency'?'Across the 27 presets, the selected allocation gives Democrats the presidency in '+probability(data.paths.reduce((n,r)=>n+(r.terms[2].president==='D'?r.prob:0),0))+' of 2033 outcomes by weight. The president can act under delegated authority.':
      '2033 across all paths · '+probability(stats.D)+' Democratic trifecta, '+probability(stats.split)+' divided, '+probability(stats.R)+' Republican trifecta. These weights describe control. Passage depends on the proposal.';
  }
  function showPolicy({topic:p,year},terms,data) {
    exposure(p);
    $('paper-policy').textContent=layers[p.layer]+' · '+p.name;
    for (const btn of $('layers').children) btn.setAttribute('aria-pressed',btn.dataset.layer===p.layer);
    for (const [i,btn] of [...$('topics').children].entries()) {
      btn.hidden=topics[i].layer!==p.layer;
      btn.setAttribute('aria-pressed',btn.dataset.policy===p.id);
    }
    const fed=p.route==='fed', executive=p.route==='agency';
    const label=fed?'FOMC decision':executive?'presidential action':'legislation';
    $('proposal-label').textContent='Hypothetical '+label;
    $('enact-label').textContent=fed?'Assume the rate move':executive?'Assume a proclamation':'Assume enactment';
    showPolicyWeights(p,data);
    const [early,,late]=data.periods;
    const out=n=>+n.toFixed(2)+'M';
    const economicNotes={
      venture:'Stress-test exit timing against '+late.gdp.toFixed(1)+'% real growth in 2032. Model the first taxable year and the dates of stock acquisitions separately.',
      ai:'The current path leaves '+out(early.gap)+' workers out of work in 2028 and '+out(late.gap)+' in 2032. Verify placement rates and eligible cohorts before modeling training revenue.',
      energy:'The model assumes '+late.gdp.toFixed(1)+'% real growth in 2032. Compute demand and delivery dates need independent utility evidence.',
      labor:'Under these assumptions '+out(late.working)+' displaced workers return to work by 2032. Check whether their skills and location match the roles the company needs.',
      health:'Modeled unemployment goes from '+early.unemployment.toFixed(1)+'% to '+late.unemployment.toFixed(1)+'%. Check the actual payer mix and eligibility of the patient cohort before adjusting revenue.',
      finance:'Test payment volumes and redemption costs against '+late.pce.toFixed(1)+'% PCE inflation in 2032. Verify the legal status of each product separately.',
      industry:'Test demand at '+late.gdp.toFixed(1)+'% real growth in 2032. Supplier lead times and duty rates determine the cash impact on each order.',
      macro:'By 2032 the scenario implies '+late.unemployment.toFixed(1)+'% unemployment and '+late.pce.toFixed(1)+'% inflation. Enter a separate change in the borrowing benchmark below.'
    };
    if(p.id==='ai-retraining' && +$('y').value>0) {
      const capacity=Math.floor(1000000000 / +$('y').value);
      const coverage=n=>n===0?'no displaced workers still out':(capacity/(n*10000)).toFixed(1)+'% of those still out';
      economicNotes.ai='If every dollar of the proposed $1 billion went to tuition, it could cover '+capacity.toLocaleString('en-US')+' enrollments. That equals '+coverage(early.gap)+' in 2028 and '+coverage(late.gap)+' in 2032. These are separate comparisons with the same two-year budget, before eligibility limits.';
    }
    $('policy-linkage').textContent=economicNotes[p.layer];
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
    const deadline=window.policyDeadlines[p.id];
    for(const option of $('enact').options) option.disabled=!!deadline && Number(option.value)>deadline;
    if(deadline && year>deadline) {year=0;$('enact').value='none';}
    terms.forEach((term,i)=>{
      const period = 2029+2*i;
      const past = year && period>year;
      const expired = period>deadline;
      const kind = term.president==='?'?'tie':term.houseParty===term.president && term.senateParty===term.president?term.president.toLowerCase():'split';
      let text = kind==='tie'?'Neither executive path can be assumed yet.':p[kind];
      if (kind==='split' && !fed && !executive) {
        const opposition = [term.houseParty!==term.president?'House':'',term.senateParty!==term.president?'Senate':''].filter(Boolean);
        text = 'The '+f.partyNames[term.president]+' president needs agreement from the opposition in the '+opposition.join(' and ')+'. '+text;
      }
      if (executive && term.president!=='?') text=p[term.president.toLowerCase()]+' '+(kind==='split'?p.split:'');
      if (year===period) text = (fed?'Assume the FOMC changes rates in ':executive?'Assume the president issues the proclamation in ':'Assume Congress passes the proposal in ')+year+'. '+p.impact;
      if (past) {
        text = 'The assumed '+year+' law carries forward. '+(terms[(year-2029)/2].president!==term.president?'A change in the White House could change implementation. Repeal still needs legislation.':'Monitor implementation, funding and any amendments.');
      }
      if (past && (fed||executive)) text=p.later;
      if (expired) text='The proposed window ends in '+deadline+'. '+p.later;
      if (p.id==='medicare-telehealth' && i===0) text+=' The 2027 expiry leaves a potential gap before this Congress takes office.';
      const article = node('article','');
      const flag = expired?'Window closed':period===year?(fed?'Assumed rate move':executive?'Assumed action':'Assumed enacted'):past?'After adoption':fed?'Rate scenario':executive?'Executive option':'Negotiating case';
      article.append(node('p',period+(i===2?' onward':'–'+(period+1))+' · '+flag,'eyebrow'),node('h3',term.control),node('p',text),node('p',(past&&!executive&&!fed?'For a new amendment · ':'')+route(term,p),'hint'));
      $('stages').append(article);
    });
  }
  $('matrix-intro').textContent = 'Rows set 2028 and columns set 2032. Each cell shows 2033 control and Democratic totals. Weights condition on the selected midterm case. Select a cell to replace both presidential cases.';
  const table = $('matrix');
  const heading = table.createTHead().insertRow();
  for (const text of ['2028 ↓  /  2032 →',...ids.map(id=>f.cases[id].title)]) {
    const th = node('th',text);
    th.scope='col';
    heading.append(th);
  }
  const body = table.createTBody();
  const matrixCells=[];
  for (const start of ids) {
    const row = body.insertRow();
    const title = node('th',f.cases[start].title);
    title.scope='row';
    row.append(title);
    for (const end of ids) {
      const btn = button('',()=>{
        set({...choose.start(start),...choose.end(end)});
        $('start').children[ids.indexOf(start)].focus();
        $('main').scrollIntoView();
      });
      const weight=node('b',''), control=node('strong',''), seats=node('span','');
      btn.append(weight,control,seats);
      btn.dataset.end = '2032 · '+f.cases[end].title;
      row.insertCell().append(btn);
      matrixCells.push({start,end,btn,weight,control,seats});
    }
  }
  let matrixSeatKey, matrixSelection, matrixData;
  function matrix(state,data) {
    const seatKey=JSON.stringify([state.b,state.projected,params.get('s30'),params.get('h30')]);
    const seatsChanged=seatKey!==matrixSeatKey;
    const selection=f.label(state.a)===f.cases[state.a.id].title && !['s32','h32','flip'].some(k=>params.has(k))?state.a.id+'.'+state.c.id:'';
    if (!seatsChanged && data===matrixData && selection===matrixSelection) return;
    const subset=data.paths.filter(r=>r.path[1]===state.b);
    const base=subset.reduce((n,row)=>n+row.prob,0);
    const weighted=base && !params.has('s30') && !params.has('h30');
    for (const cell of matrixCells) {
      const {start,end,btn,weight,control,seats}=cell;
      if (seatsChanged) {
        cell.term=calculate({...state,a:f.preset(start),c:f.preset(end)},true).terms[2];
        control.textContent=cell.term.control;
        seats.textContent=cell.term.ev+' EV · '+cell.term.senate+' Senate · '+cell.term.house+' House';
      }
      if (seatsChanged || data!==matrixData) {
        const joint=subset.find(r=>r.path[0]===start&&r.path[2]===end).prob;
        const share=weighted?(joint/base*100).toFixed(1)+'%':'Unweighted';
        const t=cell.term;
        weight.textContent=share;
        btn.setAttribute('aria-label',f.cases[start].title+' 2028, '+f.cases[end].title+' 2032, '+share+', '+t.control+', '+t.ev+' Democratic electors, '+t.senate+' senators, '+t.house+' representatives');
      }
      if (selection!==matrixSelection) btn.setAttribute('aria-pressed',selection===start+'.'+end);
    }
    matrixSeatKey=seatKey;
    matrixSelection=selection;
    matrixData=data;
  }
  function render(responseOnly=false) {
    const state = read();
    const {a,b,c} = state;
    const {terms,seats,edited,classIII} = calculate(state);
    const custom = [f.label(a)!==f.cases[a.id].title,edited[0]||edited[1],edited[2]||edited[3]||params.has('flip')];
    if (!responseOnly) {
      for (const [key,id] of Object.entries({start:a.id,mid:b,end:c.id})) {
        [...$(key).children].forEach((el,i)=>el.setAttribute('aria-pressed',ids[i]===id));
      }
      terms.forEach((t,i)=>showScore($('score'+(28+i*2)),t,i,custom[i],f.cases[[a.id,b,c.id][i]].title));
      fields.forEach((key,i)=>$(key).value=seats[i]);
      $('carry').textContent = classIII+' Democratic-aligned Class III senators from 2028 stay through both cycles. The 2032 total is '+classIII+' + '+seats[0]+' + '+seats[2]+' = '+terms[2].senate+'.';
      showMap(state,terms[2]);
    }
    const data=odds(params,state,custom,responseOnly);
    if (responseOnly && data===rendered?.data) return;
    if (responseOnly) showPolicyWeights(state.topic,data);
    else showPolicy(state,terms,data);
    const forecast=outlook(params,state,data,terms,custom);
    work(params,state,data,terms,forecast);
    studio(params,state,data,terms,forecast,custom);
    matrix(state,data);
    rendered={state,data,terms,forecast,custom};
  }
  window.addEventListener('popstate',restore);
  restore();
})();
