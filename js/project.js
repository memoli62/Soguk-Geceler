function createProject(world,api){
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 const group='Işık BKFK ve Espor Kadro'
 const goals={
   project:['pc_monitor','Bilgisayara otur ve Web-Tasarım final projesini hazırla','Bilgisayara otur'],
   meal:['','Dolaptan noodle al'],
   basket:['dorm_laundry_basket','Odadaki dolu kirli çamaşır sepetini al','Kirli sepeti al'],
   roll:['desk_rolled_poster','Masadaki son rulo afişi al','Son afişi al'],
   down:['dorm_door','Oda kapısından çıkıp çamaşırhaneye in','Çamaşırhaneye in'],
   load:['washing_machine','Çamaşırları çamaşır makinesine koy ve çalıştır','Çamaşırları koy ve çalıştır'],
   hang:['poster_spot_laundry','Son afişi çamaşırhane duvarına as','Afişi as'],
   up:['laundry_exit','Çamaşırlar yıkanırken yukarı odana çık','Odana dön'],
   inbox:['pc_monitor','Bilgisayara otur ve gelen mail bildirimine bak','Mail bildirimine bak'],
   back:['dorm_door','Bilgisayardan kalk ve çamaşırhaneye geri in','Çamaşırhaneye geri in']
 }
 const prompts=[
   'Öğrencinin yurda dönüşünü, turnuva görevini ve gece kapıya gelen tuhaf adamı birinci şahıs bakışından anlat.',
   'Alarmdan okul koridoruna ve yurt banyosuna kadar gerilimi artır. Öğrencinin seçimlerini koru.',
   'Cuma sabahı SKS’de afişleri bastır, panolara as ve öğrencinin web tasarım final projesini oyun içine yerleştir.'
 ]
 const reactions=[
   ['ÖĞRENCİ','Arkadaşlar maili gördünüz mü, maili yine yanlış atmış çıldırıcam'],
   ['Abdullah','YOK ARTIK ya yine mi afişi eklememiş 💀'],
   ['Selin','Bi de maili geri çekmeye çalışmış herkes gördü zaten haha'],
   ['Mert','Klasik SKS ya, iyi ki afişleri koridorlara astık']
 ]
 let step='',round=1,draft='',clipboard='',mailStage=0,shot='',sent=0,busy=false
 function go(next){step=next;api.goal(goals[next][1])}
 function start(){
   world.hamper.fill(2)
   desktop.setClock('12:05')
   api.addTodo('web','Web-Tasarım final projesini hazırla')
   api.addTodo('wash','Çamaşırları yıka ve son afişi as')
   desktop.projectApps([
     ['storyBot','SenaryoBot','M2 20Q7 20 9 8Q12 -3 15 8Q17 20 22 20M8 15L12 11L16 15',editor],
     ['codeDesk','KodUstası AI','M8 6L2 12L8 18M16 6L22 12L16 18M14 3L10 21',editor],
     ['mail','Mail (E-Posta)','M2 5H22V19H2ZM2 6L12 14L22 6',mail],
     ['clubGroup',group,'M3 4H21V17H13L6 22V17H3ZM7 9H17M7 13H13',chat]
   ])
   go('project')
 }
 function pcGoal(){
   if(step==='project'){
     if(round===4)return 'Bilgisayardan kalk ve yemek molası ver'
     if(clipboard)return "KodUstası AI’ı aç ve Yapıştır ve Gönder'e tıkla"
     if(draft)return "Promptu kopyala ve KodUstası AI’a gönder"
     return round===1?'SenaryoBot\'u aç ve "Act 1 senaryosunu yaz" seçeneğine tıkla':
       'SenaryoBot\'tan "Act '+round+' senaryosunu yaz" promptunu kopyalayıp KodUstası AI’a gönder'
   }
   return ["Mail uygulamasını aç ve Ufuk Bey'in duyuru mailini incele",'Yeni gelen ikinci maili aç','Mailin ekran görüntüsünü al',group+' grubuna ekran görüntüsünü at'][mailStage]
 }
 function open(){if(step==='project'||step==='inbox')api.goal(pcGoal())}
 function leave(){
   if(step==='project'&&round===4){
     go('meal')
     world.kitchen.begin(()=>go('basket'),stage=>{
       if(stage==='cold')api.goal("Noodle'ı mikrodalgada ısıt")
       if(stage==='ready')api.goal("Sıcak noodle'ı al ve ye")
     })
   }else if(step==='back')api.goal('Çamaşırhaneye geri in')
   else if(goals[step])api.goal(goals[step][1])
 }
 function button(parent,label,id,fn){
   const el=document.createElement('button')
   el.id=id;el.textContent=label
   el.onclick=()=>{if(!busy&&mode==='pc'){Sound.cue('click');fn()}}
   parent.append(el)
 }
 function editor(p,app){
   const codeDesk=app==='codeDesk'
   p.innerHTML='<small>SOĞUK GECELER　/　WEB TASARIM　 •　 '+(Math.min(3,round-1))+' / 3</small><h2>'+(round>3?'Final projesi hazır':'Act '+round+' · '+(codeDesk?'Kod çalışma alanı':'Senaryo taslağı'))+'</h2>'
   if(round>3)return
   p.innerHTML+='<div class="segments">'+[1,2,3].map(n=>'<i class="'+(n<round?'saved':n===round?'current':'')+'"></i>').join('')+'</div>'
   const prompt=codeDesk?clipboard:draft
   if(prompt)p.innerHTML+='<blockquote>'+prompt+'</blockquote>'
   if(codeDesk){
     if(!clipboard)button(p,'SenaryoBot’a geç','toDraft',()=>$('#storyBot').click())
     else button(p,'Yapıştır ve Gönder','pastePrompt',async()=>{
       busy=true
       api.goal('Act '+round+' kodu hazırlanıyor…')
       p.innerHTML='<small>KODUSTASI AI　 •　 ACT '+round+'</small><pre></pre>'
       for(const line of ['// '+clipboard,'const scene = loadAct('+round+')','await scene.enter()','✓ Act '+round+' kaydedildi']){
         p.querySelector('pre').textContent+=line+'\n';await wait(340)
       }
       await api.morning.lids(false,460)
       round++;draft=clipboard=''
       world.daylight([0,0,.7,.44,.13][round])
       desktop.setClock(['','','13:21','15:48','17:36'][round])
       editor(p,app);open()
       await wait(340);await api.morning.lids(true,540)
       if(round===4){
         api.todo('web')
         await api.dialogue([{text:'Biraz yemek molası vereyim, fena acıktım.'}])
       }
       busy=false
       if(round<4)$('#storyBot').click()
     })
   }else if(!draft)button(p,'Act '+round+' senaryosunu yaz','writeAct',()=>{draft=prompts[round-1];editor(p,app);open()})
   else if(!clipboard)button(p,'Promptu Kopyala','copyPrompt',()=>{Sound.cue('copy');clipboard=draft;editor(p,app);open()})
   else button(p,'Kopyalandı ✓　 KodUstası AI’a geç →','toCode',()=>$('#codeDesk').click())
 }
 const first='<div class="messageCard"><small>Ufuk Bey &lt;ufuk.bey@kampus.edu.tr&gt;</small><h3>FRP etknlik</h3>arkadaşlar kulübün frp etkinliği varmış katılın işte detaylar ekte<b>Ek yok — Afiş eklenmemiş!</b></div>'
 const recall='Ufuk Bey, "FRP etknlik" iletisini geri çekmek istiyor'
 function mail(p){
   p.innerHTML='<small>GELEN KUTUSU　 /　 CUMA</small>'
   if(step==='project'){p.append('Gelen kutusu boş.');return}
   if(mailStage===0)button(p,'Ufuk Bey　 •　 FRP etknlik','readFirst',()=>read(p,0))
   if(mailStage===1)button(p,recall,'readRecall',()=>read(p,1))
   if(mailStage>0)p.insertAdjacentHTML('beforeend','<div class="mails">'+(mailStage>=2?'<div class="messageCard">'+recall+'</div>':'')+first+'</div>')
   if(mailStage===2&&!busy)button(p,'📸 Ekran Görüntüsü Al','captureMail',()=>{
     shot=p.querySelector('.mails').outerHTML
     mailStage=3;Sound.cue('shutter');mail(p);open()
     p.animate([{opacity:.1},{opacity:1}],300)
   })
   if(shot)button(p,'Ekran görüntüsü alındı ✓　 Gruba git →','toClub',()=>$('#clubGroup').click())
 }
 async function read(p,index){
   busy=true;api.unread(false)
   mailStage++
   if(index)mail(p)
   else p.innerHTML=first
   await wait(760)
   await api.dialogue([index?{text:'Aynen...',mood:'exhausted'}:{text:'Dalga mı geçiyonuz ya?!',mood:'angry'}])
   if(!index){Sound.cue('inbox');api.unread(true)}
   busy=false;mail(p);open()
 }
 function chat(p){
   p.innerHTML='<small>KADRO　 /　 GRUP SOHBETİ</small>'
   if(!shot){p.append('Yeni mesaj yok.');return}
   if(!sent)button(p,'Ekran Görüntüsünü ve Mesajı Gönder','sendCapture',async()=>{
     busy=true;api.goal('Grubun yanıtlarını oku')
     for(sent=1;sent<=reactions.length;sent++){
       Sound.cue('chat');chat(p);await wait(1250)
     }
     busy=false;go('back');chat(p)
   })
   else{
     p.innerHTML+='<div class="capture">'+shot+'</div>'+reactions.slice(0,sent).map(([n,t])=>'<div class="reaction"><strong>'+n+'</strong> '+t+'</div>').join('')
     if(step==='back')p.innerHTML+='<div class="reminder">Çamaşırların yıkaması bitmek üzere</div>'
     p.parentElement.scrollTop=p.parentElement.scrollHeight
   }
 }
 function interact(id){
   if(!goals[step]||!id||world.kitchen.stage==='hot')return false
   if(goals[step][0]!==id){
     if(!Object.values(goals).some(([key])=>key===id))return false
     notice(currentGoal);return true
   }
   if(id==='pc_monitor')return false
   world.reach()
   switch(step){
     case 'basket':world.hamper.take();Sound.cue('fabric');go('roll');break
     case 'roll':
       world.campus.takeRoll();Sound.cue('paper')
       api.dialogue([{text:'Son afişi de çamaşırhaneye asayım bari.'}]).then(()=>go('down'));break
     case 'down':world.travel();go('load');break
     case 'load':world.runWasher();go('hang');break
     case 'hang':world.campus.place(id,0);Sound.cue('paper');Sound.cue('tape');go('up');break
     case 'up':
       world.travel();Sound.cue('inbox');Sound.cue('group');api.unread(true);go('inbox');break
     case 'back':
       world.travel();step='done';api.emit('laundryReturn','frp');break
   }
   return true
 }
 function hint(id){
   if(!id||!goals[step]||world.kitchen.stage==='hot')return
   if(goals[step][0]===id)return 'E - '+goals[step][2]
   if(Object.values(goals).some(([key])=>key===id))return ''
 }
 return {start,interact,hint,open,leave,get active(){return !!step},get busy(){return busy}}
}
