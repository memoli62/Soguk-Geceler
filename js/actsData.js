// Her diziye sırayla aşağıdaki biçimde görev nesneleri eklenebilir.
// {
//   title: "...",                  // HUD'da görünen hedef
//   event: "interact",             // interact, app, closeApp, leavePC veya özel olay adı
//   id: "...",                     // nesne veya uygulama kimliği, isteğe bağlı
//   count: 1,                      // gereken tekrar sayısı
//   condition: (payload, api) => true,
//   onStart: api => {},            // api.effect(ad, süreMs), api.setApp(kimlik, metin)
//   onComplete: (api, payload) => {}
// }
// Özel olay göndermek için game.emit(olay, kimlik, veri) kullanılır.
// Uygulamalar: bkfk, espor, mail, notes. setApp ayrıca (kapsayıcı, api) => {} kabul eder.
// Boş Act beklemede kalır. Sonraki Act doluysa geçiş otomatik yapılır.
// Her Act için {id, text, done} maddeleri eklenebilir. game.todo(id, done) durum değiştirir.
const todoData=[[],[],[]]
const actsData = [
  [{
    title:'Bilgisayara otur ve stres at',
    event:'dialogueEnd',id:'vadi_defeat',
    onStart(api){
      api.setMatch({
        id:'vadi_defeat',
        lines:[
          {text:'Jungle diff'},
          {text:'...',sound:'stomach'},
          {text:'En iyisi kendime noodle hazırlayayım'}
        ]
      })
    }
  },{
    title:'Kendine noodle hazırla ve ye',
    event:'dialogueEnd',id:'noodle',
    onStart(api){
      api.beginMeal(async()=>{
        await api.dialogue([{text:'Oh be, biraz kendime geldim...'}])
        api.emit('dialogueEnd','noodle')
      })
    }
  },{
    title:'Bilgisayardaki bildirime bak',
    event:'reportSent',id:'watch',
    onStart(api){api.tournament()}
  },{
    title:'Yatağa git ve uyu',deferGoal:true,
    event:'sleep',id:'bed',
    onStart(api){api.finale.start()},
    transition(api){return api.finale.sleep()}
  }], // Act I
  [{
    title:'Duş alıp derslere hazırlan',deferGoal:true,
    event:'campusReturn',id:'act2',
    onStart(api){api.morning.start()}
  },{
    title:'Bilgisayardaki BKFK bildirimine bak',
    event:'reviewDone',id:'bkfk',
    onStart(api){
      api.addTodo('applications','BKFK etkinlik başvurularını kontrol et')
      api.applications()
    },
    onComplete(api){api.todo('applications')}
  },{
    title:'Tuvalete git',deferGoal:true,
    event:'sleep',id:'act2_bed',
    onStart(api){api.prank.start()},
    transition(api){return api.finale.sleep()}
  }], // Act II
  [{
    title:"SKS'den FRP afişlerini bastır ve as",deferGoal:true,
    event:'postersHung',id:'frp',
    onStart(api){api.posters.start()},
    onComplete(api){api.todo('frp')}
  },{
    title:'Web-Tasarım final projesini hazırla, çamaşırları yıka ve son afişi as',
    event:'laundryReturn',id:'frp',
    onStart(api){api.project.start()},
    onComplete(api){api.todo('wash')}
  },{
    title:'Islak çamaşırları çamaşır makinesinden al',
    event:'ending',
    onStart(api){api.ending.start()}
  }]  // Act III
]
