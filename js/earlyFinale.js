function createFinale(world,api){
 const T=THREE,V=T.Vector3,{camera,entrance,dorm}=world
 const smooth=T.MathUtils.smoothstep
 let state='off',animation=null,visitor=null
 const goal=text=>api.goal(text)
 const door=new V(-.6,1.37,2.91)
 function animate(duration,draw){
   return new Promise(resolve=>{animation={duration,draw,resolve,start:performance.now()}})
 }
 function tick(t){
   if(!animation)return
   const {duration,draw,resolve,start}=animation
   const u=T.MathUtils.clamp((t-start)/duration,0,1)
   draw(u,smooth(u,0,1))
   if(u===1){animation=null;resolve()}
 }
 function shot(end,target,tilt=0){
   const from=camera.position.clone(),q=camera.quaternion.clone(),view=new T.PerspectiveCamera()
   view.position.copy(end);view.lookAt(target);view.rotateZ(tilt)
   return f=>{
     camera.position.lerpVectors(from,end,f)
     camera.quaternion.slerpQuaternions(q,view.quaternion,f)
   }
 }
 async function afterPC(){
   if(state!=='waiting')return
   state='tired'
   desktop.setClock('03:52')
   $('#lateTime').hidden=false
   world.render(performance.now())
   await api.dialogue([
     {sound:'yawn',text:'Haaah... Gözlerim kapanıyor, uykusuzluktan bayılmak üzereyim...'},
     {text:'Saat kaç olmuş ya... 03:52 mi?!'},
     {text:'Yarınki Web-Tasarım dersine geç kalmamak için hemen uyumam lazım.'}
   ])
   state='bed';goal('Yatağa git ve uyu')
 }
 async function knock(){
   state='knock';setMode('film')
   const end=camera.position.clone()
   end.x=Math.max(end.x,-3.21);end.z=Math.min(end.z,.39)
   const turn=shot(end,door)
   Sound.cue('woodKnock')
   await animate(2250,u=>turn(smooth(u,0,.2)))
   state='door';goal('Kapıyı aç');setMode('play')
 }
 let portrait
 function setStrangeManPhase(phase){
   if(![1,2,3].includes(phase))throw new RangeError('Geçersiz evre')
   if(!visitor){visitor=makeVisitor(dorm);visitor.body.visible=false}
   const drawn=visitor.apply(phase)
   portrait=phase===1?'assets/vn-visitor.jpg':drawn
   if(state==='visitor')$('#dialogue img').src=portrait
   return visitor.body
 }
 async function encounter(){
   state='opening';setMode('film')
   const hall=world.corridor
   hall.visible=true
   setStrangeManPhase(1)
   const {body,walk}=visitor
   body.visible=true
   const focus=shot(new V(-.48,1.57,1.88),new V(-.6,1.61,3.65))
   const oldFov=camera.fov
   // İlk hareket eşiğin önündeki oyuncuyu kapının süpürdüğü alandan çıkarır.
   await animate(450,(_,f)=>focus(f))
   Sound.cue('heavyDoor')
   let drone
   await animate(1380,(u,f)=>{
     entrance.rotation.y=1.525*f
     camera.fov=oldFov-30*f;camera.updateProjectionMatrix()
     if(u>.45&&!drone)drone=Sound.dread()
   })
   state='visitor'
   await api.dialogue([
     'Bu gece doğalgazı kesecekler... Her yer buz gibi olacak, kimse aldırmıyor...',
     'Kaloriferler sabaha kadar donacak... Bu soğukta dayanılmaz.',
     'Merak etme... Bu gece donmamanız için dua edeceğim. Sizin için dua edeceğim...'
   ].map(text=>({name:'Tuhaf Adam',get portrait(){return portrait},text})))
   state='flee';drone?.();lock()
   Sound.cue('screech')
   await animate(2120,u=>{
     body.rotation.y=Math.PI*(1-smooth(u,0,.145))
     body.position.z=3.68+6.31*Math.max(0,(u-.09)/.91)
     body.position.x=-.6+.14*Math.sin(12*u)
     walk(Math.sin(33*u))
     camera.fov=oldFov-30*(1-smooth(u,0,1));camera.updateProjectionMatrix()
   })
   body.visible=false
   Sound.cue('heavyClose')
   await animate(860,(_,f)=>entrance.rotation.y=1.525*(1-f))
   hall.visible=false
   state='reaction'
   await api.dialogue([
     {text:'Ne alaka ki şimdi...'},
     {text:'Ne kadar da tuhaf numuneler var gerçekten.'}
   ])
   lock()
   state='return';goal('Yatağa dön ve uyu');setMode('play')
 }
 async function sleep(){
   state='sleep';setMode('film')
   const rest=shot(new V(-4.75,.985,-2.29),new V(-3.46,2.21,-3.16),-.38)
   const eyes=$('#eyes')
   eyes.style.setProperty('--lift','100%');eyes.hidden=false
   Sound.cue('blanket')
   await animate(4580,u=>{
     rest(smooth(u,0,.58))
     eyes.style.setProperty('--lift',100*(1-smooth(u,.56,.965))+'%')
   })
   $('#lateTime').hidden=true
   state='finished';if(api.state().act===1)Sound.cue('wind')
 }
 function interact(id){
   if(state==='bed'&&id==='bed'){knock();return true}
   if(state==='door'&&id==='dorm_door'){encounter();return true}
   if(state==='door'&&id==='bed'){notice('Kapıyı aç');return true}
   if(state==='return'&&id==='bed'){api.emit('sleep','bed');return true}
   return false
 }
 function start(){
   state='waiting'
   if(mode==='play'&&world.inDorm())afterPC()
 }
 return {get visitor(){return visitor},get portrait(){return portrait},setStrangeManPhase,start,afterPC,sleep,interact,tick,get state(){return state},
   hint(id){
     if(id==='bed'&&['bed','return'].includes(state))return 'E - Uyu'
     if(id==='dorm_door'&&state==='door')return 'E - Kapıyı aç'
   }}
}


function makeVisitor(dorm){
 const rig=CharacterBuilder.create(dorm,null,0x201e20,0xad8570,'visitor')
 const {body,head}=rig
 body.position.set(-.6,0,3.68);body.rotation.y=Math.PI
 const portrait=document.createElement('canvas')
 portrait.width=430;portrait.height=580
 function apply(phase,glance=0){
   head.rotation.z=[-.013,-.133,-.25][phase-1]
   rig.paint(phase+3,glance)
   portrait.getContext('2d').drawImage(faceAtlas[1],9+(phase-1)*448,42,430,580,0,0,430,580)
   return portrait.toDataURL('image/jpeg',.94)
 }
 return {...rig,portrait,apply,walk:rig.animate}
}
