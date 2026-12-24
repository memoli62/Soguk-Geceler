// Human rigs face local +Z. All joint lengths and contact heights are in metres.
function easeInOutCubic(t){
 t=Math.max(0,Math.min(1,t))
 return t<.5?4*t*t*t:1-4*(1-t)**3
}
function groundCharacterToFloor(model,floorY=0){
 model.updateWorldMatrix(true,true)
 const bounds=new THREE.Box3().setFromObject(model)
 if(bounds.isEmpty())return
 const up=model.parent?.matrixWorld.elements[5]??1
 model.position.y+=(floorY-bounds.min.y)/up
 model.updateWorldMatrix(false,true)
 // Resolve sub-ULP drift at the contact mesh, where the translation is
 // small enough to represent a correction lost at the pelvis or scene root.
 model.traverse(o=>{
   if(!o.isMesh||!o.parent||!o.geometry.boundingBox)return
   const {min,max}=o.geometry.boundingBox,e=o.matrixWorld.elements
   const edge=e[1]*(e[1]<0?max.x:min.x)+e[5]*(e[5]<0?max.y:min.y)+e[9]*(e[9]<0?max.z:min.z)
   const delta=floorY-(edge+e[13])
   if(delta===0||Math.abs(delta)>1e-12)return
   const p=o.parent.matrixWorld.elements
   for(const axis of [1,5,9].sort((a,b)=>Math.abs(p[b])-Math.abs(p[a]))){
     if(Math.abs(p[axis])<1e-6)break
     const component=(axis-1)/4
     const offset=floorY-(edge+e[13])
     if(!offset)break
     o.position.setComponent(component,o.position.getComponent(component)+offset/p[axis])
     o.updateWorldMatrix(false,false)
   }
 })
}

const CharacterBuilder=(()=>{
 const T=THREE,V=T.Vector3,{sin,cos,PI}=Math
 const actors=new WeakMap(),cache=new Map()
 const texture=image=>{
   const map=new T.Texture(image)
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.needsUpdate=true
   return map
 }
 function cached(key,build){
   if(!cache.has(key))cache.set(key,build())
   return cache.get(key)
 }
 function fabric(color,shine=.84){
   return cached(color+'-'+shine,()=>{
     const bumpMap=cached('weave',()=>{
       const data=new Uint8Array(128*128)
       for(let i=0;i<data.length;i++)data[i]=100+42*sin(i*1.57+Math.floor(i/128)*.8)+Math.random()*90
       const t=new T.DataTexture(data,128,128,T.RedFormat)
       t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(4,2)
       t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true
       return t
     })
     return new T.MeshStandardMaterial({color,roughness:shine,bumpMap,bumpScale:.0016})
   })
 }
 function surface(xyz,uv,index){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setIndex(index);geo.computeVertexNormals()
   return geo
 }
 // Elliptical sections from bottom to top, with independent depth and centre offsets.
 function shell(parent,material,rows,wrinkle=0){
   const geometry=cached(JSON.stringify([rows,wrinkle]),()=>{
     const xyz=[],uv=[],idx=[],n=24
     rows.forEach(([y,w,d,z=0,x=0],j)=>{
       for(let i=0;i<=n;i++){
         const a=2*PI*i/n,r=1+wrinkle*sin(7*a+j*.7)*cos(a*3-j)
         xyz.push(x+w*sin(a)*r,y+wrinkle*.09*sin(3*a+j),z+d*cos(a)*r)
         uv.push(i/n,j/(rows.length-1))
         const k=j*(n+1)+i
         if(i<n&&j)idx.push(k-n-1,k-n,k,k,k-n,k+1)
       }
     })
     return surface(xyz,uv,idx)
   })
   return Cast.part(parent,geometry,material,0,0,0)
 }
 function cord(p,c,r,...points){
   const path=new T.CatmullRomCurve3(points.map(v=>new V(...v)))
   return Cast.part(p,new T.TubeGeometry(path,16,r,6),c,0,0,0)
 }
 // Eye centres, chin, crown, temple extents and eye tilt in the original 1344x756 atlases.
 const anchors=[
   [213,273,405,128,95,55,0],[530,264,405,122,91,66,0],
   [875,265,397,124,100,60,0],[1190,274,403,132,95,52,0],
   [224,275,459,71,106,106,0],[658,275,459,72,104,104,-.165],
   [1120,275,459,76,105,105,0]
 ]
 function faceGeometry(id,glance){
   return cached('face'+id+':'+glance,()=>{
     const [cx,cy,bottom,top,l,r,angle]=anchors[id]
     const xyz=[],uv=[],idx=[],n=80,m=72
     const profile=[[-.126,.012,.066,.041],[-.113,.044,.088,.025],[-.087,.067,.092,.002],[-.047,.078,.093,-.006],[-.024,.084,.096,-.008],[.004,.081,.091,-.009],[.031,.083,.096,-.009],[.077,.081,.087,-.009],[.112,.064,.056,-.009],[.137,.006,-.006,-.009]]
     for(let j=0;j<=m;j++){
       const y=-.126+.263*j/m
       let a=1
       while(a<profile.length-1&&y>profile[a][0])a++
       const lo=profile[a-1],hi=profile[a],f=(y-lo[0])/(hi[0]-lo[0])
       const at=k=>lo[k]+f*(hi[k]-lo[k])
       const thin=id===6?.88:id===5?.94:id===2?1.09:1
       for(let i=0;i<=n;i++){
         const phi=(i/n-.5)*2*PI,front=Math.max(0,cos(phi))
         const x=sin(phi)*at(1),abs=Math.abs(x)
         const bulge=(u,v,w,h)=>Math.exp(-(((abs-u)/w)**2+((y-v)/h)**2))
         const eye=bulge(.034,0,.022,.013)
         const z=at(3)+(cos(phi)>0?at(2)-at(3):.095)*cos(phi)
           +front*(.018*bulge(0,-.021,.012,.037)+.024*bulge(0,-.043,.016,.013)
           +.007*bulge(.015,-.046,.008,.008)+.005*bulge(0,-.078,.029,.013)
           +.006*bulge(.034,.019,.032,.009)-.006*eye
           -(id>=5?.012:.003)*bulge(.052,-.062,.022,.022))
         xyz.push(x*thin,y,z)
         const ax=abs/.081,half=x<0?l:r
         const pupil=id>=4?51:id===1?37:35
         const dx=Math.sign(x)*(ax<.42?ax*pupil/.42:pupil+(half-pupil)*Math.pow((ax-.42)/.62,half<70?.61:1.08))
           -glance*eye
         const dy=-y*(y>0?(cy-top)/.137:(bottom-cy)/.126)
         uv.push((cx+dx*cos(angle)-dy*sin(angle))/1344,1-(cy+dy*cos(angle)+dx*sin(angle))/756)
         const k=j*(n+1)+i
         if(i<n&&j)idx.push(k-n-1,k-n,k,k,k-n,k+1)
       }
     }
     return surface(xyz,uv,idx)
   })
 }
 function haircut(head,role,color){
   const short=role==='chief',long=role==='sks',visitor=role==='visitor'
   const locks=cached('hair'+role,()=>{
     const xyz=[],idx=[],uv=[],tints=[]
     // Tapered strands follow the scalp from crown to temples and nape.
     for(let i=0;i<100;i++){
       const phi=i*2.4,depth=cos(phi),jitter=sin(i*47.22)
       const end=1.78-.89*depth+.16*jitter+(i%2?.11:0)-(short?.24:0)+.2*sin(phi*3)*depth
       const base=xyz.length/3
       for(let j=0;j<=9;j++){
         const t=j/9,theta=.04+t*end,twist=phi+.88*(1-t)+jitter*.17*t+.17*sin(4*t+i*7)
         const radius=(.87+.17*sin(t*PI))*(1+.066*jitter)
         for(let b=0;b<=6;b++){
           const h=b*PI/3,taper=(1-t**4),u=twist+.153*cos(h)*taper
           const d=radius+.074*sin(h)*taper
           xyz.push(.099*sin(theta)*sin(u)*d,.014+.145*cos(theta)*d,-.014+.121*sin(theta)*cos(u)*d)
           uv.push(b/6,t)
           const light=(.54+.28*jitter+.15*cos(i*23+b*14))*(.88+.18*sin(t*PI))
           tints.push(light,light,light)
           const k=base+j*7+b
           if(j&&b<6)idx.push(k-7,k,k-6,k-6,k,k+1)
         }
       }
     }
     return surface(xyz,uv,idx).setAttribute("color",new T.Float32BufferAttribute(tints,3))
   })
   const hair=cached('hairMaterial'+color,()=>new T.MeshStandardMaterial({color,side:T.DoubleSide,vertexColors:true,roughness:.78}))
   Cast.oval(head,color,0,.008,-.048,.092,.133,.083)
   Cast.oval(head,color,0,.088,-.018,.083,.058,.089)
   const strands=Cast.part(head,locks,hair,0,0,0)
   if(!long&&!short)strands.rotation.y=role==="hero"?.25:-.24
   if(short)strands.scale.set(.97,.96,.98)
   if(visitor)strands.scale.x=.97
   if(long){
     shell(head,color,[[-.224,.005,.005,-.173,-.068],[-.186,.042,.045,-.163,-.05],[-.11,.048,.037,-.145,-.018],[-.069,.03,.033,-.144],[-.04,.052,.044,-.123],[.052,.064,.041,-.086]],.07)
     Cast.oval(head,0x171721,0,-.07,-.144,.039,.016,.044)
   }
 }
 function makeHead(head,role,hairColor,skin){
   const {part,oval}=Cast
   const face=part(head,faceGeometry(0,0),skin,0,0,0)

   const cartilage=skin.clone(),fold=skin.clone()
   cartilage.color.multiplyScalar(.59);fold.color.multiplyScalar(.28)
   for(const s of [-1,1]){
     oval(head,cartilage,s*.08,-.018,-.009,.014,.031,.015)
     cord(head,cartilage,.0038,[s*.084,-.04,.001],[s*.092,-.016,.003],[s*.089,.005,.001],[s*.08,.004,.004])
     oval(head,fold,s*.086,-.018,.003,.006,.016,.004)
   }
   haircut(head,role,hairColor)
   function paint(id,glance=0){
     face.geometry=faceGeometry(id,glance)
     const map=cached('atlas'+(id>=4),()=>texture(faceAtlas[+(id>=4)]))
     face.material=cached('skin'+id,()=>new T.MeshStandardMaterial({
       map,roughness:.89,emissiveMap:map,emissive:id>=4?0x898995:0x666470
     }))
     if(id>=4){
       skin.color.set([0x886454,0x73676a,0x87848a][id-4])
       cartilage.color.copy(skin.color).multiplyScalar(.67)
       fold.color.copy(skin.color).multiplyScalar(.27)
     }
   }
   paint(({chief:1,sks:2,study:3,visitor:4})[role]??0)
   if(role==='study'){
     for(const s of [-1,1]){
       cord(head,0x1d2029,.003,[s*.062,.008,.081],[s*.083,.008,.04],[s*.09,0,-.012])
       oval(head,0x14181f,s*.1,-.018,0,.035,.064,.056)
       oval(head,0x444d57,s*.131,-.018,0,.008,.047,.042)
     }
     cord(head,0x15181f,.003,[-.009,.004,.098],[0,.007,.1],[.009,.004,.098])
     const band=part(head,new T.TorusGeometry(.117,.009,8,32,PI),0x141821,0,0,-.018)
     band.scale.y=1.42
   }
   return paint
 }
 function joint(parent,name,x,y,z=0){
   const node=Cast.group(parent,x,y,z);node.name=name;return node
 }
 function outfit(chest,spine,role,coat){
   const {oval,part}=Cast
   const chief=role==='chief',visitor=role==='visitor',sks=role==='sks'
   const w=sks?1.16:1,d=sks?1.28:1
   const waist=shell(spine,coat,[[-.1,.204,.154],[-.091,.208,.157],[-.065,.208,.155],[-.05,.203,.153],[.014,.183,.132],[.035,.178,.126],[.052,.184,.135],[.13,.177,.13],[.211,.2,.138]],.018)
   waist.scale.set(w,1,d)
   const jacket=shell(chest,coat,[[-.062,.18,.13],[.012,.19,.14],[.095,.215,.144],[.17,.223,.134],[.208,.213,.119],[.243,.157,.099],[.27,.095,.085],[.28,.047,.055]],.009)
   jacket.scale.set(w,1,d)
   if(visitor){
     const hem=joint(spine,"coatHem",0,0)
     shell(hem,coat,[[-.407,.27,.182],[-.392,.271,.183],[-.264,.245,.165],[-.128,.216,.145],[.012,.194,.137],[.134,.187,.137]],.037)
     for(let i=0;i<5;i++)oval(hem,0x393a40,-.03,.16-i*.11,.145+i*.009,.012,.012,.006)
   }
   const trim=chief?0x303239:visitor?0x373738:0x252932
   if(visitor){
     const hem=spine.getObjectByName("coatHem")
     for(const s of [-1,1]){
       cord(hem,0x383840,.003,[s*.112,-.08,.125],[s*.168,-.16,.104],[s*.178,-.18,.107])
       cord(hem,0x303034,.004,[s*.005,-.4,.187],[s*.008,-.12,.159],[s*.008,.11,.144])
     }
   }
   if(chief||visitor||sks){
     const shirt=sks?0x71706a:0x17191e
     shell(chest,shirt,[[.08,.007,.008,.148*d],[.155,.067,.022,.13*d],[.244,.09,.044,.085*d],[.284,.071,.072,.015],[.31,.065,.063]])
     for(const s of [-1,1]){
       const flap=shell(chest,sks?0x60635f:trim,[[.098,.003,.005,.153*d,s*.038],[.183,.054,.012,.125*d,s*.095],[.2,.037,.014,.122*d,s*.081],[.233,.063,.014,.096*d,s*.106],[.282,.022,.028,.046*d,s*.077]])
       if(sks){flap.scale.y=.62;flap.position.y=.103}
     }
   }else if(role!=='study'){
     oval(chest,coat,0,.207,-.106,.198,.11,.104)
     for(const s of [-1,1]){
       cord(chest,coat,.036,[s*.065,.208,.112],[s*.131,.251,.026],[s*.111,.288,-.091],[0,.275,-.14])
       cord(chest,0x999898,.003,[s*.067,.209,.134],[s*.053,.144,.15],[s*.06,.033,.149])
       cord(spine,trim,.004,[s*.036,-.06,.134],[s*.088,.018,.12],[s*.127,.052,.097])
     }
   }
   if(chief||role==='hero'||role==='peer'){
     cord(chest,0x717579,.003,[0,-.027,.148],[0,.12,.15],[0,.218,.122])
     cord(spine,0x717579,.003,[0,-.093,.161],[0,-.046,.159],[0,.08,.144],[0,.209,.148])
     oval(chest,0x8a8d95,0,.172,.143,.006,.017,.005)
   }
   if(chief){
     const logo=cached('badge',()=>texture(badge))
     const patch=part(chest,new T.PlaneGeometry(.292,.292),new T.MeshBasicMaterial({map:logo,toneMapped:false}),0,.069,-.151)
     patch.rotation.y=PI
     patch.name='clubBadge'
   }
 }
 const down=new V(0,-1,0)
 function makeArm(chest,s,coat,skin,w){
   const side=s<0?'L':'R'
   const shoulder=joint(chest,'shoulderPivot.'+side,.211*s*w,.176)
   const upper=joint(shoulder,'upperArm.'+side,0,0)
   const elbow=joint(upper,'elbowPivot.'+side,0,-.315)
   const lower=joint(elbow,'forearm.'+side,0,0)
   const wrist=joint(lower,'hand.'+side,0,-.323)
   const palm=Cast.hand(wrist,-s,skin)
   palm.root.scale.setScalar(.97)
   Cast.oval(lower,skin,0,-.292,0,.032,.044,.029)
   shell(upper,coat,[[-.349,.04,.049],[-.315,.064,.066],[-.263,.061,.062],[-.231,.067,.071],[-.203,.066,.068],[-.102,.078,.079],[-.043,.083,.09],[.005,.08,.086],[.049,.058,.068],[.078,.005,.005]],.024)
   shell(lower,coat,[[-.273,.046,.048],[-.236,.055,.054],[-.227,.062,.062],[-.21,.057,.062],[-.186,.065,.069],[-.112,.062,.07],[-.062,.066,.068],[.012,.063,.067],[.044,.035,.04]],.032)
   shell(lower,0x23262d,[[-.285,.044,.042],[-.277,.05,.05],[-.237,.051,.052],[-.225,.053,.054]])
   // Two-link IK in chest space. A stable outward pole keeps the elbow away from the ribs.
   function reach(raise=0,wave=0,stride=0,contact=null){
     const lift=easeInOutCubic(raise)
     const target=contact?.clone()||new V(s*(.285*w+lift*(.15+wave)),.776+.855*lift,.062+stride+.15*lift)
     target.sub(chest.parent.position).sub(chest.parent.parent.position)
     target.applyQuaternion(chest.parent.parent.quaternion.clone().invert())
     target.applyQuaternion(chest.parent.quaternion.clone().invert()).sub(chest.position)
     target.applyQuaternion(chest.quaternion.clone().invert()).sub(shoulder.position)
     const dist=T.MathUtils.clamp(target.length(),.065,.6378),axis=target.normalize()
     const along=(.315**2-.323**2+dist**2)/(2*dist)
     const pole=new V(s*.48,-1,-.79+lift*.33)
     pole.addScaledVector(axis,-pole.dot(axis)).normalize()
     const bend=pole.multiplyScalar(Math.sqrt(Math.max(0,.315**2-along**2))).addScaledVector(axis,along)
     const end=axis.multiplyScalar(dist).sub(bend)
     shoulder.quaternion.setFromUnitVectors(down,bend.normalize())
     elbow.quaternion.setFromUnitVectors(down,end.normalize().applyQuaternion(shoulder.quaternion.clone().invert()))
     wrist.quaternion.copy(shoulder.quaternion).multiply(elbow.quaternion).invert()
     palm.root.rotation.set(-1.46+lift*2.99,-s*(1.44+(PI-1.44)*lift),-wave*3+s*.08,'YXZ')
     palm.curl(.26*(1-lift))
   }
   return {arm:shoulder,elbow,wrist,palm,reach}
 }
 function makeLeg(pelvis,s,jeans){
   const side=s<0?'L':'R'
   const hip=joint(pelvis,'hipPivot.'+side,s*.099,0)
   const thigh=joint(hip,'thigh.'+side,0,0)
   const knee=joint(thigh,'kneePivot.'+side,0,-.424)
   const shin=joint(knee,'shin.'+side,0,0)
   const shoe=joint(shin,'shoe.'+side,0,-.415)
   shell(thigh,jeans,[[-.469,.035,.045],[-.432,.068,.071],[-.396,.075,.078],[-.335,.072,.084],[-.168,.088,.099],[-.059,.087,.096],[.016,.089,.101],[.071,.072,.078],[.088,.005,.005]],.019)
   shell(shin,jeans,[[-.401,.057,.06],[-.375,.067,.071],[-.348,.058,.058],[-.326,.064,.069],[-.247,.064,.064],[-.136,.072,.076,-.009],[-.064,.066,.069],[0,.071,.076],[.046,.048,.056]],.028)
   shell(shoe,0x191b20,[[-.058,.072,.15,.04],[-.027,.074,.146,.04],[.002,.069,.126,.021],[.024,.067,.093,-.005],[.061,.059,.071,-.015],[.065,.002,.002]])
   shell(shoe,0x525258,[[-.079,0,0,.04],[-.079,.067,.142,.04],[-.072,.074,.152,.04],[-.051,.075,.153,.04],[-.044,.071,.15,.04]])
   for(let i=0;i<3;i++)Cast.oval(shoe,0x656970,0,.027-i*.009,.075+i*.019,.042,.005,.004)
   return {leg:hip,knee,shoe}
 }
 function create(parent,color,hair=0x201b1b,tone=0xbd8c74,role=color?'peer':'hero'){
   const visitor=role==='visitor',sks=role==='sks'
   const body=joint(parent,'root',0,0)
   body.userData.role=role;body.rotation.order='YXZ'
   const pelvis=joint(body,'pelvis',0,.918)
   const spine=joint(pelvis,'spine',0,0)
   const chest=joint(spine,'chest',0,.234)
   const neckPivot=joint(chest,'neckPivot',0,.275)
   const head=joint(neckPivot,'head',0,.142,.016)
   const coat=visitor?fabric(0x25262b,.94):color?.isMaterial?color:fabric(color??0x30343b)
   const skin=new T.MeshStandardMaterial({color:tone,roughness:.81})
   const jeans=fabric(visitor?0x14151c:0x262d38)
   Cast.oval(pelvis,jeans,0,-.009,0,.19,.102,.125)
   shell(neckPivot,skin,[[-.057,.07,.062],[.025,.056,.062],[.121,.062,.063]])
   const paint=makeHead(head,role,hair,skin)
   outfit(chest,spine,role,coat)
   if(sks)head.scale.set(1.07,1.04,1.05)
   if(visitor)body.scale.set(1.04,1.075,1.04)
   const limbs=[-1,1].map(s=>({s,...makeArm(chest,s,sks?fabric(0x60635f):coat,skin,sks?1.16:1),...makeLeg(pelvis,s,jeans)}))
   const arms=limbs.map(l=>l.reach),legs=limbs.map(l=>l.leg)
   let last=0,direction=1,effort=0
   function animate(walk=0,lift=0,wave=0,contact=null,sitting=0){
     const sit=easeInOutCubic(sitting)
     if(Math.abs(walk-last)>.0001)direction=Math.sign(walk-last)
     effort=Math.max(Math.abs(walk),Math.min(1,Math.abs(walk-last)*5),effort*.78)
     last=walk
     const swing=walk*(1-sit)
     pelvis.rotation.y=swing*.065
     spine.rotation.set(.045*sit+.045*Math.abs(swing),-.147*swing,-.034*swing)
     for(const {s,leg,knee,shoe} of limbs){
       const flex=Math.max(0,s*direction)*easeInOutCubic(1-Math.abs(walk))*effort
       const bend=.04+.79*flex
       knee.rotation.x=bend*(1-sit)+1.333*sit
       leg.rotation.x=(-s*walk*.42-bend*.53)*(1-sit)-1.333*sit
       shoe.rotation.x=-leg.rotation.x-knee.rotation.x
     }
     arms[0](lift,wave,swing*.212,contact)
     arms[1](0,0,-swing*.212)
   }
   function study(t){
     animate(0,0,0,null,1)
     for(let i=0;i<2;i++){
       arms[i](0,0,0,new V(i?.115:-.115,1.19+.007*sin(t*.016+3*i),.48+.021*sin(t*.005+4*i)))
       limbs[i].palm.root.rotation.set(.17,PI,0);limbs[i].palm.curl(.23)
     }
   }
   function wash(stroke){
     for(const {s,reach,palm} of limbs){
       reach(0,0,0,new V(s*.055,1.04+s*.025*stroke,.69+s*.037*stroke))
       palm.root.rotation.set(-.14,PI,-s*(1.35+.15*stroke),"YXZ")
     }
   }
   const hem=spine.getObjectByName("coatHem")
   function crouch(amount){
     const a=easeInOutCubic(amount)
     for(const {leg,knee,shoe} of limbs){
       leg.rotation.x=-1.66*a;knee.rotation.x=2.6*a;shoe.rotation.x=-.94*a
     }
     if(hem){hem.scale.y=1-.64*a;hem.rotation.x=-.78*a}
     spine.rotation.x=1.04*a;neckPivot.rotation.x=-.89*a
   }
   function fall(amount){
     const a=easeInOutCubic(amount)
     body.rotation.x=-1.48*a
     spine.rotation.x=.34*a;neckPivot.rotation.x=.43*a
     for(const {s,leg,knee,reach} of limbs){
       knee.rotation.x+=a*(.45+.17*s);leg.rotation.z=s*.16*a
       reach(.15*a,0,0,new V(s*(.28+.205*a),.79+.38*a,.075+.425*a))
     }
   }
   const rig={body,pelvis,spine,chest,neckPivot,head,limbs,legs,arms,paint,animate,study,wash,crouch,fall,floor:0}
   actors.set(body,rig)
   animate()
   groundCharacterToFloor(body)
   return rig
 }
 function update(scene,t){
   scene.traverseVisible(node=>{
     const rig=actors.get(node)
     if(!rig)return
     const breath=sin(t*.00184+node.id)
     rig.chest.scale.y=1+.009*breath
     rig.chest.rotation.x=.009*breath
     groundCharacterToFloor(node,rig.floor)
   })
 }
 return {create,update,shell,rigFor:node=>actors.get(node)}
})()

