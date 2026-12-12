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
    ['pce','PCE inflation (%)',-2,12,0.1],
    ['cut','Real hourly pay cut (%)',0,100,1],
    ['part','Involuntary part-time (%)',0,100,1],
    ['entry','Fewer first jobs (%)',0,100,1]
  ];
  // Each pair of snapshots describes ONE economy, not two independent shocks.
  const presets = {
    transition:{name:'Gradual adjustment', values:[[2,75,4,2.2,2.2,8,15,10],[8,80,3.8,2.2,2,10,17,18]]},
    boom:{name:'Productivity boom', values:[[2.5,90,3.6,3.2,1.9,3,8,5],[11,95,3.5,3.5,1.9,2,6,4]]},
    jobless:{name:'Jobless growth', values:[[5,45,4,2.8,2,18,28,25],[15,55,3.8,2.6,2,25,35,40]]},
    slump:{name:'Recession', values:[[4,40,5.3,-0.5,3.5,16,30,20],[12,50,5,0.8,3,18,28,30]]}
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
      quality:value('quality',7,0,7),hours:value('hours',12,6,39),starts:value('starts',3,0,10,0.1),
      delay:value('delay',6,0,12),sensitivity:value('sensitivity',100,0,200),
      retained:[28,32].map(y=>value('retained'+y,0,0,130,0.1)),
      slower:[28,32].map(y=>value('slower'+y,0,0,100,0.1)),
      takeup:value('takeup',25,0,100),
      seeking:value('seeking',75,0,100),response:value('response',100,0,200)};
  }
  function snapshot([lost,hired,other,gdp,pce,cut,part,entry],{seeking,response,quality,hours,starts,delay,sensitivity,retained,slower},i) {
    const working=lost*hired/100;
    const gap=lost-working;
    const searching=gap*seeking/100;
    const exits=gap-searching;
    const unemployment=100*(laborForce*other/100+searching)/(laborForce-exits);
    // Use millions of workers and thousands of constant dollars. Apply the
    // hourly cut to all rehires, then price lost hours at the reduced rate.
    if (!(quality&1)) cut=0;
    if (!(quality&2)) part=0;
    if (!(quality&4)) entry=0;
    const shortHours=working*part/100;
    const missed=starts*entry/100;
    const interpolate=pair=>pair[0]+i*(pair[1]-pair[0])/2;
    const staying=quality&1?interpolate(retained):0;
    const wageDrag=quality&1?interpolate(slower):0;
    const retainedLoss=staying*60*wageDrag/100;
    const payLoss=working*60*cut/100+retainedLoss;
    const hoursLoss=shortHours*60*(1-cut/100)*hours/40;
    const entryLoss=missed*45*delay/12;
    // One year for wage insurance, 26 weeks for hours, one hiring cohort for starts.
    // Size each proposal before take-up, applying caps within each type of schedule.
    const insurance=(working-shortHours)*Math.min(10,30*cut/100)+
      shortHours*Math.min(10,30*cut/100*(1-hours/40));
    const restored=shortHours*Math.min(hours,10)*3*26/1000;
    const firstJob=missed*5;
    const earningsGap=payLoss+hoursLoss+entryLoss;
    const equivalent=100*earningsGap/60/laborForce;
    const pressure=Math.max(-1.25,Math.min(1.25,response/100*(
      0.22*(unemployment-4.2+equivalent*sensitivity/100)+0.14*(pce-2)-0.12*(gdp-2.2))));
    return {lost,hired,other,gdp,pce,working,gap,searching,exits,unemployment,pressure,
      cut,part,entry,shortHours,missed,staying,wageDrag,retainedLoss,payLoss,hoursLoss,entryLoss,earningsGap,equivalent,insurance,restored,firstJob};
  }
  function tilt(weights,score) {
    const raw=weights.map((w,i)=>w*Math.exp((i-1)*score));
    const sum=raw.reduce((a,b)=>a+b,0);
    return raw.map(n=>n/sum);
  }
  function solve(settings) {
    const {values,priors}=settings;
    const [start,end]=values;
    const periods=[start,start.map((n,i)=>(n+end[i])/2),end].map((v,i)=>snapshot(v,settings,i));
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
      p.part=p.working?100*p.shortHours/p.working:0;
      p.cut=p.working?mean(r=>r.periods[i].cut*r.periods[i].working)/p.working:0;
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
    // In a blend an explicit job-quality input overrides that rate in each
    // component. Unedited rates retain their economy-specific defaults.
    const components=Object.entries(presets).map(([id,{name,values}])=>({
      id,name,values:values.map((row,i)=>row.map((n,j)=>{
        if(!config.blended || j<5) return n;
        const raw=params.get(fields[j][0]+(i?32:28));
        return raw?.trim() && Number.isFinite(+raw)?config.values[i][j]:n;
      }))
    }));
    const alternatives=components.map(({id,name,values})=>({id,name,...solve({...config,values})}));
    const sum=config.mix.reduce((a,b)=>a+b,0);
    const shares=config.mix.map(w=>w/sum);
    const blended=combine(alternatives,shares);
    const run=(quality,zero=false)=>{
      const one=values=>solve({...config,quality,values:zero?values.map(v=>[0,...v.slice(1)]):values});
      return config.blended?combine(components.map(p=>one(p.values)),shares):one(config.values);
    };
    const active=config.blended?blended:solve(config);
    const subsets=new Map([[config.quality,active]]);
    const comparisons=Array.from({length:8},(_,i)=>{
      const mask=i&config.quality;
      if(!subsets.has(mask)) subsets.set(mask,run(mask));
      return subsets.get(mask);
    });
    return {...active,blended,shares,config,alternatives,comparisons,counterfactual:run(0,true)};
  }
  return {read,solve,evaluate,fields,weights,mixWeights,presets,years,ids,laborForce};
})();
