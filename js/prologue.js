function createPrologue(world,returning=false){
 const T=THREE,V=T.Vector3,{group,part,oval,student}=Cast,{camera,hands,dorm,entrance}=world
 const {finishes}=world
 const box=(...args)=>finishes.fit(Cast.box(...args))
 const dark=0x283342,oak=finishes.wood,ivory=0xe8e3d0,steel=finishes.metal,PI=Math.PI
 const emit=color=>new T.MeshBasicMaterial({color})
 const smooth=(t,a,b)=>easeInOutCubic((t-a)/(b-a))
 const eyes=document.querySelector('#eyes'),skip=document.querySelector('#skip')
 const film={scene:null,light:1.8}
 let clock=0,previous=-1,done=false
 function room(width,depth,wall,floor,exit=false){
   const scene=new T.Scene()
   scene.background=new T.Color(returning?0xa0abb7:0xffebc8)
   scene.add(returning?new T.HemisphereLight(0xb9cfea,0x625e68,.93):new T.HemisphereLight(0xfff2d9,0xffd3ac,1.62))
   const sun=new T.DirectionalLight(returning?0xc5defa:0xffdfb2,returning?1.16:2.25)
   sun.position.set(-5,6,2);scene.add(sun)
   wall=finishes.wall(wall);floor=finishes.tile(floor)
   box(scene,floor,0,-.06,0,width,.12,depth)
   box(scene,finishes.concrete(ivory),0,3.34,0,width,.08,depth)
   for(const s of [-1,1]){
     if(exit&&returning&&s===-1){
       // Yansıma için yan camın arkasında gerçek bir boşluk bırak.
       for(const [a,b] of [[-13,-10.71],[-8.49,13]])box(scene,wall,-2.4,1.65,(a+b)/2,.1,3.3,b-a)
       box(scene,wall,-2.4,.455,-9.6,.1,.91,2.22)
       box(scene,wall,-2.4,3.105,-9.6,.1,.39,2.22)
       box(scene,emit(0x9fb3c5),-3.45,1.91,-9.6,.08,4,12)
     }else box(scene,wall,width*s/2,1.65,0,.1,3.3,depth)
     if(exit&&s===-1)campusExit(scene,wall,width,-depth/2,{T,box,part,steel,emit,label,returning})
     else box(scene,wall,0,1.65,s*depth/2,width,3.3,.1)
     box(scene,dark,width*s/2-s*.052,.06,0,.025,.12,depth)
   }
   for(let z=-depth/2+1;z<depth/2;z+=2.4){
     if(exit&&returning&&Math.abs(z+9.6)<.01){
       const glass=new T.MeshBasicMaterial({color:0xb6c9d8,transparent:true,opacity:.35,depthWrite:false})
       part(scene,new T.PlaneGeometry(2.22,2),glass,-2.25,1.91,z).rotation.y=PI/2
       for(const sign of [-1,1])box(scene,dark,-2.34,1.91,z+sign*1.142,.09,2.15,.07)
     }else{
       box(scene,dark,-width/2+.06,1.91,z,.09,2.15,2.35)
       box(scene,emit(returning?0xb6c9d8:0xfff4da),-width/2+.12,1.91,z,.06,2,2.21)
     }
     box(scene,ivory,-width/2+.17,1.91,z,.09,2.02,.05)
     box(scene,ivory,-width/2+.17,.84,z,.32,.07,2.4)
     box(scene,emit(0xfffcef),0,3.28,z,1.32,.032,.29)
     box(scene,0x877968,0,.001,z,width,.002,.013)
   }
   return scene
 }
 function label(scene,str,x,y,z,w,h,bg,fg,size=76){
   const c=document.createElement('canvas');c.width=768;c.height=Math.round(768*h/w)
   const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height)
   g.fillStyle=fg;g.font='bold '+size+'px Segoe UI';g.textAlign='center';g.textBaseline='middle'
   g.fillText(str,384,c.height/2)
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
   return part(scene,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
 }
 const classroom=room(9,11,0xe6dcc3,0x9e7954)
 box(classroom,steel,0,1.73,-5.39,5.4,1.62,.12)
 box(classroom,0x264841,0,1.73,-5.30,5.29,1.52,.07)
 box(classroom,ivory,0,.978,-5.23,5.42,.063,.16)
 label(classroom,'IŞIK ÜNİVERSİTESİ',0,2.84,-5.39,2.55,.32,'#153048','#fff',59)
 for(let i=0;i<4;i++){
   box(classroom,finishes.walnut,3.67,1.08,-4.64,.82,2.16,1)
   box(classroom,0x583d2a,3.67,.48+i*.49,-4.125,.78,.43,.035)
 }
 function desk(x,z){
   box(classroom,oak,x,.72,z,1.47,.06,.74)
   box(classroom,0x715034,x,.64,z-.33,1.42,.13,.045)
   for(const s of [-1,1])for(const r of [-1,1]){
     box(classroom,dark,x+s*.64,.348,z+r*.31,.047,.696,.047)
     box(classroom,dark,x+s*.188,.22,z+.56+r*.18,.032,.44,.032)
   }
   box(classroom,0x2b5464,x,.44,z+.56,.45,.058,.42)
   box(classroom,0x2b5464,x,.71,z+.77,.45,.51,.058)
 }
 for(let row=-2;row<=2;row++)for(let col=-2;col<=2;col++)desk(col*1.69,-.29+row*1.47)
 const laptop=group(classroom,-.154,.769,-.29),lid=group(laptop,0,.014,-.136)
 box(laptop,steel,0,0,0,.423,.024,.293)
 box(laptop,dark,0,.013,-.035,.39,.003,.147)
 for(let i=0;i<13;i++)for(let j=0;j<5;j++)box(laptop,0x526071,(i-6)*.029,.016,-.09+j*.028,.026,.003,.024)
 box(laptop,0x505b6b,0,.013,.092,.131,.002,.066)
 box(lid,dark,0,.14,0,.423,.28,.014)
 box(lid,emit(0x132a47),0,.14,.008,.401,.255,.003)
 const logo=new T.Texture(badge);logo.colorSpace=T.SRGBColorSpace;logo.needsUpdate=true
 part(lid,new T.PlaneGeometry(.216,.216),new T.MeshBasicMaterial({map:logo,blending:T.AdditiveBlending,transparent:true}),0,.145,.011)
 box(lid,0x657281,0,.14,-.008,.412,.269,.003)
 box(classroom,0xf0e7d4,-.52,.765,-.28,.209,.03,.282).rotation.y=.13
 box(classroom,dark,-.52,.787,-.28,.012,.012,.194).rotation.y=-.28
 const bag=group(classroom,.388,.977,-.284)
 const cloth=0x233853,leather=0xa26739
 for(const s of [-1,1]){
   box(bag,cloth,s*.236,0,0,.032,.426,.204)
   box(bag,cloth,0,0,s*.101,.472,.426,.04)
   box(bag,dark,s*.14,0,-.142,.055,.423,.05)
   oval(bag,cloth,s*.214,0,.095,.046,.212,.041)
 }
 box(bag,cloth,0,-.214,0,.486,.026,.212)
 box(bag,dark,0,-.192,0,.446,.014,.178)
 const zip=box(bag,dark,0,.211,0,.475,.019,.181)
 box(bag,0x324e68,0,-.052,.135,.371,.232,.064)
 box(bag,dark,0,.018,.169,.354,.012,.008)
 box(bag,leather,-.13,-.002,.178,.017,.048,.01)
 box(bag,leather,0,.122,.124,.092,.046,.01)
 part(bag,new T.TorusGeometry(.074,.013,8,24,PI),dark,0,.206,-.095)
 const hall=room(4.8,26,0xebe8d9,0xc3b6a1,true)
 const hallZ=t=>2.45-1.85*t
 const passTime=6.22

 hall.fog=new T.FogExp2(0xffe5c7,.041)
 for(let i=-11;i<12;i++){
   box(hall,0x908372,i*.82,.002,0,.008,.003,26)
   box(hall,0xb38e66,2.29,1.11,i*1.11,.155,2.22,1.08)
   box(hall,i%3===0?0x145878:0x3e7281,2.18,1.11,i*1.11,.075,2.13,.99)
   box(hall,steel,2.116,1.1,i*1.11+.32,.085,.26,.04)
   for(let j=0;j<4;j++)box(hall,dark,2.135,1.91-j*.05,i*1.11,.018,.019,.57)
 }
 for(let z of [-9,-2,5]){
   label(hall,'IŞIK ÜNİVERSİTESİ    ↑',0,2.62,z,2.35,.44,'#153552','#f4f7ff',55)
   for(const x of [-.85,.85])box(hall,steel,x,2.98,z,.026,.66,.023)
 }
 const friends=[student(hall,0x8b4737),student(hall,0xb99444,0x734422,0xad6f52),student(hall,0x296e63,0x362322)]
 friends[0].body.position.set(-1.64,0,-2.94);friends[1].body.position.set(-1.11,0,-3.73)
 friends[0].body.rotation.y=.34;friends[1].body.rotation.y=.32
 for(let i=0;i<5&&!returning;i++){
   const extra=student(hall,[0x7e4753,0x265780,0x5c6b44][i%3])
   extra.body.position.set((i%2?1:-1)*(1.1+.3*Math.sin(i)),0,-6-i*1.3)
   extra.body.rotation.y=i%2?-1:1
 }
 let stranger,reflectedHead
 if(returning){
   hall.fog=new T.FogExp2(0x718194,.064)
   friends[0].body.position.set(-1.21,0,-2.32)
   friends[1].body.position.set(1.67,0,-2.4)
   friends[2].body.position.set(1.69,0,-6.5)
   for(const peer of friends.slice(1)){peer.body.rotation.y=PI/2;peer.head.rotation.x=.18;peer.animate(0,.32)}
   stranger=makeVisitor(hall);stranger.apply(2)
   stranger.body.position.set(-1.67,0,hallZ(passTime))
   stranger.body.rotation.y=-1.27
   stranger.head.rotation.y=.21
   // Aynı yüz haritasını paylaşan yansıma camın arkasında paralaksla görünür.
   const reflection=group(hall,-4.5);reflection.scale.x=-1
   const copy=stranger.body.clone();reflection.add(copy)
   reflectedHead=copy.getObjectByName('head')
 }
 const corridor=world.corridor||group(dorm,-.6)
 if(!world.corridor){
   world.corridor=corridor
   box(corridor,finishes.concrete(0x777e89),0,-.05,6.7,3.32,.1,7.4)
   box(corridor,finishes.concrete(0x838a94),0,3.055,6.7,3.32,.11,7.4)
   box(corridor,finishes.wall(0x424956),0,1.5,10.4,3.32,3,.08)
   for(const s of [-1,1]){
     box(corridor,finishes.wall(0x616770),s*1.64,1.5,6.74,.12,3,7.4)
     box(corridor,finishes.wall(0x212835),s*1.56,.5,6.74,.07,1,7.4)
     for(const z of [4.81,7.53,9.64]){
       box(corridor,finishes.walnut,s*1.52,1.12,z,.12,2.24,1.12)
       box(corridor,steel,s*1.437,1,z+.342,.065,.055,.18)
     }
   }
   for(const z of [4,7,9.6]){
     box(corridor,emit(0x97b3cc),0,2.97,z,.94,.046,.21)
     const lamp=new T.PointLight(0x99bcff,1.6,3.45);lamp.position.set(0,2.68,z);corridor.add(lamp)
   }
 }
 corridor.visible=false

 function view(x,y,z,tx,ty,tz){
   camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);camera.updateMatrixWorld()
 }
 function reach(i,point,amount,tilt=.14,roll=0,curl=.1){
   const idle=new V(i?.237:-.237,-.23,-.41)
   hands.arms[i](idle.lerp(camera.worldToLocal(point),amount),tilt,roll,curl)
 }
 function blink(t,span){
   const opening=smooth(t,0,.94)*(1-smooth(t,span-.51,span))
   eyes.style.setProperty('--lift',opening*100+'%')
 }
 function classroomShot(t){
   film.scene=classroom;film.light=2.12
   const pack=smooth(t,3.6,5.04),lift=smooth(t,2.94,3.98),down=smooth(t,5.08,6.08),seal=smooth(t,6.21,6.73)
   view(.132*pack,1.28+.3*lift,.48+.09*lift,-.034+.342*pack,.91+.18*lift+.14*(1-smooth(t,0,1.65)),-.31)
   lid.rotation.x=-.18+1.751*smooth(t,1.91,2.74)
   laptop.position.set(-.154+pack*.542,.769+.673*lift-.488*down,-.29)
   laptop.rotation.x=-PI*.5*smooth(t,3.04,3.85)
   zip.scale.x=Math.max(.001,seal);zip.position.x=.2375*(seal-1)
   const grip=smooth(t,2.76,3.12)
   const edge=lid.localToWorld(new V(.117,.269,.024))
   const right=laptop.localToWorld(new V(.195,-.003,.096))
   const left=laptop.localToWorld(new V(-.195,-.003,.096))
   const take=1-smooth(t,5.26,5.77)
   reach(0,left,smooth(t,2.12,2.99)*take,.21,.77,.57)
   const zipper=new V(.15+.474*seal,1.209,-.23)
   reach(1,edge.lerp(right,grip).lerp(zipper,smooth(t,5.25,6.11)),smooth(t,1.01,1.89)*(1-smooth(t,6.84,7.35)),.16,-grip*.69,.14+.43*grip)
   blink(t,8)
 }
 function winterHall(t){
   film.scene=hall;film.light=.93
   const wave=smooth(t,.85,1.44)*(1-smooth(t,2.15,2.8))
   const look=smooth(t,4.82,6.02)*(1-smooth(t,6.05,6.98))
   const z=hallZ(t),walk=Math.sin(t*7)
   // Sadece bakış yönü cama kayar. Yürüyüş ekseni ve hızı değişmez.
   view(.025*walk,1.57+.016*Math.sin(14*t),z,-.78*wave-2.79*look,1.48+.23*look,z-3+1.63*look)
   friends[0].animate(0,wave,.085*Math.sin(t*10))
   hands.idle(t*1000,walk,0)
   if(wave)hands.arms[0](new V(-.24+.034*Math.sin(t*9),-.22+.21*wave,-.44),1.18*wave,-.18*Math.sin(t*9),.08)
   stranger.head.rotation.z=-.133-.043*look
   reflectedHead.rotation.copy(stranger.head.rotation)

   blink(t,8)
 }
 function campusShot(t){
   film.scene=hall;film.light=1.92
   const z=hallZ(t),wave=smooth(t,1.05,1.67)*(1-smooth(t,2.58,3.21))
   const hit=5.2,raise=smooth(t,4.27,5.13)*(1-smooth(t,5.25,5.92))
   const reaction=Math.exp(-Math.abs(t-hit)*14)
   view(.026*Math.sin(t*5),1.57+.022*Math.sin(t*10)-reaction*.032,z,-.74*wave+1.84*raise,1.48,z-3)
   friends[0].animate(0,wave,.079*Math.sin(t*11))
   friends[1].animate(0,wave,.087*Math.sin(t*10))
   const peer=friends[2],meetZ=hallZ(hit)-.525
   peer.body.position.set(.724,0,meetZ-.182+(t-hit)*1.32)
   peer.animate(Math.sin(5.6*t),raise,0)
   peer.head.rotation.y=-.68*raise
   const contact=1-smooth(Math.abs(t-hit),.069,.214)
   const salute=new V(.273,1.635,meetZ+(t-hit)*1.32)
   salute.z=T.MathUtils.lerp(salute.z,z-.527+reaction*.026,contact)
   if(raise>0){
     const palm=new V(-.272-.16*raise,.772+.875*raise,.105+.16*raise)
     palm.lerp(peer.body.worldToLocal(salute.clone()),smooth(raise,.6,1))
     peer.animate(Math.sin(5.6*t),raise,0,palm)
   }
   hands.idle(t*1000,Math.sin(t*5),0)
   if(wave)hands.arms[0](new V(-.237+.056*Math.sin(t*11),-.22+.244*wave,-.437),1.5*wave,-.28*Math.sin(t*11),.04)
   if(raise)reach(1,new V(.273,1.635,z-.481+reaction*.026),raise,1.55*raise,.08,.02)
   blink(t,8)
 }
 function onBed(){
   world.backpack=bag;dorm.add(bag);bag.name='bed';bag.position.copy(land);bag.rotation.set(-PI/2,.06,-.36)
   zip.scale.x=1;zip.position.x=0
   bag.traverse(o=>{if(o.isMesh)o.name='bed'})
 }
 const launch=new V(-3.02,1.39,-.23),land=new V(-3.53,.874,-2.4)
 function dormShot(t){
   corridor.visible=true;film.scene=dorm;film.light=.97
   if(bag.parent!==dorm)dorm.add(bag)
   const go=smooth(t,0,3.24),open=smooth(t,3.42,4.53),enter=smooth(t,4.08,6.25)
   const turn=smooth(t,5.62,7.45),release=smooth(t,7.08,7.77)
   const cross=smooth(t,6.4,7.55)
   const z=8.45-4.86*go-2.03*enter-1.12*smooth(t,6.75,7.71)
   const x=-.6-2.17*cross
   const walking=Math.sin(go*PI)+Math.sin(enter*PI)
   view(x+.031*walking*Math.sin(t*5),1.57+.023*walking*Math.sin(t*10),z,
     x+.22*go*(1-enter)-1.6*Math.sin(turn*2.81),1.45-.33*go*(1-enter)-.38*turn,z-1.63)
   entrance.rotation.y=open*1.49*(1-smooth(t,6.18,6.95))
   hands.idle(t*1000,walking*Math.sin(t*5),0)
   const knob=entrance.localToWorld(new V(.95,1.04,.13))
   reach(1,knob,smooth(t,2.77,3.46)*(1-smooth(t,3.88,4.42)),.1,-.35,.69)
   const u=T.MathUtils.clamp((t-7.77)/.82,0,1)
   const carried=camera.localToWorld(new V(-.33,-.538+.21*smooth(t,6.51,7.05),-.47))
   bag.position.copy(carried).lerp(launch,release)
   bag.rotation.set(-.21*release,.18,-.13)
   if(t>=7.77){
     bag.position.lerpVectors(launch,land,u)
     bag.position.y+=4*.625*u*(1-u)
     bag.rotation.set(-.21-(PI/2-.21)*u,.18-.12*u,-.13-.23*u)
     if(u===1){
       onBed()
       const bounce=T.MathUtils.clamp((t-8.59)/.23,0,1)
       bag.position.y+=.043*Math.sin(PI*bounce)
     }
   }
   const grip=bag.localToWorld(new V(0,.265,-.09))
   if(t>=7.77)grip.lerp(new V(-3.03,1.5,-.24),Math.min(1,u*6))
   reach(0,grip,1-smooth(t,7.84,8.39),.05,.57,.93)
   blink(t,12)
 }
 const cues=[[2.73,'lid'],[6.21,'zip'],[returning?9+passTime:14.2,returning?'coldLook':'five'],[21.46,'open'],[24.95,'close'],[26.59,'drop']]
 function finish(){
   if(done)return
   done=true;eyes.hidden=true;skip.hidden=true
   Sound.campus(false);onBed();entrance.rotation.y=0;corridor.visible=false
   if(clock<27.55)world.pose()
   else world.keys.clear()
   world.activate()
   // Tek kullanımlık dekoru ve sahneye özel GPU kaynaklarını boşalt.
   const shared=new Set()
   dorm.traverse(o=>{if(o.material)shared.add(o.material)})
   for(const scene of [classroom,hall]){
     scene.removeFromParent()
     scene.traverse(o=>{
       o.geometry?.dispose()
       if(o.material&&!shared.has(o.material)){if(!o.material.userData.kind)o.material.map?.dispose();o.material.dispose()}
     })
   }
 }
 function frame(dt){
   const t=clock
   for(const [at,id] of cues)if(previous<at&&t>=at)Sound.cue(id)
   if(returning&&previous<9+passTime-.88&&t>=9+passTime-.88){stranger.apply(2,9);reflectedHead.children[0].geometry=stranger.head.children[0].geometry}
   if(!returning&&previous<9&&t>=9)Sound.campus(true)
   if(previous<17&&t>=17)Sound.campus(false)
   if((t>=9&&t<17||t>=18&&t<20.9||t>22.4&&t<24.8)&&Math.floor(t*2.05)!==Math.floor(previous*2.05))Sound.step()
   if(t<9)classroomShot(Math.min(8,t))
   else if(t<18)(returning?winterHall:campusShot)(Math.min(8,t-9))
   else dormShot(t-18)
   previous=t;clock+=dt
   // Düşük kare hızında da temas karesi mutlaka gösterilsin.
   if(!returning&&t<14.2&&clock>14.2)clock=14.2
   return t<27.55?film:null
 }
 eyes.hidden=false;skip.hidden=returning;camera.fov=68;camera.updateProjectionMatrix()
 return {frame,finish,returning}
}

 // Metal kasanın arkasında açık kalan cephe, iki kanat ve üst sabit cam.
 function campusExit(scene,wall,width,z,{T,box,part,steel,emit,label,returning}){
   const metal=new T.MeshStandardMaterial({color:0xb4c1cb,metalness:.38,roughness:.33})
   const seal=emit(0x27323c),glass=new T.MeshPhongMaterial({
     color:0xa6c6db,opacity:.21,transparent:true,depthWrite:false,shininess:92
   })
   const pane=(x,y,w,h,m)=>part(scene,new T.PlaneGeometry(w,h),m,x,y,z+.024)
   for(const s of [-1,1]){
     const side=width/2-1.24
     box(scene,wall,s*(1.24+side/2),1.65,z,side,3.3,.1)
     box(scene,metal,s*1.2,1.42,z,.08,2.84,.18)
     const x=s*.58
     pane(x,1.19,1.006,2.17,glass)
     for(const offset of [-1,1]){
       box(scene,metal,x+offset*.54,1.19,z+.016,.073,2.34,.088)
       box(scene,seal,x+offset*.498,1.19,z+.032,.012,2.16,.018)
     }
     for(const y of [.087,2.31])box(scene,metal,x,y,z+.016,1.01,.112,.088)
     for(const y of [.29,1.16,2.09])box(scene,steel,s*1.157,y,z+.082,.038,.144,.034)
     // Dikey çekme kolları ve cama basılı güvenlik şeritleri.
     for(const y of [.91,1.49])box(scene,steel,s*.144,y,z+.085,.036,.036,.124)
     part(scene,new T.CylinderGeometry(.021,.021,.686,16),metal,s*.144,1.2,z+.15)
     for(const y of [1.02,1.07])pane(x,y,.99,.018,emit(0xd0dce1))
     box(scene,steel,s*.84,2.26,z+.09,.34,.062,.072)
   }
   box(scene,metal,0,.012,z,2.38,.024,.24)
   for(const y of [2.4,2.8])box(scene,metal,0,y,z,2.32,.08,.17)
   pane(0,2.6,2.32,.32,glass)
   box(scene,wall,0,3.07,z,width,.46,.1)
   label(scene,'ÇIKIŞ',0,3.035,z+.059,.69,.24,'#136356','#ecfff5',128)
   // Sisli kampüs avlusu. Yakındaki ağaçlar ve yol yürüyüşle birlikte perspektif değiştirir.
   const snow=emit(returning?0xb4c5d0:0xe5ded3),path=emit(returning?0x718598:0xafa89f)
   box(scene,snow,0,-.095,z-14,58,.16,28)
   box(scene,path,0,-.037,z-10,3,.068,20)
   const pine=emit(returning?0x344957:0x536061)
   for(let i=0;i<28;i++){
     const x=(i%2?1:-1)*(2.2+(i*3.71)%14),d=z-4-(i*5.37)%13,h=2.4+(i*1.43)%4
     for(let j=0;j<3;j++)part(scene,new T.ConeGeometry(h*(.23-.041*j),h*.53,9),pine,x,h*(.33+j*.205),d)
   }
   const distant=emit(returning?0x657688:0x978d83)
   for(const s of [-1,1]){
     box(scene,distant,s*9,2.9,z-19,14,6,3)
     for(let i=0;i<8;i++)for(const y of [1.7,4.1])
       box(scene,(i%4===0?emit(0xffdda3):pine),s*(3+i*1.65),y,z-17.46,1.06,1.1,.04)
   }
   const light=new T.PointLight(returning?0xc9e6ff:0xffe5c8,3.7,5)
   light.position.set(0,2.12,z-.59);scene.add(light)
 }
