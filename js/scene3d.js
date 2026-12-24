function createWorld(){
 const T=THREE, renderer=new T.WebGLRenderer({antialias:true}), canvas=renderer.domElement
 document.querySelector('#view').append(canvas)
 const camera=new T.PerspectiveCamera(65,1,.025,125), ray=new T.Raycaster()
 camera.rotation.order='YXZ'
 const dorm=new T.Scene(), laundry=new T.Scene(), walls=[], lights=[], keys=new Set()
 let room=dorm, level=0, zoom=null, black=0, flash=0, glitch=0, step=0
 function texture(w,h,draw){
   const c=document.createElement('canvas'); c.width=w;c.height=h
   draw(c.getContext('2d'),w,h)
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=finishes.aniso;return map
 }
 const finishes=createFinishes(renderer)
 // The forest shares the renderer and cached texture settings with the dorm.
 const snowDetail=()=>touchEnabled()?0.65:1
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.09
 const {walnut,marble,wood,parquet,asphalt,metal,trim,cabinet,enamel:white,plastic:dark,cloth}=finishes
 const plaster=finishes.wall(0x928e88),tiles=finishes.tile(0x93a3a7,"laundry_tiles"),ceiling=finishes.concrete(0xbbbdbe),curtain=cloth(0x263849)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const lit=color=>new T.MeshBasicMaterial({color})
 function mesh(geo,m,x,y,z,id){
   const o=new T.Mesh(geo,m.isMaterial?m:new T.MeshStandardMaterial(m.isTexture?{map:m}:{color:m}))
   o.position.set(x,y,z);o.name=id||'';room.add(o);return finishes.fit(o)
 }
 function box(x,y,z,w,h,d,m,id,solid=false){
   if(solid)walls.push({room,x,z,w:w/2+.22,d:d/2+.22})
   return mesh(new T.BoxGeometry(w,h,d),m,x,y,z,id)
 }
 function cyl(x,y,z,r,h,m,id,r2=r){return mesh(new T.CylinderGeometry(r,r2,h,36),m,x,y,z,id)}
 function plane(x,y,z,w,h,map,id){
   return mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}),x,y,z,id)
 }
 const halo=texture(256,256,g=>{
   const a=g.createRadialGradient(128,128,0,128,128,128)
   a.addColorStop(0,'white');a.addColorStop(.25,'#ffffff55');a.addColorStop(1,'#fff0');g.fillStyle=a;g.fillRect(0,0,256,256)
 })
 function light(x,y,z,color,power,range,size=0){
   const l=new T.PointLight(color,power,range,1.65);l.position.set(x,y,z);room.add(l)
   lights.push({l,power,room:room===laundry?laundry:dorm})
   if(size){const s=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity:.68,blending:T.AdditiveBlending,depthWrite:false}));s.scale.setScalar(size);s.position.copy(l.position);room.add(s);l.userData.glow=s}
 }
 const entrance=new T.Group()
 dorm.add(entrance);entrance.position.set(-1.18,0,2.9)
 const player=Cast.student(dorm),hands=Cast.firstPerson(camera,cloth)
 player.body.traverse(o=>o.layers.set(1))
 let lastStep=-1000,reachStart=-1000,phase=0,active=false
 // One cached depth pass per room for stationary furniture.
 function ceilingShadow(x,z,power,color){
   const lamp=new T.SpotLight(color,power,7,1.12,.65,1.65)
   lamp.position.set(x,2.72,z);lamp.target.position.set(x,0,z)
   lamp.castShadow=true;lamp.shadow.mapSize.set(1024,1024)
   lamp.shadow.camera.near=.12;lamp.shadow.normalBias=.012;lamp.shadow.bias=-.0003
   lamp.shadow.autoUpdate=false;lamp.shadow.needsUpdate=true
   room.add(lamp,lamp.target)
 }
 function shell(){
   const wash=room===laundry,half=wash?3.4:5.2
   ceilingShadow(wash?0:-3.55,wash?0:-.48,wash?4:2.7,wash?0xcaffff:0xffdab2)
   room.background=new T.Color(0x050912);room.fog=new T.FogExp2(0x08111b,.064)
   room.add(new T.HemisphereLight(0x93bfff,0x57586a,wash?.7:.39))
   box(0,-.05,0,half*2,.1,6,wash?tiles:parquet)
   box(0,3.05,0,half*2,.1,6,ceiling)
   for(const s of [-1,1]){
     if(wash)box(0,1.5,s*3.05,half*2,3,.1,tiles)
     box(s*(half+.05),1.5,0,.1,3,6,wash?tiles:plaster)
     if(wash){
       box(0,.065,s*2.97,half*2,.13,.05,dark);box(s*(half-.03),.065,0,.05,.13,6,dark)
     }
   }
   let id=wash?'laundry_exit':'dorm_door'
   if(wash){
     box(0,1.14,2.93,1.36,2.3,.13,walnut,id)
     box(0,1.1,2.84,1.16,2.2,.08,walnut,id)
     box(.43,1,2.76,.2,.045,.1,white,id)
   }else{
     for(const s of [-1,1]){
       const span=half-.58+s*.6
       box(s*(half-span/2),1.5,3.05,span,3,.1,plaster)
       box(-.6+s*.628,1.12,2.99,.096,2.24,.27,walnut,id)
     }
     box(-.6,2.61,3.05,1.16,.78,.1,plaster)
     box(-.6,2.25,2.99,1.35,.09,.27,walnut,id)
     room=entrance
     box(.58,1.103,0,1.16,2.206,.08,walnut,id)
     for(const s of [-1,1]){
       box(1,1.05,s*.056,.115,.31,.035,dark,id)
       box(.95,1.01,s*.102,.21,.036,.066,white,id)
     }
     room=dorm
   }
   box(wash?0:-.6,2.52,2.9,.46,.09,.11,lit(0xffe8b4))
   light(wash?0:-.6,2.38,2.45,0xffbd72,1.1,3)
 }
 shell()
 // Ortak cephe: iki gerçek açıklık ve her birinde iki ayrı buğulu kanat.
 const top=2.76,cx=0
 const windows=[[-4.46,-2.74],[2.45,4.64]]
 function facade(a,b,y1,y2){box((a+b)/2,(y1+y2)/2,-3.12,b-a,y2-y1,.24,plaster)}
 function condensation(seed,width,height){
   return texture(Math.round(1280*width/height),1280,(g,w,h)=>{
     const img=g.createImageData(w,h)
     for(let y=0;y<h;y++)for(let x=0;x<w;x++){
       const u=x/w*2-1,v=y/h*2-1
       const a=Math.atan2(v,u)+seed
       const rim=Math.hypot(u/.85,v/.88)+.046*Math.sin(a*7)+.032*Math.cos(a*13)+.022*Math.sin(a*31)+.012*Math.cos(a*53)
       const cloud=.54+.09*Math.sin(u*14+v*8)*Math.cos(v*17)+.27*Math.random()
       const i=(y*w+x)*4
       img.data[i]=192;img.data[i+1]=219;img.data[i+2]=235
       img.data[i+3]=218*cloud*T.MathUtils.smoothstep(rim,.91,1.17)
     }
     g.putImageData(img,0,0)
     for(let i=0;i<2450;i++){
       const x=Math.random()*w,y=Math.random()*h
       if(Math.hypot((x/w-.5)*2.6,(y/h-.5)*2.4)<.91)continue
       const r=.4+Math.random()**4*2.3
       g.fillStyle='#37577266';g.beginPath();g.ellipse(x,y,r,r*1.45,0,0,Math.PI*2);g.fill()
       g.fillStyle='#ecffffb0';g.fillRect(x-r*.58,y-r,r,.65*r)
       if(r>2.3)g.fillRect(x,y,1,Math.random()**3*34)
     }
   })
 }
 const pvc=new T.MeshStandardMaterial({color:0xf5f6f3,roughness:.36})
 const gasket=new T.MeshStandardMaterial({color:0x293440,roughness:.74})
 // Pileler üst raydan zemine doğru biraz açılır.
 function drape(edge,side){
   const h=top+.068,geo=new T.PlaneGeometry(1,h,84,14)
   const {position:p,uv}=geo.attributes
   for(let i=0;i<p.count;i++){
     const u=uv.getX(i),v=uv.getY(i),wave=12*Math.PI*u+.34*Math.sin(5*v+u*4)
     const width=.285+.061*(1-v)**2
     p.setXYZ(i,(u-.5)*width+side*(.067-.021*(1-v)),(v-.5)*h+.004*Math.sin(wave),.034*Math.cos(wave))
     uv.setXY(i,u*1.07,v*h/.82)
   }
   geo.computeVertexNormals()
   mesh(geo,curtain,edge,h/2+.016,-2.90)
 }
 const reflectWindows=[],solidSpans=[]
 let edge=-5.2
 function jambWall(a,b){
   facade(a,b,0,3)
   solidSpans.push([a,b])
 }
 for(const [a,b] of windows){
   jambWall(edge,a);facade(a,b,top,3);edge=b
   const mid=(a+b)/2,width=b-a
   const base=.034,head=top-.058,H=head-base,Y=(head+base)/2
   box(mid,base/2,-3.11,width,base,.22,pvc)
   box(mid,top-.029,-3.11,width,.058,.21,pvc)
   for(const s of [-1,1]){
     const side=s<0?a:b
     box(side-s*.029,Y,-3.11,.058,H,.21,pvc)
     // Kanatların merkez dikmeleri ayrı raylarda üst üste gelir.
     const z=s<0?-3.064:-3.152,w=width/2-.026,x=mid+s*(width/2-.09)/2
     box(mid,base+.005,z,width-.116,.01,.018,trim)
     for(const sign of [-1,1]){
       box(x+sign*(w-.064)/2,Y,z,.064,H,.067,pvc)
       box(x,Y+sign*(H-.08)/2,z,w-.128,.08,.067,pvc)
       box(x+sign*(w-.138)/2,Y,z+.013,.01,H-.16,.026,gasket)
       box(x,Y+sign*(H-.17)/2,z+.013,w-.148,.01,.026,gasket)
     }
     const gw=w-.148,gh=H-.18
     const pane=plane(x,Y,z,gw,gh,condensation(x*11,gw,gh))
     pane.material.depthWrite=false;pane.renderOrder=2
     if(s<0){
       const grip=x+w/2-.032
       box(grip,1.16,z+.039,.041,.294,.012,pvc)
       for(const y of [1.049,1.271])box(grip,y,z+.071,.023,.027,.052,trim)
       cyl(grip,1.16,z+.098,.015,.248,pvc)
     }
     drape(side,s)
   }
   box(mid,top+.1,-2.90,width+.49,.034,.082,pvc)
   for(const x of [a,b])box(x,top+.1,-2.97,.032,.028,.06,trim)
   reflectWindows.push(reflector(mid,Y,-3.2,width-.116,H,1,.058))
   light(mid,2,-2.35,0x78adff,2.45,4.5)
 }
 jambWall(edge,5.2)
 // Tek yönlü düzlemsel yansıma. Sanal kameranın yakın düzlemi camın kendisi.
 function reflector(x,y,z,w,h,sign,opacity,id){
   const buffer=new T.WebGLRenderTarget(384,Math.round(384*h/w))
   buffer.texture.repeat.x=-1;buffer.texture.offset.x=1
   const eye=new T.PerspectiveCamera()
   if(id==='bathroom_mirror')eye.layers.enable(1)
   const material=new T.MeshBasicMaterial({map:buffer.texture,transparent:true,opacity,fog:false})
   const panel=mesh(new T.PlaneGeometry(w,h),material,x,y,z,id)
   if(sign<0)panel.rotation.y=Math.PI
   const pos=new T.Vector3(x,y,z),frustum=new T.Frustum()
   let last=-Infinity
   const saved=new T.Vector3(Infinity,Infinity,Infinity)
   return t=>{
     const p=camera.position,d=sign*(p.z-z)
     if(d<.05||t-last<(id?45:140)||(!id&&saved.distanceToSquared(p)<.0001&&t-last<900))return
     camera.updateMatrixWorld()
     frustum.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
     if(!frustum.intersectsSphere(new T.Sphere(pos,Math.hypot(w,h)/2)))return
     last=t;saved.copy(p)
     eye.position.set(p.x,p.y,2*z-p.z);eye.rotation.y=sign>0?Math.PI:0
     const dx=-sign*(x-p.x),dy=y-p.y
     eye.projectionMatrix.makePerspective(dx-w/2,dx+w/2,dy+h/2,dy-h/2,d+.002,d+12)
     panel.visible=false
     const auto=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false
      renderer.setRenderTarget(buffer);renderer.render(dorm,eye);renderer.setRenderTarget(null)
      renderer.shadowMap.autoUpdate=auto
     panel.visible=true
   }
 }
 // Ay ışığı, sis ve orman
 const exterior=new T.Group()
 dorm.add(exterior);room=exterior
 dorm.fog=new T.FogExp2(0x213653,.023)
 dorm.background=new T.Color(0x0b162d)
 const sky=texture(32,512,(g,w,h)=>{
   const grad=g.createLinearGradient(0,0,0,h)
   grad.addColorStop(0,'#020614');grad.addColorStop(.43,'#07142c');grad.addColorStop(.5,'#365274');grad.addColorStop(1,'#0b162d')
   g.fillStyle=grad;g.fillRect(0,0,w,h)
 })
 const skyDome=mesh(new T.SphereGeometry(105,48,32),new T.MeshBasicMaterial({map:sky,side:T.BackSide,fog:false}),0,0,0)
 function glow(x,y,z,size,color,opacity,parent=exterior){
   const sprite=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity,depthWrite:false,blending:T.AdditiveBlending,fog:false}))
   sprite.position.set(x,y,z);sprite.scale.setScalar(size);parent.add(sprite);return sprite
 }
 const lunarDisc=mesh(new T.SphereGeometry(1.65),new T.MeshBasicMaterial({color:0xd6ecff,fog:false}),-12,20,-74)
 const lunarHalo=glow(-12,20,-73,25,0x99ccff,.55)
 const floor=-4.3,road=-19
 box(0,floor-.22,-38,160,.36,76,finishes.soil)
 const moon=new T.DirectionalLight(0x92bdff,.63);moon.position.set(-10,15,-20);exterior.add(moon)
 const winterSky=texture(64,512,(g,w,h)=>{
   const fill=g.createLinearGradient(0,0,0,h)
   fill.addColorStop(0,'#596e88');fill.addColorStop(.48,'#d0deea');fill.addColorStop(1,'#7a8894')
   g.fillStyle=fill;g.fillRect(0,0,w,h)
 })
 const ambient=dorm.children.find(o=>o.isHemisphereLight)
 function daylight(value){
   skyDome.material.map=value?winterSky:sky
   lunarDisc.visible=lunarHalo.visible=!value
   moon.intensity=.63+value*1.45
   ambient.intensity=.39+value*1.48
   dorm.fog.color.set(value?0xa4b5c6:0x213653)
   dorm.fog.density=value?.033:.023
   for(const item of lights)if(item.l.color.getHex()===0x78adff)item.power=2.45+value*9
 }
 // Ortak gövde ve katmanlı, düzensiz dallar
 const branches=[]
 for(let j=0;j<11;j++){
   const y=.16+j*.075,r=.166*(1-j*.079)
   for(let i=0;i<10;i++){
     const angle=i*2*Math.PI/10+j,rr=r*(.66+Math.random()*.42)
     const tip=[rr*Math.cos(angle),y-Math.random()*.064,rr*Math.sin(angle)]
     for(const a of [angle-.42,angle+.42]){
       branches.push(0,Math.min(1,y+.21),0,...tip,r*.62*Math.cos(a),y+.036,r*.62*Math.sin(a))
     }
   }
 }
 const pine=new T.BufferGeometry()
 pine.setAttribute('position',new T.Float32BufferAttribute(branches,3));pine.computeVertexNormals()
 const trees=[],dummy=new T.Object3D()
 for(let i=0;i<650;i++){
   const x=Math.random()*124-62,z=-24-Math.random()*48
   trees.push([x,z,4+Math.random()*9+(-z-24)*.16])
 }
 for(let i=0;i<155;i++){
   const x=Math.random()*66-33,z=-4.5-Math.random()*10
   const gap=Math.min(Math.abs(x-3.5),Math.abs(x+3.6))
   trees.push([x,z,gap<5?1+Math.random()*1.7:gap<10?2+Math.random()*4:4+Math.random()*8])
 }
 function forest(geo,mat,trunk){
   const batch=new T.InstancedMesh(geo,mat,trees.length)
   trees.forEach(([x,z,h],i)=>{
     dummy.position.set(x,floor+(trunk?h*.16:0),z)
     dummy.rotation.y=i*2.4;dummy.scale.setScalar(h);dummy.updateMatrix()
     batch.setMatrixAt(i,dummy.matrix)
     batch.setColorAt(i,new T.Color(trunk?[0x463629,0x332729,0x594536][i%3]:[0x14302c,0x173938,0x234341,0x102824][i%4]).multiplyScalar(.75+Math.random()*.54))
   })
   exterior.add(batch)
 }
 forest(pine,new T.MeshLambertMaterial({side:T.DoubleSide}),false)
 forest(new T.CylinderGeometry(.011,.018,.34,5),finishes.bark,true)
 // İki şeritli yol, bariyerler, aydınlatma havuzları

 box(0,floor-.045,road,142,.09,7.6,asphalt)
 for(let x=-68;x<69;x+=5)box(x,floor+.009,road,2.6,.014,.115,white)
 const pool=texture(128,128,g=>{
   const grad=g.createRadialGradient(64,64,0,64,64,64)
   grad.addColorStop(0,'#ffaf50bb');grad.addColorStop(1,'#ff9b3800');g.fillStyle=grad;g.fillRect(0,0,128,128)
 })
 for(const s of [-1,1]){
   box(0,floor+.01,road+s*3.36,142,.014,.1,white)
   box(0,floor+.57,road+s*3.77,142,.18,.1,metal)
   for(let x=-66;x<68;x+=4)box(x,floor+.31,road+s*3.77,.085,.68,.1,metal)
 }
 for(let x=-60;x<=60;x+=16){
   cyl(x,floor+3,road-4,.065,6,metal,'',.13)
   box(x,floor+6,road-3.1,.11,.12,2,metal)
   box(x,floor+5.93,road-2.26,.34,.09,.75,lit(0xffdd87))
   glow(x,floor+5.85,road-2.26,4.8,0xffa034,.9)
   plane(x,floor+.025,road,14,8,pool).rotation.x=-Math.PI/2
 }
 const car=new T.Group();exterior.add(car);room=car
 box(0,.58,0,4.2,.57,1.79,0x89929f)
 const cabin=box(-.16,1.08,0,2.94,.55,1.61,0x1c293a)
 const verts=cabin.geometry.attributes.position
 for(let i=0;i<verts.count;i++)if(verts.getY(i)>0)verts.setX(i,verts.getX(i)*.67-.12)
 cabin.geometry.computeVertexNormals()
 box(-.28,1.385,0,2.02,.09,1.65,0x89929f)
 for(const s of [-1,1]){
   box(-.4,1.06,s*.81,.105,.51,.05,metal)
   for(const x of [-1.32,1.32]){
     cyl(x,.34,s*.84,.34,.22,0x080909).rotation.x=Math.PI/2
     cyl(x,.34,s*.958,.19,.02,metal).rotation.x=Math.PI/2
   }
   box(1.99,.68,s*.902,.23,.15,.02,lit(0xf5fcff))
   box(-2,.68,s*.902,.2,.17,.02,lit(0xff1910))
   for(const end of [-1,1]){
     const color=end>0?0xf5fcff:0xff1910
     box(end*2.105,.68,s*.61,.06,.18,.39,lit(color))
     glow(end*2.18,.68,s*.61,end>0?2.5:1.5,color,.88,car)
   }
   const beam=new T.SpotLight(0xe7f5ff,100,17,.34,.72,1.45)
   beam.position.set(2,.72,s*.61);beam.target.position.set(12,-.34,s*2.3)
   car.add(beam,beam.target)
 }
 const cone=texture(256,128,(g,w,h)=>{
   for(let i=0;i<w;i++){
     let r=5+i*.225,grad=g.createLinearGradient(0,64-r,0,64+r)
     grad.addColorStop(0,'#ffffff00');grad.addColorStop(.5,'#ceeaff');grad.addColorStop(1,'#ffffff00')
     g.globalAlpha=.38*(1-i/w)**2;g.fillStyle=grad;g.fillRect(i,0,1,h)
   }
 })
 for(const s of [-1,1]){
   const shaft=plane(7,.57,s*.61,10,3,cone)
   shaft.rotation.x=-Math.PI/2;shaft.material.depthWrite=false;shaft.material.blending=T.AdditiveBlending
 }
 // Pencere görüş dışında kaldığında ağaçları GPU'ya göndermeye gerek yok.
 const landscape=new T.Group()
 for(const item of [...exterior.children])if(item!==car&&!item.isLight)landscape.add(item)
 exterior.add(landscape)
 const viewFrustum=new T.Frustum(),viewMatrix=new T.Matrix4()
 const openings=windows.map(([a,b])=>new T.Box3(new T.Vector3(a,0,-3.24),new T.Vector3(b,top,-3)))
 room=dorm
 let direction=1,velocity=14,passTime=0,heard=false
 function traffic(t){
   if(!passTime)passTime=t+3500
   if(t>passTime+3000){
     passTime+=6000+Math.random()*12000
     if(passTime<t)passTime=t+3200
     direction=Math.random()<.5?-1:1;velocity=13+Math.random()*5;heard=false
   }
   const seconds=(t-passTime)/1000
   car.position.set(cx+direction*seconds*velocity,floor,road+direction*1.68)
   car.rotation.y=direction===1?0:Math.PI
   car.visible=Math.abs(seconds)<3
   if(!heard&&seconds>=-1.2){
     heard=true
     if(room===dorm&&seconds<.35)Sound.passBy(direction,Math.hypot(camera.position.x-cx,camera.position.z+3))
   }
 }
 // Masa yerel eksende kurulur. Kamera, etkileşim ve ışıklar aynı dönüşümü kullanır.
 const study=new T.Group()
 dorm.add(study);study.rotation.y=Math.PI/2;study.scale.set(.61,1,.728)
 study.position.set(1.85+3*.728,0,-1.47+.49*.61)
 const deskPoint=(x,y,z)=>study.localToWorld(new T.Vector3(x,y,z))
 room=study
 const desk='desk_study',pc='pc_monitor'
 box(.49,.78,-2.45,3.06,.095,1.1,wood,desk)
 for(let x of [-.91,1.9])box(x,.36625,-2.5,.09,.7325,1,dark,desk)
 box(1.63,.36625,-2.515,.58,.7325,.97,wood,desk)
 for(let y of [.17,.4,.63]){box(1.63,y,-2,.55,.21,.06,wood,desk);box(1.63,y,-1.95,.16,.02,.04,metal,desk)}
 // Ekran
 const display=texture(1024,576,(g,w,h)=>{
   const a=g.createRadialGradient(512,288,10,512,288,560);a.addColorStop(0,'#041129');a.addColorStop(1,'#205795');g.fillStyle=a;g.fillRect(0,0,w,h)
   g.globalCompositeOperation='screen';g.drawImage(badge,275,51,474,474)
   for(let i=0;i<4;i++){g.fillStyle='#86cffe';g.fillRect(23,25+76*i,31,27);g.fillRect(19,60+76*i,39,4)}
   g.fillRect(0,548,1024,28)
   g.globalCompositeOperation='source-over';g.fillStyle='#00183044';for(let i=0;i<h;i+=4)g.fillRect(0,i,w,1)
 })
 box(.71,.85,-2.54,.48,.045,.29,dark,pc);box(.71,1,-2.59,.085,.36,.08,metal,pc)
 box(.71,1.39,-2.55,1.64,.598,.085,dark,pc)
 const monitor=plane(.71,1.4,-2.505,1.56,.535,display,pc)
 box(1.47,1.112,-2.5,.018,.006,.005,lit(0x69ffff),pc)
 light(.73,1.16,-2.21,0x429dff,1.6,3.2)
 box(.74,.8375,-2.12,1.23,.02,.39,dark,pc)
 for(let i=0;i<16;i++)for(let j=0;j<5;j++)box(.33+i*.042,.8625,-2.24+j*.048,.036,.03,.038,metal,pc)
 mesh(new T.SphereGeometry(.068),dark,1.19,.8849,-2.12,pc).scale.set(1,.55,1.5)
 // Masa lambası
 cyl(-.73,.8525,-2.52,.159,.05,dark,desk)
 cyl(-.79,1.149,-2.52,.021,.6,metal,desk).rotation.z=.21
 cyl(-.67,1.57,-2.52,.021,.47,metal,desk).rotation.z=-.94
 cyl(-.42,1.61,-2.52,.095,.22,0x203032,desk,.205).rotation.z=.49
 cyl(-.37,1.51,-2.52,.19,.012,lit(0xffeba1),desk).rotation.z=.49
 mesh(new T.SphereGeometry(.065),lit(0xffefba),-.344,1.475,-2.51,desk)
 light(-.32,1.445,-2.41,0xffa141,2.95,2.7,1.08)
 light(-.46,1.21,-2.78,0xff953d,.65,1.46)
 for(let i=0;i<4;i++){
   let y=.855+i*.055
   box(-.47,y,-2.12,.53,.055,.34,[0x753624,dark,0x685734,0x345053][i],desk).rotation.y=i*.045
   box(-.47+Math.sin(i*.045)*.171,y,-2.12+Math.cos(i*.045)*.171,.49,.041,.005,white,desk).rotation.y=i*.045
 }
 for(let i=0;i<7;i++)box(-.9+i*.082,2.1575+Math.sin(i)*.04,-2.75,.078,.48+Math.sin(i)*.08,.27,[dark,0x722f1a,0x867154][i%3],desk)
 box(-.37,1.89,-2.81,1.42,.055,.38,wood,desk)
 for(let i=0;i<5;i++)box(.12+i*.21,2.11+Math.sin(i*5)*.09,-2.985,.165,.185,.013,i%2?white:0xffcb67,desk).rotation.z=Math.sin(i)*.14
 cyl(1.55,.9375,-2.27,.098,.22,white,desk);cyl(1.55,1.048,-2.27,.088,.005,0x241618,desk)
 mesh(new T.TorusGeometry(.064,.015,8,24),white,1.65,.95,-2.27,desk)
 // Sandalye
 box(.37,.53,-1.38,.62,.12,.55,dark,desk);box(.37,.85,-1.12,.63,.69,.1,0x1e242a,desk).rotation.x=.11
 cyl(.37,.25,-1.38,.055,.52,metal,desk);cyl(.37,.035,-1.38,.33,.07,dark,desk)
 for(const x of [-.24,1.53]){
   box(x,1.02,-2.985,.2,.105,.03,white)
   for(const d of [-.046,.046]){
     cyl(x+d,1.02,-2.967,.039,.01,metal).rotation.x=Math.PI/2
     for(const a of [-.014,.014])box(x+d+a,1.02,-2.96,.01,.013,.006,dark)
   }
 }
 for(const x of [-.94,.2])box(x,1.78,-2.91,.035,.2,.18,metal,desk)
 box(-.37,2.61,-2.8,1.42,.048,.4,wood,desk)
 const badgeMap=texture(256,256,g=>{
   g.fillStyle='#ed394b';g.beginPath();g.arc(128,128,120,0,Math.PI*2);g.fill()
   g.strokeStyle='white';g.lineWidth=12;g.strokeRect(57,82,142,96)
   g.beginPath();g.moveTo(57,82);g.lineTo(128,139);g.lineTo(199,82);g.stroke()
 })
 const alertIcon=plane(1.16,1.54,-2.495,.24,.146,badgeMap,pc)
 const alertLight=new T.PointLight(0xff364a,0,1.5)
 alertLight.position.set(1,1.5,-2.26);room.add(alertLight);alertIcon.visible=false

 shade(-.46,.83,-2.16,1.02,.57,.89)
 shade(.71,.83,-2.54,1.5,.83,.89)
 shade(1.55,.83,-2.27,.55,.4,.9)
 room=dorm
 const studyTargets=study.children.filter(o=>o.isMesh)
 walls.push({room,x:2.25,z:-1.47,w:.62,d:1.154},{room,x:3.04,z:-1.397,w:.455,d:.428})
 const rollPoint=deskPoint(-.47,1.066,-2.12)
 const screenPoint=deskPoint(.71,1.4,-2.505)
 const screenClose=screenPoint.clone().add(new T.Vector3(.387,0,0))
 const screenFacing=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI/2)
 // Yatak, ranza ve üç gardırop
 const bed='bed'
 function fixed(x1,x2,y1,y2,z1,z2,m,id='',solid=false){
   return box((x1+x2)/2,(y1+y2)/2,(z1+z2)/2,x2-x1,y2-y1,z2-z1,m,id,solid)
 }
 function duvet(x,y,z,w,h,d,m,id){
   const geo=new T.BoxGeometry(w,h,d,54,6,30),p=geo.attributes.position
   const core=new T.Vector3(w/2-.048,h/2-.048,d/2-.048)
   const low=core.clone().negate(),q=new T.Vector3(),v=new T.Vector3()
   for(let i=0;i<p.count;i++){
     v.fromBufferAttribute(p,i);q.copy(v).clamp(low,core)
     v.sub(q).setLength(.048).add(q)
     if(v.y>0)v.y+=.009*Math.sin(13*v.x+3*Math.sin(7*v.z))*Math.sin(9*v.z+v.x)
     p.setXYZ(i,v.x,v.y,v.z)
   }
   geo.computeVertexNormals()
   mesh(geo,m,x,y,z,id)
 }
 const linen=cloth(0x455f83),cotton=cloth(0xece7db)
 fixed(-5.2,-2.17,0,.39,-2.8,-1.64,wood,bed,true)
 fixed(-5.2,-5.12,.39,.86,-2.8,-1.64,wood,bed)
 fixed(-5.12,-2.17,.39,.58,-2.8,-1.64,cotton,bed)
 duvet(-3.345,.65,-2.22,2.35,.14,1.16,linen,bed)
 fixed(-4.52,-2.17,.36,.72,-1.66,-1.63,linen,bed)
 fixed(-4.52,-4.29,.72,.749,-2.8,-1.63,cloth(0x627397),bed)
 mesh(new T.SphereGeometry(1),cotton,-4.82,.665,-2.22,bed).scale.set(.297,.122,.45)
 for(let j=0;j<3;j++)box(-2.37-j*.047,.723,-2.22,.014,.006,1.16,cotton,bed)
 for(const x of [-5.158,-2.222])for(const z of [1.88,2.96])box(x,1.056,z,.084,2.112,.08,metal)
 for(const y of [.29,1.57]){
   fixed(-5.2,-2.18,y,y+.11,1.84,3,metal,'',y<1)
   fixed(-5.1,-2.27,y+.11,y+.26,1.92,2.92,cotton)
   mesh(new T.SphereGeometry(1),cotton,-4.78,y+.32,2.42).scale.set(.31,.082,.42)
 }
 duvet(-3.37,.61,2.42,2.2,.12,1,cloth(0x53616e))
 box(-3.43,2.014,1.88,1.28,.082,.057,metal)
 for(const x of [-4.038,-3.52,-3.01,-2.82])box(x,1.831,1.88,.052,.306,.057,metal)
 for(const x of [-2.81,-2.29])box(x,1,1.78,.058,2,.085,metal)
 for(let i=0;i<6;i++)box(-2.55,.22+i*.305,1.78,.51,.05,.074,trim)
 walls.push({room,x:-2.55,z:1.78,w:.51,d:.27})
 for(let i=0;i<3;i++){
   const x=1.7+i*1.4
   box(x,1.38,2.58,1.4,2.76,.84,cabinet,'',true)
   for(const s of [-1,1]){
     for(const [y,h] of [[1.09,2.111],[2.458,.59]])box(x+s*.35,y,2.14,.689,h,.04,cabinet)
     box(x+s*.08,1.1,2.089,.024,.36,.062,trim)
     box(x+s*.08,2.3,2.089,.024,.103,.062,trim)
   }
 }
 // Duvara bitişik karşılıklı masalar
 for(const z of [-1.60,.61]){
   box(4.81,.765,z,.78,.07,1.77,wood,'',true)
   box(4.84,.375,z+.56,.7,.71,.45,dark)
   for(let j=0;j<3;j++){
     box(4.477,.14+j*.23,z+.56,.036,.219,.446,cabinet)
     box(4.446,.19+j*.23,z+.56,.038,.021,.146,trim)
   }
   for(const s of [-1,1])box(4.83,.365,z+s*.827,.74,.73,.07,wood)
   if(z<0){
     for(let i=0;i<9;i++)box(5.027,.94+i%3*.022,z-.61+i*.071,.278,.28+i%3*.044,.068,[dark,0x804331,0x476060][i%3])
     for(let j=0;j<3;j++)box(4.7,.822+j*.044,z+.4,.36,.044,.49,j===1?white:dark).rotation.y=.05*j
   }else{
     box(4.697,.814,z,.49,.028,.596,dark)
     box(4.94,1.012,z,.028,.41,.59,dark).rotation.z=-.12
     const page=texture(320,210,g=>{
       g.fillStyle='#a9c6d7';g.fillRect(0,0,320,210);g.fillStyle='#334259'
       for(let j=0;j<14;j++)g.fillRect(26,18+j*13,86+Math.random()*170,4)
     })
     const paper=plane(4.92,1.012,z,.534,.362,page)
     paper.rotation.order='ZYX';paper.rotation.z=-.12;paper.rotation.y=-Math.PI/2
     for(let i=0;i<5;i++)box(4.6+i*.051,.833,z,.04,.012,.505,metal)
     cyl(5,.824,1.21,.109,.048,metal);cyl(5,1.073,1.21,.017,.45,dark)
     cyl(5,1.3,1.21,.075,.17,0x39463e,'',.14)
     cyl(5,1.213,1.21,.137,.012,lit(0xffdc91))
     light(4.92,1.15,1.21,0xffb361,1.08,2.4)
     box(4.079,.441,z,.585,.102,.592,dark,'',true)
     for(const dx of [-.223,.223])for(const dz of [-.225,.225])box(4.079+dx,.195,z+dz,.044,.39,.044,metal)
   }
 }
 // Ortak eviye gövdesi ve batarya
 function sink(x,z,width,depth){
   box(x,.455,z,width,.91,depth,cabinet,'',true)
   box(x,.952,z,width,.084,depth,marble)
   box(x,.997,z+.045,width*.75,.008,depth*.57,steelSink)
   box(x,1.003,z+.045,width*.67,.006,depth*.47,0x455a60)
   cyl(x,1.009,z+.045,.042,.01,metal)
   cyl(x,1.124,z-depth*.34,.026,.26,metal)
   box(x,1.246,z-depth*.19,.055,.05,depth*.36,metal)
   box(x,1.214,z-depth*.02,.05,.086,.05,metal)
   for(const s of [-1,1])box(x+s*width*.25,.74,z+depth/2+.014,.115,.024,.028,trim)
 }
 const steelSink=trim
 sink(.1075,.85,1.145,.82)
 const kitchen=createKitchen({finishes,dorm,camera,hands,texture,emptySpot:deskPoint(1.824,.8275,-2.13)})
 walls.push({room,x:1.265,z:.885,w:.805,d:.665})
 light(.68,1.98,1.06,0x98c4e3,1.64,3.6)
 box(-.02,2.95,1.54,1.24,.1,.44,metal)
 box(-.02,2.888,1.54,1.16,.024,.384,lit(0xb5c1bb))
 light(-.02,2.76,1.54,0xffe6d6,1.5,4.3)
 light(-3.7,2.65,.79,0xffcc99,1.76,4.2)
 light(3.64,2.69,-.25,0xbcd5fa,1.3,4.5)
 const grime=texture(256,256,(g,w,h)=>{
   const gradient=g.createLinearGradient(0,0,0,h)
   gradient.addColorStop(0,'#21191100');gradient.addColorStop(.75,'#21191114');gradient.addColorStop(1,'#17110f62')
   g.fillStyle=gradient;g.fillRect(0,0,w,h)
 })
 function edgeShade(x,z,length,angle){
   const strip=plane(x,.22,z,length,.44,grime)
   strip.rotation.y=angle;strip.material.depthWrite=false;strip.raycast=()=>{}
 }
 for(const s of [-1,1]){
   edgeShade(s*5.196,0,6,-s*Math.PI/2)
   edgeShade(s*3.51,2.996,3.38,Math.PI)
 }
 for(const [a,b] of solidSpans)edgeShade((a+b)/2,-2.996,b-a,0)
 edgeShade(-.05,.443,3.8,0)
 for(const side of [-1,1])box(side*5.183,.052,0,.034,.104,6,metal)
 box(-1.68,.052,2.983,.94,.104,.034,metal)
 box(.495,.052,2.983,1.01,.104,.034,metal)
 for(const [a,b] of [[1.85,windows[1][0]],[windows[1][1],5.2]])box((a+b)/2,.052,-2.983,b-a,.104,.034,metal)
 const mates=createRoommates(dorm,cloth,box(3.807,.776,.61,.085,.632,.569,0x334151))
 // Sol duvardaki sürgü, banyo girişini boşaltmak için kuzeye kayar.
 const door='bathroom_door',mirror='bathroom_mirror',bath=finishes.tile(0xb4c4c6)
 fixed(-1.95,1.85,0,3,.32,.44,plaster,'',true)
 fixed(1.73,1.85,0,3,-3,.32,plaster,'',true)
 for(const [a,b] of [[-3,-1.54],[-.39,.32]]){
   fixed(-1.95,-1.83,0,3,a,b,plaster,'',true)
   fixed(-1.83,-1.816,0,3,a,b,bath)
 }
 fixed(-1.95,-1.816,2.24,3,-1.54,-.39,plaster)
 fixed(-1.83,1.73,0,.012,-3,.32,bath)
 fixed(-1.83,1.73,.012,3,-3,-2.984,bath)
 fixed(-1.83,1.73,.012,3,.305,.32,bath)
 fixed(1.715,1.73,.012,3,-3,.32,bath)
 for(const z of [-1.54,-.39])box(-1.89,1.12,z,.17,2.24,.046,walnut,door)
 box(-1.79,1.16,-1.58,.05,.38,.116,metal,door)
 box(-1.996,2.29,-1.53,.13,.1,2.46,metal,door)
 const leaf=box(-1.996,1.136,-.965,.068,2.216,1.19,walnut,door,true)
 const collider=walls[walls.length-1]
 const grips=[-2.057,-1.94].map(x=>box(x,1,-.46,.055,.28,.04,trim,door))
 let open=false,fastDoor=false,slide=0,previous=0
 function obstructed(){
   const p=camera.position
   return Math.abs(p.x+1.996)<.32&&p.z>-1.83&&p.z<-.1
 }
 function toggleBathroom(){
   if(open&&obstructed())return false
   fastDoor=false;open=!open;return true
 }
 function slideDoor(t){
   const dt=Math.min(.075,(t-previous)/1000);previous=t
   if(!open&&obstructed()&&slide>0)open=true
   setSlide(T.MathUtils.clamp(slide+(open?1:-1)*dt*(fastDoor?5:1.85),0,1))
 }
 function setSlide(value){
   slide=value
   seam.visible=spill.visible=bathOn&&slide<.08
   collider.z=leaf.position.z=-.965-1.056*slide
   for(const grip of grips)grip.position.z=leaf.position.z+.507
   leaf.updateMatrixWorld();grips.forEach(o=>o.updateMatrixWorld())
 }
 // Lavabo ve ayna
 const sinkIndex=dorm.children.length
 fixed(-1.62,-.45,.012,.82,-.26,.305,cabinet,'',true)
 fixed(-1.66,-.41,.82,.9,-.29,.305,marble)
 function ceramic(x,y,z,w,h,d){
   const profile=[[0,0],[.63,0],[.88,.42],[1,.94],[.98,1],[.9,1],[.8,.56],[.52,.18],[0,.18]]
   const vessel=mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),56),white,x,y,z)
   vessel.scale.set(w,h,d)
 }
 ceramic(-1.035,.9,-.03,.395,.124,.212)
 cyl(-1.035,.925,-.03,.033,.006,metal)
 for(const x of [-1.13,-.94])box(x,.7,-.28,.11,.022,.04,trim)
 cyl(-1.035,1.035,.23,.024,.27,metal)
 box(-1.035,1.15,.14,.05,.045,.19,metal)
 for(const part of dorm.children.slice(sinkIndex))part.name='bathroom_sink'
 box(-1.035,1.66,.27,1.16,1.06,.07,dark,mirror)
 const bulbs=[-1.58,-.49].map(x=>box(x,1.66,.224,.042,1,.022,lit(0xdfffff),mirror))
 const reflectMirror=reflector(-1.035,1.66,.23,1.03,.99,-1,.91,mirror)
 const bathLightIndex=lights.length
 light(-1.035,1.99,-.16,0xdcf9ff,1.7,2.35)
 light(.73,2.59,-1.85,0xbce9ff,1.85,3.1)
 bulbs.push(cyl(.73,2.965,-1.85,.17,.07,lit(0xcde8f0)))
 const toiletIndex=dorm.children.length
 fixed(.712,1.288,.012,.84,.10,.305,white)
 box(1,.85,.2,.12,.02,.065,metal)
 cyl(1,.1235,-.15,.193,.223,white,'',.165)
 ceramic(1,.235,-.19,.295,.23,.408)
 cyl(1,.316,-.19,.157,.005,0x667a84)
 const seat=mesh(new T.TorusGeometry(.238,.04,12,48),white,1,.49,-.19)
 seat.rotation.x=Math.PI/2;seat.scale.y=1.4
 walls.push({room,x:1,z:-.14,w:.53,d:.66})
 for(const part of dorm.children.slice(toiletIndex))part.name='bathroom_toilet'
 const lamps=lights.slice(bathLightIndex)
 const switchId='bathroom_light_switch'
 const switchPoint=new T.Vector3(-1.991,1.26,-.173)
 box(-1.963,1.26,-.173,.026,.174,.147,white,switchId)
 box(-1.978,1.26,-.173,.012,.132,.105,dark,switchId)
 const rocker=box(-1.989,1.26,-.173,.021,.12,.096,white,switchId)
 const pilot=box(-2.005,1.294,-.173,.006,.008,.039,lit(0x84eaff),switchId)
 const seam=box(-2.001,.015,-.965,.067,.027,1.08,lit(0x98cbe4))
 const spill=plane(-2.098,.005,-.965,1.54,.61,halo)
 spill.rotation.x=-Math.PI/2;spill.rotation.z=Math.PI/2
 spill.material.color.set(0x9adeff);spill.material.opacity=.62;spill.material.depthWrite=false
 const water=cyl(-1.035,1.039,.066,.011,.181,new T.MeshPhongMaterial({
   color:0x9edfff,transparent:true,opacity:.65,shininess:120,depthWrite:false
 }))
 for(const m of [water,seam,spill])m.raycast=()=>{}
 water.visible=false
 let bathOn=true
 function bathLight(on){
   bathOn=on
   for(const lamp of lamps)lamp.l.visible=on
   for(const lamp of bulbs)lamp.material.color.set(on?0xdfffff:0x253237)
   rocker.rotation.z=on?.15:-.15
   pilot.material.color.set(on?0x84eaff:0x783227)
   seam.visible=spill.visible=on&&!open
 }
 bathLight(true)
 const bathroom={
   switchPoint,light:bathLight,get lit(){return bathOn},
   get inside(){return camera.position.x>-1.73&&camera.position.x<1.73&&camera.position.z<.32},
   get open(){return open},get slide(){return slide},
   setDoor(value,fast=false){
     open=value;fastDoor=fast
     if(!fast)setSlide(value?1:0)
   },
   wash(on){water.visible=on}
 }
 function washPose(t){
   const stroke=Math.sin(t*.012)
   water.scale.x=1+.16*Math.sin(t*.051)
   camera.updateMatrixWorld()
   for(const i of [0,1]){
     const s=i?1:-1
     const palm=new T.Vector3(-1.035-s*.033+.015*Math.cos(t*.009),1.041+s*.017*stroke,-.006+s*.034*stroke)
     hands.arms[i](camera.worldToLocal(palm),.05,s*(1.45+.22*stroke),.22)
   }
   player.wash(stroke)
 }
 const showerStart=dorm.children.length
 fixed(.35,1.715,.012,.1,-2.984,-1.68,white,'',true)
 const glass=new T.MeshPhongMaterial({color:0x8fdfff,transparent:true,opacity:.19,shininess:95,depthWrite:false})
 box(1.03,1.125,-1.7,1.36,2.05,.022,glass)
 box(.37,1.125,-2.34,.022,2.05,1.28,glass)
 for(const [x,z] of [[.37,-2.96],[.37,-1.7],[1.69,-1.7]])box(x,1.13,z,.034,2.06,.034,metal)
 for(const y of [.12,2.16]){
   box(1.03,y,-1.7,1.36,.038,.038,metal)
   box(.37,y,-2.34,.038,.038,1.28,metal)
 }
 box(.34,1.15,-1.9,.055,.38,.036,trim)
 cyl(1.04,1.55,-2.92,.021,1.3,metal)
 box(1.04,2.2,-2.72,.043,.044,.44,metal)
 cyl(1.04,2.16,-2.51,.15,.06,metal)
 box(1.04,1,-2.92,.32,.07,.15,metal)
 const showerParts=dorm.children.slice(showerStart)
 function shade(x,y,z,w,d,alpha){
   const mat=new T.MeshBasicMaterial({map:halo,color:0x000000,transparent:true,opacity:alpha,depthWrite:false})
   const patch=mesh(new T.PlaneGeometry(w,d),mat,x,y,z)
   patch.rotation.x=-Math.PI/2;patch.raycast=()=>{}
 }

 shade(-3.68,.003,-2.16,4,2.05,.94)
 shade(-3.68,.003,2.36,4,2.05,.94)
 shade(2.32,.003,-1.47,1.6,3.3,.94)
 shade(3.04,.005,-1.4,1.07,.97,.96)
 shade(4.78,.003,.61,1.68,2.42,.91)
 shade(2.92,.003,2.22,5.23,1.55,.96)
 shade(1,.016,-.18,1,1.2,.99)
 shade(-1.035,.903,-.03,1.13,.59,.88)
 // Gardırop yanında dokuma sepet ve iki duşta eklenen giysiler
 const hamperId='dorm_laundry_basket',bin=Cast.group(dorm,.55,0,2.61)
 bin.name=hamperId
 const weave=cloth(0x687d88),rim=cloth(0xb4c3b9)
 for(let i=0;i<9;i++){
   const ring=Cast.part(bin,new T.CylinderGeometry(.287,.277,.084,24,1,true),i%2?weave:rim,0,.043+i*.08,0)
   ring.material.side=T.DoubleSide
 }
 Cast.part(bin,new T.CylinderGeometry(.28,.28,.02,24),dark,0,.01,0)
 for(const side of [-1,1])Cast.part(bin,new T.TorusGeometry(.085,.014,8,22),rim,side*.27,.731,0).rotation.y=Math.PI/2
 const garments=[]
 for(let i=0;i<10;i++){
   const a=i*2.4
   const item=Cast.oval(bin,cloth([0x304560,0x947465,0xc2b6a0,0x566575,0x72393d][i%5]),Math.cos(a)*.106,.27+i*.056,Math.sin(a)*.106,.181,.112,.152)
   item.rotation.set(.17,a,.18);item.visible=false;garments.push(item)
 }
 bin.traverse(o=>o.name=hamperId)
 const hamper={fill(n){garments.forEach((o,i)=>o.visible=i<n*5)},take(){bin.removeFromParent()}}
 const washers=[],tubes=[]
 let dryerHinge,selected,started=0,nextFlash=0,dimUntil=0
 function runWasher(){
   selected=washers.reduce((best,m)=>Math.abs(m.z-aimZ)<Math.abs(best.z-aimZ)?m:best)
   started=performance.now();Sound.cue('fabric')
 }
 function laundryTick(t){
   if(!campus)return 1
   if(t>nextFlash){
     nextFlash=t+1300+Math.random()*4100;dimUntil=t+180+Math.random()*180
     Sound.cue('tube')
   }
   const dim=t<dimUntil&&Math.cos((dimUntil-t)*.041)>-.34
   for(const tube of tubes)tube.material.color.set(dim?0x567680:0xdfffff)
   if(selected){
     const sec=(t-started)/1000
     selected.hinge.rotation.y=-1.35*(T.MathUtils.smoothstep(sec,0,.36)-T.MathUtils.smoothstep(sec,.86,1.25))
     selected.load.visible=sec>.35
     selected.load.position.x=1.47+.60*T.MathUtils.smoothstep(sec,.35,.89)
     if(sec>1.25){
       if(!selected.on){
         const surface=selected.panel.image,ctx=surface.getContext('2d')
         ctx.fillStyle='#0d1821';ctx.fillRect(0,0,512,160)
         ctx.fillStyle='#92fcd0';ctx.font='bold 82px monospace';ctx.fillText('00:45',25,109)
         ctx.font='bold 32px sans-serif';ctx.fillText('40°C',358,66);ctx.fillText('YIKAMA',345,115)
         selected.panel.needsUpdate=true
         selected.on=true;Sound.cue('fridgeClose');Sound.washer(true)}
       selected.load.rotation.x=sec*2.7
     }
   }
   return dim?.37:1
 }
 room=laundry;shell()
 const basket='laundry_basket',washer='washing_machine'
 fixed(-3.4,-2.28,0,.33,-3,.78,metal,basket,true)
 fixed(-3.4,-2.28,.33,.39,-3,.78,white,basket)
 for(const z of [-2.35,-1.11,.13]){
   cyl(-2.84,.779,z,.487,.778,0x547881,basket,.397)
   cyl(-2.84,1.17,z,.453,.007,dark,basket)
   for(let i=0;i<7;i++)cyl(-2.84,.438+i*.119,z,.414+i*.014,.026,trim,basket)
   for(let i=-1;i<2;i++)mesh(new T.SphereGeometry(1),[white,0x455269,0x996d6d][i+1],-2.84+i*.173,1.157,z+.09*i,basket).scale.set(.192,.135,.176)
 }
 function machine(side,z,width,height,depth,id){
   const x=side*(3.4-depth/2),front=side*(3.4-depth)
   box(x,height/2,z,depth,height,width,trim,id,true)
   box(front-side*.022,height*.851,z,.044,height*.187,width*.95,metal,id)
   const panel=texture(512,160,(g,w,h)=>{
     g.fillStyle='#0d1821';g.fillRect(0,0,w,h);g.fillStyle='#9afaf3'
     g.font='bold 86px monospace';g.fillText(id===washer?'01:24':'00:45',25,109)
     g.font='24px sans-serif';g.fillText(id===washer?'40 C':'ECO',364,60);g.fillText('START',364,111)
   })
   const lcd=plane(front-side*.047,height*.851,z+.195,.346,.108,panel,id)
   lcd.rotation.y=-side*Math.PI/2
   for(let j=0;j<4;j++)box(front-side*.053,height*.851-.08,z+.068+j*.086,.018,.022,.064,trim,id)
   const lens=mesh(new T.SphereGeometry(1,32,24),new T.MeshPhongMaterial({color:0x163341,specular:0xaccde4,shininess:38,transparent:true,opacity:.66}),front-side*.14,height*.408,z,id)
   lens.scale.set(.051,.265*width,.265*width)
   const doorParts=[lens]
   for(const [radius,offset,m] of [[.389,.03,metal],[.332,.069,dark],[.273,.104,0x254959],[.074,.075,white]]){
     const knob=radius<.1
     const piece=cyl(front-side*offset,height*(knob?.851:.408),z-(knob?.28:0),radius*width,.063,m,id)
     piece.rotation.z=Math.PI/2
     if(!knob&&radius!==.273)doorParts.push(piece)
   }
   if(id==='dryer'){
     dryerHinge=Cast.group(room,front+.08,height*.408,z+.58)
     for(const piece of doorParts)dryerHinge.attach(piece)
   }
   if(id===washer){
     const hinge=Cast.group(room,front-.08,height*.408,z-.37)
     for(const piece of doorParts)hinge.attach(piece)
     const load=Cast.group(room,2.07,height*.408,z)
     for(let i=0;i<5;i++){
       const a=i*1.257
       Cast.oval(load,cloth([0x324a66,0xbdb7a3,0x843d40,0x537c83,0x222637][i]),0,.116*Math.sin(a),.116*Math.cos(a),.038,.11,.108).name=id
     }
     load.visible=false;washers.push({z,hinge,load,panel})
   }
 }
 for(const z of [-1.625,-.665,.295])machine(1,z,.947,1.28,1.17,washer)
 machine(-1,2.015,1.57,1.82,1.24,'dryer')
 sink(-.76,-2.55,1.55,.9)
 for(const [a,b] of [[-2.28,-1.535],[.015,3.4]]){
   fixed(a,b,0,.91,-3,-2.1,cabinet,'',true)
   fixed(a,b,.91,.994,-3,-2.1,marble)
 }
 box(1.947,1.243,-2.655,1.02,.498,.69,metal)
 box(1.88,1.243,-2.299,.798,.421,.022,dark)
 box(2.21,1.243,-2.265,.029,.337,.046,white)
 box(2.367,1.345,-2.296,.135,.066,.029,lit(0x75fcd8))
 for(const y of [1.12,1.225])cyl(2.37,y,-2.28,.039,.051,dark).rotation.x=Math.PI/2
 // Sağ alt köşedeki temizlik takımı
 for(let i=0;i<3;i++){
   const x=2.78+i*.19,z=2.52+i*.11
   const handle=cyl(x,.85,z,.018,2*Math.hypot(.73,2.982-z),[0xf6af59,trim,0x519486][i])
   handle.rotation.x=Math.atan2(2.982-z,.73)
   box(x,.102,2*z-2.982,.18,.086,.132,metal)
   for(let j=0;j<6;j++)box(x-.076+j*.031,.03,2*z-2.982,.027,.06,.1,i?trim:0xd1b684)
 }
 cyl(2.48,.208,2.65,.247,.416,0x39778b,'',.18)
 cyl(2.48,.419,2.65,.219,.006,dark)
 walls.push({room,x:2.82,z:2.55,w:.8,d:.76})
 const cat=createLaundryCat(laundry,hands,camera)
 shade(.67,1,-2.51,.75,.69,.96)
 for(const x of [-1.58,1.58]){
   box(x,2.94,0,.3,.12,3.1,metal)
   for(let d of [-.08,.08])tubes.push(box(x+d,2.855,0,.055,.05,3,lit(0xdfffff)))
   light(x,2.68,0,0xc1fffc,5.4,6)
 }
 room=dorm
 function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,touchEnabled()?1.1:1.25));renderer.setSize(innerWidth,innerHeight)}
 resize();window.addEventListener('resize',resize)
 function pose(menu=false){
   zoom=null;keys.clear()
   camera.fov=menu?48:68;camera.updateProjectionMatrix()
   if(menu){camera.position.set(4.19,1.53,-.72);camera.lookAt(2.19,1.34,-.81)}
   else{camera.position.set(3.83,1.57,-1.68);camera.lookAt(screenPoint)}
 }
 pose(true)
 let campus,aimZ=0
  // Shader'lar ilk görüldüğü anda değil, önceden derlenir (ayna ve sahne geçişlerindeki takılmayı önler).
  function warm(){try{camera.layers.enable(1);for(const s of [dorm,laundry,campus].filter(Boolean))renderer.compile(s,camera)}catch(e){}finally{camera.layers.disable(1)}}
  setTimeout(warm,800);setTimeout(warm,4000);setTimeout(warm,9000)
 dorm.name='dorm';laundry.name='laundry'
 function initCampus(world){
   campus=createCampus(world,texture);setTimeout(warm,60)
   return campus
 }
 function visit(scene,x,z,tx,tz){
   room=scene;keys.clear();zoom=null
   camera.position.set(x,1.57,z);camera.lookAt(tx,1.45,tz)
   room.updateMatrixWorld(true)
   Sound.location(room!==dorm)
 }
 function blocked(x,z){
   if(room===dorm&&bin.parent&&Math.hypot(x-.55,z-2.61)<.49)return true
   if(room.userData.bounds)return campus.blocked(room,x,z)
   if(Math.abs(x)>(room===dorm?4.97:3.17)||Math.abs(z)>2.765)return true
   if(z>2.54&&Math.abs(x+(room===dorm?.6:0))<.91)return true
   if(room===dorm&&x>-2.3&&x<-1.95&&z< -1.54)return true
   return walls.some(o=>o.room===room&&Math.abs(o.x-x)<o.w&&Math.abs(o.z-z)<o.d)
 }
 function move(dt){
   const v=new T.Vector3(+keys.has('KeyD')-keys.has('KeyA'),0,+keys.has('KeyS')-keys.has('KeyW'))
   if(!v.length())return
   v.normalize().multiplyScalar(dt*2.15).applyAxisAngle(new T.Vector3(0,1,0),camera.rotation.y)
   const p=camera.position,x=p.x,z=p.z
   if(!blocked(x+v.x,z))p.x+=v.x
   if(!blocked(p.x,z+v.z))p.z+=v.z
   const distance=Math.hypot(x-p.x,z-p.z)
   if(distance){phase+=distance*4.4;lastStep=performance.now()}
   step+=distance
   if(step>.86){step=0;Sound.step()}
 }
 function target(){
   camera.updateMatrixWorld();ray.setFromCamera({x:0,y:0},camera);ray.far=3.55
   if(room.userData.bounds)return campus.target(room,ray)
   const targets=room.children.filter(o=>o.isMesh)
   if(room===dorm)for(const o of dorm.children)if((o.name==='bed'||o.name==='bed_backpack'||o.name===hamperId||o.name==='desk_rolled_poster')&&o.isGroup)o.traverseVisible(m=>{if(m.isMesh)targets.push(m)})
   if(room===dorm)targets.push(...entrance.children,...kitchen.targets,...studyTargets,...mates.targets())
   if(room===laundry)targets.push(...cat.targets)
   if(room===laundry){
     targets.push(...dryerHinge.children)
     for(const m of washers)for(const group of [m.hinge,m.load])group.traverseVisible(o=>{if(o.isMesh)targets.push(o)})
     const poster=campus?.boards.poster_spot_laundry
     if(poster&&!poster.placed)poster.g.traverse(o=>{if(o.isMesh){o.name='poster_spot_laundry';targets.push(o)}})
   }
   const hit=ray.intersectObjects(targets,false)[0]
   if(hit?.object.name===desk&&hit.point.distanceTo(rollPoint)<.24&&dorm.getObjectByName('desk_rolled_poster'))return 'desk_rolled_poster'
   if(hit?.object.name===washer)aimZ=hit.point.z
   return hit?.object.name||''
 }
 function render(t,film=null){
   const gait=Math.sin(phase)*T.MathUtils.clamp(1-(t-lastStep)/240,0,1)
   const reach=Math.sin(Math.PI*T.MathUtils.clamp((t-reachStart)/520,0,1))
   if(!film&&active){
     hands.idle(t,gait,reach)
     kitchen.pose(t,gait)
     campus?.update(room,t,gait,reach)
     if(room===laundry)cat.update(t)
     player.body.position.set(camera.position.x,0,camera.position.z)
     player.body.rotation.y=camera.rotation.y+Math.PI
     player.head.rotation.x=-camera.rotation.x*.64
     player.animate(gait,reach*.72)
     if(water.visible)washPose(t)
   }
   if(film&&film.scene!==dorm){
     CharacterBuilder.update(film.scene,t)
     renderer.render(film.scene,camera);hands.draw(renderer,film.light);return
   }
   mates.update(t,camera,room===dorm&&active&&!zoom)
   CharacterBuilder.update(room,t)
   if(zoom){
     const k=Math.min(1,(t-zoom.time)/660), f=k*k*(3-2*k)
     camera.position.lerpVectors(zoom.p,screenClose,f)
     camera.quaternion.slerpQuaternions(zoom.q,screenFacing,f)
   }
   const flicker=t<flash?(.15+Math.random()):room===laundry?laundryTick(t):1
   for(const {l,power,room:r} of lights)if(r===room)l.intensity=power*flicker*(1-level*.13)
   document.body.classList.toggle('blackout',t<black)
   document.body.classList.toggle('glitch',t<glitch)
   monitor.position.x=t<glitch?.71+Math.random()*.09:.71
   if(room===dorm){
     if(alertIcon.visible){
       const pulse=.5+.5*Math.sin(t*.007)
       alertIcon.scale.setScalar(.86+.29*pulse)
       alertLight.intensity=.06+.38*pulse
     }
     slideDoor(t);traffic(t)
     camera.updateMatrixWorld()
     viewFrustum.setFromProjectionMatrix(viewMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
     landscape.visible=openings.some(bounds=>viewFrustum.intersectsBox(bounds))
     if(landscape.visible){
       exterior.visible=false;for(const reflect of reflectWindows)reflect(t);exterior.visible=true
     }
     if(camera.position.x>-2.12&&camera.position.x<1.85&&camera.position.z<.32){const v=landscape.visible;landscape.visible=false;reflectMirror(t);landscape.visible=v}
   }
   renderer.render(room,camera)
   if(film||active&&mode!=='wake'&&mode!=='film'&&mode!=='dialogue'&&(!zoom||t-zoom.time<390))hands.draw(renderer,film?film.light:room===laundry?1.28:.9)
 }
 return {renderer,snowDetail,dryerHinge,unload(){Sound.washer(false);if(selected){selected.load.visible=false;selected=null}},laundry,hamper,runWasher,rollPoint,get campus(){return campus},initCampus,visit,bathroom,showerParts,daylight,finishes,inDorm:()=>room===dorm,mates,pet:cat.pet,alert(on){alertIcon.visible=on;alertLight.intensity=0},kitchen,camera,dorm,entrance,hands,activate(){active=true},reach(){reachStart=performance.now()},keys,toggleBathroom,doorHint:()=>open?(obstructed()?'Kapıyı kapatmak için eşikten çekil':'E - Banyo kapısını kapat'):'E - Banyo kapısını aç',move,target,render,pose,canvas,
   look(x,y){if(!zoom){camera.rotation.y-=x;camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-y,-1.48,1.48)}},
   travel(){room=room===dorm?laundry:dorm;room.updateMatrixWorld();pose();camera.position.set(room===dorm?-.6:0,1.57,2.12);camera.rotation.set(0,0,0);Sound.location(room===laundry);Sound.washer(room===laundry&&selected?.on)},
   approach(){zoom={p:camera.position.clone(),q:camera.quaternion.clone(),time:performance.now()}},
   back(){if(zoom){camera.position.copy(zoom.p);camera.quaternion.copy(zoom.q);zoom=null}},
   tension(n){level=n},
   flicker(ms=850){flash=performance.now()+ms},
   blackout(ms=1600){black=performance.now()+ms},
   glitch(ms=420){glitch=performance.now()+ms}
 }
}

