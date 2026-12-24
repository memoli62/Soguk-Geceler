function createMorning(world,api,choices,returnToCampus){
 const phone=$('#phone'),page=$('#phonePage'),eyes=$('#eyes'),camera=world.camera
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 const V=THREE.Vector3
 let step='off'
 function animate(ms,draw){
   return new Promise(resolve=>{
     const start=performance.now()
     function frame(t){
       const u=THREE.MathUtils.smoothstep(t-start,0,ms)
       draw(u)
       if(u<1)requestAnimationFrame(frame)
       else resolve()
     }
     requestAnimationFrame(frame)
   })
 }
 async function lids(open,ms=720){
   eyes.hidden=false
   await animate(ms,u=>eyes.style.setProperty('--lift',(open?u:1-u)*100+'%'))
   eyes.hidden=open
 }
 async function raise(time,alarm){
   phone.hidden=false
   phone.querySelector('time').textContent=time
   page.innerHTML='<div class="clock">'+time+'</div>'+(alarm?
     '<div class="alarmLabel">◷ &nbsp; Alarm</div><button id="snooze" disabled>Ertele</button><button disabled id="dismiss">Kapat</button>':'')
   if(alarm){
     Sound.alarm(true)
     const audioButton=$('#enableAlarm')
     audioButton.hidden=!Sound.needsGesture()
     audioButton.onclick=()=>{Sound.start();audioButton.hidden=true}
   }
   const opening=lids(true,980)
   await wait(320);phone.classList.add('up')
   await opening
 }
 async function lower(){
   phone.classList.remove('up');await wait(460);phone.hidden=true
 }
 function tap(selector){
   return new Promise(resolve=>{
     const button=page.querySelector(selector)
     button.disabled=false
     button.onclick=()=>{
       button.disabled=true;button.onclick=null
       Sound.start();Sound.cue('tap');resolve()
     }
   })
 }
 async function snooze(){
   await tap('#snooze');Sound.alarm(false);$('#enableAlarm').hidden=true
 }
 async function doze(){
   await lower();await lids(false);await wait(950)
 }
 async function stand(){
   const p=camera.position.clone(),q=camera.quaternion.clone()
   const end=new V(-3.47,1.57,-1.05),view=new THREE.PerspectiveCamera()
   view.position.copy(end);view.lookAt(-1.92,1.35,-.98)
   Sound.cue('fabric')
   await animate(1850,u=>{
     camera.position.lerpVectors(p,end,u)
     camera.position.y+=.12*Math.sin(u*Math.PI)
     camera.quaternion.slerpQuaternions(q,view.quaternion,u)
   })
 }
 async function messages(){
   page.innerHTML='<div class="clock">11:37</div><div class="alerts"><button data-open>📞 Abdullah — 9 Cevapsız Çağrı</button><button data-open>💬 Sohbet — Abdullah (3 yeni mesaj)</button></div>'
   phone.hidden=false;await wait(40);phone.classList.add('up')
   await new Promise(resolve=>page.querySelectorAll('[data-open]').forEach(b=>b.onclick=resolve))
   Sound.cue('unlock')
   page.innerHTML=`<div class="contact"><b>A</b>Abdullah</div>
     <div class="thread">
       <div>kanka nerdesin<time>10:01</time></div>
       <div>hoca yoklama almak üzere<time>10:04</time></div>
       <div>bu saatten sonra gelme aldı yoklamayı<time>10:12</time></div>
     </div>
     <div class="answers"><button data-choice="truth">Doğruyu söyle</button><button data-choice="lie">Yalan söyle</button></div>
     <button id="putAway" disabled>Telefonu Kapat</button>`
   const reply=await new Promise(resolve=>page.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>resolve(b.dataset.choice)))
   choices.act2TruthOrLie=reply
   const text=reply==='truth'?'kanka yanlışlıkla alarmı kapatmışım uyuya kaldım':'kanka çok hastayım kafam kazan gibi'
   page.querySelector('.answers').remove()
   const thread=page.querySelector('.thread')
   thread.insertAdjacentHTML('beforeend','<div class="sent">'+text+'<time>11:37 ✓✓</time></div>')
   thread.scrollTop=thread.scrollHeight
   Sound.cue('send')
   await tap('#putAway')
   lock();await lower()
 }
 function advance(next,text){
   step=next;$('#mealStep').textContent=text
   api.goal(actsData[1][0].title);setMode('play')
 }
 async function start(){
   step='phone';setMode('wake');document.exitPointerLock?.()
   world.daylight(.52)
   camera.position.set(-4.74,.98,-2.21);camera.lookAt(-3.4,1.94,-3.1);camera.rotateZ(-.28)
   await raise('08:15',true);await snooze();await doze()
   await raise('08:30',true);await snooze()
   await api.dialogue([{text:'15 dakika daha uyumaktan zarar gelmez...'}])
   await snooze()
   $('#dismiss').classList.add('pressed')
   await doze()
   world.daylight(1)
   await raise('11:37',false)
   await api.dialogue([{text:'Yine mi ya...'},{text:'Daha bunu kaç kere yaşayacağım...'},{text:'Ertelemek yerine kapata bastığıma inanamıyorum.'}])
   await lower();await stand();await messages()
   world.showerParts.forEach(o=>o.name='shower_cabin')
   advance('shower','Duş Al ve Giyin')
 }
 async function washAndDress(){
   setMode('film')
   const steam=$('#steam');steam.hidden=false
   await lids(false,960);Sound.cue('shower');await wait(3000)
   Sound.cue('fabric');world.hamper.fill(api.state().act===2?1:2);await wait(1050);await lids(true,1040);steam.hidden=true
   world.showerParts.forEach(o=>o.name='')
 }
 async function shower(){
   step='washing'
   await washAndDress()
   world.backpack.traverse(o=>o.name='bed_backpack')
   advance('bag','Yataktaki çantanı al')
 }
 async function collect(){
   step='taking';world.reach();setMode('pickup')
   await wait(220);Sound.cue('zip')
   const bag=world.backpack,from=bag.position.clone(),to=camera.localToWorld(new V(.25,-.45,-.36))
   await animate(450,u=>{
     bag.position.lerpVectors(from,to,u);bag.position.y+=.2*Math.sin(u*Math.PI)
     bag.rotation.x=-Math.PI/2+u
   })
   bag.removeFromParent()
   advance('exit','Kapıdan çık ve derslere git')
 }
 async function depart(){
   step='campus';setMode('film');await lids(false);world.daylight(0)
   await wait(650);returnToCampus()
 }
 function interact(id){
   if(step==='shower'&&id==='shower_cabin'){
     if(camera.position.x< -1.83)notice('Önce banyoya gir')
     else shower()
   }else if(step==='bag'&&id==='bed_backpack')collect()
   else if(step==='exit'&&id==='dorm_door')depart()
   else if(['shower','bag'].includes(step)&&id==='dorm_door')notice($('#mealStep').textContent)
   else return false
   return true
 }
 function hint(id){
   if(id==='shower_cabin')return step==='shower'?'E - Duş Al ve Giyin':''
   if(id==='bed_backpack')return 'E - Çantayı Al'
   if(id==='dorm_door'&&['shower','bag','exit'].includes(step))return step==='exit'?'E - Kapıdan çık ve derslere git':$('#mealStep').textContent
 }
 function complete(){
   step='done';$('#mealStep').textContent=''
   api.emit('campusReturn','act2');setMode('play')
 }
 async function friday(){
   setMode('wake');document.exitPointerLock?.()
   world.bathroom.setDoor(false);world.bathroom.light(true);world.daylight(.9)
   camera.position.set(-4.74,.98,-2.21);camera.lookAt(-3.4,1.94,-3.1);camera.rotateZ(-.28)
   await lids(true,1180);await stand()
   Sound.cue('group')
   phone.querySelector('time').textContent='09:30'
   page.innerHTML='<div class="contact"><b>A</b>Abdullah</div><strong>Cuma — 09:30</strong><div class="thread"><div>Kanka günaydın, yaklaşan FRP etkinliğimiz için afiş yaptırdık. SKS&#39;ye git ve bu afişleri bastır, bir de duyuru maili işini hallet.<time>09:30</time></div></div><button id="putAway">Telefonu Kapat</button>'
   phone.hidden=false;await wait(40);phone.classList.add('up')
   await tap('#putAway');lock();await lower()
 }
 async function sendPoster(){
   setMode('wake');document.exitPointerLock?.()
   page.innerHTML='<div class="contact">Yeni ileti</div><div class="mailDraft"><div>Alıcı<br><strong>ufuk.bey@kampus.edu.tr</strong></div><div>Konu<br><strong>Işık BKFK — FRP Etkinliği Duyuru Talebi</strong></div><div>Ufuk Bey merhaba,<br><br>Işık BKFK olarak tüm öğrencileri Ayaz Kalesi FRP gecemize davet ediyoruz. İlk kez oynayacaklar da katılabilir. Ekteki afişi öğrencilerle paylaşabilir misiniz?<br><br>Teşekkürler.</div><a href="assets/FRP_Afis.pdf" target="_blank" rel="noopener"><img src="assets/FRP_Afis.png" alt=""> FRP_Afis.pdf ↗</a></div><button id="mailSend">Maili Gönder</button>'
   phone.hidden=false;await wait(40);phone.classList.add('up')
   await tap('#mailSend');Sound.cue('send');await lower()
 }
 return {start,interact,hint,complete,friday,sendPoster,washAndDress,lids,animate}
}
