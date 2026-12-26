// The still picture of what an exercise works: the whole body, and a close-up of every muscle.
const FRONTM=new Set(['chest','delts','biceps','abs','obliques','quads','adductors','neck']);
// which way the fibres run on the left half of the picture, in degrees from upright. The right half is the mirror of it.
const FIBRE={chest:66,delts:14,reardelt:58,traps:-42,upback:-56,lats:-34,lowback:4,biceps:0,triceps:6,forearms:8,abs:0,obliques:34,glutes:-48,quads:5,hams:0,calves:0,adductors:-22,abductors:14,neck:12};
const sideOf=m=>{const b=BODY[cfg().sex==='f'?'f':'m'],has=s=>b[s].p.some(q=>q[0]===m),w=FRONTM.has(m)?'f':'b';return has(w)?w:has('f')?'f':'b'};
const musclePart=x=>{const l=[...x.p.map(m=>[m,1]),...x.s.filter(m=>!x.p.includes(m)).map(m=>[m,0])];
  return l.length?`<section class="s mpart">${secH('Muscles')}<div class="field mmap">${bodies(exFill(x),1)}<div class="mkey"><span><i class="p"></i>Main</span>${x.s.length?'<span><i></i>Helps</span>':''}</div></div>
  <div class="mzs">${l.map(([m,p])=>`<button data-a="muscle" data-m="${m}" aria-label="${MUS[m]}, ${p?'main muscle':'helps'}"><span class="field mz" data-z="${m}">${bodySvg(sideOf(m),q=>q===m?heat(p?0:3):null)}</span><b>${MUS[m]}</b><small>${p?'Main':'Helps'}</small></button>`).join('')}</div></section>`:''};
// Measures the drawing, so it has to run after the page is on screen.
let fibN=0;
function muscleDraw(root,x){
  const NS='http://www.w3.org/2000/svg',mk=(n,a)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e},hot=new Set([...x.p,...x.s]);
  for(const svg of root.querySelectorAll('.mpart .body')){
    const z=svg.closest('.mz'),only=z&&z.dataset.z,vb=svg.viewBox.baseVal,mid=vb.x+vb.width/2,defs=mk('defs',{});svg.prepend(defs);
    for(const p of [...svg.querySelectorAll('.mus')]){
      const m=p.dataset.m;if(only?m!==only:!hot.has(m))continue;
      const L=['',''],box=[];
      for(const d of p.getAttribute('d').split(/z\s*(?=M)/i)){const t=mk('path',{d});svg.append(t);const b=t.getBBox();t.remove();if(b.width<2&&b.height<2)continue;const r=b.x+b.width/2>mid?1:0;L[r]+=d+'z';box.push([b,r])}
      L.forEach((d,r)=>{if(!d)return;const id='fb'+(++fibN),w=only?7:9,pt=mk('pattern',{id,width:w,height:w,patternUnits:'userSpaceOnUse',patternTransform:`rotate(${(FIBRE[m]||0)*(r?1:-1)})`});pt.append(mk('path',{d:`M${w/2} 0V${w}`,stroke:'#000','stroke-width':only?1.5:1.8,opacity:.2}));defs.append(pt);p.after(mk('path',{d,fill:`url(#${id})`,'pointer-events':'none'}))});
      if(only&&box.length){
        // arms and legs: one side is enough, and it gets twice as big
        const half=box.filter(q=>!q[1]),u=a=>{const x0=Math.min(...a.map(q=>q[0].x)),y0=Math.min(...a.map(q=>q[0].y)),x1=Math.max(...a.map(q=>q[0].x+q[0].width)),y1=Math.max(...a.map(q=>q[0].y+q[0].height));return[x0,y0,x1-x0,y1-y0]},all=u(box),b=all[2]>vb.width*.42&&half.length?u(half):all;
        const s=Math.max(b[2],b[3],vb.width*.2)*1.42;svg.setAttribute('viewBox',`${b[0]+b[2]/2-s/2} ${b[1]+b[3]/2-s/2} ${s} ${s}`);
      }
    }
  }
}
