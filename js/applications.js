// Veriler ve sıra bu oturumdaki pencere açma/kapatma işlemlerinden bağımsızdır.
function createApplications(api){
 const forms=[
   {"name":"Selin Kaya","id":"22COMP1042","department":"Bilgisayar Mühendisliği","event":"FRP Başlangıç Masası","note":"İlk kez FRP deneyeceğim, karakter kağıdımı hazırladım."},
   {"name":"xX_PoğaçaAvcısı_Xx","id":"Hatırlamıyorum","department":"Molotof Mühendisliği","event":"Sadece ikramlıklar (varsa çiğköfte)","note":"Kanka ben FRP falan bilmiyorum ama afişte ücretsiz çay ve bisküvi yazıyordu, 6 arkadaşla geliyoruz poşet getirdik. Bir de salonun wifi şifresi ne?","reply":"Aynen kardeş yersin, ama üçün birini yersin."},
   {"name":"Mert Demir","id":"23SOFT1088","department":"Yazılım Mühendisliği","event":"Kutu Oyunu Gecesi","note":"Ada Meclisi ve Sınır Taşları getirebilirim, akşam oradayım."},
   {"name":"800k Samuray Emre","id":"0/10/2","department":"Orman Diff Fakültesi","event":"FRP Masası (Büyücü değilim, orta koridor alırım)","note":"Burası halı saha grubu değil miydi ya? Neyse madem geldik bi 1v1 mid atalım, kaybeden kulübü kapatsın. (Kendi mekanik klavyemi getiriyorum çok ses çıkarıyo)","reply":"Ne alaka olum yorma ya."},
   {"name":"Zeynep Arslan","id":"21PSYC1019","department":"Psikoloji","event":"Bilim Kurgu Film & Söyleşi","note":"Kum Saati ve Neon Şehir üzerine konuşulacaksa kesin geliyorum."},
   {"name":"Kaan Yılmaz","id":"24EEEN1064","department":"Elektrik-Elektronik Mühendisliği","event":"Masaüstü Strateji","note":"Yurttan 2 arkadaşımla beraber katılacağız, yer ayırırsanız sevinirim."},
   {"name":"[Adınızı Buraya Girin]","id":"ÖRNEK_NUMARA_123","department":"Yapay Zeka Promptlama (1. Sınıf)","event":"[Seçtiğiniz Kulüp Etkinliği]","note":"Elbette! İşte üniversite kulübü başvurusu için samimi ve ikna edici bir metin: Merhaba, çocukluğumdan beri bilim kurguya büyük bir tutkum var... İsterseniz bunu daha komik hale getirebilirim!","reply":"DFGIOHJGBDFSOGJNBWOUGJWEBRTOGHJBNREWFV"},
   {"name":"Komşun","id":"03:52","department":"Yurt — Senin Koridorun","event":"Gece Ziyareti","note":"Bugün koridorda selam vermeden geçtin. Merak etme, doğalgaz bu gece de gelmeyecek. Reddetmek istesen de kapının önündeyim. Donmaman için dua ediyorum.","missing":true}
 ]
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 let index=0,unread=true,busy=false,stopDrone,timer,root
 function read(){
   if(!unread)return
   unread=false;api.unread(false)
   api.goal("BKFK Yönetim'den 8 başvuruyu incele")
 }
 function hide(){
   clearTimeout(timer);stopDrone?.();stopDrone=null
 }
 function photo(form){
   if(form.missing)return '<div class="visitorPhoto" role="img" aria-label="Koridor camındaki solgun yüz"></div>'
   const coat=['#a25943','#405d78','#324f4c','#503851','#565568','#344861','#81837b'][index]
   const long=index===0||index===4
   const hair=index===4?'#703d2b':'#292327'
   return `<svg viewBox="0 0 84 96" aria-hidden="true">
     <rect width="84" height="96" fill="#adbfbb"/>
     <path fill="${hair}" d="M20 40Q16 10 42 9Q69 10 64 42L${long?'70 79H15':'57 52H26'}Z"/>
     <path fill="${coat}" d="M3 98Q6 70 42 68Q78 70 81 98"/>
     <path fill="#c79070" d="M34 54H50V72L42 79L34 72Z"/>
     <path fill="#e6b28b" d="M23 32Q22 47 28 55Q42 74 56 55Q62 47 61 32L${index%2?'43 21L39 31':'52 22L47 30'}Z"/>
     <path stroke="#342832" stroke-width="2" fill="none" d="M30 38l8 -1m8 0l8 1M34 41v3m16 -3v3M38 53q4 ${index%2?0:3} 8 0"/>
     ${index===2||index===5?'<path fill="none" stroke="#342832" stroke-width="2" d="M26 39h14v8H26zM44 39h14v8H44zM40 42h4"/>':''}
     ${index===6?'<rect width="84" height="96" fill="#a6aaa9"/><circle cx="42" cy="34" r="18" fill="#ddd"/><path d="M9 97Q10 57 42 57T75 97" fill="#ddd"/>':''}
   </svg>`
 }
 function open(parent){
   root=parent
   render()
 }
 function render(){
   const form=forms[index]
   root.scrollTop=0
   if(!form){
     root.innerHTML='<div class="reviewEnd"><div>✓</div><strong>7 / 7 Tamamlandı</strong></div>'
     return
   }
   root.innerHTML=`<div class="reviewBar">Başvuru Kontrol Masası <strong>Başvuru ${index+1} / 8</strong></div>
    <div class="reviewDesk">
     <div class="fileSheet ${form.missing?'unknown':''}">
      <div class="fileTop">BKFK &nbsp; / &nbsp; FRP &amp; BİLİM KURGU GECESİ <span>№ 0${index+1}</span></div>
      <div class="identity">
       <div class="idPhoto">${photo(form)}</div>
       <div><label>Ad Soyad</label><strong>${form.name}</strong>
       <label>Öğrenci No</label><code>${form.id}</code></div>
      </div>
      <div class="field"><label>Bölüm</label>${form.department}</div>
      <div class="field"><label>Etkinlik</label>${form.event}</div>
      <div class="fileNote"><label>Başvuru Notu</label>${form.note}</div>
      <div class="ink" hidden></div>
     </div>
     <aside><strong>Kabul Kuralları</strong><div>✓ Geçerli öğrenci no</div><div>✓ Gerçek bölüm</div><div>× Troll başvuruları REDDET</div></aside>
    </div>
    <div class="reviewActions"><div role="status"></div><button id="approve">ONAYLA</button><button id="reject">REDDET</button></div>`
   if(form.missing)stopDrone=Sound.dread()
   else Sound.cue('paper')
   root.querySelector('#approve').onclick=()=>decide(true)
   root.querySelector('#reject').onclick=()=>decide(false)
 }
 async function decide(approve){
   if(busy)return
   const form=forms[index],sheet=root.querySelector('.fileSheet'),ink=sheet.querySelector('.ink')
   const warning=root.querySelector('[role=status]')
   clearTimeout(timer);warning.textContent=''
   const shouldApprove=!form.reply&&!form.missing
   if(approve!==shouldApprove){
     warning.textContent=form.missing?'Bunu kesinlikle onaylayamam...':approve?'Bu bariz troll başvuru, reddetmen lazım.':'Bu başvuru normal görünüyor, onaylamalısın.'
     root.querySelector(approve?'#approve':'#reject').animate([{translate:'0'},{translate:'-5px'},{translate:'5px'},{translate:'0'}],{duration:115,iterations:3})
     timer=setTimeout(()=>warning.textContent='',2350)
     return
   }
   busy=true
   root.querySelectorAll('button').forEach(b=>b.disabled=true)
   try{
     ink.hidden=false
     if(form.missing){
       hide()
       ink.textContent='HATA: KAYIT BULUNAMADI'
       Sound.cue('missingRecord');Sound.cue('coldLook')
       $('#pc').classList.add('recordError')
       await wait(520)
       $('#pc').classList.remove('recordError')
       forms.pop();render()
       await api.dialogue([{text:'Sapık mı bu adam?'},{text:'Deli galiba, hasta manyak...'}])
       api.emit('reviewDone','bkfk')
       return
     }
     ink.textContent=approve?'ONAYLANDI':'REDDEDİLDİ'
     ink.classList.toggle('approved',approve)
     Sound.cue('stamp')
     await wait(630)
     if(form.reply)await api.dialogue([{text:form.reply}])
     sheet.classList.add('fileAway')
     await wait(265)
     index++;render()
   }finally{busy=false}
 }
 return {read,open,hide,get unread(){return unread},get busy(){return busy}}
}
