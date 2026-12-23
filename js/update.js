// Works without a connection. A new version on GitHub is fetched in the background and waits for the Update button,
// or for the next time the app is started from scratch. Workouts and settings are not touched.
const Update=(()=>{
  let before=()=>{},change=()=>{},reg=null,last=0,going=false;
  const sw=navigator.serviceWorker,ready=()=>!!(reg&&reg.waiting&&sw.controller);
  // resolves when a version that is on its way down is complete
  const settle=w=>new Promise(r=>{if(!w||w.state!=='installing')return r();const f=()=>{if(w.state!=='installing'){w.removeEventListener('statechange',f);r()}};w.addEventListener('statechange',f)});
  const look=()=>{if(reg&&!document.hidden&&Date.now()-last>6e5){last=Date.now();reg.update().catch(()=>{})}};
  async function on(b,c){
    before=b;change=c;if(!sw)return;
    let had=!!sw.controller;
    sw.addEventListener('controllerchange',()=>{if(!had){had=true;return}if(going!=='done'){going='done';before();location.reload()}});
    try{reg=await sw.register('sw.js',{updateViaCache:'none'})}catch(e){return}
    if(!reg)return;
    last=Date.now();
    const watch=w=>settle(w).then(()=>{if(ready())change()});
    watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing));
    document.addEventListener('visibilitychange',look);setInterval(look,6e4);if(ready())change();
  }
  // 'new', 'same' or 'off' (no connection)
  async function check(){
    if(!reg)return 'off';if(ready())return 'new';
    try{await reg.update();last=Date.now()}catch(e){return 'off'}
    await settle(reg.installing);return ready()?'new':'same';
  }
  function apply(){if(going)return;going=true;if(ready()){reg.waiting.postMessage('go');setTimeout(()=>{if(going!=='done'){before();location.reload()}},5000)}else{before();location.reload()}}
  return{on,check,apply,get ready(){return ready()}};
})();
