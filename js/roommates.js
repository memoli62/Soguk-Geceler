function createRoommates(dorm,cloth,chair){
 const T=THREE,{student,group,part,box,oval}=Cast
 const sleeper=group(dorm,-4.735,2.015,2.277)
 const sleeping=student(sleeper,0x364559,0x452819,0xbb937b,'sleep')
 sleeping.body.rotation.set(-Math.PI/2,0,Math.PI/2,'XYZ')
 sleeping.body.position.x=1.57
 sleeping.head.rotation.y=1.32
 sleeping.floor=1.83
 groundCharacterToFloor(sleeping.body,sleeping.floor)
 const duvet=group(sleeper,.078,-.185,.143)
 const blanket=new T.PlaneGeometry(2.311,.992,62,36)
 blanket.rotateX(-Math.PI/2)
 const vertices=blanket.attributes.position
 for(let i=0;i<vertices.count;i++){
   const x=vertices.getX(i)+1.1555,z=vertices.getZ(i)
   const edge=1-T.MathUtils.smoothstep(Math.abs(z),.345,.496)
   const loft=.082+.213*Math.exp(-((x-.44)**2)/.36)+.106*Math.exp(-((x-1.36)**2)/.28)
   const ripples=.01*Math.sin(x*15+z*7)+.008*Math.cos(x*24-z*5)
   const h=(loft*Math.exp(-((z+.107)**2)/.084)+ripples+.035)*edge
   vertices.setXYZ(i,x,(.028+h)*(.25+.75*(1-T.MathUtils.smoothstep(x,2.13,2.311))),z)
 }
 blanket.computeVertexNormals()
 part(duvet,blanket,Object.assign(cloth(0x688a9e),{side:T.DoubleSide}),0,0,0)
 box(duvet,0x475f73,1.155,.008,0,2.31,.016,.991)
 oval(duvet,0x97b8c7,.084,.091,-.04,.105,.147,.42)
 const studier=group(dorm,4.122,.492,.61)
 studier.rotation.y=Math.PI/2
 const seated=student(studier,0x293343,0x241c1b,0xc28c6c,'study')
 seated.head.rotation.x=.22
 seated.study(0)
 groundCharacterToFloor(seated.body)
 const walking=student(dorm,0x293343,0x241c1b,0xc28c6c,'study')
 walking.body.visible=false
 const people={
   npc_sleeper:{root:sleeper,name:'Oda Arkadaşı (Ranza)',portrait:'assets/sleeper.svg',
     lines:['Zzzzz...','Zzz... beş dakika daha ya...','Hıı... zzzzz...']},
   npc_studier:{root:studier,name:'Oda Arkadaşı (Masa 2)',portrait:'assets/studier.svg',
     lines:['Görmüyor musun odaklanmaya çalışıyorum bro.','Kanka vize yetişmiyor, şimdi değil.','Bi sal bro tam çözüme ulaştım.','Kulaklığım takılı görmüyo musun...']}
 }
 for(const [id,p] of Object.entries(people)){
   p.meshes=[];p.index=0;p.home=p.root.position.clone();p.yaw=p.root.rotation.y
   p.root.traverse(o=>{if(o.isMesh){o.name=id;p.meshes.push(o)}})
 }
 // pose: {x,y,z,yaw} (metre/radyan). null başlangıç pozuna döndürür.
 function setState(id,{visible,customDialogues,pose}={}){
   const p=people[id]
   if(!p)throw Error('Bilinmeyen oda arkadaşı '+id)
   if(visible!==undefined)p.root.visible=!!visible
   if(customDialogues!==undefined){
     p.custom=customDialogues?.length?customDialogues.slice():null;p.index=0
   }
   if(pose===null){p.root.position.copy(p.home);p.root.rotation.y=p.yaw}
   else if(pose){
     const v=p.root.position
     v.set(pose.x??v.x,pose.y??v.y,pose.z??v.z);p.root.rotation.y=pose.yaw??p.root.rotation.y
   }
   p.root.updateMatrixWorld(true)
 }
 function line(id){
   const p=people[id],lines=p.custom||p.lines
   return {name:p.name,portrait:p.portrait,text:lines[p.index++%lines.length]}
 }
 let nextBreath=0
 function update(t,camera,audible){
   duvet.scale.y=1+.048*Math.sin(t*.0018)
   sleeping.head.position.z=.005*Math.sin(t*.0018)
   seated.study(t);seated.head.rotation.y=.082*Math.sin(t*.0019)
   chair.name=studier.visible&&studier.position.distanceTo(people.npc_studier.home)<.2?'npc_studier':''
   const d=camera.position.distanceTo(sleeper.position)
   if(audible&&sleeper.visible&&d<1.75&&t>=nextBreath){
     Sound.breath(1-d/1.75);nextBreath=t+3450
   }
 }
 function targets(){
   return Object.values(people).flatMap(p=>p.root.visible?p.meshes.filter(o=>o.visible&&o.parent.visible):[])
 }
 return {line,setState,update,targets,walking}
}
