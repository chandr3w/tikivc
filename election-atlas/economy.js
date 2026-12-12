'use strict';

// Subjective scenario weights, independent of the seat and Electoral College calculator.
window.atlasEconomy = (() => {
  const laborForce = 170.505; // November 2026 BLS household survey, millions
  const ids = ['bear','base','bull'];
  const years = [2028,2030,2032];
  const weights = [[45,35,20],[30,40,30],[25,40,35]];
  const mixWeights = [45,25,20,10];
  const fields = [
    ['lost','AI displacement (millions)',0,30,0.1],
    ['hired','Back at work (%)',0,100,1],
    ['other','Unemployment before AI (%)',2,12,0.1],
    ['gdp','Real GDP growth (%)',-5,8,0.1],
    ['pce','PCE inflation (%)',-2,12,0.1]
  ];
  // Each pair of snapshots describes ONE economy, not two independent shocks.
  const presets = {
    transition:{name:'Gradual adjustment', values:[[2,75,4,2.2,2.2],[8,80,3.8,2.2,2]]},
    boom:{name:'Productivity boom', values:[[2.5,90,3.6,3.2,1.9],[11,95,3.5,3.5,1.9]]},
    jobless:{name:'Jobless growth', values:[[5,45,4,2.8,2],[15,55,3.8,2.6,2]]},
    slump:{name:'Recession', values:[[4,40,5.3,-0.5,3.5],[12,50,5,0.8,3]]}
  };
  function read(params) {
    const preset = Object.hasOwn(presets,params.get('economy')) ? params.get('economy') : 'transition';
    const value = (key,def,min,max,step=1) => {
      const raw=params.get(key);
      if (!raw || !raw.trim() || !Number.isFinite(+raw)) return def;
      return +Math.min(max,Math.max(min,Math.round(+raw/step)*step)).toFixed(2);
    };
    const values = presets[preset].values.map((v,i)=>fields.map(([key,,lo,hi,step],j)=>
      value(key+(i?32:28),v[j],lo,hi,step)));
    values[1][0]=Math.max(values[1][0],values[0][0]);
    const priors = weights.map((w,i)=>{
      const edited=w.map((n,j)=>value('w'+i+j,n,0,100));
      return edited.some(Boolean)?edited:w.slice();
    });
    const rawMix=mixWeights.map((w,i)=>value('mix'+i,w,0,100));
    const mix=rawMix.some(Boolean)?rawMix:mixWeights;
    return {preset,values,priors,mix,blended:params.get('economy')==='mix',
      seeking:value('seeking',75,0,100),response:value('response',100,0,200)};
  }
  function snapshot([lost,hired,other,gdp,pce],seeking,response) {
    const working=lost*hired/100;
    const gap=lost-working;
    const searching=gap*seeking/100;
    const exits=gap-searching;
    const unemployment=100*(laborForce*other/100+searching)/(laborForce-exits);
    const pressure=Math.max(-1.25,Math.min(1.25,response/100*(
      0.22*(unemployment-4.2)+0.14*(pce-2)-0.12*(gdp-2.2))));
    return {lost,hired,other,gdp,pce,working,gap,searching,exits,unemployment,pressure};
  }
  function tilt(weights,score) {
    const raw=weights.map((w,i)=>w*Math.exp((i-1)*score));
    const sum=raw.reduce((a,b)=>a+b,0);
    return raw.map(n=>n/sum);
  }
  function solve({values,priors,seeking,response}) {
    const [start,end]=values;
    const periods=[start,start.map((n,i)=>(n+end[i])/2),end].map(v=>snapshot(v,seeking,response));
    const first=tilt(priors[0],periods[0].pressure);
    const paths=[];
    const totals=years.map(()=>[0,0,0]);
    for (let a=0;a<3;a++) {
      // Republicans hold the White House in 2028. Only the 2028 bear case returns an R.
      const against=a===0?1:-1;
      const mid=tilt(priors[1],against*(periods[1].pressure+0.23)+0.12*(a-1));
      for (let b=0;b<3;b++) {
        const last=tilt(priors[2],against*periods[2].pressure+0.12*(a-1)+0.16*(b-1));
        for (let c=0;c<3;c++) {
          const conditional=[first[a],mid[b],last[c]];
          const prob=first[a]*mid[b]*last[c];
          const path=[a,b,c].map((n,i)=>{totals[i][n]+=prob;return ids[n];});
          paths.push({path,prob,conditional});
        }
      }
    }
    return {periods,totals,paths:paths.sort((a,b)=>b.prob-a.prob)};
  }
  // Sum complete paths. Multiplying averaged transition probabilities would
  // incorrectly resample the economy at each election.
  function combine(runs,shares) {
    const mean=fn=>runs.reduce((sum,r,i)=>sum+shares[i]*fn(r),0);
    const periods=years.map((_,i)=>{
      const p={};
      for(const key of Object.keys(runs[0].periods[i])) p[key]=mean(r=>r.periods[i][key]);
      p.hired=p.lost?100*p.working/p.lost:0;
      return p;
    });
    const totals=years.map((_,i)=>ids.map((_,j)=>mean(r=>r.totals[i][j])));
    const paths=runs[0].paths.map(({path})=>{
      const [a,b]=path;
      const first=totals[0][ids.indexOf(a)];
      const prefix=mean(r=>r.paths.reduce((sum,t)=>sum+(t.path[0]===a&&t.path[1]===b?t.prob:0),0));
      const prob=mean(r=>r.paths.find(t=>t.path.join('.')===path.join('.')).prob);
      return {path,prob,conditional:[first,first?prefix/first:0,prefix?prob/prefix:0]};
    });
    return {periods,totals,paths:paths.sort((a,b)=>b.prob-a.prob)};
  }
  function evaluate(params) {
    const config=read(params);
    const alternatives=Object.entries(presets).map(([id,{name,values}])=>({id,name,...solve({...config,values})}));
    const sum=config.mix.reduce((a,b)=>a+b,0);
    const shares=config.mix.map(w=>w/sum);
    const blended=combine(alternatives,shares);
    const noAI=values=>solve({...config,values:values.map(v=>[0,...v.slice(1)])});
    const counterfactual=config.blended?
      combine(Object.values(presets).map(p=>noAI(p.values)),shares):noAI(config.values);
    return {...(config.blended?blended:solve(config)),blended,shares,config,alternatives,counterfactual};
  }
  return {read,solve,evaluate,fields,weights,mixWeights,presets,years,ids,laborForce};
})();
