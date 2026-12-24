function createDesktop(api){
 const pc=document.querySelector('#pc'),win=pc.querySelector('article'),content=pc.querySelector('#content')
 const client=$('#client'),valley=createValley($('#valley')),queue=$('#queue'),eyes=$('#eyes')
 let match=null,busy=false,tournament=null,review=null
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 function exitClient(){
   if(busy||review?.busy)return
   valley.hide();tournament?.hide();$('#lobby').hidden=true;client.hidden=true;tracker();close()
 }
 function lobby(){
   if(api.project.busy||review?.busy)return
   close();active='vadi';client.hidden=false;tracker()
   if(tournament){$('#lobby').hidden=true;tournament.open()}
   else{valley.lobby();$('#lobby').hidden=false;$('#search').disabled=!match}
   api.emit('app','vadi')
 }
 $('#quitClient').onclick=exitClient
 function eyelids(open){
   eyes.hidden=false
   return new Promise(resolve=>{
     const start=performance.now()
     function animate(t){
       const x=Math.min(1,Math.max(0,(t-start)/460))
       const f=(1-Math.cos(x*Math.PI))/2
       eyes.style.setProperty('--lift',100*(open?f:1-f)+'%')
       if(x<1)requestAnimationFrame(animate)
       else{eyes.hidden=open;resolve()}
     }
     requestAnimationFrame(animate)
   })
 }
 async function clip(){
   valley.draw(0)
   await eyelids(true)
   await valley.play()
   await eyelids(false)
 }
 $('#search').onclick=async()=>{
   if(!match||busy)return
   busy=true;Sound.start();Sound.cue('search')
   queue.hidden=false;queue.classList.remove('found')
   queue.querySelector('strong').textContent='Karşılaşma Aranıyor'
   const timer=queue.querySelector('time')
   for(let i=0;i<2;i++){timer.textContent='0:0'+i;await wait(1000)}
   Sound.cue('found');queue.classList.add('found')
   queue.querySelector('strong').textContent='Karşılaşma Bulundu';timer.textContent='◆'
   await wait(980);await eyelids(false)
   queue.hidden=true;$('#lobby').hidden=true
   await clip()
   $('#defeat').hidden=false;Sound.cue('defeat')
   await eyelids(true);await wait(550)
   const current=match
   await api.dialogue(current.lines)
   match=null;busy=false;$('#defeat').hidden=true
   exitClient()
   api.emit('dialogueEnd',current.id)
 }
 const apps={
   vadi:['Vadi Arenası',''],
   bkfk:['BKFK Yönetim','M2 4Q7 2 12 6Q17 2 22 4V20Q17 18 12 22Q7 18 2 20ZM12 6V22'],
   espor:['Espor Kulübü','M7 6H17Q21 6 22 17Q22 22 16 16H8Q2 22 2 17Q3 6 7 6ZM5 11H11M8 8V14M15 12H17M18 10H20'],
   mail:['Mesajlar / E-Posta','M2 5H22V19H2ZM2 6L12 14L22 6'],
   notes:['Notlar / Görevler','M4 2H20V17L15 22H4ZM15 22V17H20M8 8H16M8 12H16']
 }
 let active=null
 function draw(){
   const [title,,body]=apps[active];win.hidden=false;win.scrollTop=0;win.querySelector('strong').textContent=title
   win.classList.toggle('groupChat',active==='mail'&&!api.project.active&&!!(tournament||review))
   win.classList.toggle('reviewWindow',active==='bkfk'&&!!review)
   content.replaceChildren()
   if(typeof body==='function')body(content,api)
   else content.textContent=body||''
 }
 function close(){
   if(api.project?.busy)return
   if(review?.busy)return
   if(active==='bkfk')review?.hide()
   const old=active;active=null;win.hidden=true;content.replaceChildren()
   if(old)api.emit('closeApp',old)
 }
 for(const [id,[name,path]] of Object.entries(apps)){
   const b=document.createElement('button')
   if(id==='mail'||id==='bkfk')b.id=id
   b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'+name
   if(id==='vadi'){
     b.id='vadi'
     b.innerHTML='<span>V</span>Vadi Arenası'
     b.onclick=lobby
   }else b.onclick=()=>{
     if(api.project.busy||review?.busy||active===id)return
     close();active=id;draw();api.emit('app',id)
   }
   pc.querySelector('#apps').append(b)
 }
 win.querySelector('button').onclick=close
 let fixedTime=''
 function clock(){pc.querySelector('time').textContent=fixedTime||new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'})}
 setInterval(clock,10000)
 function squadLayout(){
   if(pc.classList.contains('kadro'))return
   pc.classList.add('kadro')
   apps.mail[0]='Işık BKFK ve Espor Kadro'
   $('#mail').lastChild.textContent='Kadro sohbeti'
   const resizeLists=()=>{
     if(!$('#tracker').hidden)document.documentElement.style.setProperty('--top',Math.ceil($('#tracker').offsetHeight+innerHeight*.03+16)+'px')
   }
   new ResizeObserver(resizeLists).observe($('#tracker'));addEventListener('resize',resizeLists);resizeLists()
 }
 return {projectApps(entries){
     squadLayout()
     pc.classList.add('projectPC')
     const icons=pc.querySelector('#apps')
     const previous=Array.from(icons.children).filter(icon=>icon.id!=='mail')
     icons.replaceChildren()
     for(const [id,title,path,render] of entries){
       apps[id]=[title,path,p=>render(p,id)]
       const button=document.createElement('button')
       button.id=id
       button.innerHTML='<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'+title
       button.onclick=()=>{
         if(api.project.busy||mode!=='pc')return
         close();active=id;draw();Sound.cue('click')
       }
       icons.append(button)
     }
     icons.append(...previous)
   },setClock(time){fixedTime=time;clock()},busy:()=>api.project.busy||busy||!!review?.busy,inClient:()=>!client.hidden,exitClient,
   tournament(){
     squadLayout()
     tournament=createTournament(api,exitClient,()=>$('#mail').click())
     apps.mail[2]=tournament.openChat
   },
   applications(){
     squadLayout()
     fixedTime=''
     review=createApplications(api)
     const message="Kanka yarınki BKFK FRP & Bilim Kurgu Gecesi için son 8 başvuru formu düştü. Trolleri eleyip düzgün olanları onaylar mısın? BKFK Yönetim paneline attım."
     tournament?.message('Abdullah',message)
     apps.mail[2]=parent=>{
       if(tournament)tournament.openChat(parent)
       else{
         parent.innerHTML='<div id="squad"><div id="history"><div data-name="Abdullah"><strong>Abdullah</strong><div></div></div></div></div>'
         parent.querySelector('[data-name] div').textContent=message
       }
       review.read()
     }
     apps.bkfk[2]=review.open
   },
   setMatch(config){match=config},
   open(){clock();pc.hidden=false;if(api.project.active)api.project.open();else if(review?review.unread:tournament?.auto)$('#mail').click()},hide(){pc.hidden=true;close();api.project.leave();api.emit('leavePC','pc_monitor')},
   setApp(id,value){apps[id][2]=value;if(active===id)draw()}}
}
