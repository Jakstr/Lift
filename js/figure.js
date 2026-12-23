// The moving figure, drawn flat in the same style as the muscle map. The pose is worked out from the numbers in moves.js
// on every frame, then each body part is drawn as a smooth shape on a canvas, so it stays sharp at any size.
// Units are metres. x = the figure's left, y = up, z = the way it faces. Angles in degrees.
// Joint positions come from MakeHuman (CC0).
const makeFigure=()=>{
  /* ---------- small vector kit ---------- */
  class Vector3{
    constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}
    set(x,y,z){this.x=x;this.y=y;this.z=z;return this}
    clone(){return new Vector3(this.x,this.y,this.z)} copy(a){return this.set(a.x,a.y,a.z)}
    add(a){this.x+=a.x;this.y+=a.y;this.z+=a.z;return this} sub(a){this.x-=a.x;this.y-=a.y;this.z-=a.z;return this}
    addScaledVector(a,s){this.x+=a.x*s;this.y+=a.y*s;this.z+=a.z*s;return this}
    multiplyScalar(s){this.x*=s;this.y*=s;this.z*=s;return this} negate(){return this.multiplyScalar(-1)}
    dot(a){return this.x*a.x+this.y*a.y+this.z*a.z} lengthSq(){return this.dot(this)} length(){return Math.sqrt(this.dot(this))}
    normalize(){return this.multiplyScalar(1/(this.length()||1))}
    cross(b){const{x,y,z}=this;return this.set(y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x)}
    distanceTo(a){return Math.hypot(this.x-a.x,this.y-a.y,this.z-a.z)} lerp(a,t){return this.set(this.x+(a.x-this.x)*t,this.y+(a.y-this.y)*t,this.z+(a.z-this.z)*t)}
    angleTo(a){return Math.acos(Math.max(-1,Math.min(1,this.dot(a)/Math.sqrt(this.lengthSq()*a.lengthSq()))))}
    applyQuaternion(q){const{x,y,z}=this,tx=2*(q.y*z-q.z*y),ty=2*(q.z*x-q.x*z),tz=2*(q.x*y-q.y*x);return this.set(x+q.w*tx+q.y*tz-q.z*ty,y+q.w*ty+q.z*tx-q.x*tz,z+q.w*tz+q.x*ty-q.y*tx)}
    applyAxisAngle(a,r){return this.applyQuaternion(new Quaternion().setFromAxisAngle(a,r))}
  }
  class Euler{constructor(x,y,z,o='XYZ'){this.x=x;this.y=y;this.z=z;this.o=o}}
  class Quaternion{
    constructor(x=0,y=0,z=0,w=1){this.x=x;this.y=y;this.z=z;this.w=w}
    set(x,y,z,w){this.x=x;this.y=y;this.z=z;this.w=w;return this}
    clone(){return new Quaternion(this.x,this.y,this.z,this.w)} copy(q){return this.set(q.x,q.y,q.z,q.w)}
    multiply(b){const{x,y,z,w}=this;return this.set(x*b.w+w*b.x+y*b.z-z*b.y,y*b.w+w*b.y+z*b.x-x*b.z,z*b.w+w*b.z+x*b.y-y*b.x,w*b.w-x*b.x-y*b.y-z*b.z)}
    invert(){this.x=-this.x;this.y=-this.y;this.z=-this.z;return this}
    normalize(){const l=Math.hypot(this.x,this.y,this.z,this.w)||1;return this.set(this.x/l,this.y/l,this.z/l,this.w/l)}
    setFromAxisAngle(a,r){const s=Math.sin(r/2);return this.set(a.x*s,a.y*s,a.z*s,Math.cos(r/2))}
    setFromEuler(e){const X=new Quaternion().setFromAxisAngle({x:1,y:0,z:0},e.x),Y=new Quaternion().setFromAxisAngle({x:0,y:1,z:0},e.y),Z=new Quaternion().setFromAxisAngle({x:0,y:0,z:1},e.z);return this.copy(e.o==='YXZ'?Y.multiply(X).multiply(Z):X.multiply(Y).multiply(Z))}
    setFromUnitVectors(a,b){let r=a.dot(b)+1;if(r<1e-7){r=0;if(Math.abs(a.x)>Math.abs(a.z))this.set(-a.y,a.x,0,r);else this.set(0,-a.z,a.y,r)}else this.set(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x,r);return this.normalize()}
    setFromRotationMatrix({m}){const[a,b,c,d,e,f,g,h,i]=m,t=a+e+i;if(t>0){const s=.5/Math.sqrt(t+1);return this.set((h-f)*s,(c-g)*s,(d-b)*s,.25/s)}if(a>e&&a>i){const s=2*Math.sqrt(1+a-e-i);return this.set(.25*s,(b+d)/s,(c+g)/s,(h-f)/s)}if(e>i){const s=2*Math.sqrt(1+e-a-i);return this.set((b+d)/s,.25*s,(f+h)/s,(c-g)/s)}const s=2*Math.sqrt(1+i-a-e);return this.set((c+g)/s,(f+h)/s,.25*s,(d-b)/s)}
    slerp(q,t){let c=this.x*q.x+this.y*q.y+this.z*q.z+this.w*q.w,s=1;if(c<0){c=-c;s=-1}let a=1-t,b=t;if(c<.9995){const o=Math.acos(c),n=Math.sin(o);a=Math.sin(a*o)/n;b=Math.sin(t*o)/n}b*=s;return this.set(this.x*a+q.x*b,this.y*a+q.y*b,this.z*a+q.z*b,this.w*a+q.w*b).normalize()}
    angleTo(q){return 2*Math.acos(Math.min(1,Math.abs(this.x*q.x+this.y*q.y+this.z*q.z+this.w*q.w)))}
  }
  class Matrix4{ // rotation part only, stored by rows
    makeBasis(x,y,z){this.m=[x.x,y.x,z.x,x.y,y.y,z.y,x.z,y.z,z.z];return this}
    transpose(){const m=this.m;this.m=[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]];return this}
    multiply({m:b}){const a=this.m,r=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)r.push(a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]);this.m=r;return this}
  }
  const D=Math.PI/180,v=(x=0,y=0,z=0)=>new Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>x<a?a:x>b?b:x;
  const PARENT={sp1:'root',sp2:'sp1',sp3:'sp2',neck:'sp3',head:'neck'};
  for(const s of 'LR')Object.assign(PARENT,{['cl'+s]:'sp3',['ua1'+s]:'cl'+s,['ua2'+s]:'ua1'+s,['la1'+s]:'ua2'+s,['la2'+s]:'la1'+s,['hand'+s]:'la2'+s,['f1'+s]:'hand'+s,['f2'+s]:'f1'+s,['th'+s]:'root',['sh'+s]:'th'+s,['foot'+s]:'sh'+s,['toe'+s]:'foot'+s});
  const JOINTS={"m":{"root":[0.0,0.972,0.0],"sp1":[0.0,0.977,0.011],"sp2":[0.0,1.142,-0.013],"sp3":[0.0,1.206,-0.021],"neck":[0.0,1.566,0.02],"head":[0.0,1.667,0.053],"top":[0.0,1.82,0.072],"clL":[0.024,1.488,0.032],"ua1L":[0.196,1.457,0.026],"ua2L":[0.242,1.403,0.021],"la1L":[0.37,1.258,0.024],"la2L":[0.439,1.192,0.122],"handL":[0.508,1.126,0.219],"f1L":[0.559,1.067,0.3],"f2L":[0.567,1.042,0.319],"ixL":[0.54,1.084,0.33],"pkL":[0.569,1.05,0.269],"ftL":[0.569,0.998,0.35],"thL":[0.114,0.972,0.0],"shL":[0.159,0.528,0.036],"footL":[0.204,0.075,0.024],"toeL":[0.216,0.03,0.169],"clR":[-0.024,1.488,0.032],"ua1R":[-0.196,1.457,0.026],"ua2R":[-0.242,1.403,0.021],"la1R":[-0.37,1.258,0.024],"la2R":[-0.439,1.192,0.122],"handR":[-0.508,1.126,0.219],"f1R":[-0.559,1.067,0.3],"f2R":[-0.567,1.042,0.319],"ixR":[-0.54,1.084,0.33],"pkR":[-0.569,1.05,0.269],"ftR":[-0.569,0.998,0.35],"thR":[-0.114,0.972,0.0],"shR":[-0.159,0.528,0.036],"footR":[-0.204,0.075,0.024],"toeR":[-0.216,0.03,0.169]},"f":{"root":[0.0,0.933,0.0],"sp1":[0.0,0.946,0.007],"sp2":[0.0,1.101,-0.02],"sp3":[0.0,1.204,-0.006],"neck":[0.0,1.543,-0.021],"head":[0.0,1.67,0.027],"top":[0.0,1.823,0.03],"clL":[0.026,1.465,0.005],"ua1L":[0.176,1.448,0.004],"ua2L":[0.237,1.381,0.001],"la1L":[0.356,1.252,0.009],"la2L":[0.419,1.183,0.086],"handL":[0.481,1.114,0.163],"f1L":[0.527,1.055,0.23],"f2L":[0.534,1.032,0.246],"ixL":[0.511,1.068,0.259],"pkL":[0.537,1.042,0.201],"ftL":[0.536,0.99,0.27],"thL":[0.108,0.933,0.0],"shL":[0.154,0.511,0.035],"footL":[0.189,0.078,0.014],"toeL":[0.202,0.028,0.15],"clR":[-0.026,1.465,0.005],"ua1R":[-0.176,1.448,0.004],"ua2R":[-0.237,1.381,0.001],"la1R":[-0.356,1.252,0.009],"la2R":[-0.419,1.183,0.086],"handR":[-0.481,1.114,0.163],"f1R":[-0.527,1.055,0.23],"f2R":[-0.534,1.032,0.246],"ixR":[-0.511,1.068,0.259],"pkR":[-0.537,1.042,0.201],"ftR":[-0.536,0.99,0.27],"thR":[-0.108,0.933,0.0],"shR":[-0.154,0.511,0.035],"footR":[-0.189,0.078,0.014],"toeR":[-0.202,0.028,0.15]}};
  let J={},rest={},sexNow='';
  function setSex(f){
    const k=f?'f':'m';if(sexNow===k)return;sexNow=k;J={};for(const q in JOINTS[k])J[q]=v(...JOINTS[k][q]);
    rest={};for(const s of 'LR'){const u=J['la1'+s].clone().sub(J['ua1'+s]),w=J['hand'+s].clone().sub(J['la1'+s]),kd=J['f1'+s].clone().sub(J['hand'+s]).normalize(),g=J['ix'+s].clone().sub(J['pk'+s]);
      const tu=J['sh'+s].clone().sub(J['th'+s]),tw=J['foot'+s].clone().sub(J['sh'+s]);
      rest[s]={u,w,h:u.clone().cross(w).normalize(),k:kd,g:g.addScaledVector(kd,-g.dot(kd)).normalize(),tu,tw,th:tu.clone().cross(tw).normalize()};
      const q=rest[s];q.n=q.k.clone().cross(q.g).normalize().multiplyScalar(s==='L'?-1:1); // out of the palm
      if(q.n.dot(v(0,-1,0))<0)q.n.negate();
      q.gc=q.k.clone().multiplyScalar(J['f1'+s].distanceTo(J['hand'+s])*.92).addScaledVector(q.n,.036);
      // the knee must bend straight forward, whatever the resting stance says
      q.th=v(1,0,0);q.th.addScaledVector(q.tu.clone().normalize(),-q.th.dot(q.tu.clone().normalize())).normalize()}
  
    // the side of the arm where the biceps sits, and the outer side
    for(const s of 'LR'){const r=rest[s],m=s==='L'?1:-1,u=r.u.clone().normalize(),w=r.w.clone().normalize();r.bi=w.clone().addScaledVector(u,-w.dot(u)).normalize();r.out=u.clone().cross(r.bi).normalize();if(r.out.x*m<0)r.out.negate();r.bi2=r.u.clone().normalize();r.bi2.addScaledVector(w,-r.bi2.dot(w)).normalize().negate();r.out2=w.clone().cross(r.bi2).normalize();if(r.out2.x*m<0)r.out2.negate();
      const t=J['toe'+s].clone().sub(J['foot'+s]);t.y=0;r.fz=t.normalize();r.fx=v(0,1,0).cross(r.fz).normalize()}
  }

  /* ---------- pose solver ---------- */
  const basis=(a,b)=>{const x=a.clone().normalize(),z=x.clone().cross(b).normalize(),y=z.clone().cross(x);return new Matrix4().makeBasis(x,y,z)};
  const rotTo=(a0,b0,a,b)=>new Quaternion().setFromRotationMatrix(basis(a,b).multiply(basis(a0,b0).transpose()));
  const eul=(x,y,z)=>new Quaternion().setFromEuler(new Euler(x*D,y*D,z*D,'YXZ'));
  const DEF={px:0,py:.955,pz:0,pp:0,pw:0,pr:0,cp:null,cw:0,cr:0,hp:null,bx:null, fx:.12,fy:0,fz:0,ft:8,fp:0,kx:0, af:0,aa:8,fr:0,ef:12, sh:0,pro:0,cu:.95,wr:0, an:0};
  const mixv=(a,b,t)=>typeof a==='number'&&typeof b==='number'?lerp(a,b,t):Array.isArray(a)&&Array.isArray(b)?a.map((q,i)=>lerp(q,b[i],t)):t<.5?a??b:b??a;
  function mix(a,b,t){const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){if(k==='R'||k==='L'){o[k]=mix(a[k]||{},b[k]||{},t);continue}o[k]=mixv(a[k]??DEF[k],b[k]??DEF[k],t)}return o}
  const Q={},X={};            // world rotation and position per bone
  const at=(k,l)=>X[k].clone().add(l.clone().applyQuaternion(Q[k]));       // rest-space offset from a bone, in the world
  const put=(k,q)=>{Q[k]=q;const p=PARENT[k];X[k]=p?at(p,J[k].clone().sub(J[p])):X[k]};
  function two(A,E,l1,l2,pole){const d=E.clone().sub(A);let L=d.length();const mx=(l1+l2)*.9985;if(L>mx){d.multiplyScalar(mx/L);L=mx;E=A.clone().add(d)}const n=d.clone().normalize(),a=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-a*a)),p=pole.clone().addScaledVector(n,-pole.dot(n)).normalize();return{M:A.clone().addScaledVector(n,a).addScaledVector(p,h),E,h:p.clone().cross(n).normalize()}}
  function solve(p0){
    const p={...DEF,...p0},cp=p.cp??p.pp,hp=p.hp??headFor(cp);
    const qp=eul(p.pp,p.pw,p.pr),qc=eul(cp,p.pw+p.cw,p.pr+p.cr);
    Q.root=qp;X.root=v(p.px,p.py,p.pz);
    put('sp1',qp.clone().slerp(qc,.38));put('sp2',qp.clone().slerp(qc,.72));put('sp3',qc);
    const qh=eul(hp,p.pw+p.cw*.4,p.pr+p.cr*.5);put('neck',qc.clone().slerp(qh,.5));put('head',qh);
    const grips={};
    for(const s of 'LR'){
      const e={...p,...(p[s]||{})},m=s==='L'?1:-1,r=rest[s],S=k=>k+s;
      /* leg */
      put(S('th'),Q.root);const H=X[S('th')],l1=r.tu.length(),l2=r.tw.length();let M,E,h,qf;
      if(e.tf!=null){ // free leg: thigh and knee angles
        const a=e.tf*D,b=(e.ta||0)*D,u=v(m*Math.sin(b),-Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b)),x=v(1,0,0),bk=v(m*0,-Math.sin(a),-Math.cos(a)),kf=e.kf||0;if(e.tq)u.applyAxisAngle(v(0,1,0),e.tq*D*m);
        const w=u.clone().multiplyScalar(Math.cos(kf*D)).add(bk.multiplyScalar(Math.sin(kf*D))).normalize();if(e.sr)w.applyAxisAngle(u,e.sr*D*m);M=H.clone().addScaledVector(u,l1);E=M.clone().addScaledVector(w,l2);h=Math.abs(kf)>3?u.clone().cross(w).normalize():x.addScaledVector(u,-x.dot(u)).normalize();
        const fd=h.clone().cross(w).normalize().multiplyScalar(1);const an=e.an*D;const dir=fd.clone().multiplyScalar(-1);const up=w.clone().multiplyScalar(-1);
        const f=dir.multiplyScalar(Math.cos(an)).addScaledVector(up,Math.sin(an)).normalize();if(f.dot(fd)>0&&0)f.negate();
        qf=rotTo(v(0,0,1),v(1,0,0),f,h.clone());
      }else if(e.ak){ // foot held somewhere in the air: pedal, sled, bench
        const t=two(H,v(e.ak[0]*m,e.ak[1],e.ak[2]),l1,l2,e.kp?v(m*e.kp[0],e.kp[1],e.kp[2]):v(m*.15,.2,1));M=t.M;E=t.E;h=t.h;qf=eul(e.fp,e.ft*m,e.fl||0);
      }else{
        const yaw=e.ft*m+(e.fw||0),q0=eul(0,yaw,0),pit=eul(e.fp,yaw,0),ball=v(m*e.fx+(e.fcx||0),J[S('toe')].y+e.fy,e.fz+(J[S('toe')].z-J[S('foot')].z)*Math.cos(yaw*D)),off=J[S('foot')].clone().sub(J[S('toe')]);off.x=0;if(e.fp<0&&!(e.fy>.05)){ball.set(m*e.fx+(e.fcx||0),e.fy,e.fz-.06);off.set(0,J[S('foot')].y,.06)} // toes up: roll on the heel
        const an=ball.clone().add(off.applyQuaternion(pit));qf=pit;const pole=(e.kp?v(m*e.kp[0],e.kp[1],e.kp[2]):v(m*(.18+e.kx),0,1).applyQuaternion(eul(0,yaw*.6,0)));const t=two(H,an,l1,l2,pole);M=t.M;E=t.E;h=t.h;if(E.distanceTo(an)>.004)X.slip=1;
      }
      put(S('th'),rotTo(r.tu,r.th,M.clone().sub(H),h));put(S('sh'),rotTo(r.tw,r.th,E.clone().sub(M),h));put(S('foot'),qf);put(S('toe'),e.fp>0&&e.tf==null&&!e.ak?eul(0,e.ft*m+(e.fw||0),0):e.toe?qf.clone().multiply(eul(-e.toe,0,0)):qf);
      /* shoulder girdle and arm */
      const chest=k=>v(k[0]*(e.hs?1:m),k[1],k[2]).applyQuaternion(qc).add(X.sp3);
      let tgt=e.h?v(e.h[0]*m+(e.hcx||0),e.h[1],e.h[2]):e.hc?chest(e.hc):null;
      const S0=at('sp3',J[S('ua1')].clone().sub(J.sp3));
      const a=e.af*D,b=e.aa*D;let u=v(m*Math.sin(b),-Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b));if(e.body)u.applyQuaternion(qc);
      const aim=tgt?tgt.clone().sub(S0).normalize():u.clone(),up=v(0,1,0).applyQuaternion(qc),el=aim.dot(up),lift=Math.max(0,Math.min(1,(el+.25)/1.15))*24+e.sh,fw=aim.dot(v(0,0,1).applyQuaternion(qc));
      put(S('cl'),qc.clone().multiply(eul(0,-m*(e.pro+Math.max(0,fw)*6),m*lift)));put(S('ua1'),Q[S('cl')]);
      const A=X[S('ua1')],a1=r.u.length(),a2=r.w.length(),grip=e.g?v(e.g[0]*m,e.g[1],e.g[2]):v(-m,0,0);if(e.gb)grip.applyQuaternion(qc);
      let AM,AE,ah,hk;const wrist=w=>{const k=w.clone().normalize();if(e.k)return v(e.k[0]*m,e.k[1],e.k[2]).normalize();return k};
      const hq=k=>{const g=grip.clone().addScaledVector(k,-grip.dot(k));if(g.lengthSq()<1e-4)g.set(0,0,1).addScaledVector(k,-k.z);g.normalize();let q=rotTo(r.k,r.g,k,g);if(e.wr)q=new Quaternion().setFromAxisAngle(g,e.wr*D*m).multiply(q);return q};
      if(tgt){const pole=e.e?v(e.e[0]*m,e.e[1],e.e[2]):v(m*.5,-1,-.4);if(e.eb)pole.applyQuaternion(qc);let dir=tgt.clone().sub(A),t;for(let i=0;i<4;i++){const q=hq(wrist(dir)),o=r.gc.clone().applyQuaternion(q);t=two(A,tgt.clone().sub(e.flat?r.k.clone().multiplyScalar(0).applyQuaternion(q):o),a1,a2,pole);dir=t.E.clone().sub(t.M)}AM=t.M;AE=t.E;ah=t.h}
      else{const rf=v(0,Math.sin(a),Math.cos(a)),ri=v(-m,0,0);if(e.body){rf.applyQuaternion(qc);ri.applyQuaternion(qc)}ri.addScaledVector(u,-ri.dot(u)).normalize();rf.addScaledVector(u,-rf.dot(u)).addScaledVector(ri,-rf.dot(ri)).normalize();
        const rr=rf.multiplyScalar(Math.cos(e.fr*D)).addScaledVector(ri,Math.sin(e.fr*D)).normalize(),w=u.clone().multiplyScalar(Math.cos(e.ef*D)).addScaledVector(rr,Math.sin(e.ef*D)).normalize();AM=A.clone().addScaledVector(u,a1);AE=AM.clone().addScaledVector(w,a2);ah=u.clone().cross(rr).normalize()}
      const uu=AM.clone().sub(A),ww=AE.clone().sub(AM),full=rotTo(r.u,r.h,uu,ah),lu=uu.clone().applyQuaternion(Q[S('cl')].clone().invert()).normalize(),sw=Q[S('cl')].clone().multiply(new Quaternion().setFromUnitVectors(r.u.clone().normalize(),lu));
      {const dt=r.u.clone().normalize().angleTo(lu)/D,f=Math.max(0,Math.min(1,(dt-80)/50));put(S('ua1'),sw.clone().slerp(full,lerp(.45,1,f*f*(3-2*f))))}Q[S('ua2')]=full;X[S('ua2')]=X[S('ua1')].clone().addScaledVector(uu,J[S('ua2')].distanceTo(J[S('ua1')])/a1);
      hk=hq(wrist(ww));const low=rotTo(r.w,r.h,ww,ah),gd=r.g.clone().applyQuaternion(hk);gd.addScaledVector(ww,-gd.dot(ww)/ww.lengthSq());const g0=r.g.clone();g0.addScaledVector(r.w,-g0.dot(r.w)/r.w.lengthSq());const tw=gd.lengthSq()>1e-4?rotTo(r.w,g0,ww,gd):low;
      Q[S('la1')]=low.clone().slerp(tw,.3);X[S('la1')]=AM;Q[S('la2')]=low.clone().slerp(tw,.72);X[S('la2')]=AM.clone().addScaledVector(ww,J[S('la2')].distanceTo(J[S('la1')])/a2);Q[S('hand')]=hk;X[S('hand')]=AE;
      const ax=r.g.clone().applyQuaternion(hk),cu=q=>new Quaternion().setFromAxisAngle(ax,q*D*(s==='L'?1:-1)*FS).multiply(hk);put(S('f1'),cu(e.cu*72));put(S('f2'),cu(e.cu*175));
      grips[s]={p:AE.clone().add(r.gc.clone().applyQuaternion(hk)),q:hk,g:ax,k:r.k.clone().applyQuaternion(hk),n:r.n.clone().applyQuaternion(hk)};
    }
    return{grips,chest:l=>v(...l).applyQuaternion(qc).add(X.sp3),qc,qp,X,Q};
  }
  let FS=-1;

  /* ---------- equipment ---------- */
  const C={steel:'#E4E9FA',dark:'#0A1A63',red:'#FF3B47',yel:'#FFCF0D',pad:'#0A1A63',frame:'#4F6BE0',grn:'#17B95E',wht:'#FFFFFF'};
  const Node=()=>({position:v(),quaternion:new Quaternion(),rotation:{x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z}},scale:{x:1,y:1,z:1,set(x,y,z){this.x=x;this.y=y;this.z=z},setScalar(s){this.set(s,s,s)}},children:[],visible:true,add(c){this.children.push(c);c.up=this},remove(c){this.children=this.children.filter(q=>q!==c)}});
  const eq=Node();
  const shape=(k,o,c,p)=>{const n=Object.assign(Node(),{k,c,...o});(p||eq).add(n);return n};
  const cyl=(r,l,m,p,ax='x')=>{const q=shape('cyl',{r,h:l},m,p);if(ax==='x')q.rotation.z=Math.PI/2;if(ax==='z')q.rotation.x=Math.PI/2;return q};
  const ball=(r,m,p)=>shape('ball',{r},m,p),arc=(r,t,a,m,p)=>shape('arc',{r,t,a},m,p),rbox=(x,y,z,m,p)=>shape('box',{s:[x,y,z]},m,p);
  const rod=(a,b,r,m,p)=>{const q=cyl(r,1,m,p,'y');stretch(q,a,b);return q};
  const stretch=(q,a,b)=>{const d=b.clone().sub(a),l=d.length()||1e-4;q.position.copy(a).addScaledVector(d,.5);q.scale.set(1,l,1);q.quaternion.setFromUnitVectors(v(0,1,0),d.multiplyScalar(1/l))};
  function barbell(o={}){const g=Node(),L=o.len||1.9;cyl(.014,L,C.steel,g);for(const s of[-1,1]){cyl(.024,.3,C.steel,g).position.x=s*(L/2-.12);if(o.plain)continue;const r=o.r||.205;const a=cyl(r,.05,C.red,g);a.position.x=s*(L/2-.22);cyl(r*.34,.056,C.wht,g).position.x=s*(L/2-.22);if(!o.one){const b=cyl(r*.82,.036,C.yel,g);b.position.x=s*(L/2-.165)}}g.fit=1;g.long=1;eq.add(g);return g}
  function dumbbell(){const g=Node();cyl(.015,.16,C.steel,g);for(const s of[-1,1]){cyl(.062,.085,C.dark,g).position.x=s*.1;cyl(.045,.012,C.yel,g).position.x=s*.154}g.fit=1;eq.add(g);return g}
  function kettle(){const g=Node(),b=ball(.095,C.red,g);b.position.y=-.155;const h=arc(.055,.014,Math.PI*1.25,C.wht,g);h.rotation.z=-Math.PI*.125;h.position.y=-.055;g.fit=1;eq.add(g);return g}
  function bench(o){const g=Node(),a=(o.a||0)*D,h=o.h??.45,back=o.back??.82,st=o.seat??.34;const s=rbox(.3,.07,st,C.pad,g);s.position.set(0,h-.035,(o.z||0)+st/2);const b=rbox(.3,.07,back,C.pad,g);b.position.set(0,h-.035+Math.sin(a)*back/2,(o.z||0)-Math.cos(a)*back/2);b.rotation.x=a;
    for(const [z,y] of[[(o.z||0)+st*.7,h-.07],[(o.z||0)-Math.cos(a)*back*.7,h-.07+Math.sin(a)*back*.7]]){rod(v(0,y,z),v(0,.03,z),.022,C.frame,g);cyl(.02,.42,C.frame,g).position.set(0,.025,z)}rod(v(0,.09,(o.z||0)+st*.7),v(0,.09,(o.z||0)-Math.cos(a)*back*.7),.02,C.frame,g);eq.add(g);return g}
  // Each entry builds its part once and returns a function that follows the figure.
  const EQ={
    bar:o=>{const g=barbell(o);return s=>{if(o.at){const p=s.chest(o.at==='back'?[0,.215,-.115]:[0,.165,.145]);g.position.copy(p)}else if(o.on==='hip'){g.position.copy(s.X.root).add(v(0,o.y??.02,.135).applyQuaternion(s.qp))}else{g.position.copy(s.grips.L.p).add(s.grips.R.p).multiplyScalar(.5);const d=s.grips.L.p.clone().sub(s.grips.R.p).normalize();if(o.one1){g.position.copy(s.grips[o.one1].p)}else g.quaternion.setFromUnitVectors(v(1,0,0),d)}}},
    db:o=>{const a=(o.only?[o.only]:['L','R']).map(k=>[k,dumbbell()]);return s=>{for(const [k,g] of a){g.position.copy(s.grips[k].p);g.quaternion.setFromUnitVectors(v(1,0,0),s.grips[k].g)}}},
    db1:o=>{const g=o.kb?kettle():dumbbell();g.scale.setScalar(o.kb?1.1:1.35);return s=>{g.position.copy(s.grips.L.p).add(s.grips.R.p).multiplyScalar(.5);if(o.off)g.position.add(v(...o.off));if(!o.kb)g.quaternion.setFromUnitVectors(v(1,0,0),o.ax?v(...o.ax):v(0,1,0));else{const k=s.grips.L.k.clone().add(s.grips.R.k).normalize();g.quaternion.setFromUnitVectors(v(0,-1,0),o.down?v(0,-1,0):k)}}},
    kb:o=>{const a=(o.only?[o.only]:['L','R']).map(k=>[k,kettle()]);return s=>{for(const [k,g] of a){g.position.copy(s.grips[k].p);const d=o.rack?s.grips[k].n.clone().multiplyScalar(-1):v(0,-1,0);if(o.swing)d.copy(s.grips[k].k);g.quaternion.setFromUnitVectors(v(0,-1,0),d)}}},
    plate:o=>{const g=Node();cyl(o.r||.17,.045,C.red,g,'z');cyl(.055,.05,C.wht,g,'z');g.fit=1;eq.add(g);return s=>{g.position.copy(s.grips.L.p).add(s.grips.R.p).multiplyScalar(.5);if(o.flat)g.rotation.x=Math.PI/2}},
    cable:o=>{const P=(o.p2?[o.p,[-o.p[0],o.p[1],o.p[2]]]:[o.p]).map(a=>v(...a)),two=o.p2;for(const p of P){const out=o.dir==='x'?v(Math.sign(p.x)*.12,0,0):v(0,0,o.back?-.12:.12);const t=p.clone().add(out),ht=Math.max(2.05,p.y+.12);const f=rbox(.13,ht,.1,C.frame);f.position.set(t.x,ht/2,t.z);const w=cyl(.045,.03,C.yel,null,o.dir==='x'?'z':'x');w.position.copy(p)}
      const ln=(two?['L','R']:o.only?[o.only]:o.rope||o.vee?['L','R']:['C']).map(k=>[k,cyl(.006,1,C.wht,null,'y')]);const main=(o.rope||o.vee)&&!two?cyl(.006,1,C.wht,null,'y'):null;const at=!two&&!o.rope&&!o.vee&&!o.only&&!o.ankle&&!o.nobar?cyl(.014,o.bar||.6,C.steel,null,'y'):null;
      return s=>{const c=s.grips.L.p.clone().add(s.grips.R.p).multiplyScalar(.5);if(at){at.position.copy(c);const d=s.grips.L.p.clone().sub(s.grips.R.p).normalize();at.quaternion.setFromUnitVectors(v(0,1,0),d)}
        if(o.ankle){stretch(ln[0][1],P[0],s.X['foot'+o.ankle]);return}
        if(two){stretch(ln[0][1],P[0].x>0===(!o.cross)?P[0]:P[1],s.grips.L.p);stretch(ln[1][1],P[0].x>0===(!o.cross)?P[1]:P[0],s.grips.R.p);return}
        if(main){const j=c.clone().lerp(P[0],Math.min(.5,.16/Math.max(.17,c.distanceTo(P[0]))));stretch(main,P[0],j);for(const [k,q] of ln){q.scale.x=q.scale.z=2;stretch(q,j,s.grips[k].p);q.scale.x=q.scale.z=2.2}return}
        stretch(ln[0][1],P[0],o.only?s.grips[o.only].p:c)}},
    bench:o=>{bench(o)},
    seat:o=>{const h=o.h??.46,z=o.z||0;rbox(.36,.07,.36,C.pad).position.set(0,h-.035,z);rod(v(0,h-.07,z),v(0,0,z-.02),.035,C.frame);rbox(.42,.04,.42,C.frame).position.set(0,.02,z);if(o.back){const a=(o.back-90)*D,L=o.bl||.62,b=rbox(.3,L,.07,C.pad);b.position.set(0,h+.02+Math.cos(a)*L/2,z-.17-Math.sin(a)*L/2);b.rotation.x=-a}},
    box:o=>{const q=rbox(...o.s,o.c||C.frame);q.position.set(...o.p);if(o.r)q.rotation.set(o.r[0]*D,(o.r[1]||0)*D,(o.r[2]||0)*D)},
    chestpad:o=>{const b=rbox(.3,.5,.07,C.pad);b.position.set(...o.p);b.rotation.x=(o.r||0)*D;rod(v(o.p[0],o.p[1]-.2,o.p[2]+.04),v(0,0,o.p[2]+.12),.03,C.frame)},
    backpad:o=>{const g=Node(),b=rbox(.4,.95,.07,C.pad,g);b.position.set(0,-.02,-.185);if(o.sh)for(const x of[-1,1]){const q=rbox(.11,.09,.24,C.pad,g);q.position.set(x*.15,.345,-.03)}if(o.only)b.visible=false;eq.add(g);return s=>{g.position.copy(s.X.sp3);g.quaternion.copy(s.qc)}},
    hang:o=>{const y=o.y||2.25;cyl(.016,1.5,C.steel).position.set(0,y,o.z||0);for(const s of[-1,1])rod(v(s*.75,y,o.z||0),v(s*.75,0,o.z||0),.028,C.frame)},
    dip:o=>{for(const s of[-1,1]){const x=s*(o.x||.29);cyl(.018,.6,C.steel,null,'z').position.set(x,o.y||1.05,o.z||0);for(const z of[-.27,.27])rod(v(x,o.y||1.05,(o.z||0)+z),v(x,0,(o.z||0)+z),.022,C.frame)}},
    smith:o=>{for(const s of[-1,1])rod(v(s*.68,2.15,o.z||0),v(s*.68,0,o.z||0),.022,C.frame)},
    lever:o=>{const a=['L','R'].map(k=>[k,cyl(.02,1,C.frame,null,'y'),cyl(.017,.13,C.dark,null,'y')]);const b=rbox(.5,1.5,.12,C.frame);b.position.set(0,.75,o.p[2]+(o.off??-.12));if(o.nob)b.visible=false;return s=>{for(const [k,q,h] of a){const m=k==='L'?1:-1,g=s.grips[k];stretch(q,v(o.p[0]*m,o.p[1],o.p[2]),g.p.clone().add(g.n.clone().multiplyScalar(0)));h.position.copy(g.p);h.quaternion.setFromUnitVectors(v(0,1,0),g.g);h.scale.y=1}}},
    shin:o=>{const g=Node();cyl(.052,o.one?.2:.44,C.pad,g);eq.add(g);const a=rod(v(),v(0,1,0),.02,C.frame);return s=>{const a1=o.one,p=a1?s.X['foot'+a1].clone():s.X.footL.clone().add(s.X.footR).multiplyScalar(.5),k=a1?s.X['sh'+a1].clone():s.X.shL.clone().add(s.X.shR).multiplyScalar(.5),d=p.clone().sub(k).normalize(),side=v(1,0,0).cross(d).normalize();p.addScaledVector(d,-.035).addScaledVector(side,o.f?-.095:.1);g.position.copy(p);stretch(a,v(.26,k.y,k.z),v(.26,p.y,p.z));}},
    knee:o=>{const g=cyl(.055,.44,C.pad);return s=>{const p=s.X.shL.clone().add(s.X.shR).multiplyScalar(.5);g.position.set(0,p.y+(o.y??.1),p.z+(o.z??-.08))}},
    sled:o=>{const g=Node();rbox(.62,.5,.05,C.frame,g);g.fit=1;g.long=1;eq.add(g);for(const s of[-1,1]){rod(v(s*.36,o.a[1],o.a[2]),v(s*.36,o.b[1],o.b[2]),.022,C.frame)}const d=v(0,o.b[1]-o.a[1],o.b[2]-o.a[2]).normalize();g.quaternion.setFromUnitVectors(v(0,0,1),d);if(!o.flat)for(const s of[-1,1]){const p=cyl(.17,.05,C.red,g);p.position.set(s*.42,0,.05);}return s=>{const p=o.one?s.X['toe'+o.one].clone().add(s.X['foot'+o.one]).multiplyScalar(.5):s.X.toeL.clone().add(s.X.toeR).add(s.X.footL).add(s.X.footR).multiplyScalar(.25);if(o.one)p.x=0;p.addScaledVector(d,.075+(o.d||0));g.position.copy(p)}},
    ball:o=>{const q=ball(o.r||.28,o.c||C.red);q.position.set(...(o.p||[0,.28,0]));if(o.hand)return s=>q.position.copy(s.grips.L.p).add(s.grips.R.p).multiplyScalar(.5)},
    wheel:o=>{const q=cyl(.085,.05,C.dark);cyl(.013,.34,C.yel,q,'y');return s=>{q.position.copy(s.grips.L.p).add(s.grips.R.p).multiplyScalar(.5);q.position.y=.085}},
    band:o=>{const q=cyl(.011,1,C.yel,null,'y');return s=>stretch(q,s.grips.L.p,s.grips.R.p)},
    bands:o=>{const a=['L','R'].map(k=>cyl(.011,1,C.yel,null,'y'));return s=>{a.forEach((q,i)=>stretch(q,o.p?v((i?-1:1)*o.p[0],o.p[1],o.p[2]):s.X[i?'toeR':'toeL'],s.grips[i?'R':'L'].p))}},
    ropes:o=>{const a=['L','R'].map((k,i)=>[k,Array.from({length:16},()=>cyl(.018,1,C.dark,null,'y'))]);return(s,ph)=>{for(const [k,q] of a){const h=s.grips[k].p,n=q.length,pt=i=>{const f=i/n;return v(lerp(h.x,h.x*1.3,f),Math.max(.02,lerp(h.y,.02,Math.min(1,f*1.25))+Math.sin(f*9-ph*6.28*2+(k==='L'?0:Math.PI))*.1*(1-f)),h.z+f*1.5)};q.forEach((c,i)=>stretch(c,pt(i),pt(i+1)))}}},
    rail:o=>{for(const s of[-1,1])rod(v(s*.4,o.y||1,o.z||.4),v(s*.4,0,o.z||.4),.025,C.frame);cyl(.018,.9,C.steel).position.set(0,o.y||1,o.z||.4)},
    tbar:o=>{const g=Node();eq.add(g);const r=cyl(.016,1,C.steel,g,'y'),p=cyl(.17,.05,C.red,g,'y');return s=>{const c=s.grips.L.p.clone().add(s.grips.R.p).multiplyScalar(.5),e=v(0,.03,o.z??-1.0),d=c.clone().sub(e).normalize(),f=c.clone().addScaledVector(d,.3);if(o.one)c.copy(s.grips[o.one].p);if(o.near)f.copy(c).addScaledVector(d,.05);stretch(r,e,f);p.position.copy(c).addScaledVector(d,o.near?-.24:.17);p.quaternion.setFromUnitVectors(v(0,1,0),d)}},
    skip:o=>{const g=Node(),a=arc(1,.008,Math.PI,C.yel,g);a.rotation.z=Math.PI;eq.add(g);return(s,ph)=>{const l=s.grips.L.p,r=s.grips.R.p;g.position.copy(l).add(r).multiplyScalar(.5);const w=l.distanceTo(r)/2;a.scale.set(w,.99,1);g.rotation.x=-ph*Math.PI*2}},
    trap:o=>{const g=Node();for(const s of[-1,1]){cyl(.016,.7,C.steel,g,'z').position.x=s*.33;const a=cyl(.205,.05,C.red,g);a.position.x=s*.72;cyl(.07,.056,C.wht,g).position.x=s*.72;cyl(.02,.42,C.steel,g).position.x=s*.6}for(const z of[-.35,.35])cyl(.016,.66,C.steel,g).position.z=z;g.fit=1;g.long=1;eq.add(g);return s=>g.position.copy(s.grips.L.p).add(s.grips.R.p).multiplyScalar(.5)}
  };


  const place=(n,p)=>{for(let q=n;q;q=q.up){p.x*=q.scale.x;p.y*=q.scale.y;p.z*=q.scale.z;const r=q.rotation;if(r.x||r.y||r.z)p.applyQuaternion(new Quaternion().setFromEuler(new Euler(r.x,r.y,r.z)));p.applyQuaternion(q.quaternion).add(q.position)}return p};

  /* ---------- movement over time ---------- */
  const smooth=t=>t*t*t*(t*(6*t-15)+10);
  function poseAt(m,ph){
    const K=m.k,n=K.length;if(m.loop){const f=ph*n,i=Math.floor(f)%n,t=f-Math.floor(f);return mix(K[i],K[(i+1)%n],m.soft?t:(1-Math.cos(t*Math.PI))/2)}
    if(n===1)return K[0];
    // lower or stretch slower than you lift, with a short stop at each end
    const [a,b,c]=m.tempo||[.4,.1,.38];let u=ph<a?smooth(ph/a):ph<a+b?1:ph<a+b+c?1-smooth((ph-a-b)/c):0;const f=u*(n-1),i=Math.min(n-2,Math.floor(f)),t=f-i;return mix(K[i],K[i+1],t);
  }
  const merge=(b,k)=>{const o={...b,...k};for(const s of 'LR')if((b[s]||k[s]))o[s]={...(b[s]||{}),...(k[s]||{})};o.pp??=0;o.cp??=o.pp;o.hp??=headFor(o.cp);return o};
  const headFor=cp=>cp>55?cp-30:cp<-55?cp+8:cp*.35;

  /* ---------- the flat body ---------- */
  // Half widths along each part: [place, outer/inner, front, back]. Interpolated smoothly.
  const PROF={
    thigh:{m:[[0,.09,.082,.1],[.16,.094,.094,.1],[.36,.088,.095,.088],[.62,.073,.079,.07],[.86,.057,.062,.052],[1,.053,.057,.05]],f:[[0,.095,.082,.108],[.16,.096,.09,.102],[.36,.084,.087,.084],[.62,.067,.07,.064],[.86,.052,.056,.047],[1,.048,.052,.046]]},
    shin:{m:[[0,.052,.054,.05],[.12,.056,.05,.064],[.3,.058,.045,.077],[.52,.047,.04,.06],[.8,.033,.034,.036],[1,.031,.034,.03]],f:[[0,.047,.05,.046],[.12,.05,.046,.058],[.3,.052,.042,.069],[.52,.042,.037,.053],[.8,.029,.031,.032],[1,.028,.031,.028]]},
    upper:{m:[[-.08,.052,.052,.052],[.08,.066,.064,.062],[.26,.06,.056,.056],[.5,.048,.056,.054],[.78,.04,.046,.043],[1,.038,.038,.038]],f:[[-.08,.043,.043,.043],[.08,.053,.052,.05],[.26,.047,.045,.045],[.5,.038,.043,.041],[.78,.033,.037,.035],[1,.031,.032,.032]]},
    fore:{m:[[0,.041,.04,.04],[.16,.05,.046,.046],[.36,.046,.044,.044],[.68,.034,.033,.033],[1,.026,.026,.026]],f:[[0,.034,.034,.034],[.16,.04,.038,.038],[.36,.037,.036,.036],[.68,.028,.027,.027],[1,.022,.022,.022]]},
    // torso: the place is a height in the resting body
    torso:{m:[[.885,.085,.07,.09],[.93,.145,.09,.124],[.99,.165,.1,.132],[1.06,.153,.103,.1],[1.13,.14,.1,.08],[1.2,.146,.106,.088],[1.28,.164,.12,.108],[1.36,.184,.136,.122],[1.43,.176,.118,.118],[1.485,.13,.08,.1],[1.53,.068,.056,.07],[1.57,.05,.048,.052]],f:[[.85,.085,.07,.1],[.895,.152,.088,.13],[.95,.172,.096,.136],[1.03,.146,.092,.098],[1.12,.12,.086,.074],[1.2,.127,.096,.08],[1.28,.142,.122,.092],[1.34,.152,.14,.1],[1.42,.145,.1,.098],[1.475,.108,.066,.082],[1.52,.055,.046,.056],[1.56,.041,.04,.043]]}
  };
  const prof=(P,t)=>{let i=0;while(i<P.length-2&&t>P[i+1][0])i++;const a=P[i],b=P[i+1],f=clamp((t-a[0])/(b[0]-a[0]),0,1),p=P[i-1]||a,n=P[i+2]||b,h=k=>{const d=b[0]-a[0],m0=i?(b[k]-p[k])/(b[0]-p[0])*d:(b[k]-a[k]),m1=n!==b?(n[k]-a[k])/(n[0]-a[0])*d:(b[k]-a[k]),q=f*f,c=q*f;return(2*c-3*q+1)*a[k]+(c-2*q+f)*m0+(3*q-2*c)*b[k]+(c-q)*m1};return[h(1),h(2),h(3)]};
  // Muscles: [name, from, to, angle at start, angle at end, half width at start, half width at end]. 0 = front, 90 = outside, 180 = back.
  const MU={
    thigh:[['glutes',-.13,.17,158,150,46,30],['quads',.03,.86,14,2,31,24],['quads',.12,.96,70,52,25,28],['quads',.36,.985,-50,-40,27,31],['adductors',0,.56,-78,-76,38,16],['hams',.13,.97,146,138,33,24],['hams',.13,.97,206,214,30,26],['abductors',-.08,.16,76,78,34,18]],
    shin:[['calves',.03,.57,142,136,38,30],['calves',.03,.62,216,218,36,30],['calves',.55,.95,180,180,58,22],['_',.05,.86,44,34,40,28],['_',.08,.7,-46,-40,34,22]],
    upper:[['delts',-.13,.43,48,60,66,22],['reardelt',-.1,.4,152,132,38,16],['biceps',.3,.985,12,6,74,56],['triceps',.27,.94,146,156,46,42],['triceps',.22,.88,222,212,32,34]],
    fore:[['forearms',.02,.82,40,24,50,32],['forearms',.02,.74,142,154,48,34],['forearms',.03,.7,-62,-44,48,30]],
    // on the torso the angle is measured for the left side and mirrored
    torso:[['chest',1.275,1.452,42,46,42,40],['abs',1.226,1.292,20,20,19,19],['abs',1.156,1.222,20,20,19,19],['abs',1.086,1.152,20,20,19,19],['abs',.93,1.082,8,19,6,18],['obliques',.99,1.275,68,72,28,29],['lats',1.075,1.395,142,120,20,38],['upback',1.32,1.47,143,138,26,34],['traps',1.21,1.53,175,158,3,24],['lowback',1.0,1.22,166,167,12,11],['glutes',.875,1.05,138,142,50,36],['abductors',.95,1.05,88,88,14,18]]
  };
  let TR={};
  const COL={line:'#0B2AA6',base:'#6A84E8',mus:'#A9B9F6',p:'#FFCF0D',s:'#FFE99B',field:'#1238CC',hair:'#0A1A63',shoe:'#FFFFFF',far:'#2A4CD6'};
  let P1=new Set(),P2=new Set();
  const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mixc=(a,b,t)=>{const x=hex(a),y=hex(b);return `rgb(${x.map((q,i)=>Math.round(lerp(q,y[i],t))).join(',')})`};

  // camera: straight on, no perspective
  const cam={R:v(1,0,0),U:v(0,1,0),F:v(0,0,1),s:1,x:0,y:0};
  const aim=(az,el)=>{az*=D;el*=D;cam.F=v(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));cam.R=v(Math.cos(az),0,-Math.sin(az));cam.U=cam.F.clone().cross(cam.R)};
  const px=p=>[p.dot(cam.R)*cam.s+cam.x,-p.dot(cam.U)*cam.s+cam.y],depth=p=>p.dot(cam.F);

  // A tube seen flat: centre line, front and outside directions and half widths at n places.
  function tube(n,at){const o=[];for(let i=0;i<n;i++)o.push(at(i/(n-1)));
    for(let i=0;i<n;i++){const a=o[Math.max(0,i-1)].c,b=o[Math.min(n-1,i+1)].c,q=o[i];q.ax=b.clone().sub(a).normalize();const x=b.dot(cam.R)-a.dot(cam.R),y=b.dot(cam.U)-a.dot(cam.U),l=Math.hypot(x,y)||1e-6;q.n=[-y/l,x/l];
      const N=cam.R.clone().multiplyScalar(q.n[0]).addScaledVector(cam.U,q.n[1]);N.addScaledVector(q.ax,-N.dot(q.ax)).normalize();const f=N.dot(q.f),s=N.dot(q.l),[w,fr,bk]=q.w;q.h=[Math.hypot(s*w,f*(f>0?fr:bk)),Math.hypot(s*w,f*(f<0?fr:bk))];q.p=px(q.c)}
    return o}
  function outline(o,skip=0){const s=cam.s,A=[],B=[];for(const q of o){A.push([q.p[0]+q.n[0]*q.h[0]*s,q.p[1]-q.n[1]*q.h[0]*s]);B.push([q.p[0]-q.n[0]*q.h[1]*s,q.p[1]+q.n[1]*q.h[1]*s])}
    const cap=(q,e,from,to)=>{const c=[(from[0]+to[0])/2,(from[1]+to[1])/2],r=[from[0]-c[0],from[1]-c[1]],d=[q.n[1]*e,q.n[0]*e],R=Math.hypot(...r)*(q.cap??.85),k=[];for(let i=1;i<8;i++){const a=i/8*Math.PI;k.push([c[0]+r[0]*Math.cos(a)+d[0]*R*Math.sin(a),c[1]+r[1]*Math.cos(a)+d[1]*R*Math.sin(a)])}return k};
    const l=o.length-1;const e=cap(o[l],1,A[l],B[l]),k=skip,full=[...A,...e,...B.slice().reverse(),...cap(o[0],-1,B[0],A[0])];full.edge=[...A.slice(k),...e,...B.slice(k).reverse()];return full}
  // A muscle on that tube, cut off where the body turns away from us.
  function patch(o,at,[name,t0,t1,a0,a1,h0,h1],mir){const n=15,A=[],B=[];let vis=0;
    for(let i=0;i<n;i++){const u=i/(n-1),t=lerp(t0,t1,.012+u*.976),q=at(t);if(!q)continue;const k=Math.pow(1-Math.pow(Math.abs(2*u-1),2.7),1/2.7),ax=q.ax||o.axis(t),F=cam.F.clone().addScaledVector(ax,-cam.F.dot(ax));let pv=Math.atan2(F.dot(q.l),F.dot(q.f))/D;
      let c=lerp(a0,a1,u);if(mir)c=-c;let d=((c-pv)%360+540)%360-180;const h=lerp(h0,h1,u)*k,r=(q.w[0]+q.w[1])/2,g=.0036/r/D,lo=Math.max(d-h+g,-84),hi=Math.min(d+h-g,84);if(hi-lo<1.5){if(A.length&&vis>1)break;continue}vis++;
      const pt=x=>{const p=(x+pv)*D,cf=Math.cos(p),sf=Math.sin(p);return px(q.c.clone().addScaledVector(q.f,cf*(cf>0?q.w[1]:q.w[2])*.972).addScaledVector(q.l,sf*q.w[0]*.972))};A.push(pt(lo));B.push(pt(hi))}
    if(A.length<3)return null;return{name,p:[...A,...B.reverse()]}}
  // closed smooth path through midpoints
  function path(g,p,close=true){const n=p.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];const s=m(p[n-1],p[0]);g.moveTo(...s);for(let i=0;i<n;i++){const q=m(p[i],p[(i+1)%n]);g.quadraticCurveTo(...p[i],...q)}if(close)g.closePath()}
  const open=(g,p)=>{g.moveTo(...p[0]);for(let i=1;i<p.length-1;i++)g.quadraticCurveTo(...p[i],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);g.lineTo(...p[p.length-1])};
  // round the corners of a convex shape but keep its straight edges
  const soften=p=>p.flatMap((a,i)=>{const b=p[(i+1)%p.length];return[a,[lerp(a[0],b[0],.3),lerp(a[1],b[1],.3)],[lerp(a[0],b[0],.7),lerp(a[1],b[1],.7)]]});
  const hull=p=>{p=p.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const h=[],cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);for(const q of[p,p.slice().reverse()]){const s=h.length;for(const a of q){while(h.length>=s+2&&cr(h[h.length-2],h[h.length-1],a)<=0)h.pop();h.push(a)}h.pop()}return h};
  const poly=(g,p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath()};

  function bodyParts(s){
    const k=sexNow,out=[],limb=(A,B,Qa,f0,l0,P,M,skip)=>{const f=f0.clone().applyQuaternion(Qa),l=l0.clone().applyQuaternion(Qa),ax=B.clone().sub(A).normalize(),lo=P[0][0],at=t=>({c:A.clone().lerp(B,t),f,l,w:prof(P,t),ax}),o=tube(20,u=>at(lerp(lo,1,u)));return{o:outline(o,skip),m:M.map(q=>patch(o,at,q,0)).filter(Boolean)}};
    /* torso: the centre line follows the spine */
    const B=[['root',.985],['sp1',1.06],['sp2',1.17],['sp3',1.26]],spine=y=>{let i=0;while(i<2&&y>B[i+1][1])i++;let t=clamp((y-B[i][1])/(B[i+1][1]-B[i][1]),0,1);t=t*t*(3-2*t);const z=y>1.5?.012:0,g=(n,l)=>l.applyQuaternion(Q[n]),a=B[i][0],b=B[i+1][0],pos=n=>at(n,v(0,y,z).sub(J[n]));return{c:pos(a).lerp(pos(b),t),f:g(a,v(0,0,1)).lerp(g(b,v(0,0,1)),t).normalize(),l:g(a,v(1,0,0)).lerp(g(b,v(1,0,0)),t).normalize()}};
    const TP=PROF.torso[k],y0=TP[0][0],y1=TP[TP.length-1][0],ta=y=>({...spine(y),w:prof(TP,y)}),to=tube(34,u=>{const q=ta(lerp(y0,y1,u));q.cap=u<.5?.35:.2;return q});
    const near=y=>to[Math.round(clamp((y-y0)/(y1-y0),0,1)*33)].ax,tq=y=>({...ta(y),ax:near(y)}),sc=k==='f'?y=>(y-.885)/(1.57-.885)*(1.56-.85)+.85:y=>y;
    const tm=[];for(const q of MU.torso)for(const m of[0,1]){const r=patch(to,tq,[q[0],sc(q[1]),sc(q[2]),...q.slice(3)],m);if(r)tm.push(r)}
    out.push({d:depth(s.chest([0,.1,0])),tone:0,parts:[{o:outline(to),m:tm}]});
    /* head and neck */
    out.push({d:depth(X.head)+(cam.F.dot(v(0,0,1).applyQuaternion(Q.sp3))>.35?.03:0),tone:0,head:1,f:v(0,0,1).applyQuaternion(Q.head),u:v(0,1,0).applyQuaternion(Q.head),l:v(1,0,0).applyQuaternion(Q.head),c:at('head',v(0,.046,.012)),n:[at('neck',v(0,-.03,-.004)),at('head',v(0,.02,-.018))]});
    for(const g of 'LR'){const r=rest[g],m=g==='L'?1:-1,G=q=>q+g;
      const th=limb(X[G('th')],X[G('sh')],Q[G('th')],v(0,0,1),v(m,0,0),PROF.thigh[k],MU.thigh,5),sh=limb(X[G('sh')],X[G('foot')],Q[G('sh')],v(0,0,1),v(m,0,0),PROF.shin[k],MU.shin);
      const fy=-J[G('foot')].y,ty=-J[G('toe')].y,ft=(j,l)=>[-.037,.037].flatMap(x=>l.map(([z,y])=>px(at(G(j),r.fz.clone().multiplyScalar(z).addScaledVector(r.fx,x*(z>.1?1.1:1)).add(v(0,y,0))))));
      const shoe=[soften(hull(ft('foot',[[-.062,fy+.012],[-.05,fy],[-.068,fy+.045],[-.05,.012],[.045,.016],[.155,fy+.058],[.155,fy]]))),soften(hull(ft('toe',[[-.012,.028],[-.012,ty],[.075,ty],[.092,ty+.018],[.07,ty+.045]])))];
      const dt=depth(X[G('sh')])-depth(X[G('th')]),flat=Math.abs(cam.F.dot(v(1,0,0).applyQuaternion(Q.root)))<.6;out.push({d:flat&&dt<.16?out[0].d-.3+depth(X[G('foot')])*.01:(depth(X[G('th')])*1.2+depth(X[G('sh')])+depth(X[G('foot')])*.6)/2.8,side:g,parts:[th,sh],shoe});
      const ua=limb(X[G('ua1')],X[G('la1')],Q[G('ua2')],r.bi,r.out,PROF.upper[k],MU.upper,5),fo=limb(X[G('la1')],X[G('hand')],Q[G('la1')],r.bi2,r.out2,PROF.fore[k],MU.fore);
      out.push({d:(depth(X[G('ua1')])+depth(X[G('la1')])*1.2+depth(X[G('hand')]))/3.2,side:g,arm:1,parts:[ua,fo],hand:[X[G('hand')],X[G('f1')],X[G('f2')],at(G('f2'),J[G('ft')].clone().sub(J[G('f2')]))].map(px)})}
    return out;
  }
  function drawBody(g,b){
    const s=cam.s,gap=Math.max(2,.0125*s),far=b.tone>0,base=far?mixc(COL.base,COL.field,b.tone):COL.base,tint=n=>{const c=P1.has(n)?COL.p:P2.has(n)?COL.s:COL.mus;return far?mixc(c,COL.field,b.tone*(P1.has(n)||P2.has(n)?.75:1)):c};
    g.lineJoin=g.lineCap='round';
    if(b.head){const f=b.f,F=cam.F,[nx,ny]=px(b.c),r=(a,c,d)=>{const e=(p,q)=>Math.hypot(p.dot(cam.R)*q,0);return[a,c,d]},E=(c,rl,ru,rf,col,grow=0)=>{ // outline of an egg turned any way
        const M=[[b.l,rl],[b.u,ru],[f,rf]],xx=M.reduce((q,[a,k])=>q+(a.dot(cam.R)*k)**2,0),yy=M.reduce((q,[a,k])=>q+(a.dot(cam.U)*k)**2,0),xy=M.reduce((q,[a,k])=>q+a.dot(cam.R)*a.dot(cam.U)*k*k,0),t=Math.atan2(2*xy,xx-yy)/2,c1=Math.sqrt(xx*Math.cos(t)**2+yy*Math.sin(t)**2+xy*Math.sin(2*t)),c2=Math.sqrt(Math.max(1e-6,xx*Math.sin(t)**2+yy*Math.cos(t)**2-xy*Math.sin(2*t))),[x,y]=px(c);g.moveTo(x+c1*s*Math.cos(t),y-c1*s*Math.sin(t));g.ellipse(x,y,c1*s+grow,c2*s+grow,-t,0,6.2832)};
      const o=(x,y,z)=>b.c.clone().addScaledVector(b.l,x).addScaledVector(b.u,y).addScaledVector(f,z),fm=sexNow==='f',nw=(fm?.092:.114)*s,[a,c]=b.n.map(px);
      const skull=gr=>{g.beginPath();E(o(0,.012,-.002),.077,.1,.097,0,gr);E(o(0,-.05,.028),.054,.062,.06,0,gr);E(o(0,-.012,.09),.011,.024,.017,0,gr)};
      // neck, then a thin gap round the head
      g.strokeStyle=base;g.lineWidth=nw;g.beginPath();g.moveTo(...a);g.lineTo(...c);g.stroke();
      if(fm&&f.dot(F)>.5){g.fillStyle=COL.hair;g.beginPath();E(o(0,.004,-.02),.094,.112,.1);g.fill()}
      g.fillStyle=COL.field;skull(gap);g.fill();g.fillStyle=COL.mus;skull(0);g.fill();
      g.save();g.beginPath();E(o(0,.018,-.008),.081,.102,.099);g.clip();const N=[b.u.dot(cam.R)*.78-f.dot(cam.R)*.62,b.u.dot(cam.U)*.78-f.dot(cam.U)*.62],nl=Math.hypot(...N)||1,off=.036+.026*Math.max(0,f.dot(F))-.16*Math.max(0,-f.dot(F)),[x,y]=px(o(0,.012,0)),n=[N[0]/nl,N[1]/nl],q=[x+n[0]*off*s,y-n[1]*off*s],w=.3*s;
      g.fillStyle=COL.hair;g.beginPath();g.moveTo(q[0]-n[1]*w,q[1]-n[0]*w);g.quadraticCurveTo(q[0]-n[0]*.03*s,q[1]+n[1]*.03*s,q[0]+n[1]*w,q[1]+n[0]*w);g.lineTo(q[0]+n[1]*w+n[0]*w,q[1]+n[0]*w-n[1]*w);g.lineTo(q[0]-n[1]*w+n[0]*w,q[1]-n[0]*w-n[1]*w);g.fill();g.restore();
      for(const e of[-1,1]){if(b.l.dot(F)*e>.25){const[ex,ey]=px(o(e*.075,-.012,-.012));g.fillStyle=COL.base;g.beginPath();g.ellipse(ex,ey,.013*s*b.l.dot(F)*e+1,.02*s,0,0,6.2832);g.fill()}}
      return}
        // the gap that separates this limb from what is behind it
    if(b.side){g.strokeStyle=COL.field;g.lineWidth=gap*2;g.lineCap='butt';b.parts.forEach((p,i)=>{g.beginPath();if(i)path(g,p.o);else open(g,p.o.edge);g.stroke()});g.lineCap='round';if(b.shoe)for(const h of b.shoe){g.beginPath();path(g,h);g.lineWidth=gap*2+.014*s;g.stroke()}}
    if(b.hand){const l=w=>{g.beginPath();b.hand.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.lineWidth=w;g.stroke()},hw=(sexNow==='f'?.046:.054)*s;g.strokeStyle=COL.field;l(hw+gap*2);g.strokeStyle=far?mixc(COL.mus,COL.field,b.tone):COL.mus;l(hw)}
    if(b.shoe){g.fillStyle=g.strokeStyle=far?mixc(COL.shoe,COL.field,b.tone):COL.shoe;g.lineWidth=.014*s;for(const h of b.shoe){g.beginPath();path(g,h);g.fill();g.stroke()}}
    g.fillStyle=base;for(const p of b.parts){g.beginPath();path(g,p.o);g.fill()}
    for(const hot of[0,1])for(const p of b.parts)for(const m of p.m){if((P1.has(m.name)||P2.has(m.name)?1:0)!==hot)continue;g.fillStyle=tint(m.name);g.beginPath();path(g,m.p);g.fill()}
  }

  /* equipment as flat shapes */
  function things(list,n=eq,fit=false,o={}){for(const c of n.children){if(c.visible===false)continue;if(c.k)list.push({n:c,fit:fit||c.fit});things(list,c,fit||c.fit)}return list}
  function geom(n){
    if(n.k==='ball'){const c=place(n,v());return{c,r:n.r*n.scale.x*(n.up?n.up.scale.x:1)}}
    if(n.k==='box'){const[x,y,z]=n.s,r=Math.min(.022,x/2.2,y/2.2,z/2.2),p=[];for(const a of[-1,1])for(const b of[-1,1])for(const c of[-1,1])p.push(place(n,v(a*(x/2-r),b*(y/2-r),c*(z/2-r))));return{c:place(n,v()),p,r}}
    if(n.k==='cyl'){const a=place(n,v(0,n.h/2,0)),b=place(n,v(0,-n.h/2,0)),e=place(n,v(n.r,n.h/2,0)).sub(a),f=place(n,v(0,n.h/2,n.r)).sub(a);return{c:a.clone().add(b).multiplyScalar(.5),a,b,e,f}}
    const p=[];for(let i=0;i<=26;i++){const a=i/26*n.a;p.push(place(n,v(Math.cos(a)*n.r,Math.sin(a)*n.r,0)))}return{c:p[13],p}
  }
  function drawThing(g,n,q,tone){
    const s=cam.s,k=TR[n.c]||n.c,c=tone?mixc(k,COL.field,tone):k;g.lineJoin=g.lineCap='round';g.fillStyle=g.strokeStyle=c;
    if(n.k==='ball'){const[x,y]=px(q.c);g.beginPath();g.arc(x,y,q.r*s,0,6.2832);g.fill();return}
    if(n.k==='arc'){g.lineWidth=Math.max(1.6,n.t*2*s*(n.r<.5?1:1));g.beginPath();q.p.forEach((p,i)=>i?g.lineTo(...px(p)):g.moveTo(...px(p)));g.stroke();return}
    if(n.k==='box'){poly(g,hull(q.p.map(px)));g.lineWidth=q.r*2*s;g.fill();g.stroke();return}
    const r=q.e.length(),l=q.a.distanceTo(q.b);
    if(r<.03&&l>r*2){g.lineWidth=Math.max(1.8,r*2*s);g.beginPath();g.moveTo(...px(q.a));g.lineTo(...px(q.b));g.stroke();return}
    const N=r>.05?56:20,ring=o=>Array.from({length:N},(_,i)=>{const t=i/N*6.2832;return px(o.clone().addScaledVector(q.e,Math.cos(t)).addScaledVector(q.f,Math.sin(t)))});
    const A=ring(q.a),B=ring(q.b),ax=q.a.clone().sub(q.b).normalize().dot(cam.F);if(Math.abs(ax)>.25&&r>.05){g.fillStyle=mixc(k,'#0A1A63',.35);poly(g,hull([...A,...B]));g.fill();g.fillStyle=c;poly(g,ax>0?A:B);g.fill()}else{poly(g,hull([...A,...B]));g.lineWidth=Math.min(.014,l*.3)*s;g.fill();g.stroke()}
  }

  /* ---------- one picture ---------- */
  const VIEW={front:[0,0],back:[180,0],top:[0,86],side:[80,0]};
  function setMove(m){
    eq.children=[];const M={...m,k:m.k.map(k=>merge(m.b||{},k))};M.up=(m.eq||[]).map(e=>typeof e==='string'?[e,{}]:e).map(([n,o])=>EQ[n](o||{})).filter(Boolean);
    const w=m.v||'side';M.view=Array.isArray(w)?w:VIEW[w];aim(...M.view);cam.s=1;cam.x=cam.y=0;
    let a=1e9,b=-1e9,c=1e9,d=-1e9;const inc=(p,r=0)=>{const x=p.dot(cam.R),y=p.dot(cam.U);a=Math.min(a,x-r);b=Math.max(b,x+r);c=Math.min(c,y-r);d=Math.max(d,y+r)};
    for(let i=0;i<14;i++){const s=solve(poseAt(M,i/14));for(const k in X)if(X[k] instanceof Vector3)inc(X[k],/toe|foot/.test(k)?.075:/th|sh|sp/.test(k)?.1:.06);inc(at('head',v(0,.05,0)),.12);for(const f of M.up)f(s,i/14);for(const t of things([]))if(t.fit){const q=geom(t.n);if(q.a){inc(q.a,q.e.length()*(Math.abs(q.a.clone().sub(q.b).normalize().dot(cam.F))>.5?1:.6));inc(q.b,q.e.length()*.6)}else inc(q.c,.09)}}
    if(M.view[1]<40)c=Math.min(c,-.03);M.box=[a,b,c,d];return M;
  }
  function draw(g,W,H,M,ph,o={}){
    aim(...M.view);const[a,b,c,d]=M.box,pad=o.pad??.07,s=cam.s=Math.min(W*(1-pad*2)/(b-a),H*(1-pad*2)/(d-c),(o.max||1e9));cam.x=W/2-(a+b)/2*s;cam.y=H/2+(c+d)/2*s+(M.view[1]<40?H*.012:0);
    const S=solve(poseAt(M,ph));if(o.dt!=null)easeArms(o.dt);for(const f of M.up)f(S,ph);
    g.clearRect(0,0,W,H);
    const flat=M.view[1]<40;
    if(flat){const y=cam.y+.004*s;g.strokeStyle=COL.line;g.lineCap='round';g.lineWidth=.03*s;g.beginPath();const x0=Math.max(W*.05,cam.x+(a-.12)*s),x1=Math.min(W*.95,cam.x+(b+.12)*s);g.moveTo(x0,y+.02*s);g.lineTo(x1,y+.02*s);g.stroke()}
    const L=[];for(const t of things([])){const q=geom(t.n),n=t.n;let d=depth(q.c),tone=0,end=0;if(q.a)end=Math.abs(q.a.clone().sub(q.b).normalize().dot(cam.F));
      // Seen from the end, a plate on our side would hide the lifter: leave it out and keep the far one.
      if(n.up.long&&end>.7){if(q.e.length()>.04&&d>.2||d>.42)continue;if(q.a.distanceTo(q.b)>1){const near=depth(q.a)>depth(q.b)?'a':'b',o=near==='a'?q.b:q.a,l=q.a.distanceTo(q.b);q[near]=q[near].clone().lerp(o,(l/2-.42)/l);n.bar=1}}
      if(n.c===C.frame||n.c===C.pad&&n.k==='box'){if(d>.2&&n.k==='cyl')continue;d=-50+d*.01-(n.c===C.frame?1:0)}else if(n.bar&&end>.7){d=-.6;const tip=depth(q.a)>depth(q.b)?q.a:q.b;L.push({d:9,n:{k:'ball',c:C.wht},q:{c:tip,r:.024},tone:0})}else if(n.front)d=60;else if(t.fit)d+=.03;L.push({d,n,q,tone})}
    const P=bodyParts(S),side=Math.abs(cam.F.x)>.6;if(side){const near=cam.F.x>0?'L':'R';for(const p of P)if(p.side)p.tone=p.side===near?0:.42}for(const p of P){p.tone=p.tone||0;L.push({d:p.d,b:p});if(p.head&&o.tail){const t=o.tail(p);if(t)L.push({d:p.d+(depth(t[1])<p.d?-.4:.004),t})}}
    L.sort((x,y)=>x.d-y.d);for(const i of L)if(i.t){g.strokeStyle=COL.hair;g.lineCap='round';for(const[w,q]of[[.062,.55],[.046,1]]){g.lineWidth=w*s;g.beginPath();const a=px(i.t[0]),b=px(i.t[1]),c=px(i.t[2]);g.moveTo(...a);if(q<1)g.quadraticCurveTo(lerp(a[0],b[0],q),lerp(a[1],b[1],q),lerp(lerp(a[0],b[0],q),lerp(b[0],c[0],q),q),lerp(lerp(a[1],b[1],q),lerp(b[1],c[1],q),q));else g.quadraticCurveTo(...b,...c);g.stroke()}}else i.b?drawBody(g,i.b):drawThing(g,i.n,i.q,i.tone);
  }

  /* ---------- playing ---------- */
  // the arms follow with a tiny lag, which turns quick grip changes into a smooth roll
  let soft={};function easeArms(dt){const k=1-Math.exp(-dt/1000*24);for(const n in Q)if(/^(ua|la|hand|f)[12]?[LR]$/.test(n)){const o=soft[n];soft[n]=o?o.slerp(Q[n],k):Q[n].clone();Q[n]=soft[n].clone()}}
  let tl=null;const tailOf=dt=>p=>{if(sexNow!=='f')return null;const b=p.c.clone().addScaledVector(p.f,-.095).addScaledVector(p.u,.035),w=b.clone().add(v(0,-.13,0)).addScaledVector(p.f,-.05),e=b.clone().add(v(0,-.25,0)).addScaledVector(p.f,-.03);if(!tl||dt==null||tl[1].distanceTo(e)>.7)tl=[w.clone(),e.clone()];const k=dt==null?1:1-Math.exp(-dt/1000*9);tl[0].lerp(w,Math.min(1,k*1.6));tl[1].lerp(e,k);for(const q of tl)q.y=Math.max(q.y,.035);return[b,tl[0],tl[1]]};
  let run=null,host=null,cv=null,ctx=null,ghost=null,raf=0,t0=0,held=0,fade=1,paused=false,rate=1;
  function loop(n){
    raf=requestAnimationFrame(loop);if(!host||!host.isConnected){stop();return}
    const r=host.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||r.width<2||document.hidden){t0=0;return}
    const k=Math.min(3,devicePixelRatio||1),w=Math.round(r.width*k),h=Math.round(r.height*k);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    const dt=t0?Math.min(50,n-t0):0;t0=n;if(paused&&fade>=1&&cv._still===run&&cv._w===w)return;if(!paused)held+=dt*rate;cv._still=paused?run:null;cv._w=w;
    draw(ctx,w,h,run,(held/1000/(run.s||3))%1,{dt:paused?1e4:dt*rate,tail:tailOf(paused?null:dt*rate)});
    if(fade<1&&ghost){fade=Math.min(1,fade+dt/260);ctx.save();ctx.globalAlpha=1-fade;ctx.drawImage(ghost,0,0,w,h);ctx.restore()}
  }
  function stop(){cancelAnimationFrame(raf);raf=0;host=null;t0=0}
  function bind(el){if(el._f)return;el._f=1;el.addEventListener('click',()=>{if(el.dataset.tap==='0')return;paused=!paused;el.classList.toggle('paused',paused)})}
  return{
    skin(q){Object.assign(COL,{base:q.base,mus:q.mus,p:q.p,s:q.s,field:q.f,hair:q.hair,shoe:q.shoe,line:mixc(q.f,q.on==='#FFFFFF'?'#000000':q.base,q.on==='#FFFFFF'?.22:.45)});const L=hex(q.f)[1]>150;TR={'#E4E9FA':L?q.hair:'#EEF0F4','#0A1A63':q.hair,'#FF3B47':q.disc,'#FFCF0D':q.disc2,'#4F6BE0':q.frame,'#17B95E':q.mus,'#FFFFFF':L?q.hair:'#FFFFFF'};if(cv)cv._still=null},
    async play(el,move,{female,p=[],s=[]}={}){
      if(!move)throw new Error('no movement');if(!cv){cv=document.createElement('canvas');cv.className='figcv';ctx=cv.getContext('2d')}
      if(host===el&&cv.width>2){ghost=ghost||document.createElement('canvas');ghost.width=cv.width;ghost.height=cv.height;ghost.getContext('2d').drawImage(cv,0,0);fade=0}else fade=1;
      setSex(!!female);P1=new Set(p);P2=new Set(s);run=setMove(move);soft={};tl=null;host=el;if(cv.parentNode!==el)el.prepend(cv);el.classList.remove('paused');held=0;t0=0;paused=false;rate=1;cv._still=null;bind(el);el.classList.add('ready');
      if(calm()){paused=true;held=(run.s||3)*450;el.classList.add('paused')}if(!raf)raf=requestAnimationFrame(loop)},
    set rate(x){rate=x},stop,
    // one still picture, used for the thumbnails and for checking
    still(c,move,ph,o={}){setSex(!!o.female);P1=new Set(o.p||[]);P2=new Set(o.s||[]);const M=setMove(o.v?{...move,v:o.v}:move);tl=null;draw(c.getContext('2d'),c.width,c.height,M,ph,{pad:o.pad,max:o.max,tail:tailOf(null)})}
  };
};
const Figure=makeFigure(),Still=makeFigure(); // one plays, the other draws the small pictures
