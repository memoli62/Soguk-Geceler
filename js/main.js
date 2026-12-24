const $=s=>document.querySelector(s)
const names={dryer_machine:'Kurutma makinesi',dorm_laundry_basket:'Kirli çamaşır sepeti',desk_rolled_poster:'Rulo afiş',poster_spot_laundry:'Afiş alanı',bathroom_light_switch:'Banyo ışığı',bathroom_sink:'Ellerini Yıka',bathroom_toilet:'Klozeti Kullan',npc_sleeper:'Oda Arkadaşı (Ranza)',npc_studier:'Oda Arkadaşı (Masa 2)',dryer:'Kurutma makinesi',laundry_cat:'Kediyi sev',bathroom_door:'Banyo kapısı',bathroom_mirror:'Banyo aynası',desk_study:'Çalışma masası ve kitaplar',pc_monitor:'Bilgisayar',mini_fridge:'Mini buzdolabı',microwave:'Mikrodalga',bed:'Yatak',dorm_door:'Çamaşırhaneye git',washing_machine:'Çamaşır makinesi',laundry_basket:'Çamaşır sepeti',laundry_exit:'Yurt odasına dön'}
let dialogue,prologue,world,quests,desktop,mode='menu',card=false,noticeTimer,volume=45
function setRoommateState(id,state){world.mates.setState(id,state)}
const game=window.game={
 setRoommateState,
 effect(name,ms){
   if(['flicker','blackout','glitch'].includes(name))world[name](ms)
   else if(['knock','notify'].includes(name))Sound[name]()
   else throw Error('Bilinmeyen efekt '+name)
 },
 emit:(...args)=>quests.emit(...args),
 state:()=>quests.state(),
 beginMeal:callback=>world.kitchen.begin(callback),
 applications(){Sound.cue('group');game.unread(true);desktop.applications()},
 tournament(){Sound.cue('group');game.unread(true);desktop.tournament()},
 unread(value){world.alert(value);$('#mail').classList.toggle('unread',value)},
 addTodo(id,text){todoData[game.state().act-1].push({id,text,done:false});drawLists()},
 goal:title=>drawLists(title),
 setMatch:config=>desktop.setMatch(config),
 async dialogue(lines){
   const before=mode
   setMode('dialogue')
   if(!card&&(before==='play'||before==='film'))$('#tracker').hidden=false
   await dialogue(lines)
   setMode(before)
   if(before==='play')lock()
 },
 todo(id,done=true){
   const item=todoData[game.state().act-1].find(entry=>entry.id===id)
   if(item){item.done=done;drawLists()}
 },
 setApp:(...args)=>desktop.setApp(...args)
}
let currentGoal=''
// Coalesce the task title and its first actionable substep in the same frame.
const goalBanner=(()=>{
 const panel=$('#goalBanner'),sub=$('#mealStep')
 let last='',pending=false,timer
 function show(){
   pending=false
   if(!currentGoal){last='';panel.hidden=true;return}
   if(card||!['play','pc'].includes(mode)){panel.hidden=true;return}
   const {act,index}=game.state()
   const step=sub.textContent.trim()
   const message=step||currentGoal
   if(message.endsWith('…')){panel.hidden=true;return}
   const key=[act,index,message].join('|')
   if(key===last)return
   last=key
   clearTimeout(timer)
   panel.querySelector('small').textContent='ACT '+act+'   /   GÖREV '+(index+1)
   panel.querySelector('strong').textContent=message
   panel.hidden=false
   panel.getAnimations().forEach(a=>a.cancel())
   const ms=Math.min(5300,2850+message.length*24)
   panel.animate([{opacity:0,translate:'0 -14px'},{opacity:1,translate:'0 0',offset:.08},
     {opacity:1,translate:'0 0',offset:.86},{opacity:0,translate:'0 -7px'}],{duration:ms,easing:'ease-out'})
   timer=setTimeout(()=>panel.hidden=true,ms)
 }
 function refresh(){
   if(!pending){pending=true;requestAnimationFrame(show)}
 }
 new MutationObserver(refresh).observe(sub,{childList:true})
 return refresh
})()
function drawLists(title=currentGoal){
 currentGoal=title;goalBanner()
 const {act,index}=game.state()
 function list(selector,items){
   $(selector).replaceChildren(...items.map(({text,done})=>{
     const li=document.createElement('li')
     li.textContent=text;li.classList.toggle('done',!!done)
     return li
   }))
 }
 list('#tasks',actsData[act-1].slice(0,index+(title?1:0)).map((task,i)=>({
   text:i===index?title:task.title,done:i<index
 })))
 list('#todos',todoData.slice(0,act).flat())
}
function tracker(){
 goalBanner()
 $('#tracker').hidden=card||!['pc','play'].includes(mode)||(!$('#client').hidden&&($('#tournament').hidden||$('#reportCard').hidden))
}
function setMode(next){
 if(mode==='pause'||next==='pause')world.kitchen.pause(next==='pause')
 mode=next;world.keys.clear()
 tracker()
 $('#menu').hidden=!['menu','pause'].includes(mode)
 $('#hud').hidden=mode!=='play'
 $('#start span').textContent=mode==='pause'?'Devam Et':'Oyuna Başla'
}
function lock(){
 if(touchEnabled())return
 try{world.canvas.requestPointerLock()?.catch(()=>{})}catch{}
}
function pause(){
 if(mode!=='play')return
 setMode('pause');document.exitPointerLock?.()
}
function showCard(n,done){
 card=true;tracker();world.keys.clear();world.tension(n)
 $('#card').classList.toggle('cold',n===1)
 const title=document.createElement('span')
 title.textContent='ACT '+(n+1);$('#card').replaceChildren(title);$('#card').hidden=false
 Sound.cue('title')
 if(n===0)setTimeout(()=>world.pose(),960)
 setTimeout(()=>{
   $('#card').hidden=true;card=false
   if(n===0&&mode==='intro')setMode('play')
   if(n===2&&!actsData[n].length){setMode('awaitAct3');Sound.quiet(true);document.exitPointerLock?.()}
   done();tracker()
 },3400)
}
function endIntro(){
 if(!prologue)return
 const returning=prologue.returning
 prologue.finish();prologue=null
 if(returning){game.morning.complete();return}
 quests.start()
}
function leave(){
 if(mode!=='pc'||desktop.busy())return
 desktop.hide();world.back();setMode('play')
 if(game.prank.waiting)game.prank.afterPC()
 else if(game.finale.state==='waiting')game.finale.afterPC()
 else lock()
}
function notice(message){
 clearTimeout(noticeTimer);$('#notice').textContent=message
 noticeTimer=setTimeout(()=>$('#notice').textContent='',1500)
}
function interact(){
 if(!world.kitchen.stable())return
 const id=world.target()
 clearTimeout(noticeTimer);$('#notice').textContent=''
 if(game.ending.interact(id)||game.project.interact(id)||game.posters.interact(id)||game.prank.interact(id)||game.morning.interact(id)||game.finale.interact(id))return
 if(world.kitchen.use(id,notice)){
   if(id){world.reach();game.emit('interact',id)}
   return
 }
 if(!id)return
 if(id==='npc_studier'||id==='npc_sleeper'){
   game.emit('interact',id);game.dialogue([world.mates.line(id)]);return
 }
 if(id==='laundry_cat'){world.pet();game.emit('interact',id);return}
 if(id==='bathroom_door'){
   if(!world.toggleBathroom())return
 }else if(id==='pc_monitor'){
   setMode('zoom');world.approach();document.exitPointerLock?.()
   setTimeout(()=>{setMode('pc');desktop.open()},680)
 }else if(id==='dorm_door'||id==='laundry_exit')world.travel()
 else notice(names[id]+' • İncelendi')
 world.reach();game.emit('interact',id)
}
function sound(v){
 $('#volume').value=v;Sound.volume(v/100)
 $('#mute span').textContent=v?'Ses açık':'Ses kapalı'
 $('#mute i').style.opacity=v?1:.35
}
$('#mute').onclick=()=>{sound(+$('#volume').value?0:volume);Sound.start()}
$('#volume').oninput=e=>{const v=+e.target.value;if(v)volume=v;sound(v);Sound.start()}
function panel(guide){$('#guide').hidden=!guide;$('#settings').hidden=guide;$('#panel').showModal()}
$('#controls').onclick=()=>panel(true);$('#options').onclick=()=>panel(false)
$('.close').onclick=()=>$('#panel').close()
$('#start').disabled=true
Promise.all([badge,...faceAtlas].map(image=>image.decode())).then(()=>{
 dialogue=createDialogue();world=createWorld();desktop=createDesktop(game)
 game.finale=createFinale(world,game)
 game.prank=createBathroomFinale(world,game)
 quests=createQuestEngine(actsData,game,showCard,drawLists)
 game.morning=createMorning(world,game,quests.choices,()=>{
   setMode('film');prologue=createPrologue(world,true)
 })
 game.posters=createPosterQuest(world,game)
 game.project=createProject(world,game)
 game.ending=createGrandFinale(world,game)
 const touch=createTouchControls(world,game.ending)
 $('#start').disabled=false
 $('#start').onclick=()=>{
   Sound.start()
   if(mode==='menu'){
     setMode('intro')
     prologue=createPrologue(world)
   }else{setMode('play');lock()}
 }
 window.startAct2=()=>{
   if(mode!=='menu'){
     history.replaceState(null,'','#act2');location.reload();return
   }
   Sound.start();setMode('film')
   createPrologue(world).finish()
   quests.start(1)
 }
 window.startAct2Quest3=()=>{
   if(mode!=='menu'){
     history.replaceState(null,'','#act2quest3');location.reload();return
   }
   Sound.start();setMode('film');createPrologue(world).finish()
   world.tension(1);world.pose()
   quests.startAt(1,2)
 }
 window.startAct3=()=>{
   if(mode!=='menu'){
     history.replaceState(null,'','#act3');location.reload();return
   }
   Sound.start();setMode('film');createPrologue(world).finish()
   quests.start(2)
 }
 window.startAct3Quest2=()=>{
   if(mode!=='menu'){history.replaceState(null,'','#act3quest2');location.reload();return}
   Sound.start();setMode('film');createPrologue(world).finish()
   world.tension(2);world.daylight(.9);world.pose()
   const campus=world.initCampus(world)
   for(const spot of ['corridor','classroom','dorm_door'])campus.place('poster_spot_'+spot,0)
   campus.leaveRoll()
   todoData[2].push({id:'frp',text:actsData[2][0].title,done:true})
   quests.startAt(2,1);setMode('play')
 }
 window.startAct3Finale=()=>{
   if(mode!=='menu'){history.replaceState(null,'','#finale');location.reload();return}
   Sound.start();setMode('film');createPrologue(world).finish()
   world.tension(2);world.initCampus(world).place('poster_spot_laundry',0)
   world.travel();world.runWasher()
   quests.startAt(2,2);setMode('play')
 }
 if(location.hash==='#finale')window.startAct3Finale()
 else if(location.hash==='#act3quest2')window.startAct3Quest2()
 else if(location.hash==='#act3')window.startAct3()
 else if(location.hash==='#act2quest3')window.startAct2Quest3()
 else if(location.hash==='#act2')window.startAct2()
 addEventListener('hashchange',()=>{if(location.hash==='#finale')window.startAct3Finale();else if(location.hash==='#act2')window.startAct2();else if(location.hash==='#act3')window.startAct3();else if(location.hash==='#act3quest2')window.startAct3Quest2()})
 $('#skip').onclick=endIntro
 $('#leave').onclick=leave
 document.addEventListener('pointerlockchange',()=>{if(!touchEnabled()&&!document.pointerLockElement)pause()})
 document.addEventListener('mousemove',e=>{
   if(mode!=='play'||card||!world.kitchen.stable()||(!document.pointerLockElement&&!e.buttons))return
   const sensitivity=+$('#speed').value*.00005
   world.look(e.movementX*sensitivity,e.movementY*sensitivity)
 })
 $('#hud').onclick=()=>{if(!document.pointerLockElement)lock()}
 document.addEventListener('mousedown',e=>{
   if(!touchEnabled()&&e.button===0&&mode==='play'&&!card&&world.kitchen.stage==='hot')world.kitchen.use('',notice)
 })
 addEventListener('blur',()=>{world.keys.clear();pause()})
 addEventListener('keyup',e=>world.keys.delete(e.code))
 addEventListener('keydown',e=>{
   if(e.repeat||$('#panel').open)return
   if(mode==='intro'){
     if(e.code==='Escape'||e.code==='Space'){e.preventDefault();endIntro()}
     return
   }
   if(e.code==='Escape'){if(mode==='pc'&&desktop.inClient())desktop.exitClient();else if(mode==='pc')leave();else pause();return}
   if(mode!=='play'||card)return
   if(e.code==='KeyE')interact()
   else world.keys.add(e.code)
 })
 let last=performance.now()
 function frame(t){
   touch.sync()
   if(mode==='awaitAct3')return
   const elapsed=Math.max(0,(t-last)/1000),dt=Math.min(.07,elapsed);last=t
   if(game.ending.frame(t,elapsed)){requestAnimationFrame(frame);return}
   let film=null
   if(prologue){
     film=prologue.frame(Math.min(elapsed,.25))
     if(!film)endIntro()
   }
   const wasPlaying=mode==='play'
   game.finale.tick(t)
   world.kitchen.tick(t)
   if(mode==='play'&&!card){
     if(world.kitchen.stable())world.move(dt)
     const id=world.target()
     $('#dot').classList.toggle('active',!!id)
     $('#hud').classList.toggle('mirror',id==='bathroom_mirror')
     $('#hud').classList.toggle('cat',id==='laundry_cat')
     const text=game.ending.hint(id)??game.project.hint(id)??game.posters.hint(id)??game.prank.hint(id)??game.morning.hint(id)??game.finale.hint(id)??world.kitchen.hint(id)??(!touchEnabled()&&!document.pointerLockElement?'Bakış için ekrana tıkla':id==='bathroom_door'?world.doorHint():id?'E - '+names[id]:'')
     if($('#hint').textContent!==text)$('#hint').textContent=text
   }
   if(game.prank.filming||game.finale.state==='visitor'||wasPlaying||mode!=='pc'&&mode!=='dialogue')world.render(t,film)
   requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}).catch(error=>{$('#start span').textContent='Sahne yüklenemedi';console.error(error)})
