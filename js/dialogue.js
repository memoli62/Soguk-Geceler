function createDialogue(){
 const panel=document.querySelector('#dialogue'),text=panel.querySelector('output')
 let writing=0
 return function play(lines){
   if(!lines.length)return Promise.resolve()
   if(!panel.hidden)throw Error('Diyalog zaten açık')
   document.exitPointerLock?.()
   panel.hidden=false
   return new Promise(resolve=>{
     let index=0
     function complete(){
       clearInterval(writing);writing=0
       text.textContent=lines[index].text
       panel.classList.add('ready')
     }
     function show(){
       const line=lines[index]
       const name=line.name||'Öğrenci'
       panel.classList.toggle('unknown',!!line.unknown)
       panel.classList.toggle('tension',line.tension??(name==='Tuhaf Adam'))
       panel.querySelector('strong').textContent=name.replace(/^Oda Arkadaşı \(.+\)$/,'Oda Arkadaşı').toLocaleUpperCase('tr-TR')
       const mood=['angry','exhausted'].includes(line.mood)?line.mood:''
       const portrait=panel.querySelector('img'),src=line.portrait||(mood?'assets/student-'+mood+'.svg':'assets/vn-student.jpg')
       if(portrait.getAttribute('src')!==src){
         const next=new Image()
         next.alt=''
         next.src=src
         portrait.replaceWith(next)
       }
       panel.querySelector('.speech').classList.toggle('long',line.text.length>48)
       panel.classList.remove('ready')
       text.textContent=''
       if(line.sound)Sound.cue(line.sound)
       line.onStart?.()
       const chars=Array.from(line.text)
       let i=0
       writing=setInterval(()=>{
         text.textContent+=chars[i++]||''
         if(i%3===1)Sound.cue('type')
         if(i>=chars.length)complete()
       },line.speed||42)
     }
     panel.onclick=e=>{
       if(e.button!==0)return
       Sound.cue('click')
       if(writing){complete();return}
       if(++index<lines.length){show();return}
       panel.hidden=true;panel.onclick=null;resolve()
     }
     show()
   })
 }
}
