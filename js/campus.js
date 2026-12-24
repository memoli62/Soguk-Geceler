function createCampus(world,texture){
 const T=THREE,{part,group,oval,student}=Cast,{camera,hands,finishes:f}=world
 const box=(...args)=>f.fit(Cast.box(...args)),steel=f.metal,PI=Math.PI
 const emit=color=>new T.MeshBasicMaterial({color})
 const paper=new T.CanvasTexture(drawFRPPoster())
 paper.colorSpace=T.SRGBColorSpace;paper.anisotropy=f.aniso
 const art=new T.MeshBasicMaterial({map:paper,toneMapped:false})
 const boards={},navy=0x19374d,blue=0x315974
 function label(parent,str,x,y,z,w,h,bg='#112d44',fg='#ffffff',size=108){
   const map=texture(768,Math.round(768*h/w),(g,W,H)=>{
     g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg
     g.font='bold '+size+'px Segoe UI';g.textAlign='center';g.textBaseline='middle'
     g.fillText(str,W/2,H/2,W*.94)
   })
   return part(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
 }
 function block(scene,x,z,w,d){scene.userData.solids.push({x,z,w:w/2+.23,d:d/2+.23})}
 function blocked(scene,x,z){
   const [w,d]=scene.userData.bounds
   return Math.abs(x)>w-.28||Math.abs(z)>d-.27||scene.userData.solids.some(r=>Math.abs(x-r.x)<r.w&&Math.abs(z-r.z)<r.d)
 }
 function room(id,w,d,wallColor){
   const scene=new T.Scene(),wall=f.wall(wallColor)
   scene.name=id;scene.userData={bounds:[w,d],solids:[]}
   scene.background=new T.Color(0xc3d9ec)
   scene.fog=new T.FogExp2(0xabc5dc,.032)
   const hall=id==='campus_corridor',office=id==='sks_office'
   scene.add(new T.HemisphereLight(0xdbeeff,0x928374,1.36))
   const key=new T.DirectionalLight(office?0xffebd0:0xc8e6ff,1.62)
   key.position.set(-4,6,3);key.castShadow=true;key.shadow.mapSize.set(1024,1024)
   Object.assign(key.shadow.camera,{left:-8,right:8,top:8,bottom:-8});key.shadow.camera.updateProjectionMatrix()
   key.shadow.normalBias=.022;key.shadow.autoUpdate=false;key.shadow.needsUpdate=true
   scene.add(key)
   box(scene,office?f.parquet:f.tile(0xbcb7a4),0,-.05,0,2*w,.1,2*d)
   box(scene,f.concrete(0xc2c3c0),0,3.35,0,2*w,.1,2*d)
   for(const s of [-1,1]){
     box(scene,wall,s*(w+.05),1.65,0,.1,3.3,2*d)
     box(scene,navy,s*(w-.018),.068,0,.036,.136,2*d)
     if(s===1||!hall)box(scene,wall,0,1.65,s*(d+.05),2*w,3.3,.1)
   }
   for(let z=1.25-d;z<d-.7;z+=2.4){
     box(scene,navy,-w+.032,1.91,z,.055,2.02,2.15)
     box(scene,emit(0xc7e1fa),-w+.07,1.91,z,.03,1.91,2.03)
     box(scene,steel,-w+.1,1.91,z,.045,1.95,.048)
     box(scene,f.marble,-w+.11,.9,z,.24,.065,2.22)
     box(scene,steel,0,3.25,z,1.43,.08,.38)
     box(scene,emit(0xeaffff),0,3.2,z,1.34,.025,.31)
   }
   const fill=new T.PointLight(office?0xffdbb4:0xccedff,5,8)
   fill.position.set(0,2.85,0);scene.add(fill)
   return scene
 }
 function door(scene,id,str,x,z,angle){
   const g=group(scene,x,0,z);g.rotation.y=angle;g.name=id
   box(g,navy,0,1.18,0,1.42,2.36,.13)
   box(g,f.walnut,0,1.134,.078,1.25,2.268,.05)
   box(g,steel,-.41,1.08,.126,.088,.31,.05)
   box(g,f.trim,-.33,1.1,.185,.235,.034,.056)
   box(g,steel,.27,1.52,.117,.39,.85,.023)
   box(g,emit(0x86a3b2),.27,1.52,.131,.33,.79,.012)
   label(g,str,0,2.57,.094,1.35,.34,'#113247','#f4ffff',132)
   label(g,str,-.17,1.64,.123,.44,.17,'#14344a','#ffedbf',171)
   return g
 }
 function board(scene,x,z,angle,id){
   const g=group(scene,x,1.55,z);g.rotation.y=angle
   box(g,f.walnut,0,0,0,2.2,1.42,.098)
   box(g,0x946f4e,0,0,.05,2.12,1.34,.028)
   label(g,'DUYURULAR',0,.86,.06,1.38,.23)
   for(let i=0;i<6;i++){
     const a=(i%2?1:-1)*(.71+i*.018),y=.435-.43*Math.floor(i/2)
     box(g,[0xdce4de,0xbcd5df,0xffdf90][i%3],a,y,.07,.325,.36,.012).rotation.z=.1*Math.sin(i*5)
     for(let j=0;j<5;j++)box(g,0x62707c,a,y+.072-j*.039,.079,.21-.018*(j%3),.009,.004)
     oval(g,0xaa3632,a,y+.141,.087,.017,.017,.011)
   }
   if(id)spot(g,id,0,0,.084,.77)
 }
 function spot(parent,id,x,y,z,w){
   const g=group(parent,x,y,z);g.name=id
   const h=w*1.414,edge=emit(0x8bd6ec)
   const face=part(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:0xa6d5ed,transparent:true,opacity:.09}),0,0,.004)
   const frame=group(g)
   for(const i of [-1,1]){
     box(frame,edge,i*w/2,0,0,.012,h,.01)
     box(frame,edge,0,i*h/2,0,w,.012,.01)
   }
   boards[id]={g,face,frame,edge,placed:false}
 }
 const hall=room('campus_corridor',2.4,7,0xc0c8c9)
 const start=hall.children.length
 campusExit(hall,f.wall(0xc0c8c9),4.8,-7,{T,box,part,steel,emit,label,returning:true})
 for(const m of hall.children.slice(start))if(m.isMesh&&Math.abs(m.position.x)<1.24&&m.position.z>-7.1)m.name='corridor_exit_doors'
 for(const z of [-5.95,-5.35,-4.75,-2.08,-1.48,1.48,2.08,4.64,5.24,5.84]){
   box(hall,navy,2.2,1.05,z,.4,2.1,.59);block(hall,2.2,z,.4,.59)
   box(hall,blue,1.99,1.06,z,.025,2.02,.554)
   for(let i=0;i<4;i++)box(hall,navy,1.974,1.91-i*.042,z,.01,.016,.29)
   box(hall,f.trim,1.963,1.1,z+.193,.045,.18,.034)
 }
 door(hall,'sks_door','SKS',2.31,3.35,-PI/2)
 board(hall,2.33,0,-PI/2,'poster_spot_corridor')
 door(hall,'classroom_door','Sınıf',2.31,-3.39,-PI/2)
 label(hall,'SKS   →',.12,2.59,3.2,1.37,.38,'#124b57','#fff',148)
 label(hall,'Sınıf   →',0,2.59,-3.42,1.35,.35)
 for(const z of [3.2,-3.42])for(const x of [-.55,.55])box(hall,steel,x,3,z,.018,.6,.018)
 const office=room('sks_office',3.5,3.5,0xd1c6ac)
 door(office,'sks_exit','Koridor',0,3.41,PI)
 board(office,3.42,-1.25,-PI/2)
 label(office,'Sağlık, Kültür ve Spor',-.95,2.47,-3.47,3.42,.44,'#173d51','#fff',74)
 for(let j=0;j<3;j++){
   const x=-2.81+j*.92
   box(office,f.cabinet,x,1.04,-3.14,.9,2.08,.72);block(office,x,-3.14,.9,.72)
   for(let i=0;i<4;i++){
     box(office,f.wood,x,.27+i*.51,-2.76,.856,.47,.05)
     box(office,steel,x,.34+i*.51,-2.71,.19,.032,.048)
   }
 }
 box(office,f.wood,-.8,.78,-.42,2.67,.09,1.02)
 block(office,-.8,-.42,2.67,1.02)
 for(const x of [-2,.4])box(office,f.cabinet,x,.367,-.42,.13,.734,.95)
 box(office,navy,-1.57,1,-.4,.14,.36,.11)
 box(office,0x19202a,-1.57,1.27,-.38,.86,.51,.07)
 box(office,0x242e37,-1.57,.85,-.69,.61,.038,.18)
 for(let i=0;i<5;i++)box(office,i%2?0x779ca6:0xddd9c1,.16,.845+i*.042,-.41,.36,.041,.51).rotation.y=i*.035
 const ufuk=student(office,0x373936,0x30221d,0xd79e77,'sks')
 ufuk.body.position.set(-.66,0,-1.43);ufuk.body.rotation.y=.42
 ufuk.body.name='npc_ufuk';block(office,-.66,-1.43,.58,.49)
 const printer=group(office,2.16,0,-1.74);printer.name='sks_printer';block(office,2.16,-1.74,1.28,1.34)
 box(printer,navy,0,.1,0,1.14,.2,.91)
 box(printer,f.trim,0,.6,0,1.2,.86,.94)
 for(const y of [.33,.63,.91]){
   box(printer,0xd7dcdd,0,y,.49,1.14,.248,.05)
   box(printer,navy,0,y+.04,.52,.32,.044,.025)
 }
 box(printer,navy,0,1.15,-.16,1.16,.26,.62)
 box(printer,0xe2e5e5,0,1.33,0,1.29,.14,1)
 box(printer,steel,0,1.465,-.08,1.07,.13,.68)
 box(printer,navy,0,1.045,.38,.83,.045,.65)
 label(printer,'YAZICI',0,1.327,.508,.48,.105,'#214257','#adf5ed',105)
 const stack=group(printer,0,1.069,.14);stack.visible=false
 for(let i=0;i<4;i++)box(stack,0xfff9e4,0,.005+i*.009,0,.39,.008,.55)
 part(stack,new T.PlaneGeometry(.39,.55),art,0,.041,0).rotation.x=-PI/2
 const classroom=room('classroom',4.1,4.6,0xdad2ba)
 door(classroom,'classroom_exit','Koridor',0,4.51,PI)
 board(classroom,4.02,1.8,-PI/2,'poster_spot_classroom')
 box(classroom,steel,0,1.8,-4.54,5.9,1.86,.09)
 box(classroom,0x204640,0,1.8,-4.48,5.76,1.73,.05)
 label(classroom,'IŞIK ÜNİVERSİTESİ',0,2.97,-4.52,2.67,.33,'#1b3d4a','#fff',62)
 for(const x of [-1.92,1.54])for(const z of [-2.84,-1.24,.36,1.96]){
   box(classroom,f.wood,x,.76,z,1.92,.078,.68)
   block(classroom,x,z+.21,1.92,1.18)
   for(const s of [-1,1]){
     for(const r of [-1,1])box(classroom,steel,x+s*.84,.36,z+r*.28,.05,.72,.05)
     const seat=x+s*.48
     box(classroom,blue,seat,.45,z+.6,.43,.07,.43)
     box(classroom,blue,seat,.7,z+.79,.43,.46,.055)
     for(const r of [-1,1])box(classroom,steel,seat+r*.16,.21,z+.63,.04,.42,.27)
   }
 }
 spot(world.entrance,'poster_spot_dorm_door',.51,1.44,.054,.57)
 spot(world.laundry,'poster_spot_laundry',.18,1.78,-2.97,.76)
 const rolls=group(camera);rolls.visible=false
 const bundles=[]
 for(let i=0;i<4;i++){
   const r=group(rolls,(i-1)*.042,0,-.01*Math.abs(i-1))
   const wrap=part(r,new T.CylinderGeometry(.022,.022,.385,20,1,true),art,0,0,0)
   wrap.rotation.y=i*1.7
   part(r,new T.CylinderGeometry(.019,.019,.384,20),0xf2e9da,0,0,0)
   part(r,new T.CylinderGeometry(.023,.023,.026,20),0xd9b880,0,.073,0)
   bundles.push(r)
 }
 const spare=bundles[0].clone()
 spare.position.copy(world.rollPoint);spare.rotation.z=Math.PI/2
 spare.scale.setScalar(.78)
 spare.traverse(m=>m.name='desk_rolled_poster')
 function leaveRoll(){
   carry(0);world.dorm.add(spare);spare.updateMatrixWorld(true)
 }
 function takeRoll(){spare.removeFromParent();carry(1)}
 rolls.traverse(m=>m.layers.set(2))
 let count=0
 function carry(n){
   count=n;rolls.visible=n>0
   bundles.forEach((m,i)=>{m.visible=i<n;m.position.x=(i-(n-1)/2)*.043})
 }
 function update(scene,t,gait,reach){
   if(scene===office)ufuk.head.rotation.y=.12*Math.sin(t*.001)
   if(count){
     const y=-.211+.012*gait+.003*Math.sin(t*.003)+.025*reach
     rolls.position.set(.205,y+.041,-.429);rolls.rotation.set(-.48,.14,-.27+.028*gait)
     hands.arms[1](new T.Vector3(.245,y,-.389),.63,1.09,.96)
   }
   for(const item of Object.values(boards)){
     const near=item.g.getWorldPosition(new T.Vector3()).distanceTo(camera.position)<3.55
     item.edge.color.set(near?0xffd279:0x7898aa)
     if(!item.placed)item.face.material.opacity=near?.15+.05*Math.sin(t*.005):.04
   }
 }
 function place(id,n){
   const item=boards[id];item.frame.visible=false;item.placed=true
   item.face.material=art;item.face.position.z=.009
   if(id==='poster_spot_dorm_door')item.g.name='dorm_door'
   carry(n)
 }
 function target(scene,ray){
   const objects=scene===world.dorm?[world.entrance]:scene.children
   for(const {object} of ray.intersectObjects(objects,true)){
     let id='',visible=true
     for(let m=object;m&&m!==scene;m=m.parent){
       if(!m.visible){visible=false;break}
       if(m.name==='npc_ufuk'||!id&&m.name)id=m.name
     }
     if(visible)return id
   }
   return ''
 }
 function visit(where){
   if(where==='outside'){
     world.corridor.visible=true
     world.dorm.userData.bounds=[1.55,3.5]
     world.visit(world.dorm,-.6,5.22,-.6,2.9)
   }else if(where==='home'){
     delete world.dorm.userData.bounds;world.corridor.visible=false
     world.visit(world.dorm,-.6,2.14,-.6,.1)
   }else{
     const spots={
       hall:[hall,0,5.65,2.24,3.35],
       office:[office,-.1,1.79,-.65,-1.4],
       board:[hall,.18,2.79,2.2,0],
       class:[classroom,.08,3.72,3.42,1.31],
       exit:[hall,.28,-3.87,0,-7]
     }
     world.visit(...spots[where])
   }
 }
 return {classroom,leaveRoll,takeRoll,boards,visit,update,carry,place,stack,target,blocked(scene,x,z){
   if(scene===world.dorm)return Math.abs(x+.6)>1.17||z<3.38||z>10.08
   return blocked(scene,x,z)
 }}
}
