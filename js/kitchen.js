// Tek kabı raf, döner tabla, FPS katmanı ve çalışma masası arasında taşı.
function createKitchen({finishes,dorm,camera,hands,texture,emptySpot}){
 const T=THREE,V=T.Vector3,{part,group}=Cast
 const box=(...args)=>finishes.fit(Cast.box(...args))
 const fridge='mini_fridge',oven='microwave',{metal:steel,enamel:white,plastic:black}=finishes
 const targets=[]
 function register(parent,id){
   parent.traverse(o=>{if(o.isMesh){o.name=id;targets.push(o)}})
 }
 const cold=group(dorm,1.265,0,1.26)
 cold.rotation.y=Math.PI
 box(cold,finishes.trim,0,.5,.78,1.17,1,.08)
 for(const s of [-1,1])box(cold,finishes.trim,s*.555,.5,.37,.06,1,.74)
 for(const y of [.035,.38,.55,.965])box(cold,finishes.trim,0,y,.37,1.07,y===.55?.025:.07,.74)
 box(cold,steel,0,.208,.1,1.03,.27,.05)
 const doors=[-1,1].map(side=>{
   const hinge=group(cold,side*.58,0,-.035)
   box(hinge,finishes.trim,-side*.29,.5,0,.577,.99,.07)
   box(hinge,black,-side*.29,.895,-.039,.577,.015,.012)
   box(hinge,steel,-side*.523,.695,-.063,.035,.28,.056)
   if(side===1){
     const label=texture(256,80,g=>{
       g.fillStyle='#162331';g.fillRect(0,0,256,80)
       g.fillStyle='#8de7ef';g.font='bold 42px monospace';g.fillText('04 C',18,55)
       g.font='23px monospace';g.fillText('ECO',181,49)
     })
     const temp=part(hinge,new T.PlaneGeometry(.24,.075),new T.MeshBasicMaterial({map:label}),-.28,.82,-.038)
     temp.rotation.y=Math.PI
     for(let i=0;i<3;i++)box(hinge,steel,-.36+.08*i,.751,-.04,.055,.018,.012)
   }
   return hinge
 })
 function openDoors(f){doors[0].rotation.y=1.54*f;doors[1].rotation.y=-1.54*f}
 const fridgeLight=new T.PointLight(0xc7eeff,0,1.15);fridgeLight.position.set(0,.85,.06);cold.add(fridgeLight)
 register(cold,fridge)
 const unit=group(dorm,1.265,1,1.17)
 unit.rotation.y=Math.PI
 box(unit,steel,0,.24,.695,.97,.48,.07)
 for(const y of [.025,.455])box(unit,steel,0,y,.33,.97,.05,.66)
 box(unit,steel,-.46,.24,.33,.05,.38,.66)
 box(unit,black,.37,.24,.32,.23,.38,.695)
 const platter=part(unit,new T.CylinderGeometry(.215,.215,.018,48),white,-.09,.059,.24)
 const ovenDoor=group(unit,-.485,0,-.04)
 for(const y of [.054,.426])box(ovenDoor,black,.37,y,0,.74,.065,.045)
 for(const x of [.033,.707])box(ovenDoor,black,x,.24,0,.066,.33,.045)
 const glass=new T.MeshPhongMaterial({transparent:true,color:0x13263a,specular:0xc3d8f2,shininess:52,opacity:.35,depthWrite:false})
 box(ovenDoor,glass,.37,.24,0,.61,.31,.012)
 box(ovenDoor,white,.688,.24,-.05,.032,.29,.066)
 const clock=texture(256,92,()=>{})
 const display=part(unit,new T.PlaneGeometry(.204,.074),new T.MeshBasicMaterial({map:clock}),.368,.345,-.029)
 display.rotation.y=Math.PI
 for(const y of [.135,.23]){
   part(unit,new T.CylinderGeometry(.04,.04,.036,24),steel,.37,y,-.047).rotation.x=Math.PI/2
   box(unit,white,.37,y+.02,-.066,.007,.024,.004)
 }
 const bulb=new T.PointLight(0xffb02e,0,.92)
 bulb.position.set(.109,.394,.18);unit.add(bulb)
 register(unit,oven)
 let seconds=-1
 function digits(value){
   if(value===seconds)return
   seconds=value
   const g=clock.image.getContext('2d')
   g.fillStyle='#061919';g.fillRect(0,0,256,92)
   g.fillStyle='#86ffcb';g.font='bold 78px monospace';g.textAlign='center'
   g.fillText('00:0'+value,128,72);clock.needsUpdate=true
 }
 digits(0)
 const cup=group(dorm),shelf=cold.localToWorld(new V(0,.5625,.166)),plate=unit.localToWorld(new V(-.09,.068,.24))
 const label=texture(1024,256,(g,w,h)=>{
   g.fillStyle='#ac281d';g.fillRect(0,0,w,h)
   g.fillStyle='#e9a638'
   for(let i=0;i<w;i+=24)g.fillRect(i,14,14,8)
   g.fillRect(0,226,w,13);g.textAlign='center'
   for(const x of [0,512,1024]){
     g.fillStyle='#fff0be';g.font='italic bold 86px Impact, sans-serif';g.fillText('NOODLE',x,139)
     g.font='bold 28px Arial';g.fillText('•  A C I L I  •',x,190)
   }
 })
 const shell=new T.CylinderGeometry(.096,.072,.172,48,1,true);shell.translate(0,.086,0)
 part(cup,shell,new T.MeshStandardMaterial({map:label}),0,0,0)
 part(cup,shell,new T.MeshStandardMaterial({color:0xffeada,side:T.BackSide}),0,0,0)
 part(cup,new T.CylinderGeometry(.073,.073,.007,40),white,0,.0035,0)
 part(cup,new T.TorusGeometry(.096,.0045,8,48),0xfff1cf,0,.172,0).rotation.x=Math.PI/2
 const food=group(cup)
 part(food,new T.CylinderGeometry(.091,.091,.009,40),0xc9731d,0,.145,0)
 for(let j=0;j<11;j++){
   const points=[]
   for(let i=0;i<34;i++){
     const a=i*.42+j*2.3,r=.02+j*.005+.009*Math.cos(i*2.1)
     points.push(new V(Math.cos(a)*r,.153+.004*Math.sin(i*1.8+j),Math.sin(a)*r))
   }
   part(food,new T.TubeGeometry(new T.CatmullRomCurve3(points),55,.0027,5),j%2?0xffd773:0xe9ad42,0,0,0)
   box(food,j%3?0x54813b:0xb33117,.061*Math.cos(j*4),.161,.042*Math.sin(j*4),.012,.006,.008).rotation.y=j
 }
 const vapor=texture(64,64,g=>{
   const glow=g.createRadialGradient(32,32,0,32,32,32)
   glow.addColorStop(0,'#fff');glow.addColorStop(1,'#fff0');g.fillStyle=glow;g.fillRect(0,0,64,64)
 })
 const steam=Array.from({length:12},()=>{
   const puff=new T.Sprite(new T.SpriteMaterial({map:vapor,transparent:true,depthWrite:false}))
   cup.add(puff);puff.visible=false;return puff
 })
 function place(parent,position,layer){
   parent.add(cup);cup.position.copy(position);cup.rotation.set(0,0,0)
   cup.traverse(o=>o.layers.set(layer))
 }
 place(dorm,shelf,0)

 const hints={
   fridge:'Mini buzdolabını aç',opening:'Kapak açılıyor…',take:'Dolaptan noodle’ı al',
   taking:'Noodle alınıyor…',cold:'Noodle’ı mikrodalgada ısıt',loading:'Noodle yerleştiriliyor…',
   heating:'Isınmasını bekle',ready:'Sıcak noodle’ı al',unloading:'Sıcak noodle alınıyor…',
   hot:touchEnabled()?'E ile ye':'Sol Tık / E ile Ye',eating:'Yemek yeniyor…'
 }
 let stage='idle',start=0,pausedAt=null,complete,onStage
 const stable=()=>!['opening','taking','loading','unloading','eating'].includes(stage)
 function change(next){
   stage=next;start=performance.now();onStage?.(next)
   document.querySelector('#mealStep').textContent=hints[next]||''
 }
 function use(id,notice){
   if(!stable())return true
   if(stage==='idle'||stage==='done')return false
   if(stage==='hot'){
     change('eating');Sound.cue('eat');return true
   }
   if(id===fridge){
     if(stage==='fridge'){change('opening');Sound.cue('fridgeOpen')}
     else if(stage==='take')change('taking')
     else notice(hints[stage])
   }else if(id===oven){
     if(stage==='cold'){change('loading');Sound.cue('fridgeOpen')}
     else if(stage==='ready'){change('unloading');Sound.cue('fridgeOpen')}
     else notice(stage==='heating'?'Henüz hazır değil.':'Önce dolaptan noodle almalıyım.')
   }else if(id==='desk_study'&&stage!=='fridge')notice(hints[stage])
   else return false
   return true
 }
 function hint(id){
   if(!stable()||id===oven&&stage==='heating')return ''
   if(stage==='hot')return hints.hot
   if(id===fridge&&['fridge','take'].includes(stage)||id===oven&&['cold','ready'].includes(stage))return 'E - '+hints[stage]
   return null
 }
 function pause(value){
   if(value&&pausedAt===null)pausedAt=performance.now()
   if(!value&&pausedAt!==null){start+=performance.now()-pausedAt;pausedAt=null}
   if(stage==='heating')Sound.microwave(!value)
 }
 const grip=new V(.141,-.241,-.494),ease=T.MathUtils.smoothstep
 function transfer(from,p){
   if(cup.parent!==dorm)place(dorm,from,0)
   const end=camera.localToWorld(grip.clone())
   const mid=from.clone().lerp(end,.46)
   mid.z=Math.max(mid.z,1.52);mid.y+=.13
   cup.position.copy(from).lerp(mid,p).lerp(mid.lerp(end,p),p)
   cup.rotation.y=camera.rotation.y*p
 }
 function tick(t){
   if(pausedAt!==null||stage==='idle'||stage==='done')return
   const elapsed=Math.max(0,(t-start)/1000)
   if(stage==='opening'){
     const f=ease(elapsed,0,.64)
     openDoors(f);fridgeLight.intensity=.65*f
     if(f===1)change('take')
   }else if(stage==='taking'){
     if(cup.parent!==camera)transfer(shelf,ease(elapsed,0,.54))
     const f=1-ease(elapsed,.35,1)
     openDoors(f);fridgeLight.intensity=.65*f
     if(elapsed>=.54&&cup.parent!==camera)place(camera,grip,2)
     if(!f){Sound.cue('fridgeClose');change('cold')}
   }else if(stage==='loading'||stage==='unloading'){
     const loading=stage==='loading'
     ovenDoor.rotation.y=1.62*(ease(elapsed,0,.46)-ease(elapsed,1.06,1.54))
     const f=ease(elapsed,.46,1.06)
     if(f>0&&f<1)transfer(plate,loading?1-f:f)
     if(f===1&&loading)place(dorm,plate,0)
     if(f===1&&!loading&&cup.parent!==camera)place(camera,grip,2)
     if(elapsed>=1.54){
       Sound.cue('fridgeClose')
       if(loading){
         change('heating');bulb.intensity=1.5;digits(5);Sound.microwave(true)
       }else change('hot')
     }
   }else if(stage==='heating'){
     digits(Math.max(0,5-Math.floor(elapsed)))
     platter.rotation.y=cup.rotation.y=Math.min(5,elapsed)*2.16
     if(elapsed>=5){
       bulb.intensity=0;Sound.microwave(false);Sound.cue('ding');change('ready')
     }
   }else if(stage==='eating'&&elapsed>=2.8){
     food.visible=false
     place(dorm,emptySpot,0)
     cup.traverse(o=>{if(o.isMesh)o.name='desk_study'})
     change('done');complete()
   }
   const heat=stage==='hot'||stage==='unloading'?1:stage==='eating'?1-ease(elapsed,.3,2.6):0
   steam.forEach((p,i)=>{
     p.visible=heat>0
     if(!p.visible)return
     const f=(t*.00087+i/12)%1
     p.position.set(Math.sin(i*31+t*.003)*(.025+f*.035),.168+f*.204,.03*Math.cos(i*5))
     p.scale.set(.035+.048*f,.078+.06*f,1)
     p.material.opacity=.21*Math.sin(Math.PI*f)*heat
   })
 }
 function pose(t,gait){
   if(cup.parent!==camera)return
   if(pausedAt!==null)t=pausedAt
   const s=stage==='eating'?Math.max(0,(t-start)/1000):0
   const sip=ease(s,0,.62)*(1-ease(s,2.12,2.8))
   cup.position.copy(grip)
   cup.position.x+=gait*.009-sip*.141
   cup.position.y+=gait*.015+Math.sin(t*.002)*.004+sip*(.108+.008*Math.sin(s*14))
   cup.position.z+=sip*.215
   cup.rotation.set(.17+sip*.36,0,gait*.036)
   hands.arms[1](cup.position.clone().add(new V(.091,.065,.04)),.44,1.22,.81)
   if(sip)hands.arms[0](new V(-.236,-.225,-.398).lerp(cup.position.clone().add(new V(-.091,.065,.04)),sip),.44,-1.22,.81)
 }
 return {targets,pose,tick,use,hint,pause,stable,get stage(){return stage},
   begin(callback,progress){
     complete=callback;onStage=progress
     food.visible=true;place(dorm,shelf,0)
     cup.traverse(o=>{if(o.isMesh)o.name=fridge})
     change('fridge')
   }}
}
