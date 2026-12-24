let touchOverride=null
function touchEnabled(){
 if(touchOverride!==null)return touchOverride
 const coarse=matchMedia('(pointer:coarse)').matches&&matchMedia('(hover:none)').matches
 const mobileUA=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||'')
 return coarse||mobileUA
}
function createTouchControls(world,ending){
 const pad=$('#touchPad'),stick=$('#stick'),nub=stick.querySelector('i')
 const touches=new Map(),guide=[...document.querySelectorAll('#guide kbd')]
 const labels=guide.map(e=>e.textContent),normalRun=$('#chase div').textContent
 let active=false,state='',stickRect
 function key(code,held){
   if(state==='race')ending.input(code,held)
   else if(held)world.keys.add(code)
   else world.keys.delete(code)
 }
 function moveStick(e){
   const {x,y,width}=stickRect,r=width/2
   let dx=(e.clientX-x-r)/r,dy=(e.clientY-y-r)/r
   const scale=Math.max(1,Math.hypot(dx,dy));dx/=scale;dy/=scale
   nub.style.transform='translate('+dx*r*.63+'px,'+dy*r*.63+'px)'
   key('KeyA',dx<-.29);key('KeyD',dx>.29)
   key('KeyW',dy<-.29);key('KeyS',dy>.29)
 }
 function release(id){
   const p=touches.get(id)
   if(!p)return
   touches.delete(id)
   if(p.node===stick){
     nub.style.transform=''
     for(const code of ['KeyA','KeyD','KeyW','KeyS'])key(code,false)
   }
   if(p.node.id==='runPad')key('ShiftRight',false)
   if(p.node.id==='jumpPad')key('Space',false)
   p.node.classList.remove('pressed')
 }
 function reset(){for(const id of touches.keys())release(id)}
 function sync(){
   const next=active?(ending.phase==='run'?'race':mode==='play'&&!card?'walk':''):''
   if(next===state)return
   reset();state=next;pad.hidden=!state;pad.classList.toggle('racing',state==='race')
 }
 function layout(){
   reset();active=touchEnabled()
   document.body.classList.toggle('mobile',active)
   if(active&&document.pointerLockElement)document.exitPointerLock()
   guide.forEach((e,i)=>e.textContent=active?['Sol çubuk','Sağda sürükle','E düğmesi','Ⅱ / Kalk'][i]:labels[i])
   $('#chase div').textContent=active?'Çubukla yön ver · KOŞ’a basılı tut · ZIPLA':normalRun
   $('#skip').textContent=active?'Atla ▶':'[ESC / Space - Atla]'
   $('#dialogue .speech span').textContent=active?'DOKUN ▶':'SOL TIK ▶'
   sync()
 }
 pad.addEventListener('pointerdown',e=>{
   const node=e.target.closest('#lookPad,#stick,button')
   if(!node||!state||[...touches.values()].some(t=>t.node===node))return
   e.preventDefault();node.setPointerCapture(e.pointerId)
   touches.set(e.pointerId,{node,x:e.clientX,y:e.clientY});node.classList.add('pressed')
   if(node===stick){stickRect=node.getBoundingClientRect();moveStick(e)}
   if(node.id==='runPad')key('ShiftRight',true)
   if(node.id==='jumpPad')key('Space',true)
 })
 pad.addEventListener('pointermove',e=>{
   const p=touches.get(e.pointerId)
   if(!p)return
   if(p.node===stick)moveStick(e)
   if(p.node.id==='lookPad'&&world.kitchen.stable()){
     const speed=+$('#speed').value*.00014
     world.look((e.clientX-p.x)*speed,(e.clientY-p.y)*speed)
     p.x=e.clientX;p.y=e.clientY
   }
 })
 pad.addEventListener('pointerup',e=>{
   const id=touches.get(e.pointerId)?.node.id
   release(e.pointerId)
   if(state!=='walk'||mode!=='play'||card)return
   if(id==='usePad')interact()
   if(id==='pausePad')pause()
 })
 for(const type of ['lostpointercapture','pointercancel'])pad.addEventListener(type,e=>release(e.pointerId))
 // İkinci parmak başka bir eylemdeyken çubuğun durumu korunur.
 pad.oncontextmenu=e=>e.preventDefault()
 addEventListener('blur',reset);addEventListener('resize',layout)
 addEventListener('keydown',e=>{
   if(active&&['KeyW','KeyA','KeyS','KeyD'].includes(e.code)){touchOverride=false;layout()}
 })
 document.addEventListener('visibilitychange',reset)
 layout();return {sync}
}
