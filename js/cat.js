function createLaundryCat(scene,hands,camera){
 const T=THREE,{group,oval,part}=Cast
 const cat=group(scene,.67,.994,-2.51),head=group(cat,0,.367,.114)
 cat.rotation.y=-.2
 const fur=0xe18a42,cream=0xffedcd,stripe=0x9a4829,ink=0x241917
 const spine=group(cat,0,.192,-.025)
 spine.name="spine";head.name="head"
 CharacterBuilder.shell(spine,fur,[[-.192,.094,.123],[-.171,.145,.159],[-.072,.159,.17],[.014,.131,.158,.024],[.114,.107,.105,.067],[.178,.081,.089,.097],[.205,.04,.042,.109]])
 oval(cat,cream,0,.181,.085,.11,.153,.09)
 oval(head,fur,0,0,0,.167,.143,.14)
 const eyes=[]
 for(const s of [-1,1]){
   oval(cat,fur,s*.113,.095,-.061,.078,.085,.117)
   const foreleg=group(cat,s*.066,.221,.114)
   foreleg.name="shoulderPivot"
   CharacterBuilder.shell(foreleg,fur,[[-.193,.034,.037,.022],[-.136,.039,.041,.014],[-.104,.043,.049],[-.056,.042,.05],[0,.053,.052],[.034,.025,.025]])
   oval(cat,cream,s*.066,.035,.144,.051,.035,.069)
   part(head,new T.ConeGeometry(.082,.17,4),fur,s*.109,.123,0).rotation.z=-s*.27
   part(head,new T.ConeGeometry(.047,.104,4),0xe6998a,s*.11,.136,.036).rotation.z=-s*.27
   oval(head,cream,s*.034,-.048,.122,.053,.045,.033)
   const eye=group(head,s*.065,.014,.123);eyes.push(eye)
   oval(eye,0x8aab52,0,0,0,.032,.032,.012)
   oval(eye,ink,0,0,.01,.019,.029,.009)
   oval(eye,0xffffff,-.009,.012,.018,.006,.006,.004)
   for(let j=0;j<3;j++){
     oval(head,cream,s*.119,-.05+j*.012,.132,.073,.0018,.002).rotation.z=s*(j-1)*.19
     oval(head,stripe,s*.139,-.034+j*.024,.066,.022,.006,.031)
   }
 }
 for(const s of [-1,0,1])oval(head,stripe,s*.032,.101,.088,.011,.045,.014).rotation.x=-.67
 oval(head,0x9b5351,0,-.032,.158,.02,.012,.011)
 const tail=group(cat,.077,.074,-.137)
 const path=new T.CatmullRomCurve3([[0,0,0],[.138,-.03,0],[.193,-.016,.11],[.2,.054,.21],[.215,.118,.22]].map(p=>new T.Vector3(...p)))
 part(tail,new T.TubeGeometry(path,24,.031,10),fur,0,0,0)
 oval(tail,cream,.215,.118,.22,.031,.04,.031)
 const targets=[]
 cat.traverse(o=>{if(o.isMesh){o.name='laundry_cat';targets.push(o)}})
 groundCharacterToFloor(cat,.994)
 let start=-3000
 function pet(){start=performance.now();Sound.cue('purr')}
 function update(t){
   const age=(t-start)/1000,f=easeInOutCubic(age/.26)*(1-easeInOutCubic((age-1.53)/.38))
   spine.scale.x=1+.017*Math.sin(t*.003)
   const stroke=Math.sin(age*9)
   tail.rotation.y=.24*Math.sin(t*.002)+f*.32*stroke
   head.rotation.z=.05*Math.sin(t*.002)+f*.18
   head.rotation.x=-.15+f*.12*stroke
   head.position.y=.367+.006*Math.sin(t*.003)+f*.017*stroke
   for(const eye of eyes)eye.scale.y=1-.9*Math.max(f,Math.max(0,Math.sin(t*.002))**170)
   if(f){
     const point=head.localToWorld(new T.Vector3(.025,.13,stroke*.08))
     const pos=camera.worldToLocal(point)
     pos.multiplyScalar(.48/Math.max(.48,-pos.z))
     hands.arms[1](new T.Vector3(.236,-.225,-.398).lerp(pos,f),.03,.15,.12)
   }
 }
 return {pet,update,targets}
}
