// Works without a connection, and new versions arrive by themselves.
// A new version is fetched in the background and taken into use when nothing is open, or the next time the app starts.
const Update=(()=>{
  let free=()=>true,before=()=>{},reg=null,last=0,going=false;
  const go=()=>{if(reg&&reg.waiting&&navigator.serviceWorker.controller&&(document.hidden||free()))reg.waiting.postMessage('go')};
  const look=()=>{if(reg&&Date.now()-last>6e5){last=Date.now();reg.update().catch(()=>{})}go()};
  async function on(a,b){
    free=a;before=b;if(!('serviceWorker' in navigator))return;
    const had=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had||going)return;going=true;before();location.reload()});
    try{reg=await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'})}catch(e){return}
    if(!reg)return;
    last=Date.now();
    const watch=w=>w&&w.addEventListener('statechange',()=>{if(w.state==='installed')go()});
    watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing));
    document.addEventListener('visibilitychange',look);setInterval(look,3e4);go();
  }
  return{on};
})();
