// Storage. Every document is {items:{id:{...,u}}}; u = last-changed time, del = deleted.
// Everything is saved on this device only. Nothing is sent anywhere.
const Store=(()=>{
  const P='lift:',docs={};
  let status='local',onchange=()=>{},onstatus=()=>{};
  const ls={get(k){try{return localStorage.getItem(P+k)}catch(e){return null}},set(k,v){try{localStorage.setItem(P+k,v);return true}catch(e){return false}},del(k){try{localStorage.removeItem(P+k)}catch(e){}},
    keys(){try{return Object.keys(localStorage).filter(k=>k.startsWith(P)).map(k=>k.slice(P.length))}catch(e){return[]}}};
  const clean=o=>JSON.parse(JSON.stringify(o));
  const setStatus=s=>{if(s!==status){status=s;onstatus(s)}};
  const save=id=>setStatus(ls.set('doc:'+id,JSON.stringify(docs[id]))?'local':'blocked');
  const read=k=>{try{const d=JSON.parse(ls.get(k));if(d&&d.items)docs[k.slice(4)]=d}catch(e){}};
  const load=()=>{for(const k of ls.keys())if(k.startsWith('doc:'))read(k)};
  const set=(id,k,v)=>{const d=docs[id]||(docs[id]={items:{}}),c=clean(v);delete c.id;c.u=Math.max(Date.now(),((d.items[k]||{}).u||0)+1);d.items[k]=c};
  // the app open in two tabs: take over what the other one saved
  addEventListener('storage',e=>{if(e.key&&e.key.startsWith(P+'doc:')&&e.newValue){read(e.key.slice(P.length));onchange()}});
  return{
    load,ls,
    // ask the browser not to clear the workouts when it needs space
    keep(){try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch(e){}},
    on(a,b){onchange=a;onstatus=b},
    get status(){return status},
    item(id,k){const i=docs[id]&&docs[id].items[k];return i&&!i.del?i:null},
    list(id){const o=(docs[id]||{items:{}}).items;return Object.keys(o).filter(k=>!o[k].del).map(k=>({id:k,...o[k]}))},
    ids(){return Object.keys(docs)},
    put(id,k,v){set(id,k,v);save(id)},
    putMany(rows){const ids=new Set();for(const [id,k,v] of rows){set(id,k,v);ids.add(id)}for(const id of ids)save(id)},
    del(id,k){this.put(id,k,{del:1})},
    dump(){return clean(docs)},
    restore(o){const rows=[];for(const id in o)for(const k in (o[id]&&o[id].items)||{}){const v=o[id].items[k],l=docs[id]&&docs[id].items[k];if(!v.del&&(!l||l.del||(v.u||0)>(l.u||0)))rows.push([id,k,v])}this.putMany(rows);return rows.length}
  };
})();
