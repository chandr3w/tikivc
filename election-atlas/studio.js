'use strict';

window.createStudio = function createStudio({set,node,button,choose}) {
  const $=id=>document.getElementById(id);
  const {ids,presets}=window.atlasEconomy;
  const menu=$('menu-button'), nav=$('navigation');
  const expanded=open=>menu.setAttribute('aria-expanded',open);
  menu.onclick=()=>expanded(menu.getAttribute('aria-expanded')!=='true');
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && menu.getAttribute('aria-expanded')==='true') {
      expanded(false);
      menu.focus();
    }
  });
  const masthead=menu.closest('header');
  function revealFocusedControl() {
    const control=document.activeElement;
    if(!control?.matches('button,a,input,select,summary') || control.closest('header,dialog,.skip')) return;
    const {top,bottom}=control.getBoundingClientRect();
    if(bottom>0 && top<masthead.getBoundingClientRect().bottom+6) {
      control.scrollIntoView({block:'center',inline:'nearest'});
    }
  }
  document.addEventListener('focusin',e=>{
    if(e.target!==menu && !nav.contains(e.target)) expanded(false);
    if(e.target.matches(':focus-visible')) requestAnimationFrame(revealFocusedControl);
  });
  window.addEventListener('resize',()=>requestAnimationFrame(revealFocusedControl));
  nav.querySelector('.methods-link').addEventListener('click',()=>{
    if(menu.checkVisibility?.()) $('method').addEventListener('close',()=>menu.focus(),{once:true});
  });
  document.addEventListener('click',e=>{
    if(!menu.contains(e.target)) expanded(false);
  });
  // Track the section just below the sticky navigation, including deep links.
  const anchors=Array.from(nav.querySelectorAll('a[href^="#"]:not(.methods-link)'));
  const sections=anchors.map(a=>$(a.hash.slice(1)));
  let frame, active;
  function markSection() {
    frame=0;
    const index=sections.findLastIndex(s=>s.getBoundingClientRect().top<120);
    const next=anchors[Math.max(index,0)];
    if (active===next) return;
    active?.removeAttribute('aria-current');
    next.setAttribute('aria-current','location');
    active=next;
  }
  window.addEventListener('scroll',()=>{frame ||= requestAnimationFrame(markSection);},{passive:true});
  new ResizeObserver(markSection).observe($('main'));

  const economy=$('studio-economy');
  economy.add(new Option('Weighted mix','mix'));
  for(const [id,p] of Object.entries(presets)) economy.add(new Option(p.name,id));
  economy.onchange=()=> {
    if(economy.value==='mix') $('blend').click();
    else document.querySelector('[data-economy="'+economy.value+'"]').click();
  };
  const rankSettings={case:'path',horizon:2032,scope:null,actions:null};
  $('rank-path').onclick=()=>set(rankSettings,false,'adoption');
  let paths, replay=false;
  function select([a,b,c]) {
    replay=true;
    set({...choose.start(a),...choose.mid(b),...choose.end(c)});
  }
  $('likeliest').onclick=()=>select(paths[0].path);
  $('draw-path').onclick=()=>{
    let sample=Math.random();
    const draw=paths.find(row=>(sample-=row.prob)<0);
    select((draw||paths[0]).path);
  };

  // The widths use adjacent joint probabilities, summed over the third election.
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  function svg(tag,attrs) {
    const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [attr,value] of Object.entries(attrs)) el.setAttribute(attr,value);
    return el;
  }
  function bridge(i) {
    const plot=svg('svg',{viewBox:'0 0 160 300',preserveAspectRatio:'none','aria-hidden':'true'});
    plot.style.gridArea='2 / '+(2*i+2)+' / 5';
    $('odds').append(plot);
    const links=[];
    for(const [j,a] of ids.entries()) for(const [k,b] of ids.entries()) {
      const y=50+100*j, z=50+100*k;
      const d='M0 '+y+' C74 '+y+' 86 '+z+' 160 '+z;
      const line=svg('path',{d});
      links.push({a,b,line});
      plot.append(line);
    }
    const route=svg('path',{class:'chosen'});
    const marker=svg('circle',{r:5,visibility:'hidden'});
    const travel=svg('animateMotion',{begin:'indefinite',dur:'.45s'});
    marker.append(travel);
    travel.addEventListener('beginEvent',()=>marker.setAttribute('visibility','visible'));
    travel.addEventListener('endEvent',()=>marker.setAttribute('visibility','hidden'));
    plot.append(route,marker);
    let previous;
    return (cases,custom,redraw,animate)=>{
      if(redraw) for(const {a,b,line} of links) {
        const p=paths.reduce((sum,r)=>sum+(r.path[i]===a && r.path[i+1]===b?r.prob:0),0);
        line.setAttribute('stroke-width',p?1+42*p:0);
      }
      const link=links.find(t=>t.a===cases[i]&&t.b===cases[i+1]);
      const d=custom[i]||custom[i+1]?'':link.line.getAttribute('d');
      if(previous!==d) {
        route.setAttribute('d',d);
        if(d) travel.setAttribute('path',d);
        previous=d;
      }
      if(d && animate && motion.matches) travel.beginElementAt?.(i*.28);
      else if(!d) marker.setAttribute('visibility','hidden');
    };
  }
  const bridges=[bridge(0),bridge(1)];
  const standardNote=$('draw-note').textContent;
  let selection;
  function sales(forecast) {
    const firms=[];
    for(const f of forecast.firms) {
      if(window.atlasAdoption.eventType(f.model.p)!=='Legislation') continue;
      const stat=f.model.rows[2].path;
      if(stat) firms.push({c:f.c,key:f.key,policy:f.model.p.name,delta:stat.fresh*f.ifAdopted});
    }
    firms.sort((a,b)=>b.delta-a.delta||a.key.localeCompare(b.key));
    const box=$('route-firms');
    box.replaceChildren();
    for(const [i,f] of [firms[0],firms.at(-1)].entries()) {
      if(!f || (i===0?f.delta<=0:f.delta>=0)) continue;
      const row=button('',()=>set({...rankSettings,firm:f.key,focus:f.c.policy},false,'sales-impact'));
      row.className='row';
      const magnitude=Math.abs(f.delta)*100;
      row.append(node('span',f.c.company),node('strong',(f.delta>0?'+':'−')+(magnitude<.01?'<0.01':magnitude.toFixed(2))+'%'));
      row.append(node('small',f.policy+' →'));
      box.append(row);
    }
    if(!box.children.length) box.append(node('p',firms.length?'No measurable sales effect.':'No estimates for this path.','hint'));
  }

  return (params,state,data,terms,forecast,custom)=>{
    const redraw=paths!==data.paths;
    paths=data.paths;
    const cases=[state.a.id,state.b,state.c.id];
    const key=cases.join('.');
    const id=key+custom.join();
    const animate=replay||selection!==id;
    replay=false;
    selection=id;
    economy.value=data.config.blended?'mix':data.config.preset;
    for(const edge of bridges) edge(cases,custom,redraw,animate);
    $('control-line').replaceChildren(...terms.map((t,i)=>{
      const label=node('span',t.control);
      if(custom[i]) label.append(node('small','Edited'));
      return label;
    }));
    const result=$('route-result');
    const index=paths.findIndex(r=>r.path.join('.')===key);
    const probability=paths[index].prob;
    const manual=custom.some(Boolean);
    $('draw-note').textContent=manual?
      'This path includes edits. Drawing a path or choosing Most likely replaces all edits to seats and states. Picking one case resets only that year.':
      standardNote;
    const value=manual?'Edited':probability>0&&probability<.00005?'<0.01%':(probability*100).toFixed(2)+'%';
    const rank=manual?'Unweighted path':!probability?'Excluded by weights':'Rank '+(1+paths.filter(r=>r.prob>probability+1e-12).length)+' of 27';
    if(result.textContent!==value+rank) result.replaceChildren(node('strong',value),node('span',rank));
    if(animate && motion.matches) result.animate?.([{transform:'translateY(5px)',opacity:.9},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.22,1,.36,1)'});
    sales(forecast);
  };
};
