// Aynı doğrusal doku albedo, yükseklik ve mikro pürüz için paylaşılır.
function createFinishes(renderer){
 const T=THREE,aniso=renderer.capabilities.getMaxAnisotropy(),maps=new Map()
 // Dosya kökeninde manifest veya JPG engellenirse hazır CanvasTexture görünür kalır.
 const sets=new Map(),loader=new T.TextureLoader()
 const catalog=location.protocol==="file:"||document.documentElement.hasAttribute("data-procedural")?Promise.resolve(null):fetch('assets/textures/cc0/manifest.json')
   .then(r=>{if(!r.ok)throw Error(r.status);return r.json()})
   .then(rows=>new Map(rows.map(row=>[row.name,row.maps])))
   .catch(()=>null)
 function loadSet(name){
   if(!sets.has(name))sets.set(name,catalog.then(async index=>{
     if(!index)return null
     const paths=index.get(name)
     const keys=['map','normalMap','roughnessMap']
     if(paths.metalnessMap)keys.push('metalnessMap')
     const entries=await Promise.all(keys.map(async key=>{
       const tex=await loader.loadAsync(paths[key])
       tex.colorSpace=key==='map'?T.SRGBColorSpace:T.NoColorSpace
       tex.wrapS=tex.wrapT=T.RepeatWrapping
       // Ortak haritalarda tekrar sayısı, fit ile metreye çevrilen UV'den gelir.
       tex.repeat.set(1,name==='bark_tree'?3.6:1)
       tex.anisotropy=aniso
       return [key,tex]
     }))
     return Object.fromEntries(entries)
   }).catch(()=>{console.warn('Prosedürel doku kullanılıyor',name);return null}))
   return sets.get(name)
 }
 function createCC0Material(name,m,tint,relief=.65){
   m.userData.cc0=name
   loadSet(name).then(bundle=>{
     if(!bundle)return
     Object.assign(m,bundle)
     m.bumpMap=null
     if(tint!==undefined)m.color.set(tint)
     m.normalScale.setScalar(relief)
     m.roughness=.94
     m.needsUpdate=true
   })
   return m
 }
 let seed=8431
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function pattern(kind){
   if(maps.has(kind))return maps.get(kind)
   const c=document.createElement('canvas'),n=c.width=c.height=kind==='steel'?512:1024
   const g=c.getContext('2d'),data=g.createImageData(n,n),d=data.data
   const tau=Math.PI*2,s=Math.sin,cos=Math.cos
   for(let y=0;y<n;y++){
     const v=y*tau/n,row=y>>7,brush=rnd()*23
     for(let x=0;x<n;x++){
       const u=x*tau/n,grain=rnd()-.5
       let a=205+grain*23
       switch(kind){
         case 'oak':case 'floor':{
           const floor=kind==='floor',offset=floor?row*137:0
           const warp=v+.025*s(3*u+2*s(v))+.012*cos(7*u+4*v)+.006*s(18*u+5*v)
           const band=warp*68+3*s(14*warp+u)
           a=203+13*s(band)+6*s(3*band)+10*cos(13*warp)+grain*18
           if(floor){
             const joint=(x+offset)%512
             a+=17*s(row*41+Math.floor((x+offset)/512)*3)
             if(y%128<2||joint<2)a=63+grain*22
             else if(y%128===2||joint===2)a=245
           }
           break
         }
         case 'tile':{
           const edge=Math.min(x%256,y%256)
           a=edge<4?97+grain*30:edge<6?244:209+grain*8+4*s(8*u+3*cos(4*v)+v)+4*cos((x>>8)*9+(y>>8))
           break
         }
         case 'cloth':{
           const fold=s(7*v+3*s(2*u)+.9*cos(8*u+4*v))
           a=194+grain*20+15*s(256*u)*cos(256*v)+9*cos(256*v)+13*fold-39*Math.pow(.5+.5*fold,9)*(1+cos(3*u))*.5
           break
         }
         case 'steel':a=195+brush+grain*12+6*cos(2*u);break
         case 'road':a=185+grain*100+13*s(u*4+cos(v*3));break
         default:a+=4*s(8*u+cos(5*v))+3*cos(18*v+2*u)
       }
       const i=4*(y*n+x)
       d[i]=d[i+1]=d[i+2]=a;d[i+3]=255
     }
   }
   g.putImageData(data,0,0)
   const map=new T.CanvasTexture(c)
   map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=aniso
   maps.set(kind,map);return map
 }
 function finish(kind,color,roughness,bumpScale,metalness=0,size=0,vertical=false){
   const map=pattern(kind)
   const m=new T.MeshStandardMaterial({map,bumpMap:map,roughnessMap:map,bumpScale,
     color:new T.Color(color).multiplyScalar(1.26),roughness,metalness})
   m.userData={size,vertical,kind}
   return m
 }
 // UV ölçeğini metre cinsinden koru. Dar kesitlerde de derzler kare kalır.
 function fit(o){
   const m=o.material,{size,vertical,kind}=m.userData
   if(!kind)return o
   const geo=o.geometry,{position:p,normal,uv}=geo.attributes
   if(geo.type==='BoxGeometry'&&size){
     for(let i=0;i<p.count;i++){
       const top=Math.abs(normal.getY(i))>.5
       const u=normal.getX(i)?p.getZ(i)+o.position.z:p.getX(i)+o.position.x
       const v=top?p.getZ(i)+o.position.z:p.getY(i)+o.position.y
       uv.setXY(i,(vertical?v:u)/size,(vertical?u:v)/size)
     }
   }
   if(geo.type==='CylinderGeometry'&&size){
     const {radiusTop,radiusBottom,height}=geo.parameters
     const width=Math.PI*(radiusTop+radiusBottom)
     for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*width/size,uv.getY(i)*height/size)
   }
   o.receiveShadow=true
   o.castShadow=['oak','cloth','steel'].includes(kind)
   return o
 }

 const wall=color=>createCC0Material('plaster_wall',finish('paint',color,1,.0017,0,1.65),undefined,.45)
 const tile=(color,name='bathroom_tiles')=>createCC0Material(name,finish('tile',color,.43,.007,0,1.72),0xf2f8ff)
 const cloth=color=>createCC0Material('fabric_bed',finish('cloth',color,1,.004,0,.82),undefined,.52)
 const steel=(color,metalness)=>createCC0Material('metal_brushed',finish('steel',color,.46,.001,metalness,.8),0xf2f6ff,.35)
 const concrete=color=>createCC0Material('concrete_ceiling',finish('paint',color,1,.002,0,2.6),undefined,.48)
 return {fit,aniso,wall,tile,cloth,concrete,
   wood:createCC0Material('furniture_wood_light',finish('oak',0xa47651,.69,.002,0,1.72),0xffead4),
   cabinet:createCC0Material('furniture_wood_light',finish('oak',0x895d42,.73,.002,0,1.9,true),0xe5c7ab),
   walnut:createCC0Material('furniture_wood_dark',finish('oak',0x64422d,.7,.002,0,1.9,true),0xbca28b),
   marble:createCC0Material('counter_marble',finish('paint',0xd7d7cf,.45,.001,0,1.6),0xffffff,.36),
   parquet:createCC0Material('wood_floor',finish('floor',0x926f56,.62,.005,0,2.7),0xffeddb),
   asphalt:createCC0Material('asphalt_road',finish('road',0x393e47,1,.006,0,3),0x999da6),
   soil:createCC0Material('ground_forest',finish('road',0x192c25,1,.008,0,4),0x829d8e),
   bark:createCC0Material('bark_tree',finish('oak',0xbfa794,1,.004),0xffffff),
   metal:steel(0x828b94,.48),trim:steel(0xcad2db,.32),
   enamel:finish('paint',0xe5e5dd,.48,.0005,.12,1),
   plastic:finish('paint',0x171c25,.76,.0007,0,.65)}
}
