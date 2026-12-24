function createGrandFinale(world,api){
 const T=THREE,V=T.Vector3,{camera,renderer,hands,keys,laundry}=world
 const {group,part,box,student}=Cast,{sin,cos,PI}=Math
 const smooth=easeInOutCubic,mix=T.MathUtils.lerp
 const veil=$('#trance'),choice=$('#decision'),run=$('#chase'),end=$('#ending')
 const cue=Sound.cue,lids=api.morning.lids
 let phase='',scene,drawHands=false,tween,visitor,man,snow,shake=0,wind=0,director,race
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 function motion(ms,draw){
   return new Promise(resolve=>{tween={at:performance.now(),ms,draw,resolve}})
 }
 function shot(ms,x,y,z,tx,ty,tz,tilt=0,action){
   const p=camera.position.clone(),q=camera.quaternion.clone(),view=new T.PerspectiveCamera()
   view.position.set(x,y,z);view.lookAt(tx,ty,tz);view.rotateZ(tilt)
   return motion(ms,(u,f)=>{
     camera.position.lerpVectors(p,view.position,f);camera.quaternion.slerpQuaternions(q,view.quaternion,f)
     action?.(u,f)
   })
 }
 function look(x,y,z,tx,ty,tz){
   camera.position.set(x,y,z);camera.lookAt(tx,ty,tz)
 }
 function frame(t,elapsed){
   if(!scene)return false
   const dt=Math.min(.12,elapsed)
   if(tween){
     const task=tween,u=Math.max(0,Math.min(1,(t-task.at)/task.ms))
     task.draw(u,smooth(u))
     if(u===1){tween=null;task.resolve()}
   }
   if(phase==='run'&&!document.hidden){
     let left=Math.min(elapsed,.5)
     while(left>0&&phase==='run'){
       const slice=Math.min(left,1/60)
       raceTick(t,slice);left-=slice
     }
   }
   if(scene===snow?.scene){
     if(director&&phase==='cut'&&!document.hidden){
       if(director.advance(Math.min(dt,.075)))finish('true')
       const fade=THREE.MathUtils.smoothstep(director.elapsed,41.1,42.6)
       veil.hidden=!fade;veil.style.background='black';veil.style.opacity=fade
     }
     snow.weather(t,dt)
     if(t>wind&&phase!=='end'){cue('wind');wind=t+1850}
   }
   const delta=shake*sin(t*.076)
   camera.position.y+=delta;camera.position.x+=delta*.65
   camera.updateMatrixWorld(true)
   CharacterBuilder.update(scene,t)
   const narrow=director&&innerWidth/innerHeight<camera.aspect
   if(narrow){
     const h=innerWidth/camera.aspect
     renderer.setViewport(0,(innerHeight-h)/2,innerWidth,h)
   }
   renderer.render(scene,camera)
   if(narrow)renderer.setViewport(0,0,innerWidth,innerHeight)
   if(drawHands)hands.draw(renderer,1.36)
   camera.position.y-=delta;camera.position.x-=delta*.65
   return true
 }
 function start(){
   phase='wet'
   laundry.traverse(m=>{if(m.name==='dryer')m.name='dryer_machine'})
 }
 function hint(id){
   if(phase==='wet'&&id==='washing_machine')return 'E - Islak çamaşırları al'
   if(phase==='dry'&&id==='dryer_machine')return 'E - Kurutma makinesini aç'
   if((phase==='wet'||phase==='dry')&&id==='laundry_exit')return 'Önce çamaşırlarla ilgilen'
 }
 function interact(id){
   if(!['wet','dry'].includes(phase))return false
   if(phase==='wet'&&id==='washing_machine'){
     world.reach();world.unload();cue('fabric');phase='dry'
     api.goal('Çamaşırları kurutma makinesine koy');return true
   }
   if(phase==='dry'&&id==='dryer_machine'){reveal();return true}
   if(['laundry_exit','dryer_machine','washing_machine'].includes(id)){notice(currentGoal);return true}
   return false
 }
 const talk=lines=>dialogue(lines)
 const stranger=text=>({text,name:'Tuhaf Adam',portrait:api.finale.portrait,tension:true})
 const voice=(text,action)=>({name:'???',text,onStart(){cue('echoAir');action?.()},tension:true,unknown:true,speed:75})
 function pocket(){
   const root=group(laundry),clock=group(root,0,-.308,0)
   clock.name='dial'
   const brass=new T.MeshStandardMaterial({color:0x82613b,metalness:.68,roughness:.49,emissive:0x191008})
   const ridge=new T.MeshStandardMaterial({color:0xb49663,metalness:.53,roughness:.37,emissive:0x26190d})
   const dark=new T.MeshStandardMaterial({color:0x37291f,roughness:.78})
   const link=new T.TorusGeometry(.0046,.00115,6,16)
   for(let i=0;i<24;i++){
     const ring=part(root,link,i%3?brass:ridge,0,-i*.0101,0)
     ring.scale.y=1.57;ring.rotation.y=i%2?1.04:-.53
   }
   function rim(r,t,z,m,y=0){
     return part(clock,new T.TorusGeometry(r,t,8,96),m,0,y,z)
   }
   rim(.008,.00165,0,brass,.063)
   part(clock,new T.CylinderGeometry(.005,.006,.009,18),ridge,0,.055,0)
   part(clock,new T.CylinderGeometry(.052,.052,.013,80),brass,0,0,0).rotation.x=PI/2
   rim(.050,.003,.005,brass);rim(.047,.0018,.007,dark)
   rim(.045,.0011,.008,ridge);rim(.052,.00065,.006,ridge)
   const c=document.createElement('canvas');c.width=c.height=768
   const g=c.getContext('2d')
   let seed=1907
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   g.translate(384,384)
   const parchment=g.createRadialGradient(-52,-74,12,0,0,384)
   for(const [n,color] of [[0,'#e4d6b1'],[.66,'#c6b48b'],[.91,'#a2855e'],[1,'#372719']])parchment.addColorStop(n,color)
   g.fillStyle=parchment;g.fillRect(-384,-384,768,768)
   for(let i=0;i<17000;i++){
     const a=random()*2*PI,r=383*Math.sqrt(random())
     g.fillStyle=i%2?'#48291228':'#fff1bd30'
     g.fillRect(r*cos(a),r*sin(a),1+random()*3,2)
   }
   for(let i=0;i<240;i++){
     const a=random()*PI*2,r=374-random()**3*222
     g.fillStyle=i%3?'#52361a19':'#23453b16'
     g.beginPath();g.arc(cos(a)*r,sin(a)*r,random()*19,0,PI*2);g.fill()
   }
   const circle=r=>{g.beginPath();g.arc(0,0,r,0,PI*2);g.stroke()}
   g.strokeStyle='#473627';g.lineWidth=3;[352,322,213,206].forEach(circle)
   g.fillStyle='#241e18';g.textAlign='center';g.textBaseline='middle'
   g.font='bold 61px Georgia'
   const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
   for(let i=0;i<60;i++){
     g.fillRect(-2,-351,i%5?3:7,i%5?15:29)
     if(i%5===0)g.fillText(roman[i/5],0,-268)
     g.rotate(PI/30)
   }
   g.font='italic 30px Georgia';g.fillText('No.  1897',0,-112)
   g.save();g.translate(0,129);circle(58);circle(51)
   for(let i=0;i<30;i++){g.fillRect(-1,-51,2,8);g.rotate(PI/15)}
   g.rotate(.83);g.fillRect(-2,-43,4,54);g.restore()
   for(const angle of [-1.06,.86]){
     g.save();g.rotate(angle)
     g.beginPath();g.moveTo(-6,61);g.lineTo(-11,-121);g.lineTo(-5,-154)
     g.lineTo(0,angle<0?-209:-321);g.lineTo(5,-154);g.lineTo(11,-121)
     g.lineTo(6,61);g.closePath();g.fill();g.restore()
   }
   g.fillStyle='#794624';g.beginPath();g.arc(0,0,17,0,2*PI);g.fill()
   for(let i=0;i<15;i++){
     g.rotate(2.39);g.strokeStyle=i%2?'#fff2c573':'#37221770';g.lineWidth=1.8
     g.beginPath();g.moveTo(0,-384);g.lineTo(-18,-337);g.lineTo(-7,-319);g.lineTo(random()*56-28,-316+random()**3*177);g.stroke()
   }
   const glint=g.createLinearGradient(-240,-280,220,260)
   glint.addColorStop(0,'#ffffff45');glint.addColorStop(.34,'#ffffff00');glint.addColorStop(1,'#24180d25')
   g.fillStyle=glint;g.fillRect(-384,-384,768,768)
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   part(clock,new T.CircleGeometry(.045,96),new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x928777,roughness:.37}),0,0,.007)
   return root
 }
 async function reveal(){
   phase='trance';setMode('cinema');document.exitPointerLock?.()
   scene=laundry;drawHands=true
   man=api.finale.setStrangeManPhase(3);visitor=api.finale.visitor
   const emerge=a=>{
     visitor.crouch(a)
     for(const {s,reach} of visitor.limbs)reach(.1,0,0,new V(s*(.29-.065*a),.78+.038*a,.062+.79*a))
   }
   laundry.add(man);man.rotation.set(0,PI/2,0);man.position.set(-2.38,0,2.015);emerge(1);groundCharacterToFloor(man,0);man.visible=false
   await shot(810,-.24,1.17,1.82,-2.1,.86,2.015,0,u=>hands.idle(performance.now(),0,u))
   cue('fridgeOpen')
   await motion(580,(_,f)=>{
     world.dryerHinge.rotation.y=-1.76*f
     man.visible=f>.36;man.position.x=-2.38+.56*f
     hands.idle(performance.now(),0,1-f)
   })
   drawHands=false;cue('quake')
   // Frame the actual crouched head above the dialogue, clear of the dryer door.
   const face=visitor.head.getWorldPosition(new V())
   const distance=Math.max(1.08,.55/camera.aspect)
   await shot(520,face.x+distance,face.y+.08,face.z-.19,face.x,face.y-.16,face.z,.024)
   await talk([stranger('Beni beklemiyordun değil mi?')])
   for(const s of [1,-1]){
     cue('snow')
     await shot(565,camera.position.x+.53,1.5,1.72+s*.15,-1.66,1,2,s*.176,(u)=>camera.position.y+=.1*sin(u*PI))
   }
   await shot(610,1.46,.44,1.55,-.36,1.8,1.69,.12)
   cue('drop');shake=.028;await wait(240);shake=0
   await motion(3500,(u,f)=>{
     man.position.set(-1.82+2.18*f,0,2.015-.44*f)
     visitor.walk(sin(u*PI*7)*.58)
     if(u<.334)emerge(1-u*3)
     else visitor.neckPivot.rotation.x=0
     man.rotation.order='YXZ';man.rotation.x=.16*smooth((u-.7)/.3)
     camera.lookAt(man.position.x,1.43,man.position.z)
   })
   visitor.crouch(0);visitor.walk(0)
   man.rotation.set(0,PI/2,0)
   groundCharacterToFloor(man,0)
   const right=visitor.limbs[0]
   // The fist conceals the chain until the arm clears the coat.
   const start=camera.position.clone(),view=new V(1.74,1.145,man.position.z+.22)
   const focus=new V(man.position.x,1.43,man.position.z)
   const dial=new V(man.position.x+.75,1.125,view.z)
   const reach=new V(-.211,1.329,.65)
   await motion(1640,(u,f)=>{
     const back=smooth(u/.32),out=smooth((u-.32)/.68)
     const hand=new V(-.29,.79,.06).lerp(new V(-.31,.905,-.20),back)
     hand.lerp(reach,out);hand.x-=.18*sin(PI*out)
     right.reach(0,0,0,hand)
     right.palm.root.rotation.x=-1.46+.88*out
     right.palm.root.rotation.y=1.44+(PI-1.44)*out
     right.palm.curl(.26+.69*back)
     camera.position.lerpVectors(start,view,f)
     camera.lookAt(focus.clone().lerp(dial,f))
   })
   const watch=pocket()
   watch.name='pendulum'
   const anchor=right.wrist.getWorldPosition(new V())
   anchor.x+=.067;anchor.y-=.033
   watch.position.copy(anchor)
   watch.rotation.order='YXZ';watch.rotation.y=PI/2
   veil.hidden=false;let beat=-1
   await motion(5900,u=>{
     watch.rotation.z=sin(u*PI*7)*Math.min(.41,camera.aspect*.44)
     if(Math.floor(u*7)>beat){beat++;cue('pocket')}
     veil.style.opacity=u
     world.canvas.style.filter='blur('+(u*u*(1.7+sin(u*25)))+'px)'
   })
   cue('faint');await lids(false,1750);world.canvas.style.filter='';veil.hidden=true
   snow=createSnow(world,visitor);scene=snow.scene;scene.add(man);man.visible=false
   watch.removeFromParent();visitor.walk(0);man.rotation.set(0,0,0)
   Sound.location(false)
   look(-3.1,2.8,-7,0,1,0)
   phase='forest'
   await lids(true,1480)
   await shot(3300,-.33,1.62,-.76,0,1.54,0)
   await lids(false,450);snow.hero.body.visible=false
   look(0,1.57,-.13,0,1.35,-9)
   await lids(true,730)
   await talk([{text:'İMDAT! KİMSE YOK MU?! YARDIM EDİN!',speed:28},
     {name:'Gizemli Ses',text:'Sence de çok soğuk değil mi?',unknown:true,tension:true},
     {text:'Lan manyak mısın sen, bıraksana beni!',mood:'angry'}])
   await wait(1500)
   await talk([{text:'Heeey, kime diyorum?!'},voice('Kalkmalısın...'),voice('Burada kalamazsın.')])
   choice.hidden=false
 }
 function choose(fn){
   if(choice.hidden)return
   choice.hidden=true;Sound.start();fn()
 }
 $('#dream').onclick=()=>choose(dream)
 $('#escape').onclick=()=>choose(escape)
 $('#homeMenu').onclick=()=>{location.replace(location.href.split('#')[0].split('?')[0]+'?menu='+Date.now())}
 $('#again').onclick=()=>{if(phase==='end'&&end.dataset.end==='bad')beginRun()}
 async function dream(){
   await lids(false,1100);await lids(true,1310)
   function quake(level){
     cue('quake');shake=level;setTimeout(()=>{if(shake===level)shake=0},1300)
   }
   await talk([voice('Uyan...',()=>quake(.034)),voice('KANKA UYAN!',()=>quake(.098))])
   shake=0;await lids(false,800)
   Sound.quiet(true);await wait(3000)
   scene=world.campus.classroom
   scene.add(new T.HemisphereLight(0xffefd0,0xffd8a3,1.9))
   const friend=student(scene,0x8b4737);friend.body.position.set(-.38,0,.86)
   look(.77,1.06,1.02,-.4,1.47,.84);Sound.quiet(false)
   await Promise.all([lids(true,1010),motion(1830,u=>{
     friend.body.rotation.y=1.43;friend.body.rotation.x=.17+.05*sin(u*22)
     friend.arms[0](.52,0,0,new V(-.12,1.13,.72+.06*sin(u*22)))
     camera.position.y=1.06+.26*u+.043*sin(u*22)
   })])
   await talk([{text:'Oh be... Hepsi rüyaymış.'},
     {name:'Arkadaş',portrait:'assets/studier.svg',text:'101?'},
     {text:'101.'}])
   finish('dream')
 }
 async function escape(){
   const {cords}=snow
   drawHands=true;shake=.027;Sound.breath(1);cue('strain')
   await motion(1150,(u,f)=>{
     camera.lookAt(0,1.16,-.46)
     hands.arms.forEach((arm,i)=>arm(new V((i?1:-1)*(.062+.28*f*f),-.09,-.38),.4,0,1))
     cords.scale.x=1+f*.23
   })
   cue('snap');cords.visible=false;shake=0;drawHands=false
   snow.sedan.visible=true;man.position.set(2.04,0,2.99);man.visible=true;man.rotation.set(-.14,-2.69,0);visitor.walk(0)
   await shot(1270,1.39,1.59,-.28,2.12,1.03,3.23)
   await talk([stranger('Aklından bile geçirme.')])
   await shot(630,0,1.55,-.45,0,1,-12)
   beginRun()
 }
 const down=new Set()
 function input(code,pressed){
   if(!pressed){down.delete(code);return}
   if(phase!=='run'||down.has(code))return
   down.add(code)
   if(code==='Space'&&race.y===0)race.v=5.85
 }
 addEventListener('keydown',e=>{
   if(phase!=='run')return
   if(['Space','KeyA','KeyD','ShiftLeft','ShiftRight'].includes(e.code))e.preventDefault()
   if(!e.repeat)input(e.code,true)
 })
 addEventListener('keyup',e=>down.delete(e.code))
 addEventListener('blur',()=>down.clear())
 function beginRun(){
   down.clear();phase='run';end.hidden=true;run.hidden=false;drawHands=true
   veil.hidden=true;veil.removeAttribute('style')
   man.rotation.set(0,PI,0);visitor.limbs[1].arm.rotation.z=0
   race={x:0,y:0,v:0,z:-.5,time:0,gap:6,hit:0,step:0,pulse:0}
   snow.obstacles.forEach(o=>{o.passed=false;o.removed=false;o.root.visible=true})
 }
 function raceTick(t,dt){
   const r=race,fast=down.has('ShiftLeft')||down.has('ShiftRight')
   r.time=Math.min(30,r.time+dt)
   r.x=T.MathUtils.clamp(r.x+dt*5.6*(+down.has('KeyD')-down.has('KeyA')),-2.8,2.8)
   r.v-=13*dt;r.y=Math.max(0,r.y+dt*r.v)
   if(!r.y)r.v=0
   r.z-=dt*(r.hit>r.time?3:fast?8.2:5.2)
   r.gap=Math.min(7,r.gap+dt*(fast?.21:-1.21))
   for(const o of snow.obstacles){
     if(o.passed)continue
     const d=r.z-o.root.position.z
     if(d<.54){
       o.passed=true
       if(Math.abs(r.x-o.root.position.x)<o.width&&r.y<o.height){
         r.gap-=3.16;r.hit=r.time+.52;cue('drop')
       }
     }
   }
   const gait=sin(r.time*12)
   look(r.x,1.53+r.y+gait*.045-(r.hit>r.time?.19:0),r.z,r.x,1+r.y,r.z-8)
   hands.idle(t,gait,0)
   man.position.set(r.x*.76,0,r.z+Math.max(1.13,r.gap));visitor.walk(-gait)
   if(r.time>r.step&&!r.y){cue('snow');r.step=r.time+.31}
   if(r.time>r.pulse){cue('pulse');r.pulse=r.time+.47+r.gap*.067;if(r.gap<2.5)cue('blade')}
   run.querySelector('output').textContent='00:'+String(Math.ceil(30-r.time)).padStart(2,'0')
   run.style.setProperty('--risk',Math.min(.98,1-r.gap/7))
   if(r.gap<=.95||r.time===30){
     phase='cut';run.hidden=true;drawHands=false
     if(r.gap<=.95)bad();else rescue()
   }
 }
 async function bad(){
   const arm=visitor.limbs[1].arm
   await shot(320,race.x,1.42,race.z,man.position.x,1.4,man.position.z,0,(_,f)=>arm.rotation.x=-2.62*f)
   cue('blade')
   await motion(310,(_,f)=>{arm.rotation.x=-2.62+2.22*f;arm.rotation.z=-1.07*f})
   veil.hidden=false;veil.style.background='#77000a'
   await wait(390);veil.style.background='black';await wait(430);finish('bad')
 }
 function rescue(){
   director=createTrueEnding(world,snow,visitor,race,cue)
 }
 function finish(type){
   phase='end';if(type!=='bad')api.emit('ending',type);cue(type+'End')
   end.dataset.end=type
   end.querySelector('h1').textContent={bad:'BAD ENDING',dream:'THE DREAM END',true:'TRUE ENDING'}[type]
   $('#again').hidden=type!=='bad';end.hidden=false
 }
 return {start,interact,hint,frame,input,get phase(){return phase}}
}


// Vehicle-local axes: +Z bonnet, +X driver, y=0 tyre contact.
function createOffroadVehicle(){
 const T=THREE,{box,group,part}=Cast,car=new T.Group()
 const W=2.08,H=2.16,L=4.84,front=L/2,roof=H-.12,sill=1.22
 const pillar=.105,side=W/2-pillar/2,A=1.09,B=-.45,C=-2.17
 const paint=new T.MeshStandardMaterial({color:0x345453,roughness:.37,metalness:.28})
 const steel=new T.MeshStandardMaterial({color:0x778087,roughness:.31,metalness:.66})
 const tire=0x101219,trim=0x202730,seat=0x392e2c
 const pane=new T.MeshPhysicalMaterial({color:0x90c5db,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide,roughness:.12})
 const beam=new T.MeshBasicMaterial({color:0xffefc6,toneMapped:false})
 car.name='offroad'
 function slab(c,x,lo,hi,z,w,d){return box(car,c,x,(lo+hi)/2,z,w,hi-lo,d)}
 function wheel(s,z){
   const rim=group(car,s*(W/2-.015),.46,z)
   rim.name='wheel'
   function disc(r,d,x,c){
     part(rim,new T.CylinderGeometry(r,r,d,40),c,s*x,0,0).rotation.z=Math.PI/2
   }
   disc(.46,.364,0,tire);disc(.298,.38,0,steel);disc(.254,.392,0,trim);disc(.119,.408,0,steel)
   for(let i=0;i<32;i++){
     const a=i*Math.PI/16
     box(rim,0x1d2026,0,.436*Math.cos(a),.436*Math.sin(a),.38,.04,.075).rotation.x=a
     if(i%4===0)box(rim,steel,s*.20,.182*Math.cos(a),.182*Math.sin(a),.028,.151,.052).rotation.x=a
   }
   const arch=part(car,new T.TorusGeometry(.522,.059,8,32,Math.PI),trim,s*1.155,.46,z)
   arch.rotation.y=Math.PI/2
   slab(paint,s*.995,.933,1.06,z,.33,1.16)
   groundCharacterToFloor(rim,0)
   return rim
 }
 const wheels=[]
 slab(trim,0,.32,.57,0,W-.39,L-.1)
 slab(paint,0,.56,sill,(front+A)/2,W,front-A)
 slab(paint,0,.55,sill,(C-front)/2,W,front+C)
 slab(paint,0,roof,H,(A+C)/2,W,A-C+pillar)
 const glass=group(car);glass.name='glazing'
 const mid=(roof+sill)/2
 for(const s of [-1,1]){
   wheels.push(wheel(s,-1.57),wheel(s,1.56))
   slab(paint,s*side,.46,sill,(A+C)/2,pillar,A-C)
   slab(trim,s*1.04,.4,.47,0,.23,2)
   for(const z of [A,B,C])slab(paint,s*side,sill,roof,z,pillar,pillar)
   for(const [rear,forward] of [[C,B],[B,A]]){
     box(glass,pane,s*side,mid,(rear+forward)/2,.012,roof-sill,forward-rear-pillar)
     slab(trim,s*1.045,1.085,1.12,rear+.24,.036,.17)
     slab(trim,s*1.042,.61,sill,rear,.01,.011)
   }
   slab(trim,s*.87,H,H+.11,(A+C)/2,.066,A-C)
   for(const z of [-1.78,-.94,-.1,.74])slab(trim,s*.89,H+.08,H+.16,z,.083,.09)
   slab(steel,s*.89,H+.16,H+.21,(A+C)/2,.047,A-C)
   slab(trim,s*.775,.72,1.06,front,.48,.087)
   slab(beam,s*.775,.755,1.025,front+.048,.413,.02)
   const light=new T.SpotLight(0xffdfac,61,19,.48,.66)
   light.position.set(s*.775,.89,front+.11)
   light.target=group(car,s*1.3,.06,front+6);car.add(light)
   slab(0xa92f2b,s*.84,.72,1.12,-front,.19,.058)
   // Front cushions, back rests and adjustable head restraints.
   const x=s*.575
   slab(trim,x,.57,.9,0,.43,.47)
   slab(seat,x,.89,1.053,.02,.608,.57)
   slab(seat,x,1,1.392,-.224,.586,.14)
   for(const dx of [-.103,.103])slab(steel,x+dx,1.39,1.432,-.226,.024,.024)
   slab(seat,x,1.43,1.528,-.225,.257,.107)
   for(const dx of [-.27,.27])slab(0x504039,x+dx,1.052,1.367,-.145,.048,.044)
 }
 for(const z of [A,C])box(glass,pane,0,mid,z,W-2*pillar,roof-sill,.012)
 for(const z of [-1.78,-.94,-.1,.74])slab(trim,0,H+.11,H+.16,z,1.78,.08)
 slab(0x4e5140,0,H+.16,H+.39,-.95,1.37,1.28)
 for(const x of [-.48,.48])slab(tire,x,H+.16,H+.402,-.95,.054,1.305)
 for(const s of [-1,1])slab(trim,0,.41,.635,s*front,W+.12,.24)
 slab(tire,0,.65,1.13,front,1.01,.058)
 for(let i=-3;i<=3;i++)slab(steel,i*.139,.705,1.075,front+.031,.05,.028)
 slab(paint,0,sill,1.265,(front+A)/2,1.86,front-A-.11)
 // Dashboard, instruments and steering column share the seat centreline.
 slab(trim,0,.946,sill,.926,W-2*pillar,.416)
 slab(tire,0,1.16,1.266,.891,W-2*pillar,.305)
 slab(tire,.575,1.23,1.39,.82,.5,.226)
 const lit=new T.MeshBasicMaterial({color:0x97dedf})
 for(const x of [.474,.676]){
   part(car,new T.CircleGeometry(.078,24),lit,x,1.303,.704).rotation.y=Math.PI
   part(car,new T.CircleGeometry(.069,24),tire,x,1.303,.702).rotation.y=Math.PI
   box(car,beam,x,1.33,.699,.006,.056,.005).rotation.z=-.5
 }
 slab(lit,0,1.031,1.167,.718,.28,.013)
 slab(trim,0,.57,.847,-.055,.375,1.31)
 slab(seat,0,.847,.914,-.032,.36,.51)
 slab(tire,0,.847,1.024,.392,.055,.055)
 slab(steel,0,1.024,1.073,.392,.082,.081)
 const steering=group(car,.575,1.412,.507)
 steering.rotation.x=-.34
 const wheelRoot=group(steering)
 part(wheelRoot,new T.TorusGeometry(.197,.022,8,40),tire,0,0,0)
 box(wheelRoot,trim,0,0,0,.39,.048,.042);box(wheelRoot,tire,0,0,0,.116,.102,.07)
 box(car,trim,.575,1.34,.628,.077,.158,.255)
 const light=new T.PointLight(0xffcc93,1.19,2.6)
 light.position.set(-.36,1.95,-.87);car.add(light)
 const dashGlow=new T.PointLight(0x9ad5ff,.33,1.6);dashGlow.position.set(.41,1.51,.519);car.add(dashGlow)
 car.userData.dimensions={W,H,L,A,B,C,sill,roof,pillar}
 return {car,wheels,wheelRoot,glass}
}

function createRifle(){
 const T=THREE,{group,box,part,oval}=Cast
 const rifle=new T.Group()
 rifle.name='rifle'
 const walnut=new T.MeshStandardMaterial({color:0x975235,roughness:.44})
 const gunmetal=new T.MeshStandardMaterial({color:0x353844,metalness:.54,roughness:.32})
 const trim=0x171b21
 function tube(z,r,len,y=0,c=gunmetal){
   part(rifle,new T.CylinderGeometry(r,r,len,20),c,0,y,z).rotation.x=Math.PI/2
 }
 // Butt at z=0. Grip and support are also the IK targets.
 const stock=new T.Shape()
 stock.moveTo(0,-.123);stock.lineTo(.225,-.055);stock.lineTo(.293,-.105)
 stock.lineTo(.34,-.09);stock.lineTo(.362,.019);stock.lineTo(.265,.012)
 stock.lineTo(.19,.035);stock.lineTo(0,.035);stock.closePath()
 const wood=part(rifle,new T.ExtrudeGeometry(stock,{depth:.055,bevelSize:.005,bevelThickness:.004,bevelSegments:2}),walnut,.0275,0,0)
 wood.rotation.y=-Math.PI/2
 box(rifle,trim,0,-.044,0,.071,.167,.016)
 box(rifle,gunmetal,0,0,.426,.078,.092,.222)
 box(rifle,trim,0,-.091,.446,.056,.113,.081).rotation.x=-.12
 box(rifle,walnut,0,-.02,.62,.072,.067,.222)
 tube(.835,.021,.674,.019);tube(1.146,.029,.079,.019,trim)
 for(const z of [.37,.489])box(rifle,trim,0,.07,z,.034,.055,.03)
 tube(.412,.024,.253,.104,trim);tube(.541,.037,.068,.104)
 box(rifle,trim,0,.056,1.07,.013,.058,.029)
 const muzzle=group(rifle,0,.019,1.186)
 muzzle.name='muzzleFlash'
 const hot=new T.MeshBasicMaterial({color:0xfff7c7,toneMapped:false})
 part(muzzle,new T.OctahedronGeometry(1),hot,0,0,.136).scale.set(.089,.086,.26)
 for(let i=0;i<7;i++){
   const angle=2*Math.PI*i/7
   const ray=part(muzzle,new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffae39,toneMapped:false}),.057*Math.cos(angle),.057*Math.sin(angle),.086)
   ray.scale.set(.037,.039,.18);ray.rotation.set(-.6*Math.sin(angle),.6*Math.cos(angle),0)
 }
 const flash=new T.PointLight(0xffc269,0,7);muzzle.add(flash)
 const c=document.createElement('canvas');c.width=c.height=96
 const g=c.getContext('2d'),radial=g.createRadialGradient(48,48,0,48,48,48)
 radial.addColorStop(0,'white');radial.addColorStop(.42,'#ffffff70');radial.addColorStop(1,'#ffffff00')
 g.fillStyle=radial;g.fillRect(0,0,96,96)
 const fog=new T.CanvasTexture(c)
 const smoke=Array.from({length:9},()=>{
   const sprite=new T.Sprite(new T.SpriteMaterial({map:fog,color:0xc2c8dc,depthWrite:false,transparent:true}))
   rifle.add(sprite);return sprite
 })
 function fire(age){
   muzzle.visible=age>=0&&age<.14
   flash.intensity=muzzle.visible?40:0
   smoke.forEach((p,i)=>{
     const t=age-i*.035
     p.visible=t>0&&t<1.08
     if(!p.visible)return
     p.position.set(.055*Math.sin(i*4+t),.02+.38*t,1.19+t*.48+i*.019)
     p.material.opacity=.41*(1-t/1.08);p.scale.setScalar(.09+.34*t)
   })
 }
 fire(-1)
 return {rifle,fire}
}

// A cut changes the camera rig immediately. Only the dolly inside a shot interpolates.
function createTrueEnding(world,snow,visitor,race,cue){
 const T=THREE,V=T.Vector3,{PI,sin,cos}=Math,{camera}=world
 const {scene,chief,hero,man,blade}=snow
 const {car,wheels,wheelRoot}=createOffroadVehicle()
 const {rifle,fire}=createRifle()
 const z=race.z-3,finalZ=z-68
 const p=(x,y,d)=>new V(x,y,z+d)
 const mix=T.MathUtils.lerp,clamp=t=>T.MathUtils.clamp(t,0,1)
 const ramp=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
 const lerp=(a,b,f)=>a.clone().lerp(b,f)
 const times=[0,2.8,7.4,10,22.6,30.1,42.6]
 const shots=[fall,crawl,rescueShot,president,cabin,warning]
 let plan=0,elapsed=0,shotFired=false,release
 for(const o of snow.obstacles)o.removed=true
 car.position.copy(p(-.48,0,-7.1))
 scene.add(car);chief.body.add(rifle)
 chief.body.visible=false;hero.body.visible=man.visible=true
 hero.body.rotation.order=man.rotation.order=chief.body.rotation.order='YXZ'
 // Low, half-buried root across the student's line of travel.
 const path=new T.CatmullRomCurve3([p(-1.23,-.09,1.14),p(-.61,.075,.95),p(-.17,.115,.79),p(.46,.078,.74),p(1.12,-.11,.58)])
 const root=Cast.part(scene,new T.TubeGeometry(path,28,.094,10),world.finishes.bark,0,0,0)
 const snowLine=Cast.part(scene,new T.TubeGeometry(path,28,.052,8),0xbbc8df,0,.058,0)
 const key=new T.PointLight(0xffe3bf,3.1,5)
 key.position.copy(p(-1.8,2.45,-2.22));scene.add(key)
 const rim=new T.PointLight(0x9fbfff,3,5)
 rim.position.copy(p(1.8,2.15,.8));scene.add(rim)
 const shadowMap=document.createElement('canvas');shadowMap.width=shadowMap.height=128
 const g=shadowMap.getContext('2d'),shade=g.createRadialGradient(64,64,0,64,64,64)
 shade.addColorStop(0,'#08081afa');shade.addColorStop(.6,'#08081a90');shade.addColorStop(1,'#08081a00')
 g.fillStyle=shade;g.fillRect(0,0,128,128)
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowMap),transparent:true,depthWrite:false,opacity:.8})
 const shadows=[hero.body,man,chief.body,car].map(actor=>{
   const mesh=Cast.part(scene,new T.PlaneGeometry(1,1),mat,0,.005,0)
   mesh.visible=actor.visible
   mesh.rotation.x=-PI/2
   return {mesh,actor}
 })
 function cameraAt(eye,aim,fov){
   camera.position.copy(eye);camera.lookAt(aim)
   const aspect=Math.max(1.22,innerWidth/innerHeight)
   camera.aspect=aspect
   camera.fov=2*Math.atan(Math.tan(fov*PI/360)*Math.max(1,1.64/aspect))*180/PI
   camera.updateProjectionMatrix()
 }
 function riflePose(lower,recoil=0){
   // Both palms follow the same rigid stock as it pivots from shoulder to carry.
   rifle.position.set(mix(-.126,.318,lower),mix(1.382,1.107,lower),mix(.068,-.235,lower)-recoil*.045)
   rifle.position.z+=.225*sin(PI*lower)
   rifle.rotation.set(-.019+.55*lower-.083*recoil,-.001+.13*lower,0,'YXZ')
   rifle.updateMatrix()
   for(const [i,point] of [[0,new V(-.015,-.073,.298)],[1,new V(.018,-.051,.468-.063*lower)]]){
     if(lower===1&&i===0)continue
     const hand=chief.limbs[i]
     const contact=point.applyMatrix4(rifle.matrix)
     if(i===0)contact.lerp(new V(-.31,.8,.1),ramp(lower,0,.47))

     hand.reach(.32,0,0,contact)
     hand.palm.root.rotation.set(-2.64,i?.85:-.87,i?1.34:-1.27)
     hand.palm.curl(.95)
   }
 }
 function studentOnGround(progress){
   hero.body.rotation.set(0,0,0,'YXZ')
   hero.body.position.copy(p(-.25,0,.55-.85*progress))
   hero.animate(0);hero.fall(1)
   hero.body.rotation.x=-1.54+.027*progress
   hero.spine.rotation.x=.22+.382*progress
   hero.neckPivot.rotation.x=.62
   for(const {s,knee,leg,reach} of hero.limbs){
     const push=sin(PI*progress)*sin(progress*PI*5+s*PI/2)
     leg.rotation.x=-.32-.18*push
     knee.rotation.x=.69+.33*push
     reach(.18,0,0,new V(s*.37,1.05+.133*push,-.062))
   }
 }
 function attacker(distance,stride,raise){
   man.position.copy(p(-.16,0,distance));man.rotation.set(0,PI,0,'YXZ')
   visitor.walk(stride)
   visitor.head.rotation.x=.36
   visitor.limbs[1].reach(.19,0,0,new V(.404,.849+.91*raise,.23+.18*sin(raise*PI)))
   visitor.limbs[1].palm.curl(1)
   if(!release)blade.rotation.x=.48-2.1*raise
 }
 function fall(t){
   const run=clamp(t/1.03),trip=ramp(t,1,1.98),roll=ramp(t,1.84,2.78)
   const x=mix(T.MathUtils.clamp(race.x,-1.4,1.4),-.25,run)
   hero.body.position.copy(p(x,0,3.2-run*2.25-.4*trip))
   hero.animate(sin(t*10)*(1-trip))
   // Pitch forward on the planted foot, then roll around the long body axis.
   hero.body.rotation.set(1.48*trip,PI,0,'YXZ')
   hero.body.rotateY(PI*roll)
   hero.spine.rotation.x=.15*trip*(1-roll)+.24*roll
   hero.neckPivot.rotation.x=-.3*trip+.92*roll
   for(const {s,knee,leg,reach} of hero.limbs){
     knee.rotation.x+=trip*(s<0?.73:.45)
     leg.rotation.x-=trip*.32
     if(trip)reach(.36*trip,0,0,new V(s*.35,.78+.82*trip-.55*roll,.1+.125*trip-.287*roll))
   }
   attacker(6.7-1.22*t,.7*sin(t*8),0)
   const f=ramp(t,.72,2.66),follow=hero.body.position.z-z
   cameraAt(p(-2.41+x,.28+.42*f,follow-1.28+.99*f),p(x,.72-.32*f,follow-.77*trip),56)
 }
 function crawl(t){
   const f=ramp(t,0,4.35),lift=ramp(t,3.36,4.58)
   studentOnGround(f)
   attacker(mix(3.284,.06,ramp(t,0,3.95)),.59*sin(6*t)*(1-lift),lift)
   cameraAt(lerp(p(-1.37,.36,-2.69),p(-1.15,.29,-2.54),f),p(-.19,.64+.56*lift,.6-.63*f),54+10*lift)
 }
 function rescueShot(t){
   chief.head.rotation.z=.24;chief.head.rotation.x=.112
   const age=t-.47,impact=ramp(t,.48,1.84)
   studentOnGround(1)
   attacker(.06+.44*impact,0,1-.58*ramp(t,.17,.6))
   if(age>=0&&!shotFired){shotFired=true;cue('shot')}
   if(impact&&!release){
     scene.attach(blade)
     release={position:blade.position.clone(),rotation:blade.quaternion.clone()}
   }
   if(release){
     const f=clamp(age/.52)
     blade.position.lerpVectors(release.position,p(-.76,.028,.12),f*f)
     blade.quaternion.slerpQuaternions(release.rotation,new T.Quaternion().setFromEuler(new T.Euler(0,-2.12,PI/2,'YXZ')),f)
   }
   if(impact){
     visitor.fall(impact)
     visitor.limbs[1].reach(.19,0,0,new V(.404,1.23-.24*impact,.38))
     visitor.limbs[1].arm.rotation.z+=impact*.47
     visitor.spine.rotation.x*=1-impact;visitor.neckPivot.rotation.x*=1-impact
     visitor.head.rotation.x*=1-impact;man.rotation.x-=.09*impact
     visitor.limbs[1].palm.curl(.1)
   }
   riflePose(0,Math.max(0,1-Math.abs(age-.085)/.15))
   fire(age)
   const f=ramp(t,.48,2.49)
   cameraAt(lerp(p(-3.02,1.28,-2.62),p(-3.11,.92,-.95),f),p(.06,1.15-.51*f,-1.65+.89*f),54+6*f)
 }
 function president(t){
   const carry=ramp(t,.12,1.83),walk=ramp(t,2,5.6),bend=ramp(t,5.7,6.63)
   const rise=ramp(t,6.65,8.32),turn=ramp(t,8.49,9.75),leave=ramp(t,9.48,12.6)
   chief.body.position.copy(p(.56-.17*walk+.05*leave,0,-3.51+1.66*walk-2.39*leave))
   chief.body.rotation.y=turn*PI-.145*(1-carry)
   chief.animate(.78*sin(t*6.3)*(sin(PI*walk)+sin(PI*leave)))
   const stoop=bend*(1-rise)
   chief.spine.rotation.x+=.58*stoop;chief.head.rotation.x=.33*bend*(1-turn)+.112*(1-carry);chief.head.rotation.z=.24*(1-carry)
   for(const {leg,knee} of chief.limbs){leg.rotation.x-=.49*stoop;knee.rotation.x+=.98*stoop}
   riflePose(carry)
   studentOnGround(1)
   if(bend){
     hero.animate(.48*sin(t*6.3)*sin(PI*leave))
     hero.fall(1-rise);hero.body.rotation.x=-1.513*(1-rise)
     hero.spine.rotation.x=.602*(1-rise)
     hero.limbs[0].reach(.15,0,0,new V(-.35,1.08-.28*rise,-.062+.19*rise))
     hero.body.rotation.y=-turn*PI
     hero.body.position.copy(p(-.25-.11*leave,0,-.30-1.19*rise-2.52*leave))
     hero.spine.rotation.z=-.115*rise
     for(const {leg,knee} of hero.limbs){leg.rotation.x-=.32*(1-rise)+.45*sin(PI*rise);knee.rotation.x+=.31*(1-rise)+.74*sin(PI*rise)}
     groundCharacterToFloor(hero.body);groundCharacterToFloor(chief.body)
     const grip=p(.083,.74+.47*rise,-1.38-.22*rise)
     const join=bend*(1-turn)
     chief.arms[0](.21,0,0,lerp(new V(-.33,.81,.13),chief.body.worldToLocal(grip.clone()),join))
     hero.arms[1](.27,0,0,lerp(new V(.34,1.05,-.062),hero.body.worldToLocal(grip.clone()),join))
   }
   // Single arc past the right shoulder. Hold the optical axis on the patch.
   const arc=ramp(t,0,2.1),pull=ramp(t,4.78,6.33),track=ramp(t,8.4,12.6)
   const angle=mix(.79,PI,arc)-pull*(2.37+.42*track)
   const radius=3.02-2.25*arc+pull*(1.87+.83*track)
   const center=chief.body.position.clone()
   const eye=center.clone().add(new V(radius*sin(angle),1.36-.14*arc+.29*pull,radius*cos(angle)))
   const target=center.clone().add(new V(-.33*pull,1.21-.17*(1-arc)-.33*pull+.21*rise,-.15+.35*pull))
   cameraAt(eye,target,48-8*arc+11*pull)
 }
 function board(){
   car.rotation.y=PI
   car.add(chief.body,hero.body,rifle)
   for(const [actor,x] of [[chief,.575],[hero,-.575]]){
     actor.floor=.57;actor.body.position.set(x,0,0);actor.body.rotation.set(0,0,0,'YXZ')
     actor.animate(0,0,0,null,1)
     actor.head.rotation.set(0,0,0);actor.neckPivot.rotation.set(0,0,0)
   }
   rifle.position.set(-.076,.86851,-.335)
   rifle.rotation.set(-1.331,0,1.39,'YXZ')
   for(const {mesh} of shadows)mesh.visible=false
   for(const o of [man,root,snowLine,blade])o.visible=false
   key.visible=rim.visible=false
   cue('drive')
 }
 function cabin(t){
   const progress=t/7.5,travel=49*progress,steer=.095*sin(1.8*t)
   car.position.copy(p(.14*sin(t*.71),0,-8-travel))
   wheels.forEach(w=>w.rotation.x=travel/.46)
   wheelRoot.rotation.z=steer
   chief.head.rotation.y=.06*sin(t*1.46)
   groundCharacterToFloor(chief.body,chief.floor)
   for(const {s,reach,palm} of chief.limbs){
     const point=wheelRoot.localToWorld(new V(.183*s,.071,0))
     reach(.28,0,0,chief.body.worldToLocal(point))
     palm.curl(.97);palm.root.rotation.x=-2.53
   }
   hero.spine.rotation.z=.369;hero.neckPivot.rotation.z=.22;hero.head.rotation.y=-1.08
   for(const {s,reach} of hero.limbs)reach(.05,0,0,new V(s*.145,1.069,.25))
   const f=ramp(t,0,7.5)
   cameraAt(car.localToWorld(new V(.113-.21*f,1.86+.006*sin(t*6),-1.927+.132*f)),
     car.localToWorld(new V(-.08*f,1.32,.48)),52)
 }
 function warning(t){
   const f=ramp(t,0,5.5),aim=p(-2.7,1.57,-67.47)
   cameraAt(aim.clone().add(new V(1.22*(1-f),.17*(1-f),mix(4.33,1.59,f))),aim,44)
 }
 function advance(dt){
   const previous=elapsed
   elapsed=Math.min(times[6],elapsed+dt)
   let index=1
   while(index<6&&elapsed>=times[index])index++
   if(index!==plan){
     plan=index
     if(plan===1){
       chief.body.position.copy(p(.56,0,-3.51));chief.body.rotation.y=-.145
       riflePose(0)
     }
     if(plan===3){chief.body.visible=true;shadows[2].mesh.visible=true}
     if(plan===4)fire(-1)
     if(plan===5)board()
     if(plan===6){car.visible=false;snow.warning(finalZ)}
   }
   if(previous<1.99&&elapsed>=1.99)cue('drop')
   const t=elapsed-times[plan-1]
   shots[plan-1](t)
   for(const {actor,mesh} of shadows){
     if(!mesh.visible||!actor.visible)continue
     const prone=sin(actor.rotation.x)
     mesh.position.set(actor.position.x,.004,actor.position.z+(actor===man?-1:1)*prone*.73)
     mesh.scale.set(actor===car?3.65:1.04,actor===car?6.2:1+1.54*Math.abs(prone),1)
   }
   return elapsed===times[6]
 }
 return {advance,get plan(){return plan},get elapsed(){return elapsed}}
}

