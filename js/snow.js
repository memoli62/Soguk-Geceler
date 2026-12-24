// Dünya ekseninde yol -Z yönüne uzanır. Araç içi yerel +Z yönüne bakar.
function createSnow(world,visitor){
 const T=THREE,{box,part,group,oval,student}=Cast,PI=Math.PI
 const scene=new T.Scene(),hero=student(scene),man=visitor.body
 scene.name='snowy_forest';scene.fog=new T.FogExp2(0x635f80,.057)
 const flat=color=>new T.MeshBasicMaterial({color})
 const sky=part(scene,new T.SphereGeometry(90,40,32),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,
   vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 v;
   void main(){
    vec3 d=normalize(v); float h=max(d.y,0.);
    float sun=distance(d,normalize(vec3(.18,.104,-1.)));
    vec3 c=mix(vec3(1.,.45,.16),vec3(.46,.115,.25),smoothstep(0.,.27,h));
    c=mix(c,vec3(.018,.024,.104),smoothstep(.16,.54,h));
    c+=vec3(1.,.56,.18)*exp(-7.*sun)+vec3(1.,.94,.67)*(1.-smoothstep(.046,.05,sun));
    float az=atan(d.x,d.z);
    float ridge=.069+.029*sin(az*7.)+.011*cos(az*19.);
    float needles=1.-abs(fract(az*96.)*2.-1.);
    float line=ridge+needles*(.016+.012*sin(az*57.));
    c=mix(vec3(.19,.122,.23),c,smoothstep(line-.002,line+.002,d.y));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 }),0,0,0)
 scene.add(new T.HemisphereLight(0xbacaff,0x655f82,1.31))
 const sunset=new T.DirectionalLight(0xff996c,2.1);sunset.position.set(6,3,-12);scene.add(sunset)
 const detail=world.snowDetail()
 let seed=1693
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const {sin,cos}=Math
 const frost=document.createElement('canvas')
 frost.width=frost.height=256
 const ctx=frost.getContext('2d'),noise=ctx.createImageData(256,256)
 for(let i=0;i<noise.data.length;i+=4){
   const n=155+rnd()*99
   noise.data.set([n,n,n,255],i)
 }
 ctx.putImageData(noise,0,0)
 const grain=new T.CanvasTexture(frost)
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(36,210)
 const snow=new T.MeshStandardMaterial({color:0xd5e2ff,roughness:.82})
 const bark=world.finishes.bark
 // Bake low-angle shadows on the snow once, including the tracks in the ice.
 const sheet=document.createElement('canvas')
 sheet.width=768;sheet.height=4096
 const g=sheet.getContext('2d')
 g.fillStyle='#c0cbe2';g.fillRect(0,0,768,4096)
 g.setTransform(12,0,0,4096/448,384,4096/448*392)
 for(let z=-392;z<56;z+=.1){
   const w=3.08+.21*sin(z*1.4)+rnd()*.35
   const stripe=g.createLinearGradient(-w,0,w,0)
   for(const [v,c] of [[0,'#c0cbe2'],[.14,'#778399'],[.29,'#3a4357'],[.5,'#596378'],[.71,'#394257'],[.86,'#778399'],[1,'#c0cbe2']])stripe.addColorStop(v,c)
   g.fillStyle=stripe;g.fillRect(-w,z,2*w,.21)
   g.fillStyle='#cedcee55';g.fillRect(rnd()*6-3,z,rnd()*.3,.1)
 }
 function height(x,z){
   const a=Math.abs(x),k=Math.min(1,Math.max(0,(a-3)/6))
   return k*k*(3-2*k)*(2.3+1.24*sin(x*.37+z*.25)+.69*cos(z*.61-x*.2)+.24*sin(x*2+z))
 }
 const land=new T.PlaneGeometry(64,448,96,Math.round(448*detail))
 land.rotateX(-PI/2);land.translate(0,0,-168)
 const pos=land.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,height(pos.getX(i),pos.getZ(i)))
 land.computeVertexNormals()
 const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 part(scene,land,new T.MeshStandardMaterial({map,bumpMap:grain,bumpScale:.012,roughnessMap:grain,roughness:.78}),0,0,0)
 const wood=new T.CylinderGeometry(.52,1,1,8)
 const needles=new T.MeshStandardMaterial({color:0x102634,roughness:.92})
 function crown(){
   const geo=new T.ConeGeometry(1,1,16,1,true),p=geo.attributes.position
   for(let i=0;i<p.count;i++){
     const f=i%17%2
     p.setXYZ(i,p.getX(i)*(1-f*.26),p.getY(i)+(i>=17?f*.14:0),p.getZ(i)*(1-f*.26))
   }
   geo.computeVertexNormals();return geo
 }
 const bough=crown(),bands=[]
 function batch(data,geo,m,band){
   const mesh=new T.InstancedMesh(geo,m,data.length),o=new T.Object3D()
   data.forEach(([x,y,z,w,h,d,a],i)=>{
     o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=a;o.updateMatrix()
     mesh.setMatrixAt(i,o.matrix)
     mesh.setColorAt(i,new T.Color().setScalar(.52+rnd()*.48))
   })
   band.add(mesh)
 }
 for(let z0=-392;z0<56;z0+=28){
   const band=group(scene),trees=[],branches=[],caps=[]
   bands.push([band,z0+14])
   for(let i=0;i<Math.ceil(132*detail);i++){
     const x=(i%2?1:-1)*(4.7+rnd()**1.4*24),z=z0+rnd()*28
     const y=height(x,z),h=6+rnd()*10,r=.15+rnd()*.17
     trees.push([x,y+h*.43-.39,z,r,h*.86+.78,r,i])
     g.save();g.translate(x,z);g.rotate(.45)
     g.fillStyle='rgba(17,29,65,.36)'
     g.beginPath();g.moveTo(-r,0);g.lineTo(-r,h*.59);g.lineTo(-h*.102,h*.65)
     g.lineTo(0,h*1.65);g.lineTo(h*.102,h*.65);g.lineTo(r,h*.59);g.lineTo(r,0);g.fill();g.restore()
     for(let j=0;j<4;j++){
       const w=Math.min(h*.2,Math.abs(x)-3.1)*(1-j*.163),base=y+h*(.35+.165*j),a=rnd()*PI
       branches.push([x,base,z,w,h*.365,w,a])
       caps.push([x,base+.045*h,z,w*.91,h*.34,w*.91,a])
     }
   }
   batch(trees,wood,bark,band);batch(branches,bough,needles,band);batch(caps,bough,snow,band)
 }
 const flakeGeo=new T.BufferGeometry(),flakes=new Float32Array(Math.floor(2800*detail)*3)
 for(let i=0;i<flakes.length;i++)flakes[i]=(rnd()-.5)*28
 flakeGeo.setAttribute('position',new T.BufferAttribute(flakes,3))
 const fall=new T.Points(flakeGeo,new T.PointsMaterial({size:.039,color:0xf4f7ff,opacity:.76,transparent:true,depthWrite:false}))
 scene.add(fall)
 const last=world.camera.position.clone()
 function weather(t,dt){
   const eye=world.camera.position
   sky.position.copy(eye);fall.position.copy(eye)
   for(const [band,z] of bands)band.visible=Math.abs(z-eye.z)<57
   for(const o of obstacles)o.root.visible=!o.removed&&Math.abs(o.root.position.z-eye.z)<42
   const drift=1.38+.75*sin(t*.0012)
   const wrap=x=>x-28*Math.floor((x+14)/28)
   for(let i=0;i<flakes.length;i+=3){
     flakes[i]=wrap(flakes[i]+last.x-eye.x+dt*(drift+.45*sin(t*.002+i)))
     flakes[i+1]=wrap(flakes[i+1]+last.y-eye.y-dt*(1+i%7*.18))
     flakes[i+2]=wrap(flakes[i+2]+last.z-eye.z+dt*.39)
   }
   last.copy(eye);flakeGeo.attributes.position.needsUpdate=true
 }
 const trunk=(x,z)=>part(scene,new T.CylinderGeometry(.37,.56,11,20),bark,x,5.5,z)
 trunk(0,.6)
 hero.body.rotation.y=PI
 const cords=group(scene)
 for(let j=0;j<8;j++){
   const o=part(cords,new T.TorusGeometry(.558,.022,7,52),j%2?0x98653c:0x624122,0,.99+.038*j,.39)
   o.rotation.x=PI/2+.027*Math.sin(j);o.scale.x=.87
 }
 const blade=group(visitor.limbs[1].wrist,0,-.012,0)
 box(blade,0x442a24,0,0,.014,.046,.052,.23)
 const silver=new T.MeshStandardMaterial({color:0xe9faff,emissive:0x7795af,metalness:.51,roughness:.21})
 box(blade,silver,0,0,.427,.022,.099,.61)
 box(blade,flat(0xfaffff),0,-.05,.429,.024,.009,.61)
 box(blade,silver,0,.022,.742,.022,.064,.065).rotation.x=.61
 blade.rotation.x=.48
 const ice=new T.MeshStandardMaterial({color:0x496587,roughness:.23,metalness:.21})
 const obstacles=[]
 for(let i=0;i<34;i++){
   const type=i%3,x=[0,-1.65,1.65,-1.5,0,1.42,0][i%7]
   const root=group(scene,x,0,-13-i*7.6)
   if(type===1){
     part(root,new T.DodecahedronGeometry(1,0),ice,0,.36,0).scale.set(1.05,.39,.78)
     oval(root,snow,0,.69,0,.63,.13,.5)
   }else{
     part(root,new T.CylinderGeometry(.31,.31,2.68,16),bark,0,.31,0).rotation.z=PI/2
     oval(root,snow,0,.503,0,1.36,.128,.27)
     if(type===2)for(let k=-1;k<=1;k++)box(root,bark,k*.74,.57,0,.11,.44,.12).rotation.z=.68
   }
   groundCharacterToFloor(root,0)
   const bounds=new T.Box3().setFromObject(root)
   obstacles.push({root,width:(bounds.max.x-bounds.min.x)/2+.12,height:bounds.max.y})
 }
 function createSedan(){
   const car=group(scene),paint=new T.MeshStandardMaterial({color:0x14151d,metalness:.4,roughness:.36})
   const black=0x101219
   box(car,paint,0,.696,0,2.25,.71,4.42)
   box(car,paint,0,1.96,-.39,2.2,.14,2.96)
   box(car,snow,0,2.043,-.39,2.16,.05,2.89)
   box(car,black,0,.66,2.231,1.14,.36,.08)
   for(let i=0;i<5;i++)box(car,0x777981,0,.53+.067*i,2.28,1.13,.018,.03)
   for(const s of [-1,1]){
     for(const z of [-1.48,1.44]){
       part(car,new T.CylinderGeometry(.456,.456,.35,24),black,s*1.09,.46,z).rotation.z=PI/2
       part(car,new T.CylinderGeometry(.25,.25,.37,18),0x686973,s*1.09,.46,z).rotation.z=PI/2
     }
     for(const z of [-1.82,-.52,1.02])box(car,paint,s*1.036,1.44,z,.115,.98,.124)
     box(car,black,s*.55,1.34,-.57,.7,.78,.23)
     box(car,black,s*.55,1.74,-.57,.4,.27,.18)
     box(car,0x78859a,s*.81,.794,2.24,.435,.219,.06)

   }
   box(car,black,0,1.07,.932,2.07,.25,.41)
   part(car,new T.TorusGeometry(.19,.027,9,28),black,.55,1.29,.56).rotation.x=.39
   box(car,black,0,1.09,0,.28,.15,.72)
   return car
 }
 const sedan=createSedan()
 sedan.visible=false;sedan.position.set(2.18,0,5.52);sedan.rotation.y=PI
 const leather=new T.MeshStandardMaterial({color:0x17181d,roughness:.31,metalness:.16})
 const chief=student(scene,leather,0x221c1b,0xaf8165,'chief')
 chief.body.visible=false
 function warning(z){
   const tree=trunk(-2.7,z),c=document.createElement('canvas')
   tree.name='posterPine'
   c.width=1536;c.height=2048
   const g=c.getContext('2d')
   const paper=g.createLinearGradient(0,0,1500,2048)
   paper.addColorStop(0,'#b89f79');paper.addColorStop(.33,'#fff3d5');paper.addColorStop(1,'#cbb691')
   g.fillStyle=paper;g.fillRect(0,0,1536,2048)
   for(let i=0;i<64000;i++){
     g.fillStyle='rgba(70,37,15,'+rnd()*.18+')'
     g.fillRect(rnd()*1536,rnd()*2048,rnd()*6,3)
   }
   g.strokeStyle='#342622';g.lineWidth=7;g.strokeRect(42,42,1452,1964)
   g.lineWidth=2;g.strokeRect(56,56,1424,1936)
   g.textAlign='center';g.fillStyle='#211c1a';g.font='900 114px Arial'
   g.fillText('BU ADAMI RÜYANIZDA',768,218,1310);g.fillText('GÖRDÜNÜZ MÜ?',768,343)
   g.fillRect(428,402,680,847)
   g.drawImage(visitor.portrait,437,411,662,829)
   g.fillStyle='#731f17';g.font='900 84px Arial';g.fillText('ARANIYOR',768,1354)
   g.fillStyle='#221b19';g.font='bold 63px Arial'
   ;['Bu adam çok sayıda kaçırma olayı','nedeniyle aranmaktadır. Kurbanlarının','rüyalarında dolaştığı bildirilmiştir.','Onu görürseniz derhal güvenlik','birimlerine ihbar edin.'].forEach((line,i)=>g.fillText(line,768,1473+i*99,1318))
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
   const geo=new T.PlaneGeometry(.81,1.08,42,16),a=geo.attributes.position
   // Match the taper of the bark. Keep the printed area still under the nail.
   for(let i=0;i<a.count;i++){
     const x=a.getX(i),y=a.getY(i)
     a.setZ(i,.56-.19*(1.57+y)/11-.51*x*x+.005)
   }
   const page=part(scene,geo,new T.MeshBasicMaterial({map,toneMapped:false}),-2.7,1.57,z)
   page.name='warning'
   const rust=new T.MeshStandardMaterial({color:0x733b23,roughness:.8})
   part(scene,new T.CylinderGeometry(.006,.006,.07,12),rust,-2.7,2.06,z+.515).rotation.x=PI/2
   part(scene,new T.CylinderGeometry(.016,.017,.01,10),rust,-2.7,2.06,z+.549).rotation.x=PI/2
   return page
 }
 return {scene,hero,man,chief,blade,sedan,cords,obstacles,weather,warning}
}
