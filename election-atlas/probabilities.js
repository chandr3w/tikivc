'use strict';

window.createOddsPanel = function createOddsPanel({set,choose,calculate,node,button}) {
  const $ = id=>document.getElementById(id);
  const E=window.atlasEconomy;
  const {ids,years,fields,weights,presets} = E;
  const cases=ids.map(k=>window.atlasFederal.cases[k].title);
  const pct=(p,digits=1)=>p>0 && p<0.0005?'<0.1%':(p*100).toFixed(digits)+'%';
  const millions=n=>n===0?'0':n<0.01?Math.round(n*1000)+'k':n.toLocaleString('en-US',{maximumFractionDigits:2})+'M';
  const num=(name,label,min,max,step)=>{
    const field=document.createElement('input');
    Object.assign(field,{type:'number',min,max,id:name,step});
    field.setAttribute('aria-label',label);
    return field;
  };
  const presetButtons=[];
  const keys=[];
  let current;
  function selectEconomy(id) {
    set({economy:id,...Object.fromEntries(keys.map(key=>[key,null]))});
  }
  for(const [id,p] of Object.entries(presets)) {
    const b=button(p.name,()=>selectEconomy(id));
    b.dataset.economy=id;
    $('economies').append(b);
    presetButtons.push(b);
  }
  for(const [key,label,lo,hi,step] of fields) {
    const row=node('div','','input-row');
    row.append(node('span',label));
    for (const year of [28,32]) {
      const name=key+year;
      keys.push(name);
      const field=num(name,label+' in 20'+year,lo,hi,step);
      field.onchange=()=>{
        const v=field.value;
        const changes={[name]:v||null};
        if (key==='lost' && year===28 && +v>+$('lost32').value) changes.lost32=v;
        if (key==='lost' && year===32 && +v<+$('lost28').value) changes.lost32=$('lost28').value;
        set(changes);
      };
      row.append(field);
    }
    const bit={cut:1,part:2,entry:4}[key];
    if(bit) {
      const toggle=document.createElement('input');
      toggle.type='checkbox';
      toggle.id='use-'+key;
      toggle.onchange=()=>set({quality:current.config.quality^bit});
      const title=node('label','');
      title.append(toggle,row.firstChild);
      row.prepend(title);
    }
    $(bit?'quality-inputs':'assumptions').append(row);
  }
  $('restore-economy').onclick=()=>selectEconomy(current.config.preset);
  $('blend').onclick=()=>selectEconomy(current.config.blended?'transition':'mix');
  function showMix() {
    const inputs=[...$('mix-fields').querySelectorAll('input')];
    const values=inputs.map(input=>Math.max(0,Math.min(100,Math.round(+input.value))));
    const sum=values.reduce((a,b)=>a+b,0);
    $('normalized').textContent=sum?'Shares · '+values.map(n=>pct(n/sum)).join(' / '):'Set at least one weight above zero.';
    $('apply-mix').disabled=!sum;
    return values;
  }
  Object.values(presets).forEach((p,i)=>{
    const label=node('label',p.name);
    const field=num('mix'+i,p.name+' relative weight',0,100,1);
    field.oninput=showMix;
    label.append(field);
    $('mix-fields').append(label);
  });
  $('apply-mix').onclick=()=>{
    const mix=Object.fromEntries(showMix().map((v,i)=>['mix'+i,v]));
    const reset=current.config.blended?{}:Object.fromEntries(keys.map(key=>[key,null]));
    set({...mix,economy:'mix',...reset});
    $('economy').scrollIntoView();
    $('blend').focus({preventScroll:true});
  };
  $('response').oninput=event=>set({response:event.target.value},true);
  function fillPriors(rowWeights,search) {
    $('seeking').value=search;
    for(let i=0;i<3;i++) for(let j=0;j<3;j++) $('w'+i+j).value=rowWeights[i][j];
  }
  function showMethods(e) {
    e.preventDefault();
    fillPriors(current.config.priors,current.config.seeking);
    $('method').showModal();
    $('method').scrollTop=0;
    if(e.currentTarget.id==='tune') $('w00').focus();
  }
  document.querySelectorAll('.methods-link,#tune').forEach(b=>b.onclick=showMethods);
  $('method').addEventListener('click',e=>{
    if(e.target!==$('method')) return;
    const box=e.target.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) e.target.close();
  });
  $('priors').append(node('span','Year'),...cases.map(name=>node('span',name)));
  for (let i=0;i<3;i++) {
    $('priors').append(node('span',years[i]));
    for (let j=0;j<3;j++) $('priors').append(num('w'+i+j,years[i]+' '+cases[j]+' weight',0,100,1));
  }
  $('reset-priors').onclick=()=>fillPriors(weights,75);
  $('apply-settings').onclick=()=>{
    const settings={seeking:$('seeking').value||null};
    for(let i=0;i<3;i++) for(let j=0;j<3;j++) {
      const key='w'+i+j;
      settings[key]=$(key).value||null;
    }
    set(settings);
    $('method').close();
  };
  function bar(fraction,cls) {
    const el=node('span','',cls);
    el.style.width=Math.min(100,fraction*100)+'%';
    el.setAttribute('aria-hidden','true');
    return el;
  }
  function labor({periods,totals,counterfactual,paths}) {
    const peak=Math.max(periods[2].lost,0.01);
    $('workforce').replaceChildren();
    for (const i of [0,2]) {
      const {working,gap,lost,unemployment}=periods[i];
      const row=node('div','','labor-row');
      const track=node('div','','worker-track');
      track.append(bar(working/peak,'working'),bar(gap/peak,'gap'));
      const scale=node('div','','worker-scale');
      scale.append(node('span',millions(lost)+' displaced · '+millions(working)+' back at work'),
        node('span',unemployment.toFixed(1)+'% unemployment'));
      const chart=node('div','','worker-chart');
      chart.append(track,scale);
      const value=node('div','','worker-number');
      value.append(node('strong',millions(gap)),node('span','still out'));
      row.append(node('span',years[i],'year'),chart,value);
      $('workforce').append(row);
    }
    const effect=100*(totals[0][2]-counterfactual.totals[0][2]);
    const delta=Math.abs(effect)<0.05?'moves the 2028 Democratic bull case by less than 0.1 point':
      (effect>0?'raises':'lowers')+' the 2028 Democratic bull case by '+Math.abs(effect).toFixed(1)+' percentage points';
    function bullGiven(democrat) {
      const base=paths.filter(r=>(r.path[0]!=='bear')===democrat);
      const sum=base.reduce((n,r)=>n+r.prob,0);
      if (!sum) return null;
      return pct(base.reduce((n,r)=>n+(r.path[2]==='bull'?r.prob:0),0)/sum);
    }
    const dem=bullGiven(true), rep=bullGiven(false);
    const later=dem&&rep?'The 2032 bull probability is '+dem+' if Democrats win in 2028 and '+rep+' if Republicans win.':'Your starting weights exclude one party from the 2028 presidency.';
    $('labor-effect').textContent='At fixed growth and inflation, the modeled AI labor shock '+delta+'. '+later;
    $('live-scores').textContent='Economic stress before party signs or persistence, 2028 / 2030 / 2032 · '+periods.map(p=>p.pressure.toFixed(3)).join(' / ')+'.';
  }
  $('odds').append(node('span','Election'),...cases.map(n=>node('span',n)));
  for (const [i,year] of years.entries()) {
    $('odds').append(node('span',year,'year'));
    for(const [j,id] of ids.entries()) {
      const b=button('',()=>set(choose[['start','mid','end'][i]](id)));
      b.id='prob'+i+j;
      $('odds').append(b);
    }
  }
  function probabilityTable(data,selection,custom) {
    const active=selection.join('.');
    const path=data.paths.find(row=>row.path.join('.')===active);
    const edited=custom.some(Boolean);
    data.totals.forEach((row,i)=>row.forEach((p,j)=>{
      const b=$('prob'+i+j);
      b.setAttribute('aria-pressed',selection[i]===ids[j]&&!custom[i]);
      b.setAttribute('aria-label',years[i]+' '+cases[j]+' '+pct(p)+'. Select this case');
      b.replaceChildren(node('span',pct(p)),bar(p,'prob-fill'));
    }));
    $('path-weight').textContent=edited?'Custom path · unweighted':pct(path.prob,2)+' joint probability';
    $('path-factors').textContent=edited?'Manual seat or map edits fall outside the 27 presets. Choose the presets again to restore a path probability.':!path.prob?'The starting weights exclude this path. Edit the weights in Methods to include it.':
      '2028 × 2030 given 2028 × 2032 given both  ·  '+path.conditional.map(n=>pct(n)).join(' × ')+'. Rounded for display.';
    return edited?'':active;
  }
  function cellTable(labels,rows) {
    const t=document.createElement('table');
    const h=t.createTHead().insertRow();
    labels.forEach(label=>{const th=node('th',label);th.scope='col';h.append(th);});
    const body=t.createTBody();
    for(const row of rows) {
      const tr=body.insertRow();
      row.forEach((v,i)=>{
        const el=document.createElement(i?'td':'th');
        if(!i) el.scope='row';
        el.dataset.label=labels[i];
        el.append(v);
        tr.append(el);
      });
    }
    return t;
  }
  function comparison(data) {
    const rows=[{...data,name:'Current inputs'},...data.alternatives,{...data.blended,name:'Weighted mix'},{...data.counterfactual,name:'No AI labor shock'}].map(item=>[
      item.name,...[0,2].flatMap(i=>[millions(item.periods[i].gap),pct(item.totals[i][0]),pct(item.totals[i][1]),pct(item.totals[i][2])])
    ]);
    $('econ-comparison').replaceChildren(cellTable(['Economy','2028 out','Bear ’28','Base ’28','Bull ’28','2032 out','Bear ’32','Base ’32','Bull ’32'],rows));
  }
  function resultFor(row,projected) {
    const [a,b,c]=row.path;
    return calculate({a:window.atlasFederal.preset(a),b,c:window.atlasFederal.preset(c),projected},'all').terms;
  }
  function loadPath(row) {
    const [a,b,c]=row.path;
    set({...choose.start(a),...choose.mid(b),...choose.end(c)});
    $('elections').scrollIntoView();
    $('start').children[ids.indexOf(a)].focus({preventScroll:true});
  }
  function renderPaths(data,projected,active) {
    const totals=years.map(()=>({D:0,R:0,split:0,sixty:0}));
    const rows=data.paths.map(row=>{
      row.terms=resultFor(row,projected);
      row.terms.forEach((t,i)=>{
        const unified=t.president===t.houseParty&&t.houseParty===t.senateParty;
        totals[i][unified?t.president:'split']+=row.prob;
        if(unified && t.president==='D' && t.senate>=60) totals[i].sixty+=row.prob;
      });
      return row;
    });
    data.control=totals;
    const controls=cellTable(['Term starts','D trifecta','Divided','R trifecta','D trifecta with 60+ senators'],
      totals.map((t,i)=>[String(years[i]+1),pct(t.D),pct(t.split),pct(t.R),pct(t.sixty)]));
    $('control-summary').replaceChildren(controls);
    const list=cellTable(['2028 / 2030 / 2032','Joint weight','2029','2031','2033','2033 D seats'], rows.map(row=>{
      const label=row.path.map(id=>window.atlasFederal.cases[id].title).join(' / ');
      const b=button(label,()=>loadPath(row));
      b.setAttribute('aria-pressed',row.path.join('.')===active);
      const last=row.terms[2];
      return [b,pct(row.prob,2),...row.terms.map(t=>t.control.replace('Democratic','D').replace('Republican','R').replace(' government','')),last.senate+' S · '+last.house+' H'];
    }));
    $('all-paths').replaceChildren(list);
  }
  $('export').onclick=()=>{
    const data=current;
    const labels=['2028','2030','2032'];
    const baseline=new Map(data.comparisons[0].paths.map(row=>[row.path.join('.'),row.prob]));
    const periodFields={
      lost:'gross_m',hired:'rehired_pct',other:'baseline_u',gdp:'gdp',pce:'pce',gap:'still_out_m',unemployment:'unemployment',
      cut:'pay_cut_pct',part:'part_time_pct',entry:'first_job_shortfall_pct',shortHours:'involuntary_pt_m',missed:'missed_starts_m',
      staying:'retained_m',wageDrag:'pay_shortfall_pct',retainedLoss:'retained_gap_bn',payLoss:'lower_pay_bn',hoursLoss:'fewer_hours_bn',
      entryLoss:'delayed_entry_bn',earningsGap:'earnings_gap_bn'
    };
    const budgets=['insurance','restored','firstJob'];
    const header=[...labels.map(y=>'case_'+y),'joint_probability','jobs_only_probability','weekly_hours_lost','planned_starts_m','delay_months','quality_mask','earnings_response_pct','participation_pct',...labels.map(y=>'conditional_'+y),'allocation','response_pct','seeking_pct','economy',...Object.keys(presets).map(id=>'mix_'+id),...weights.flatMap((_,i)=>ids.map(id=>'weight_'+years[i]+'_'+id)),...labels.flatMap(y=>[...Object.values(periodFields),...budgets.map(k=>k+'_payment_bn'),'control','dem_ev','dem_senate','dem_house'].map(k=>k+'_'+y))];
    const rows=data.paths.map(row=>[...row.path,row.prob,baseline.get(row.path.join('.')),data.config.hours,data.config.starts,data.config.delay,data.config.quality,data.config.sensitivity,data.config.takeup,...row.conditional,$('allocation').value,data.config.response,data.config.seeking,data.config.blended?'mix':data.config.preset,...(data.config.blended?data.shares:['','','','']),...data.config.priors.flat(),
      ...data.periods.flatMap((p,i)=>[...Object.keys(periodFields).map(k=>p[k]),...budgets.map(k=>p[k]*data.config.takeup/100),row.terms[i].control,i===1?'':row.terms[i].ev,row.terms[i].senate,row.terms[i].house])]);
    const url=URL.createObjectURL(new Blob([[header,...rows].map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');
    a.href=url;
    a.download='us-election-paths-2028-2032.csv';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  return (params,state,custom)=>{
    const data=current=E.evaluate(params);
    const {preset,values,response,blended,mix}=data.config;
    mix.forEach((n,i)=>$('mix'+i).value=n);
    showMix();
    $('blend').setAttribute('aria-pressed',blended);
    $('input-note').textContent=blended?'Weighted averages across four outlooks. Choose a single economy to edit these five inputs. Edit pay, hours and first jobs below.':'Enter cumulative U.S. workers displaced since November 2026. Count each person once.';
    let changed=false;
    values.forEach((v,i)=>v.forEach((n,j)=>{
      const field=$(fields[j][0]+(i?32:28));
      const period=data.periods[i*2];
      const enabled=j<5 || !!(data.config.quality&(1<<(j-5)));
      if(j>=5) $('use-'+fields[j][0]).checked=enabled;
      field.disabled=j<5?blended:!enabled;
      if(j>=5) field.step=blended?'any':fields[j][4];
      field.value=enabled?(blended?+period[fields[j][0]].toFixed(2):n):0;
      changed ||= n!==presets[preset].values[i][j];
    }));
    const description=blended?'Blend · '+Object.values(presets).map((p,i)=>p.name+' '+pct(data.shares[i])).join(', '):presets[preset].name+(changed?' · edited':'');
    $('paper-economy').textContent=description+'. Active search among displaced workers still out of work · '+data.config.seeking+'%.';
    $('input-status').textContent=blended?'Weighted mean':changed?'Edited assumptions':'Election year';
    for (const btn of presetButtons) btn.setAttribute('aria-pressed',!blended&&btn.dataset.economy===preset);
    $('sensitivity').textContent=(response/100).toFixed(2)+'×';
    $('response').value=response;
    $('response').style.setProperty('--position',response/2+'%');
    const active=probabilityTable(data,[state.a.id,state.b,state.c.id],custom);
    labor(data);
    comparison(data);
    renderPaths(data,state.projected,active);
    return data;
  };
};
