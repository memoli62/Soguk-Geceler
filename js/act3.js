function createPosterQuest(world,api){
 const todo="SKS'den FRP afişlerini bastır ve as"
 const steps=[
   ['shower_cabin','Duş al ve hazırlan','Duş Al ve Giyin'],
   ['dorm_door',"Yurttan çık ve SKS'ye git","SKS'ye git"],
   ['sks_door','Koridordaki SKS kapısından içeri gir',"SKS'ye gir"],
   ['npc_ufuk','Ufuk Bey ile konuş','Ufuk Bey ile konuş'],
   ['sks_printer','Yazıcıdan afişleri bastır','Afişleri bastır'],
   ['sks_printer','Basılan afişleri yazıcıdan al','Afişleri al'],
   ['npc_ufuk',"Ufuk Bey’e duyuru mailini at (Ufuk Bey'le etkileşime geç)",'Duyuru mailini at'],
   ['sks_exit',"SKS'den çık ve afişleri as (0/3)",'Koridora çık'],
   ['poster_spot_corridor','Koridor panosuna afişi as (0/3)','Afişi As'],
   ['classroom_door','Sınıfa gir ve afişi as (1/3)','Sınıfa gir'],
   ['poster_spot_classroom','Sınıfa gir ve afişi as (1/3)','Afişi As'],
   ['classroom_exit','Sınıftan çık (2/3)','Koridora çık'],
   ['corridor_exit_doors','İkili cam kapıdan çıkıp yurda dön (2/3)','Yurda dön'],
   ['poster_spot_dorm_door','Yurdun kapısına afişi as (2/3)','Afişi As'],
   ['dorm_door','Yurt odasına gir (3/3)','Odaya gir']
 ]
 const destinations={1:'hall',2:'office',7:'board',9:'class',11:'exit',12:'outside',14:'home'}
 const ufuk=text=>({name:'Ufuk Bey',portrait:'assets/ufuk.svg',text})
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 let stage=-1,campus
 function advance(){
   stage++
   if(stage===steps.length)api.emit('postersHung','frp')
   else api.goal(steps[stage][1])
   setMode('play')
 }
 async function start(){
   await api.morning.friday()
   world.showerParts.forEach(m=>m.name='shower_cabin')
   api.addTodo('frp',todo);advance()
 }
 async function enter(place){
   setMode('film');await api.morning.lids(false,490)
   campus??=world.initCampus(world)
   campus.visit(place);if(place==="home")campus.leaveRoll();await wait(230)
   await api.morning.lids(true,590)
 }
 async function act(id){
   if(stage===0){
     if(!world.bathroom.inside){notice('Önce banyoya gir.');return}
     await api.morning.washAndDress()
   }else if(destinations[stage])await enter(destinations[stage])
   else if(stage===3){
     await api.dialogue([{text:'Hocam selam, biz afişleri bastırmaya geldik ve ayrıca duyuru maili atmanızı istiyoruz.'},
       ufuk('Selam, tamam afişleri şu yazıcıdan bastırabilirsiniz. Duyuru mailini de bana mail olarak at.')])
   }else if(stage===4){
     setMode('printing');Sound.cue('printer')
     const stack=campus.stack
     stack.visible=true
     await api.morning.animate(2500,u=>{stack.position.z=.12+.42*u;stack.scale.y=.3+.7*u})
   }else if(stage===5){
     Sound.cue('paper');campus.stack.visible=false;campus.carry(4)
   }else if(stage===6){
     await api.morning.sendPoster()
     await api.dialogue([ufuk('Bu kadar mı?'),{text:'Evet hocam. Maili ne zaman atarsınız?'},ufuk('Bugün yarın atarım.')])
     lock()
   }else{
     Sound.cue('paper');Sound.cue('tape')
     campus.place(id,{8:3,10:2,13:1}[stage])
   }
   advance()
 }
 function interact(id){
   if(!steps[stage])return false
   if(id===steps[stage][0]){world.reach();act(id);return true}
   if(steps.some(([key])=>key===id)){notice(steps[stage][1]);return true}
   return false
 }
 function hint(id){
   if(!steps[stage])return
   if(id===steps[stage][0])return 'E - '+steps[stage][2]
   if(steps.some(([key])=>key===id))return ''
 }
 return {start,interact,hint}
}