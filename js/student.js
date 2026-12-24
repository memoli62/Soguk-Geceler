// Öğrenci, eller ve sinematikte kullanılan ortak geometriler
const Cast=(()=>{
 const T=THREE,V=T.Vector3,skin=0xc88b68,navy=0x25354c,ink=0x191823
 const materials=new Map()
 function group(parent,x=0,y=0,z=0){
   const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 }
 function part(parent,geo,color,x,y,z){
   if(!color.isMaterial&&!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.78}))
   const m=new T.Mesh(geo,color.isMaterial?color:materials.get(color))
   parent.add(m);m.position.set(x,y,z);return m
 }
 function box(p,c,x,y,z,w,h,d){return part(p,new T.BoxGeometry(w,h,d),c,x,y,z)}
 function oval(p,c,x,y,z,w,h,d){
   const o=part(p,new T.SphereGeometry(1,16,12),c,x,y,z);o.scale.set(w,h,d);return o
 }
 function hand(p,s,tone=skin){
   const root=group(p)
   const palm=CharacterBuilder.shell(root,tone,[[-.066,.029,.016],[-.05,.044,.022],[-.022,.049,.022],[.015,.045,.026],[.055,.034,.026],[.09,.03,.027],[.093,.001,.001]])
   palm.rotation.x=Math.PI/2
   const fingers=[]
   for(let i=0;i<4;i++){
     const finger=group(root,s*(i-1.5)*.022,0,-.049)
     finger.rotation.y=s*(1.5-i)*.092
     const l=[.047,.052,.046,.035][i]
     oval(finger,tone,0,0,-l*.45,.0118,.012,l*.68)
     const knuckle=group(finger,0,0,-l)
     oval(knuckle,tone,0,0,-l*.26,.011,.0115,l*.43)
     const tip=group(knuckle,0,0,-l*.57)
     oval(tip,tone,0,0,-l*.165,.01,.01,l*.354)
     fingers.push({finger,knuckle,tip})
   }
   const thumb=oval(root,tone,-s*.052,-.006,-.013,.018,.018,.046)
   thumb.rotation.y=s*.64
   return {root,curl(n){fingers.forEach(({finger,knuckle,tip},i)=>{finger.rotation.x=-n*(.46+.12*i);knuckle.rotation.x=-n*1.19;tip.rotation.x=-n*.69})}}
 }
 const student=CharacterBuilder.create
 function firstPerson(camera,cloth){
   const sleeveFabric=cloth(navy),ribbing=cloth(ink)
   const scene=new T.Scene(),rig=group(camera)
   scene.add(camera)
   const fill=new T.HemisphereLight(0xfff1e5,0x73819e,1.4),key=new T.DirectionalLight(0xffd3a7,1.5)
   key.position.set(-1,3,-1);scene.add(fill,key)
   const arms=[-1,1].map(s=>{
     const elbow=group(rig,s*.31,-.42,.015),forearm=group(elbow),wrist=group(forearm,0,-1)
     elbow.name='elbowPivot';forearm.name='forearm';wrist.name='hand'
     const palm=hand(wrist,s)
     CharacterBuilder.shell(forearm,sleeveFabric,[[-.81,.048,.049],[-.774,.059,.059],[-.73,.066,.067],[-.68,.061,.062],[-.63,.072,.07],[-.48,.072,.075],[-.27,.081,.079],[0,.09,.09]],.033)
     CharacterBuilder.shell(forearm,ribbing,[[-.906,.046,.044],[-.896,.049,.047],[-.797,.055,.055],[-.78,.06,.06]])
     return (position,tilt=.27,roll=0,curl=.55)=>{
       const axis=position.clone().sub(elbow.position)
       const length=Math.max(.001,axis.length())
       elbow.quaternion.setFromUnitVectors(new V(0,-1,0),axis.normalize())
       forearm.scale.y=length
       wrist.scale.y=1/length
       wrist.quaternion.copy(elbow.quaternion).invert()
       palm.root.rotation.set(tilt,-s*.21,roll,'ZXY');palm.curl(curl)
     }
   })
   scene.traverse(o=>{if(o!==camera)o.layers.set(2)})
   function idle(t,gait,reach){
     for(let i=0;i<2;i++){
       const s=i?1:-1,r=i?easeInOutCubic(reach):0
       arms[i](new V(s*(Math.min(.236,.215*camera.aspect)-r*Math.min(.17,.13*camera.aspect)),-.225+Math.sin(t*.002)*.005+gait*s*.016+r*.195,-.398-gait*s*.026-r*.206),.29+r*.06,s*.29,.74-r*.72)
     }
   }
   function draw(renderer,warmth){
     fill.intensity=warmth;key.intensity=warmth*.89
     camera.layers.set(2);renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,camera)
     renderer.autoClear=true;camera.layers.set(0)
   }
   return {arms,idle,draw}
 }
 return {box,group,part,oval,hand,student,firstPerson}
})()
