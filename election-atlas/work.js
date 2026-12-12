'use strict';

window.createWorkPanel = function createWorkPanel({node,set,button,topics,layers}) {
  const $=id=>document.getElementById(id);
  const companies=window.allTechnologies;
  const policy=id=>topics.find(p=>p.id===id);
  const channels=[
    {id:'pay',name:'Wage compression',key:'payLoss',label:'Lower hourly pay',policy:'wage-insurance',cost:'insurance',
      amount:p=>rate(p.cut)+' pay cut across '+people(p.working)+' rehires'+(p.staying?' plus '+rate(p.wageDrag)+' shortfall for '+people(p.staying)+' retained workers':''),
      terms:'Half the hourly wage gap on hours worked, up to $10,000 for a year.'},
    {id:'hours',name:'Underemployment',key:'hoursLoss',label:'Fewer paid hours',policy:'hours-credit',cost:'restored',
      amount:p=>people(p.shortHours)+' involuntary part-time workers',
      terms:'$3 per hour restored for 26 weeks, up to 10 hours a week. Assume full restoration.'},
    {id:'entry',name:'Entry-level hiring',key:'entryLoss',label:'Fewer first jobs',policy:'first-job',cost:'firstJob',
      amount:p=>people(p.missed)+' missing first jobs',
      terms:'$5,000 per missing start converted to a mentored job lasting six months.'}
  ];
  const rate=n=>+n.toFixed(2)+'%';
  const pct=n=>n===null?'unavailable':(100*n).toFixed(1)+'%';
  const people=n=>n===0?'0':n<0.1?Math.round(n*1000000).toLocaleString('en-US'):+n.toFixed(2)+'M';
  const money=n=>n===0?'$0':n<0.001?'<$1M':n<1?'$'+Math.round(n*1000)+'M':'$'+(+n.toFixed(2))+'B';
  const points=n=>(Math.abs(n)<0.00005?'0.00':(n>0?'+':'−')+(Math.abs(n)*100).toFixed(2))+' pp';
  const ends=[0,2];
  const manual=['hours','starts','delay','takeup','retained28','retained32','slower28','slower32','earnings-response'];
  for(const id of manual) $(id).onchange=e=>set({[id==='earnings-response'?'sensitivity':id]:e.target.value||null});
  $('outcome').onchange=e=>set({outcome:e.target.value});
  $('restore-quality').onclick=()=>set(Object.fromEntries([...manual,'sensitivity','quality','cut28','cut32','part28','part32','entry28','entry32'].map(k=>[k,null])));
  $('jobs-only').onclick=()=>set({quality:$('jobs-only').dataset.next});

  // For each of eight runs, reuse the same preset maps to translate case
  // probabilities into wins. A 2032 base can change winner with apportionment.
  function showOdds(data,outcome) {
    const winners=new Map(data.paths.map(r=>[r.path.join('.'),r.terms.map(t=>t.president)]));
    const hit=(row,i)=>outcome==='win'?winners.get(row.path.join('.'))[i]==='D':row.path[i]===outcome;
    function odds(run,i,party) {
      let total=0,match=0;
      for(const r of run.paths) {
        if(party && winners.get(r.path.join('.'))[0]!==party) continue;
        total+=r.prob;
        if(hit(r,i)) match+=r.prob;
      }
      return total?match/total:null;
    }
    const cases=data.comparisons.map(run=>ends.map(i=>odds(run,i)));
    const table=node('table','');
    table.setAttribute('aria-label',$('outcome').selectedOptions[0].text+' sensitivity');
    const head=table.createTHead().insertRow();
    for(const label of ['Probability','2028','2032']) {
      const th=node('th',label);
      th.scope='col';
      head.append(th);
    }
    const body=table.createTBody();
    function add(title,values,format,cls) {
      const row=body.insertRow();
      row.className=cls;
      const th=node('th',title);
      th.scope='row';
      row.append(th);
      for(const n of values) row.insertCell().append(node('span',format(n)));
    }
    const effects=channels.map((_,i)=>{
      const bit=1<<i;
      const other=[1,2,4].filter(n=>n!==bit);
      return [0,1].map(y=>{
        const increment=m=>cases[m|bit][y]-cases[m][y];
        return (2*increment(0)+increment(other[0])+increment(other[1])+2*increment(7^bit))/6;
      });
    });
    add('Employment alone',cases[0],pct,'reference');
    channels.forEach((c,i)=>add(c.label,effects[i],points,'contribution'));
    add('Net change',cases[7].map((p,i)=>p-cases[0][i]),points,'difference');
    add('Current assumptions',cases[7],pct,'computed');
    $('changes-table').replaceChildren(table);
    const name=$('outcome').selectedOptions[0].text;
    $('paper-outcome').textContent=name;
    const after=party=>{
      const a=odds(data.comparisons[0],2,party),b=odds(data,2,party);
      return b===null?'unavailable':pct(a)+' → '+pct(b);
    };
    const result=outcome==='win'?'a Democratic win':'the '+name+' case';
    $('incumbency').textContent='Chance of '+result+' in 2032 if Democrats win in 2028 · '+after('D')+'. If Republicans win in 2028 · '+after('R')+'. The model assumes economic stress hurts the incumbent party.';
  }
  function policyButton(id) {
    const p=policy(id);
    return button(p.name+' →',()=>set({policy:id,x:null,y:null,enact:null},false,'policy'));
  }
  function jump(text,settings) {
    const b=button(text+' →',()=>set({company:null,sector:null,channel:null,find:null,...settings},false,'companies'));
    b.className='link';
    return b;
  }
  function showBridges(data,takeup,topic) {
    const {config,periods}=data;
    const [early,,late]=periods;
    $('gap-note').textContent='Annual earnings shortfall from these three factors · '+money(early.earningsGap)+' in 2028 and '+money(late.earningsGap)+' in 2032. Assume '+config.hours+' fewer hours per week for part-time rehires and a '+config.delay+'-month delay for missing jobs out of '+people(config.starts)+' planned first hires per year. Voter response to lost earnings · '+config.sensitivity+'%.';
    $('bridges').replaceChildren();
    for(const c of channels) {
      const article=node('article','');
      article.append(node('h3',c.name));
      const cost=i=>money(periods[i][c.cost]*takeup/100);
      for(const i of ends) {
        const row=node('div','','loss');
        row.append(node('span',2028+i*2),node('strong',money(periods[i][c.key])),node('span',c.amount(periods[i]),'hint'));
        article.append(row);
      }
      const comparison='Payments by cohort · 2028 '+cost(0)+' / 2032 '+cost(2)+'.';
      article.append(policyButton(c.policy),node('p',c.terms,'hint'),node('p',comparison,'budget'),jump('View companies',{channel:c.id}));
      $('bridges').append(article);
      if(topic.id===c.policy) $('policy-linkage').textContent='At '+takeup+'% participation, using each election’s cohort separately, the proposal would pay '+cost(0)+' using 2028 inputs and '+cost(2)+' using 2032 inputs. '+c.terms+' Actual payments would follow enactment.';
    }
  }

  const keyOf=window.companyKey;
  $('channel').add(new Option('Other policy drivers','policy'));
  for(const c of channels) $('channel').add(new Option(c.name,c.id));
  for(const [id,name] of Object.entries(layers)) $('sector').add(new Option(name,id));
  for(const id of ['channel','sector']) $(id).onchange=e=>set({[id]:e.target.value,company:null});
  $('company-search').oninput=e=>set({find:e.target.value,company:null},true);
  $('clear-companies').onclick=()=>set({find:null,sector:null,channel:null,company:null});
  const list=companies.map(c=>{
    const btn=button(c.company,()=>set({company:keyOf(c)},false,matchMedia('(max-width: 760px)').matches?'investment':null));
    btn.append(node('span',c.tech));
    btn.dataset.company=keyOf(c);
    $('company-list').append(btn);
    return btn;
  });
  $('investment').tabIndex=-1;
  function showCompanies(params,{topic,year},data,terms,forecast) {
    const related=companies.filter(c=>c.policy===topic.id);
    $('company-jump').replaceChildren(...related.map(c=>jump('Explore '+c.company,{company:keyOf(c)})));
    const query=params.get('find')||'';
    $('company-search').value=query;
    $('channel').value=(params.get('channel')==='policy'||channels.some(c=>c.id===params.get('channel')))?params.get('channel'):'';
    $('sector').value=Object.hasOwn(layers,params.get('sector'))?params.get('sector'):'';
    const matching=companies.filter((c,i)=>{
      const match=(!$('channel').value||c.channel===$('channel').value) &&
        (!$('sector').value||c.layer===$('sector').value) &&
        [c.company,c.tech,c.product,policy(c.policy).name,c.evidence].join(' ').toLowerCase().includes(query.trim().toLowerCase());
      list[i].hidden=!match;
      return match;
    });
    const c=matching.find(c=>keyOf(c)===params.get('company'))||matching.find(c=>c.policy===topic.id)||matching[0];
    const view=$('investment');
    const count=matching.length+' of '+companies.length+' companies'+(c?' · '+c.company:'');
    if($('company-count').textContent!==count) $('company-count').textContent=count;
    list.forEach(b=>b.setAttribute('aria-pressed',!!c&&b.dataset.company===keyOf(c)));
    if(!c) {
      view.replaceChildren(node('h3','No matching companies'),node('p','Try one filter at a time or choose Show all.'));
      return;
    }
    const chosen=list[companies.indexOf(c)];
    const parent=$('company-list');
    // Defer geometry reads until the list and the profile have both been updated.
    if(parent.dataset.choice!==chosen.dataset.company) {
      parent.dataset.choice=chosen.dataset.company;
      requestAnimationFrame(()=>{
        if(chosen.hidden || parent.dataset.choice!==chosen.dataset.company) return;
        const item=chosen.getBoundingClientRect(),box=parent.getBoundingClientRect();
        if(item.bottom>box.bottom||item.top<box.top) parent.scrollTop+=item.top-box.top;
      });
    }
    const channel=channels.find(k=>k.id===c.channel);
    const source=node('a',c.product+' ↗');
    source.href=c.url;
    const scale=node('div','','reach');
    ends.forEach(i=>{
      const period=data.periods[i];
      const box=node('div','');
      const decision=forecast.policies[c.policy].rows[i].all;
      const label=channel?channel.name:'First adoption in term';
      const measure=channel?channel.amount(period):(decision.fresh*100).toFixed(1)+'% across all paths';
      box.append(node('span',2028+i*2+' · '+label,'hint'),node('strong',measure));
      scale.append(box);
    });
    const action=policyButton(c.policy);
    if(topic.id===c.policy) action.onclick=()=>set({},false,'policy');
    const p=policy(c.policy);
    const adopted=topic.id===c.policy && $('enact').value!=='none';
    const kind=window.atlasAdoption.eventType(p);
    const context=kind+(adopted?' assumed in '+year:' scenario')+' · '+p.action;
    const govt=node('details','','company-terms');
    govt.append(node('summary','How the selected election path could change this policy'));
    for(const i of ends) {
      const term=terms[i],start=2029+2*i;
      const divided=term.president!==term.houseParty || term.president!==term.senateParty;
      let agenda=term.president==='?'?'The presidency remains unresolved.':p[divided?'split':term.president.toLowerCase()];
      if(p.route==='fed') agenda='The FOMC acts independently. The model uses inflation and unemployment to estimate the chance of this rate increase.';
      if(p.route==='agency' && term.president!=='?') agenda=p[term.president.toLowerCase()]+(divided?' '+p.split:'');
      if(adopted && start>=year) agenda=start===year?p.impact:p.later;
      else if(start>window.policyDeadlines[p.id]) agenda='The proposed window has closed. '+p.later;
      govt.append(node('strong',start+' · '+term.control),node('p',agenda));
    }
    const status=node('p',context,'hypothesis');
    const compare=button('Model sales impact ↑',()=>set({firm:keyOf(c),focus:c.policy},false,'sales-impact'));
    compare.className='link';
    view.replaceChildren(node('p',layers[c.layer]+' / '+c.tech,'eyebrow'),node('h3',c.company),source,node('p',c.evidence),scale,
      node('p',channel?'U.S. scenario totals. Company exposure depends on its own customers and contracts.':'Estimates average the election paths. The selected path below illustrates one government.','hint'),action,compare,status,govt,
      node('h4','How demand could change'),node('p',c.transmission),node('h4','What could break the case'),node('p',c.risk),node('h4','What to measure'),node('p',c.test));
  }
  const render=(params,state,data,terms,forecast)=>{
    const {quality,blended,preset}=data.config;
    const economy=blended?'Weighted mix':window.atlasEconomy.presets[preset].name;
    $('work-economy').textContent=economy+' · change outlook ↑';
    for(const id of manual.slice(0,3)) $(id).value=data.config[id];
    $('takeup').value=data.config.takeup;
    $('earnings-response').value=data.config.sensitivity;
    for(const k of ['retained','slower']) data.config[k].forEach((n,i)=>{
      const input=$(k+(i?32:28));
      input.value=n;
      input.disabled=!(quality&1);
    });
    $('outcome').value=window.atlasEconomy.ids.includes(params.get('outcome'))?params.get('outcome'):'win';
    $('quality-note').textContent='Pay and involuntary part-time rates cover rehires. First jobs cover new entrants. '+(blended?'These are blended rates. Editing one applies it to all four economies.':'Uncheck any factor to remove it while keeping your inputs.');
    $('jobs-only').dataset.next=quality?'0':'7';
    $('jobs-only').textContent=quality?'Use employment alone':'Include all three factors';
    showOdds(data,$('outcome').value);
    showBridges(data,+$('takeup').value,state.topic);
    showCompanies(params,state,data,terms,forecast);
  };
  render.companies=showCompanies;
  return render;
};
