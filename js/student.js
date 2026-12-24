// Öğrenci, eller ve sinematikte kullanılan ortak geometriler
const Cast=(()=>{
 const T=THREE,V=T.Vector3,skin=0xc9947e,navy=0x25354c,ink=0x191823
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
 // Local fingers point down -Z. +Y is the back of the hand, s=1 is the right hand.
 const anatomy=new Map()
 function handSurface(name,rows){
   if(anatomy.has(name))return anatomy.get(name)
   const geo=new T.BufferGeometry(),vertices=[],colors=[],triangles=[],sides=16
   rows.forEach(([z,w,d,y=0,tint=1],j)=>{
     for(let k=0;k<sides;k++){
       const a=k*2*Math.PI/sides,top=Math.sin(a)
       const x=Math.cos(a),curve=name==='palm'?Math.sign(top)*Math.abs(top)**.58:top
       vertices.push(w*x,y+d*curve,z)
       const shade=tint*(.96+.04*top)
       colors.push(shade,shade*(.94+.055*top),shade*(.94+.06*top))
       if(j){
         const b=j*sides+k,c=j*sides+(k+1)%sides
         triangles.push(b-sides,c-sides,b,b,c-sides,c)
       }
     }
   })
   geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   geo.setIndex(triangles);geo.computeVertexNormals()
   anatomy.set(name,geo);return geo
 }
 function hand(p,s,tone=skin){
   const root=group(p)
   root.name=s>0?'rightHand':'leftHand'
   const dermis=tone.isMaterial?tone.clone():new T.MeshStandardMaterial({color:tone})
   dermis.vertexColors=true;dermis.roughness=.64
   const nail=dermis.clone()
   nail.color.lerp(new T.Color(0xeabbbb),.21);nail.roughness=.42
   part(root,handSurface('palm',[
     [-.054,.001,.001],[-.052,.023,.009],[-.046,.037,.013],[-.034,.042,.016],
     [-.019,.043,.017],[-.004,.041,.018],[.018,.038,.019],[.034,.034,.019],
     [.048,.031,.018,0,.93],[.051,.031,.019],[.061,.026,.016],[.068,.001,.001]
   ]),dermis,0,0,0)
   // Each phalanx overlaps its neighbour around the rotation centre.
   const shaft=handSurface('shaft',[
     [-1.18,.12,.12],[-1.11,.72,.72],[-1,.96,.98],[-.91,.98,1],[-.82,.94,.95,0,.92],
     [-.76,.93,.94],[-.48,.97,.97],[-.17,1.05,1.08],[0,1.08,1.09],[.17,.86,.85],[.23,.05,.05]
   ])
   const end=handSurface('tip',[
     [-1.02,.05,.04],[-.96,.49,.42],[-.85,.76,.72],[-.65,.89,.88],[-.42,.94,.92],[-.22,.91,.89,0,.91],
     [0,.98,1],[.23,.84,.85],[.38,.05,.05]
   ])
   const plate=handSurface('nail',[[-.95,.18,.18],[-.91,.62,.66],[-.8,.88,.85],[-.51,1,1],[-.31,.76,.62],[-.24,.06,.05]])
   function segment(parent,len,r,tip=false){
     const bone=group(parent)
     part(bone,tip?end:shaft,dermis,0,0,0).scale.set(r,r,len)
     if(tip)part(bone,plate,nail,0,r*.856,0).scale.set(r*.68,r*.112,len)
     return bone
   }
   const fingers=[]
   for(let i=0;i<4;i++){
     const length=[.078,.086,.079,.064][i],r=[.0098,.0101,.0095,.0084][i]
     const x=s*[-.0297,-.0091,.0113,.0299][i]
     const base=segment(root,length*.46,r)
     base.position.set(x,.001- Math.abs(x)*.13,[-.04,-.044,-.04,-.032][i])
     base.name=['index','middle','ring','little'][i]
     const mid=segment(base,length*.304,r*.908)
     mid.position.z=-length*.46
     const tip=segment(mid,length*.236,r*.863,true)
     tip.position.z=-length*.304
     fingers.push({base,mid,tip})
   }
   const pad=oval(root,tone,-s*.026,-.009,.006,.018,.016,.032)
   pad.rotation.y=s*.41
   const thumb=segment(root,.04,.0128)
   thumb.name='thumb';thumb.position.set(-s*.027,-.009,.017)
   const thumbTip=segment(thumb,.028,.0116,true)
   thumbTip.position.z=-.041
   function curl(n){
     const grip=T.MathUtils.clamp(n,0,1.15)
     fingers.forEach(({base,mid,tip},i)=>{
       base.rotation.set(-.032-grip*(.88+.092*i),s*[.104,.023,-.05,-.171][i]*(1-.81*grip),0,'YXZ')
       mid.rotation.x=-.065-grip*(1.22+.055*i)
       tip.rotation.x=-.024-.73*grip
     })
     thumb.rotation.set(-.25-.66*grip,s*(.73-.88*grip),s*(.97+.18*grip),'YXZ')
     thumbTip.rotation.set(-.13-.31*grip,-s*(.21+.23*grip),0)
   }
   curl(0)
   return {root,curl}
 }
 const student=CharacterBuilder.create
 function firstPerson(camera,cloth){
   const sleeveFabric=cloth(navy),ribbing=cloth(ink)
   const scene=new T.Scene(),rig=group(camera)
   scene.add(camera)
   const fill=new T.HemisphereLight(0xf0e6dd,0x7085ae,1.4),key=new T.DirectionalLight(0xffe1cd,1.5)
   key.position.set(-1,2,1.1);scene.add(fill,key)
   const arms=[-1,1].map(s=>{
     const elbow=group(rig,s*Math.min(.31,.277*camera.aspect),-.39,.015),forearm=group(elbow),wrist=group(forearm,0,-1)
     elbow.name='elbowPivot';forearm.name='forearm';wrist.name='hand'
     const palm=hand(wrist,s)
     const pivot=new V(),axis=new V()
     const joint=oval(wrist,skin,0,0,0,.028,.017,.023)
     CharacterBuilder.shell(forearm,sleeveFabric,[[-.81,.048,.049],[-.774,.059,.059],[-.73,.066,.067],[-.68,.061,.062],[-.63,.072,.07],[-.48,.072,.075],[-.27,.081,.079],[0,.09,.09]],.033)
     CharacterBuilder.shell(forearm,ribbing,[[-.991,.026,.018],[-.984,.036,.032],[-.975,.039,.036],[-.91,.042,.039],[-.805,.055,.054],[-.78,.059,.058]])
     return (position,tilt=.27,roll=0,curl=.55,yaw=null)=>{
       palm.root.rotation.set(tilt,yaw??s*(.32+.13*curl)*Math.max(0,1-tilt*.65),-roll,'YXZ')
       pivot.set(0,0,.046).applyQuaternion(palm.root.quaternion)
       palm.root.position.copy(pivot).negate()
       joint.quaternion.copy(palm.root.quaternion)
       axis.copy(position).add(pivot).sub(elbow.position)
       const length=Math.max(.001,axis.length())
       elbow.quaternion.setFromUnitVectors(new V(0,-1,0),axis.normalize())
       forearm.scale.y=length
       wrist.scale.y=1/length
       wrist.quaternion.copy(elbow.quaternion).invert()
       palm.curl(curl)
     }
   })
   scene.traverse(o=>{if(o!==camera)o.layers.set(2)})
   function idle(t,gait,reach){
     for(let i=0;i<2;i++){
       const s=i?1:-1,r=i?easeInOutCubic(reach):0
       arms[i](new V(s*(Math.min(.227,.194*camera.aspect)-r*Math.min(.17,.13*camera.aspect)),-.23+Math.sin(t*.002+s*.35)*.005+s*.004+gait*s*.016+r*.195,-.425-gait*s*.026-r*.206),.585+s*.025+gait*s*.029-.08*r,-s*(.09+.14*r),.16+s*.018-.13*r,s*(.34+.055*r))
     }
   }
   function draw(renderer,warmth){
     fill.intensity=warmth*1.54;key.intensity=warmth*1.46
     camera.layers.set(2);renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,camera)
     renderer.autoClear=true;camera.layers.set(0)
   }
   return {arms,idle,draw}
 }
 return {box,group,part,oval,hand,student,firstPerson}
})()
