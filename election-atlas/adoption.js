'use strict';

// Mix whole economic and electoral histories. For each policy, the chance of
// first adoption in a later Congress includes surviving all earlier windows.
window.atlasAdoption = (() => {
  const years=[2028,2030,2032];
  const groups=['all','bear','base','bull','path'];
  const cases=groups.slice(1,4);
  const pairs=cases.flatMap(a=>cases.map(b=>a+'.'+b));
  const buckets=[...groups,...pairs];
  const defaults=window.policyJudgments;
  const signals={
    displacement:['Workers still out after AI displacement',p=>p.gap/4],
    pay:['Lost pay',p=>p.payLoss/100],
    hours:['Involuntary part-time rehires',p=>p.shortHours/2],
    entry:['Missing first jobs',p=>p.missed],
    hiring:['Missing first jobs',p=>-p.missed],
    downturn:['Unemployment above 4%',p=>Math.max(0,p.unemployment-4)/3],
    inflation:['Inflation and labor market slack',p=>(p.pce-2)*1.5-(p.unemployment-4.2)*0.5]
  };
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const setting=(params,k,initial,lo,hi)=>{
    const v=params.get(k);
    return v?.trim() && Number.isFinite(+v)?clamp(Math.round(+v*10)/10,lo,hi):initial;
  };
  const eventType=p=>p.route==='fed'?'Fed decision':p.route==='agency'?'Proclamation':'Legislation';
  const closed=(p,i)=>years[i]+1>window.policyDeadlines[p.id];

  function chance(p,term,period,i,factor) {
    if(closed(p,i)) return 0;
    const {president,houseParty,senateParty,house,senate}=term;
    const fed=p.route==='fed',executive=p.route==='agency';
    if(!fed && president==='?') return null;
    const aligned=houseParty===president && senateParty===president;
    const dem=president==='D';
    const prior=defaults[p.id];
    const base=prior[fed?0:dem?(aligned?0:1):(aligned?3:2)]/100;
    const signal=signals[prior[4]];
    const intensity=signal?signal[1](period):0;
    let odds=factor/100*(fed?clamp(1+intensity,0.25,3):1+0.5*clamp(intensity,-1,1));
    if(aligned && !executive && !fed) {
      const s=dem?senate:100-senate,h=dem?house:435-house;
      if(h<=222 || s<=51) odds*=0.85;
      // More votes cushion defections. On ordinary measures the extra
      // seats also reduce the number of outside votes needed for cloture.
      odds*=1+clamp((s-54)/6,0,1)*(p.route==='budget'?0.15:0.5);
    }
    // A shortened final window leaves fewer opportunities to act.
    if(i===1 && p.id==='steel-tariffs') odds*=0.25;
    if(i===1 && p.id==='chip-credit') odds*=0.5;
    return base*odds/(1-base+base*odds);
  }

  function histories(data,terms,selection,edited) {
    const runs=data.config.blended?data.alternatives.map((r,i)=>[r,data.shares[i]]):[[data,1]];
    const lookup=new Map(data.paths.map(r=>[r.path.join('.'),r.terms]));
    const worlds=[],chosen=[];
    for(const [run,share] of runs) {
      if(!share) continue;
      let weight=0;
      for(const r of run.paths) {
        if(!r.prob) continue;
        const key=r.path.join('.');
        worlds.push({periods:run.periods,terms:lookup.get(key),path:r.path,weight:r.prob*share});
        if(key===selection) weight=r.prob*share;
      }
      chosen.push({periods:run.periods,terms,weight,share});
    }
    const manual=edited||!chosen.some(w=>w.weight);
    if(manual) for(const w of chosen) w.weight=w.share;
    return {worlds:[...worlds,...chosen],manual};
  }

  function summarize(p,worlds,factor) {
    const rows=years.map(()=>Object.fromEntries(buckets.map(g=>[g,{mass:0,before:0,fresh:0}])));
    for(const w of worlds) {
      if(!w.weight) continue;
      let remaining=1;
      for(const [i,term] of w.terms.entries()) {
        const hazard=chance(p,term,w.periods[i],i,factor);
        if(hazard==null && remaining>0) break;
        for(const g of w.path?['all',w.path[i],w.path[0]+'.'+w.path[2]]:['path']) {
          const out=rows[i][g];
          out.mass+=w.weight;
          out.before+=w.weight*(1-remaining);
          out.fresh+=w.weight*remaining*hazard;
        }
        remaining*=1-hazard;
      }
    }
    return rows.map((row,i)=>Object.fromEntries(buckets.map(g=>{
      const {mass,before,fresh}=row[g];
      if(!mass) return [g,null];
      return [g,{before:before/mass,fresh:fresh/mass,by:Math.min(1,(before+fresh)/mass),
        open:closed(p,i)||mass-before<1e-12?null:fresh/(mass-before)}];
    })));
  }

  function evaluate(params,data,state,terms,custom) {
    const selection=[state.a.id,state.b,state.c.id].join('.');
    const {worlds,manual}=histories(data,terms,selection,custom.some(Boolean));
    const term=years.includes(+params.get('horizon'))?years.indexOf(+params.get('horizon')):0;
    const group=buckets.includes(params.get('case'))?params.get('case'):'all';
    const scope=['by','open'].includes(params.get('scope'))?params.get('scope'):'fresh';
    const includeActions=params.get('actions')==='all';
    const revenue=setting(params,'sales',10,0.1,10000);
    const policies={};
    for(const p of window.policyPaths) {
      const factor=setting(params,'odds-'+p.id,100,0,300);
      const rows=summarize(p,worlds,factor);
      const result=rows[term][group];
      policies[p.id]={p,rows,factor,result,prob:result?.[scope]??null};
    }
    const firms=window.allTechnologies.map(c=>{
      const key=window.companyKey(c);
      const [exposed,pass,shock]=window.salesAssumptions[key].map((n,i)=>
        setting(params,['share-','reach-','move-'][i]+key,n,i===2?-100:0,100));
      const model=policies[c.policy];
      const ifAdopted=exposed*pass*shock/1e6;
      const expected=model.prob==null?null:model.prob*ifAdopted;
      return {c,key,model,exposed,pass,shock,ifAdopted,expected};
    }).sort((a,b)=>(b.expected??0)-(a.expected??0)||a.key.localeCompare(b.key));
    return {term,group,scope,revenue,policies,firms,manual,includeActions};
  }
  return {evaluate,chance,closed,signals,eventType,groups,years,cases,pairs};
})();
