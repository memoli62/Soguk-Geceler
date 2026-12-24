function createTournament(api,exit,showChat){
 const root=$('#tournament'),chat=document.createElement('div')
 chat.id='squad'
 chat.innerHTML='<div id="history"></div><div id="typing"></div><div id="replies"></div>'
 const history=chat.children[0],typing=chat.children[1],replies=chat.children[2]
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 const roster=[
   ['Abdullah','Selam ekip! Bu akşam Işık BKFK & Espor olarak Vadi Arenası Turnuvası düzenliyoruz.'],
   ['Mert','Yayın bende, ses kontrolünü de yaparım.'],
   ['Selin','Fikstürü hazırladım. Takımlara birazdan iletirim.'],
   ['Kaan','Oyun odalarını ben kurarım.'],
   ['Abdullah','Sana da turnuvayı gözetlemek kaldı. Sportmenlik dışı hareketler var mı diye bakıp raporu buraya atar mısın? Bu görevi yapabilir misin?']
 ]
 let stage='new',report='',elapsed=0,frame,last=0,next=0
 function button(parent,text,fn){
   const el=document.createElement('button')
   el.textContent=text;el.onclick=fn;parent.append(el);return el
 }
 function message(name,text){
   const row=document.createElement('div'),who=document.createElement('strong'),body=document.createElement('div')
   row.dataset.name=name;who.textContent=name;body.textContent=text
   row.append(who,body);history.append(row);history.scrollTop=history.scrollHeight
   if(chat.isConnected&&name!=='Sen')Sound.cue('chat')
 }
 async function say(name,text,ms=850){
   typing.textContent=name+' yazıyor…'
   await wait(ms);typing.textContent='';message(name,text)
 }
 async function intro(){
   stage='chat'
   for(const [name,text] of roster){
     await wait(235);await say(name,text,Math.min(1420,390+text.length*9))
   }
   for(const option of ['Kolay işmiş bro','Bu kadar mı?','Görüldü at']){
     button(replies,option,async()=>{
       if(stage!=='chat')return
       stage='responding';replies.replaceChildren()
       if(option==='Görüldü at'){
         const seen=document.createElement('small');seen.textContent='Görüldü ✓✓'
         history.lastChild.append(seen);history.scrollTop=history.scrollHeight
         await wait(1500)
         message('Abdullah','Görüldü attığına göre hallediyorsun sayıyorum, iyi çalışmalar')
       }else{
         message('Sen',option);await say('Abdullah','Bu kadar, iyi çalışmalar',620)
       }
       stage='ready'
       api.addTodo('watch','Vadi Arenası turnuvasını gözetle ve raporu gruba at')
       api.goal("Vadi Arenası'na gir ve turnuvayı gözetle")
     })
   }
   history.scrollTop=history.scrollHeight
 }
 function openChat(parent){
   parent.append(chat);api.unread(false)
   if(stage==='new')intro()
   history.scrollTop=history.scrollHeight
 }
 async function send(){
   if(stage!=='prepared')return
   stage='sent';replies.replaceChildren();message('Sen',report)
   await say('Abdullah','Eline sağlık, raporları not aldık.')
   stage='done';api.todo('watch');api.emit('reportSent','watch')
 }
 const players=['DenizTop','EfeJungle','KaanMid','ArdaADC','MinaSup','ErenTop','BoraJungle','CanMid','AlpADC','EceSup']
 // Saniye, alan, düşen, mesaj, sportmenlik dışı
 const events=[
   [4,1,5,'eline sağlık güzel gank'],
   [8,8,3,'helal olsun bu kill baya iyiydi'],
   [12,2,7,'wp kanka güzel pozisyon'],
   [16,5,0,'temiz oynadın'],
   [19,4,9,'iyi yakaladınız bizi'],
   [22,6,1,'iyi baskın, beklemiyordum'],
   [25,3,8,'helal, güzel kaçtın'],
   [28,7,2,'kanka monitörü açsaydın keşke',true],
   [31,0,5,'turnuvaya yanlışlıkla mı katıldınız?',true],
   [34,8,4,'bot lane internet kafeden bağlanıyo herhalde',true],
   [37,2,7,'sil oyunu bence ****',true],
   [39,6,3,'bilerek mi satıyosun ****',true],
   [41,4,9,'önce kendi skoruna bak kanka',true],
   [43,7,1,'harita süs değil ****',true],
   [45,3,8,'güzel savaştı iki taraf da'],
   [47,2,6,'gg, elinize sağlık']
 ]
 const marked=new Set(),scores=[0,0],colors=['#61c8ff','#ff737e']
 const clock=t=>{
   const seconds=Math.floor(240+1440*(.75*t/50+.25*(t/50)**2))
   return [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
 }
 const map=root.querySelector('canvas'),g=map.getContext('2d')
 const base=document.createElement('canvas');base.width=base.height=640
 const bg=base.getContext('2d')
 function line(c,points,color,w){
   c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
   c.lineCap='round';c.lineJoin='round';c.lineWidth=w;c.strokeStyle=color;c.stroke()
 }
 function dot(c,x,y,r,color){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 function terrain(){
   bg.fillStyle='#102b29';bg.fillRect(0,0,640,640)
   let seed=73
   const random=()=>((seed=seed*16807%2147483647)/2147483647)
   for(let i=0;i<3300;i++){
     const x=random()*640,y=random()*640,r=4+random()*10
     dot(bg,x,y+4,r,'#0a2420');dot(bg,x,y,r,i%2?'#1d4537':'#15382f')
     dot(bg,x-2,y-4,r*.6,'#28513d')
   }
   const river=[[0,103],[116,110],[175,231],[289,278],[354,367],[460,410],[535,535],[640,548]]
   for(const [w,c] of [[67,'#597870'],[56,'#245969'],[39,'#1b455c'],[2,'#38768a']])line(bg,river,c,w)
   const lanes=[[[58,582],[58,118],[118,58],[582,58]],[[58,582],[582,58]],[[58,582],[522,582],[582,522],[582,58]]]
   for(const path of lanes){
     line(bg,path,'#1a2b28',55);line(bg,path,'#82765a',41);line(bg,path,'#564f3e',34)
   }
   for(const a of [162,478]){
     dot(bg,a,a,37,'#182725');dot(bg,a,a,30,'#387583');dot(bg,a,a,22,'#132c36')
     line(bg,[[a-9,a],[a,a-13],[a+9,a],[a,a+13],[a-9,a]],'#b9d6be',3)
   }
   for(let side=0;side<2;side++){
     bg.save()
     if(side){bg.translate(640,640);bg.rotate(Math.PI)}
     const color=colors[side]
     for(const [x,y] of [[58,450],[58,290],[58,151],[190,582],[350,582],[487,582],[135,505],[220,420],[276,364]]){
       dot(bg,x,y,13,'#16212a');dot(bg,x,y,9,color);dot(bg,x,y,5,'#293443')
     }
     dot(bg,58,582,48,'#162434');dot(bg,58,582,35,color);dot(bg,58,582,31,'#203542')
     line(bg,[[58,564],[72,582],[58,600],[44,582],[58,564]],color,6);bg.restore()
   }
 }
 terrain()
 function position(i,t){
   const side=i<5?1:-1,k=i%5
   const wave=26*Math.sin(t*.63+k)
   let [x,y]=[[65,90+wave],[185+wave,233],[320-wave,320+wave],[548+wave,567],[520+wave,548]][k]
   if(k===1){
     const [tx,ty]=t<9?[72,98]:[535,541]
     const f=Math.max(0,1-Math.abs(t-(t<9?4:19))/4)
     x+=(tx-x)*f;y+=(ty-y)*f
   }
   x-=side*26;y+=side*23
   if(k===1&&t>=9){const b=Math.min(1,(t-9)/6)*Math.min(1,Math.abs(t-19)/4);x+=b*185;y+=b*163}
   const f=Math.min(1,Math.max(0,(t-22)/6))
   const a=t*.71+k*1.257+side*.28
   x+=(320+66*Math.cos(a)+wave-side*31-x)*f
   y+=(320+61*Math.sin(a)+side*25-y)*f
   return [x+6*Math.cos(t*2+i),y+6*Math.sin(t*2+i)]
 }
 function draw(t){
   g.drawImage(base,0,0)
   for(let i=0;i<10;i++){
     const [x,y]=position(i,t),color=colors[+(i>=5)]
     const down=events.some(([at,,victim])=>victim===i&&t>=at&&t<at+1.4)
     g.globalAlpha=down?.23:1
     dot(g,x,y,19,'#05121d');dot(g,x,y,16,color);dot(g,x,y,13,'#132133')
     g.fillStyle='white';g.textAlign='center';g.font='bold 16px Segoe UI';g.fillText(i%5+1,x,y+6);g.globalAlpha=1
   }
   for(const [at,k,v] of events){
     const d=t-at
     if(d<0||d>1.65)continue
     const [x,y]=position(v,at)
     g.globalAlpha=1-d/1.65;g.strokeStyle=colors[+(k>=5)];g.lineWidth=5
     g.beginPath();g.arc(x,y,20+d*39,0,Math.PI*2);g.stroke()
     for(const s of [-1,1])line(g,[[x-10,y-s*10],[x+10,y+s*10]],'#fff4bb',4)
     g.globalAlpha=1
   }
 }
 function kill(i){
   const [at,k,v,text]=events[i],side=+(k>=5)
   Sound.cue('kill');scores[side]++
   $('#score').textContent='Mavi '+scores[0]+' – '+scores[1]+' Kırmızı'
   const feed=$('#kills'),item=document.createElement('div')
   item.textContent=players[k]+' ⚔ '+players[v];item.style.color=colors[side]
   feed.prepend(item);if(feed.children.length>3)feed.lastChild.remove()
   const log=$('#gameLog'),row=document.createElement('div'),line=document.createElement('div')
   const name=document.createElement('strong')
   name.style.color=colors[side];name.textContent=clock(at)+'  ·  '+players[k]
   line.append(name,document.createElement('br'),text);row.append(line)
   const flag=button(row,'🚩 Raporla',()=>{
     if(stage!=='live'&&stage!=='ended')return
     if(marked.has(i))marked.delete(i);else marked.add(i)
     flag.classList.toggle('marked',marked.has(i));flag.textContent=marked.has(i)?'Raporlandı ✓':'🚩 Raporla'
     $('#count').textContent=marked.size;$('#warning').textContent='';Sound.cue('report')
   })
   const bottom=log.scrollTop+log.clientHeight>=log.scrollHeight-35
   log.append(row);if(bottom)log.scrollTop=log.scrollHeight
 }
 function loop(t){
   if(last)elapsed=Math.min(50,elapsed+(t-last)/1000)
   last=t
   while(next<events.length&&events[next][0]<=elapsed)kill(next++)
   draw(elapsed);$('#gameTime').textContent=clock(elapsed)
   if(elapsed<50)frame=requestAnimationFrame(loop)
   else{stage='ended';$('#endMatch').hidden=false}
 }
 $('#startMatch').onclick=()=>{
   if(stage!=='ready')return
   stage='live';$('#matchIntro').hidden=true;$('#matchLive').hidden=false;loop(performance.now())
 }
 $('#prepare').onclick=()=>{
   if(stage!=='ended')return
   if([...marked].filter(i=>events[i][4]).length<2){
     $('#warning').textContent='Sıkıntılı mesajları raporlamayı unutma. En az iki uygunsuz mesaj seç.'
     return
   }
   const counts=new Map()
   for(const i of marked){
     const name=players[events[i][1]]
     counts.set(name,(counts.get(name)||0)+1)
   }
   report='Turnuva Gözetmen Raporu\n'+counts.size+' oyuncu · '+marked.size+' mesaj\n'+[...counts].map(([name,n])=>name+' — '+n+' mesaj').join('\n')
   $('#summary').textContent=report
   stage='prepared';$('#matchLive').hidden=true;$('#reportCard').hidden=false
   api.goal('Raporu Işık BKFK ve Espor Kadro grubuna gönder')
   button(replies,'Turnuva Raporunu Gönder',send)
   tracker()
 }
 $('#goGroup').onclick=()=>{exit();showChat()}
 $('#quitMatch').onclick=exit
 function open(){
   root.hidden=false;tracker()
   const locked=['new','chat','responding'].includes(stage)
   $('#startMatch').disabled=locked
   $('#waiting').hidden=!locked
   if(stage==='live')loop(performance.now())
 }
 function hide(){cancelAnimationFrame(frame);last=0;root.hidden=true}
 return {open,hide,openChat,message,get auto(){return ['new','chat','responding','prepared'].includes(stage)}}
}
