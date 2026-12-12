'use strict';

window.createPolicyOutlook = function createPolicyOutlook({node,set,button,topics,layers}) {
  const $=id=>document.getElementById(id);
  const A=window.atlasAdoption;
  const names={all:'All paths',bear:'Bear',base:'Base',bull:'Bull',path:'Selected election path'};
  const pretty=group=>names[group]||group.split('.').map((g,i)=>[2028,2032][i]+' '+names[g]).join(' / ');
  const fmt=v=>v==null?'—':v>0&&v<0.0005?'<0.1%':(100*v).toFixed(1)+'%';
  const signed=v=>v==null?'—':(v<0?'−':v>0?'+':'')+(v&&Math.abs(v)<0.00005?'<0.01%':(100*Math.abs(v)).toFixed(2)+'%');
  const money=(n,m)=>n==null?'—':(n<0?'−':n>0?'+':'')+'$'+Math.round(Math.abs(n*m*1e6)).toLocaleString('en-US');
  const termName=i=>(A.years[i]+1)+'–'+String(A.years[i]+2).slice(2);
  const columns=[0,2].flatMap(i=>A.cases.map(group=>({i,group,label:A.years[i]+' '+names[group]})));
  const modelLabel=(p,r,i,s)=>!r?'—':s!=='by'&&A.closed(p,i)?'Closed':fmt(r[s]);
  const interval=(s,i)=>s==='by'?'By the end of '+(A.years[i]+2):s==='open'?'If still open in '+termName(i):'First adoption in '+termName(i);
  const showFirm=(c,section='sales-impact')=>set({firm:window.companyKey(c),focus:c.policy},false,section);
  const showPolicy=id=>set({focus:id,firm:null},false,'decision');
  const variables=[['exposed','share-'],['reach','reach-'],['move','move-']];
  for(const pair of A.pairs) $('forecast-case').add(new Option(pretty(pair),pair));
  for(const [id,key] of [['horizon','horizon'],['forecast-case','case'],['scope','scope'],['sales','sales']]) {
    $(id).onchange=e=>set({[key]:e.target.value||null});
  }
  $('include-actions').onchange=e=>set({actions:e.target.checked?'all':null});
  let current,company,expanded=false;
  for(const [id,prefix] of variables) $(id).onchange=e=>set({[prefix+company.key]:e.target.value||null});
  $('restore-impact').onclick=()=>set(Object.fromEntries(variables.map(([,prefix])=>[prefix+company.key,null])));
  $('odds-factor').onchange=e=>set({['odds-'+company.c.policy]:e.target.value||null});
  $('restore-odds').onclick=()=>set(Object.fromEntries(topics.map(p=>['odds-'+p.id,null])));
  $('more-firms').onclick=()=>{
    expanded=!expanded;
    rankings(current);
    if(!expanded) $('adoption').scrollIntoView();
  };
  $('impact-profile').onclick=()=>set({company:company.key,find:null,sector:null,channel:null},false,'companies');
  $('impact-odds').onclick=()=>showFirm(company.c,'decision');
  $('decision-link').onclick=()=>set({policy:company.c.policy,x:null,y:null,enact:null},false,'policy');

  const toggle=$('toggle-forecast');
  function editForecast(open) {
    toggle.setAttribute('aria-expanded',open);
    toggle.querySelector('span').textContent=open?'Close settings':'Edit forecast';
  }
  toggle.onclick=()=>editForecast(toggle.getAttribute('aria-expanded')!=='true');
  $('change-horizon').onclick=()=>editForecast(true);
  const shortcuts=[];
  for(const pair of ['bear.bear','bear.bull','bull.bear','bull.bull']) {
    const b=button(pair.split('.').map(id=>names[id]).join(' → '),()=>set({case:pair,horizon:2032}));
    b.setAttribute('aria-label',pretty(pair)+', rank after 2032');
    $('quick-cases').append(b);
    shortcuts.push({pair,b});
  }
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  const barWidths=new Map();
  let pinned;
  function clearView() {
    editForecast(false);
    pinned=null;
    $('pin-results').setAttribute('aria-pressed','false');
    $('pin-results').querySelector('span').textContent='Pin results';
    $('comparison-note').textContent='';
    $('proposal-filter').value='';
    $('proposal-order').value='source';
    expanded=false;
  }
  $('reset-path').addEventListener('click',clearView,true);
  $('pin-results').onclick=()=>{
    pinned=pinned?null:new Map(current.firms.filter(f=>current.includeActions||A.eventType(f.model.p)==='Legislation').map(f=>[f.key,f.expected]));
    $('pin-results').setAttribute('aria-pressed',!!pinned);
    $('pin-results').querySelector('span').textContent=pinned?'Unpin':'Pin results';
    $('comparison-note').textContent=pinned?'Pinned in this tab · '+current.label+'. Changes appear in percentage points (pp).':'';
    rankings(current);
  };

  function leaders(model,firms) {
    const table=node('table','');
    const header=table.createTHead().insertRow();
    for(const col of ['D case','Largest gain','Largest loss']) {
      const th=node('th',col);
      th.scope='col';
      header.append(th);
    }
    const body=table.createTBody();
    for(const {i,group,label} of columns) {
      const row=body.insertRow();
      const th=node('th','');
      th.scope='row';
      const go=button(label,()=>set({case:group,horizon:A.years[i]},false,'adoption'));
      go.setAttribute('aria-pressed',i===model.term && group===model.group);
      th.append(go);
      row.append(th);
      const ranked=[];
      for(const f of firms) {
        const chance=f.model.rows[i][group]?.[model.scope];
        if(chance!=null) ranked.push({f,value:chance*f.ifAdopted});
      }
      ranked.sort((a,b)=>b.value-a.value);
      for(const direction of [1,-1]) {
        const td=row.insertCell();
        const pick=direction>0?ranked[0]:ranked.at(-1);
        if(!pick || pick.value*direction<=0) {td.textContent='—';continue;}
        const {f,value}=pick;
        const open=button(f.c.company+' '+signed(value),()=>set({case:group,horizon:A.years[i],firm:f.key,focus:f.c.policy},false,'sales-impact'));
        open.append(node('small',f.model.p.name));
        td.append(open);
      }
    }
    $('leader-cases').replaceChildren(table);
  }

  function delta(f) {
    const prior=pinned.get(f.key);
    if(f.expected==null || prior==null) return 'No comparison';
    const difference=(f.expected-prior)*100;
    return Math.abs(difference)<.005?'≈ 0 pp':(difference>0?'+':'−')+Math.abs(difference).toFixed(2)+' pp';
  }

  function rankings(model) {
    const {revenue,includeActions}=model;
    const firms=model.firms.filter(f=>includeActions||A.eventType(f.model.p)==='Legislation');
    for(const {pair,b} of shortcuts) b.setAttribute('aria-pressed',model.group===pair && model.term===2);
    $('include-actions').checked=includeActions;
    leaders(model,firms);
    const max=Math.max(...firms.map(f=>Math.abs(f.expected)),0.00001);
    const positive=firms.filter(f=>f.expected>0);
    const negative=firms.filter(f=>f.expected<0).reverse();
    const inactive=firms.filter(f=>f.expected===0);
    const unknown=firms.filter(f=>f.expected==null);
    for(const [id,rows] of [['upside',positive],['downside',negative]]) {
      const box=$(id);
      box.replaceChildren();
      for(const f of rows.slice(0,expanded?rows.length:4)) {
        const b=button('',()=>showFirm(f.c));
        b.dataset.firm=f.key;
        b.setAttribute('aria-pressed',company.key===f.key);
        const name=node('span',f.c.company);
        name.append(node('small',f.c.tech+(A.eventType(f.model.p)==='Legislation'?'':' · '+A.eventType(f.model.p))));
        const value=node('strong',signed(f.expected));
        value.append(node('small',money(f.expected,revenue)));
        const line=node('i','');
        if(pinned) value.append(node('small',delta(f),'delta'));
        const width=100*Math.abs(f.expected)/max;
        const previous=barWidths.get(f.key);
        line.style.width=width+'%';
        barWidths.set(f.key,width);
        line.setAttribute('aria-hidden','true');
        b.append(name,value,line);
        box.append(b);
        if(motion.matches && previous!=null && Math.abs(width-previous)>.1) {
          line.animate?.([{transform:'scaleX('+previous/width+')'},{transform:'scaleX(1)'}],{duration:370,easing:'cubic-bezier(.22,1,.36,1)'});
        }
      }
      if(!rows.length) box.append(node('p','No measurable effect in this direction.','hint'));
    }
    $('rank-count').textContent=positive.length+' positive · '+negative.length+' negative · '+inactive.length+' zero · '+unknown.length+' unavailable';
    $('more-firms').setAttribute('aria-expanded',expanded);
    $('more-firms').textContent=expanded?'Show top four each':'Show all '+firms.length+' companies';
    $('inactive-firms').replaceChildren();
    if(expanded) {
      for(const f of [...inactive,...unknown]) $('inactive-firms').append(button(f.c.company+' · '+signed(f.expected)+(pinned?' · '+delta(f):''),()=>showFirm(f.c)));
    }
  }

  function impact(model,f) {
    $('impact-title').textContent=f.c.company+' · '+f.model.p.name;
    const other=A.eventType(f.model.p)!=='Legislation'&&!model.includeActions;
    $('impact-tech').textContent=layers[f.c.layer]+' / '+f.c.tech+(other?' · Outside the legislative ranking':'');
    $('impact-mechanism').textContent=f.c.transmission;
    $('impact-risk').textContent='What could change the result · '+f.c.risk;
    $('impact-test').textContent='Diligence · '+f.c.test;
    $('exposed').value=f.exposed;
    $('reach').value=f.pass;
    $('move').value=f.shock;
    const {term,group,scope,revenue}=model;
    const result=f.model.prob;
    $('impact-math').textContent=interval(scope,term)+' · '+pretty(group)+'. Expected effect if adopted, allowing for the chance of no response · '+money(f.ifAdopted,revenue)+'.';
    $('impact-total').textContent=result==null?(A.closed(f.model.p,term)?'The proposal window has closed.':'No estimate for this case.'):fmt(result)+' decision chance · '+money(f.expected,revenue)+' ('+signed(f.expected)+')';
    const scenarios=node('table','');
    scenarios.setAttribute('aria-label','Expected percentage change in sales by election case for '+f.c.company);
    const header=scenarios.createTHead().insertRow();
    for(const title of ['Sales effect','Bear','Base','Bull','All']) {
      const cell=node('th',title);
      cell.scope='col';
      header.append(cell);
    }
    const body=scenarios.createTBody();
    for(const i of [0,2]) {
      const row=body.insertRow();
      const th=node('th',A.years[i]);
      th.scope='row';
      row.append(th);
      for(const g of [...A.cases,'all']) {
        const stats=f.model.rows[i][g];
        row.insertCell().textContent=stats?.[scope]==null?'—':signed(stats[scope]*f.ifAdopted);
      }
    }
    $('impact-cases').replaceChildren(scenarios);
  }

  const table=node('table','');
  table.setAttribute('aria-label','Proposal adoption probabilities');
  const header=table.createTHead().insertRow();
  const cols=['Proposal',...columns.map(c=>c.label),'Focus'];
  for(const title of cols) {
    const th=node('th',title);
    th.scope='col';
    header.append(th);
  }
  const tbody=table.createTBody();
  const rows=topics.map(p=>{
    const row=tbody.insertRow();
    const th=node('th','');
    th.scope='row';
    const title=button(p.name,()=>showPolicy(p.id));
    title.dataset.proposal=p.id;
    if(p.route==='fed'||p.route==='agency') title.append(node('small',A.eventType(p)));
    th.append(title);
    row.append(th);
    const cells=cols.slice(1).map(col=>{
      const td=row.insertCell();
      td.dataset.label=col;
      return td;
    });
    return {p,title,cells,row};
  });
  $('adoption-table').append(table);

  const filter=$('proposal-filter'), order=$('proposal-order');
  function arrangeProposals() {
    const query=filter.value.trim().toLowerCase();
    const sorted=order.value==='source'?rows:rows.slice().sort((a,b)=>b[order.value]-a[order.value]);
    let count=0;
    sorted.forEach(({row,keywords},i)=>{
      row.hidden=!keywords.includes(query);
      if(!row.hidden) count++;
      if(tbody.rows[i]!==row) tbody.insertBefore(row,tbody.rows[i]);
    });
    const label=count?count+' of '+rows.length:'No matching proposals';
    if($('proposal-total').textContent!==label) $('proposal-total').textContent=label;
    $('adoption-table').hidden=!count;
  }
  filter.oninput=order.onchange=()=>{
    arrangeProposals();
    $('adoption-table').scrollTop=0;
  };
  $('clear-proposal').onclick=()=>{
    filter.value='';
    order.value='source';
    arrangeProposals();
    $('adoption-table').scrollTop=0;
    filter.focus();
  };

  function compare(model,f) {
    const {term,group,scope}=model;
    order.querySelector('[value=swing]').textContent='Largest bear to bull gap in '+A.years[term];
    const tag=interval(scope,term)+' · '+pretty(group);
    $('adoption-caption').textContent=(scope==='by'?'Cumulative adoption by 2030 and 2034.':scope==='open'?'Adoption in 2029–30 and 2033–34 if still open at the start of each term.':'First adoption in 2029–30 and 2033–34.')+' Focus column · '+tag+'.';
    for(const entry of rows) {
      const {p,title,cells}=entry;
      const stats=model.policies[p.id];
      const values=stats.rows[term];
      const bear=values.bear?.[scope],bull=values.bull?.[scope];
      entry.likelihood=values[group]?.[scope]??-1;
      entry.swing=bear==null||bull==null?-1:Math.abs(bear-bull);
      entry.keywords??=[p.name,p.action,layers[p.layer],...model.firms.filter(t=>t.c.policy===p.id).flatMap(t=>[t.c.company,t.c.tech,layers[t.c.layer]])].join(' ').toLowerCase();
      title.setAttribute('aria-pressed',p.id===f.c.policy);
      title.title=p.action;
      [...columns,{i:term,group}].forEach(({i,group:g},index)=>{
        const v=stats.rows[i][g];
        const cell=cells[index];
        cell.textContent=modelLabel(p,v,i,scope);
        cell.style.setProperty('--chance',((v?.[scope]||0)*100)+'%');
        cell.classList.toggle('muted-cell',!v||(!v[scope]&&A.closed(p,i)));
      });
    }
    arrangeProposals();
    const {p,rows:grid,factor,result}=f.model;
    const priors=window.policyJudgments[p.id];
    $('decision-name').textContent=p.name;
    $('decision-action').textContent=A.eventType(p)+' · '+p.action;
    $('decision-reason').textContent=priors[5];
    const text=p.route==='fed'?'Reference case · '+priors[0]+'%':p.route==='agency'?'D president '+priors[0]+'% / R president '+priors[3]+'%':
      'D unified '+priors[0]+'% / D divided '+priors[1]+'% / R divided '+priors[2]+'% / R unified '+priors[3]+'%';
    const signal=A.signals[priors[4]];
    $('decision-priors').textContent='Starting chances if still open · '+text+'. '+(signal?'Economic adjustment · '+signal[0]+'.':'')+
      (window.policyDeadlines[p.id]?' Window closes in '+window.policyDeadlines[p.id]+'.':'');
    $('odds-factor').value=factor;
    $('decision-stats').textContent=tag+'. '+(!result?'No estimate.':fmt(result.before)+' earlier + '+fmt(result.fresh)+' in term = '+fmt(result.by)+' by term end. '+(result.open===null?'No open opportunity.':'Chance in term if still open · '+fmt(result.open)+'.'));
    $('decision-firms').replaceChildren(...model.firms.filter(t=>t.c.policy===p.id).map(t=>button(t.c.company+' '+signed(t.expected)+' ↑',()=>showFirm(t.c))));
    $('pair-note').textContent=interval(scope,term)+'. Select a pair to rerank companies. Midterms follow their conditional weights.';
    const pair=$('pair-grid');
    pair.replaceChildren(node('span','D case'),...A.cases.map(c=>node('span',names[c])));
    for(const a of A.cases) {
      pair.append(node('span',names[a]));
      for(const b of A.cases) {
        const key=a+'.'+b;
        const v=grid[term][key];
        const label=modelLabel(p,v,term,scope);
        const btn=button(label,()=>set({case:key},false,'adoption'));
        btn.disabled=!v;
        btn.setAttribute('aria-label',pretty(key)+' · '+label);
        btn.setAttribute('aria-pressed',key===group);
        btn.dataset.pair=key;
        pair.append(btn);
      }
    }
  }

  $('export-impact').onclick=()=>{
    const {firms,revenue,scope}=current;
    const lines=[['company','technology','layer','product_url','event_type','policy','action','election','democratic_case',
      'adopted_earlier','first_in_term','if_still_open','adopted_by_end','odds_factor_pct','us_sales_m',
      'exposed_pct','transmission_pct','exposed_change_pct','timing','expected_sales_delta_usd','expected_sales_delta_fraction','risk','diligence','scenario_url']];
    for(const f of firms) for(const [i,year] of A.years.entries()) for(const g of [...A.groups,...A.pairs]) {
      const v=f.model.rows[i][g];
      const {c,model}=f;
      const effect=v?.[scope]==null?null:f.ifAdopted*v[scope];
      lines.push([c.company,c.tech,layers[c.layer],c.url,A.eventType(model.p),model.p.name,model.p.action,year,pretty(g),
        v?.before,v?.fresh,v?.open,v?.by,model.factor,revenue,f.exposed,f.pass,f.shock,scope,
        effect==null?null:Math.round(effect*revenue*1e6),effect,c.risk,c.test,location.href]);
    }
    const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"';
    const file=new Blob([lines.map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(file);
    a.download='atlas-policy-and-company-scenarios.csv';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  };

  return (params,state,data,terms,custom)=>{
    const model=current=A.evaluate(params,data,state,terms,custom);
    const {term,group,scope,revenue,firms,policies}=model;
    const id=params.get('focus')||state.topic.id;
    const selected=params.get('firm')||(!params.has('focus')&&params.get('company'));
    company=firms.find(f=>f.key===selected)||firms.find(f=>f.c.policy===id)||firms[0];
    $('horizon').value=A.years[term];
    $('forecast-case').value=group;
    $('scope').value=scope;
    $('sales').value=revenue;
    const outlook=data.config.blended?'Weighted economy':window.atlasEconomy.presets[data.config.preset].name;
    const caveat=group==='path'&&model.manual?' Manual path uses the original economic weights.':'';
    const reference=group==='path'?' · '+terms.map(t=>t.control).join(' / '):'';
    model.label=outlook+' · '+interval(scope,term)+' · '+pretty(group)+reference;
    $('forecast-note').textContent=model.label+' · $'+revenue+'M sales · '+(model.includeActions?'All decisions':'Legislation only')+'. Illustrative scenarios.'+caveat;
    rankings(model);
    impact(model,company);
    compare(model,company);
    const p=state.topic;
    const path=policies[p.id].rows.map((r,i)=>termName(i)+' · '+modelLabel(p,r.path,i,'fresh'));
    $('path-adoption').textContent='Selected path, first decision before any override · '+path.join(' / ')+'.';
    $('policy-inspect').onclick=()=>showPolicy(p.id);
    return model;
  };
};
