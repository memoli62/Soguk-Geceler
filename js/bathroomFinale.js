// ACT 2 sonu. Hareket ve etkileşim sadece oynanabilir adımlarda serbest.
function createBathroomFinale(world,api){
 const {camera,bathroom:b,mates}=world,V=THREE.Vector3
 const walk=mates.walking,door='bathroom_door',button='bathroom_light_switch'
 const toilet='bathroom_toilet',sink='bathroom_sink'
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 const mate=text=>({name:'Oda Arkadaşı (Masa 2)',portrait:'assets/studier.svg',text})
 const say=(...lines)=>api.dialogue(lines.map(line=>typeof line==='string'?{text:line}:line))
 const smooth=THREE.MathUtils.smoothstep
 const outside=new V(-3.47,1.57,-.76),threshold=new V(-2,1.45,-.97)
 let stage='off',count=0,filming=false
 function film(){
   filming=true;setMode('film')
 }
 function play(next,goal){
   stage=next;filming=false;api.goal(goal);setMode('play')
   if(!document.pointerLockElement)lock()
 }
 function animate(ms,draw){
   return new Promise(resolve=>{
     const start=performance.now()
     function frame(t){
       const u=THREE.MathUtils.clamp((t-start)/ms,0,1)
       draw(smooth(u,0,1),u)
       if(u<1)requestAnimationFrame(frame)
       else resolve()
     }
     requestAnimationFrame(frame)
   })
 }
 function shot(ms,end,target,tilt=0,shake=0){
   const from=camera.position.clone(),q=camera.quaternion.clone(),view=new THREE.PerspectiveCamera()
   view.position.copy(end);view.lookAt(target);view.rotateZ(tilt)
   return animate(ms,(f,u)=>{
     camera.position.lerpVectors(from,end,f)
     camera.quaternion.slerpQuaternions(q,view.quaternion,f)
     if(shake)camera.rotateZ(shake*Math.sin(u*35)*Math.sin(u*Math.PI))
   })
 }
 function start(){
   stage='waiting'
   if(mode==='pc')api.goal('Bilgisayardan kalk')
   else afterPC()
 }
 async function afterPC(){
   if(stage!=='waiting')return
   film();stage='locked'
   mates.setState('npc_studier',{visible:false})
   b.setDoor(false);b.light(true)
   api.goal('Tuvalete git')
   await say('Of, çok sıkıştım... Hemen tuvalete gitmem lazım.')
   play('locked','Tuvalete git')
 }
 function flip(){
   world.reach();Sound.cue('switch');b.light(!b.lit)
 }
 async function knock(){
   film();Sound.cue('bathKnock');world.reach()
   count++
   if(count<3){
     await wait(350)
     api.goal('Tuvalet kapısını tıklat ('+(count+1)+'/3)')
     await say(mate(count===1?'Dolu.':'Dolu dedik ya dostum.'))
     play('knock','Tuvalet kapısını tıklat ('+(count+1)+'/3)')
     return
   }
   await wait(320);await silence(1200)
   await shot(850,new V(-2.95,1.57,-.59),b.switchPoint)
   await say('Demek oyalanıyorsun ha...')
   count=0;play('switch','Tuvalet ışığını açıp kapatarak trolle (0/4)')
 }
 async function silence(ms){
   Sound.quiet(true)
   try{await wait(ms)}finally{Sound.quiet(false)}
 }
 function appear(inside){
   mates.setState('npc_studier',{visible:false})
   walk.body.visible=true
   walk.body.position.set(inside?-2.18:-1.91,0,-.97)
   walk.body.rotation.y=inside?Math.PI/2:-Math.PI/2
   walk.head.rotation.x=inside?.58:0
   walk.animate(0)
 }
 async function returnToDesk(follow){
   const path=new THREE.CatmullRomCurve3([
     walk.body.position.clone(),new V(-2.48,0,-.72),new V(-2.45,0,.38),
     new V(-1.64,0,1.14),new V(-.58,0,1.65),new V(2.45,0,1.67),
     new V(3.6,0,1.52),new V(4.1,0,1.18),new V(4.12,0,.61)
   ])
   const start=camera.quaternion.clone(),view=new THREE.PerspectiveCamera()
   const yaw=walk.body.rotation.y,pitch=walk.head.rotation.x
   let foot=0
   await animate(4900,(_,u)=>{
     const s=Math.min(1,u*1.09),v=path.getTangentAt(s)
     const sit=smooth(u,.92,1),stride=Math.sin(s*17*Math.PI)*(1-sit)
     walk.body.position.copy(path.getPointAt(s))
     const angle=Math.atan2(v.x,v.z)
     walk.body.rotation.y=yaw+Math.atan2(Math.sin(angle-yaw),Math.cos(angle-yaw))*smooth(u,0,.1)
     if(u>.88)walk.body.rotation.y=THREE.MathUtils.lerp(angle,Math.PI/2,smooth(u,.88,.98))
     walk.head.rotation.x=pitch*(1-smooth(u,0,.09))+.22*sit
     walk.animate(stride,0,0,null,sit)
     if(Math.floor(s*17)>foot){foot=Math.floor(s*17);Sound.step()}
     if(follow){
       view.position.copy(camera.position)
       view.lookAt(walk.body.position.clone().add(new V(0,1.38,0)))
       camera.quaternion.slerpQuaternions(start,view.quaternion,smooth(u,0,.1))
     }
   })
   walk.body.visible=false;mates.setState('npc_studier',{visible:true,pose:null})
 }
 async function toggle(){
   flip();count++
   api.goal('Tuvalet ışığını açıp kapatarak trolle ('+count+'/4)')
   if(count!==4)return
   film();await wait(280)
   await shot(480,outside,threshold)
   appear(false);Sound.cue('open');b.setDoor(true,true)
   await wait(450);await say(mate('Hiç komik değildi.'))
   await returnToDesk(true)
   await shot(560,outside,threshold)
   play('toilet','Tuvalete gir ve klozeti kullan')
 }
 async function flicker(){
   Sound.cue('electric')
   for(const delay of [150,210,120,240,180,130]){
     b.light(!b.lit);Sound.cue('switch');await wait(delay)
   }
   b.light(true)
 }
 async function sit(){
   film();b.setDoor(false,true);Sound.cue('close')
   await shot(930,new V(1,1.11,-.22),new V(-1.98,1.14,-.95))
   await wait(600)
   const flashes=flicker()
   await wait(450);await say('Yapma şunu, hani komik değildi?')
   await flashes;await silence(1500);await say('Kanka?')
   await shot(910,new V(.66,1.57,-1.09),new V(-1.04,1.13,0))
   play('sink','Ellerini yıka')
 }
 async function wash(){
   film()
   const pos=new V(-1.035,1.54,-.69)
   await shot(880,pos,new V(-1.035,1.30,.23))
   Sound.cue('tapWater');b.wash(true);setMode('washing')
   await wait(2000);await flicker()
   b.wash(false);setMode('film')
   await shot(510,pos,new V(-1.98,1.47,-.94))
   play('check','Kapıyı aç ve kontrol et')
 }
 async function scare(){
   film()
   const end=new V(-1.29,1.57,-.98)
   await shot(235,end,new V(-2.16,1.66,-.98))
   const visitor=api.finale.setStrangeManPhase(2)
   visitor.position.set(-2.12,0,-.98);visitor.rotation.y=Math.PI/2;visitor.visible=true
   b.setDoor(true,true);Sound.cue('shock')
   await animate(1000,(_,u)=>{
     camera.position.x=-1.29-.12*Math.sin(Math.PI*u)
     camera.position.y=1.57+.009*Math.sin(53*u)*(1-u)
   })
   visitor.visible=false;appear(true)
   const floor=new V(-.51,.24,-1.09),face=new V(-2.18,1.43,-.97)
   await shot(350,floor,face,-.19,.075)
   Sound.cue('fall');await shot(230,new V(-.5,.21,-1.09),face,-.12,.048)
   Sound.cue('laugh')
   await say(mate('AHAHAHA!!'),mate('İşte şimdi komik oldu.'))
   await returnToDesk(false)
   await shot(1160,new V(-.7,1.57,-1.04),threshold)
   await say('Bu gerçekten de garipti...')
   play('bed','Yatağa git ve uyu')
 }
 function hint(id){
   if(id===button&&['locked','knock'].includes(stage))return 'Önce tuvalet kapısını tıklat'
   if(id===button)return b.lit?'E - Tuvalet ışığını kapat':'E - Tuvalet ışığını aç'
   if(id===door){
     if(stage==='knock')return 'E - Kapıyı tıklat'
     if(stage==='switch')return 'Kapının yanındaki ışık anahtarına bak'
     if(stage==='sink')return 'Önce ellerini yıka'
   }
   if(id===toilet)return 'E - Klozeti Kullan'
   if(id===sink||stage==='sink'&&id==='bathroom_mirror')return 'E - Ellerini Yıka'
   if(stage==='bed'&&id==='bed')return 'E - Uyu'
 }
 function interact(id){
   if(id===button){
     if(stage==='switch')toggle()
     else if(stage==='locked'||stage==='knock')notice('Önce kapıyı tıklatmalıyım.')
     else flip()
   }else if(id===door&&stage==='locked'){
     Sound.cue('locked');world.reach();notice('Kapı kilitli...')
     stage='knock';api.goal('Tuvalet kapısını tıklat (1/3)')
   }else if(id===door&&stage==='knock')knock()
   else if(id===door&&stage==='switch')notice('Işık anahtarını kullan.')
   else if(id===door&&stage==='sink')notice('Önce ellerini yıka.')
   else if(id===door&&stage==='check')scare()
   else if(id===toilet&&stage==='toilet'){
     if(!b.inside)notice('Önce tuvalete gir.')
     else{b.light(true);sit()}
   }else if(stage==='sink'&&(id===sink||id==='bathroom_mirror'))wash()
   else if(stage==='bed'&&id==='bed'){stage='sleep';api.emit('sleep','act2_bed')}
   else if(id===toilet||id===sink)notice('Şu anda gerek yok.')
   else return false
   return true
 }
 return {start,afterPC,interact,hint,get waiting(){return stage==='waiting'},get filming(){return filming}}
}
