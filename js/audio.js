const Sound=(()=>{
 let ambience,traffic,ctx,master,buzz,hum,volume=.45,noise
 function tone(freq,gain,type='sine'){
   const o=ctx.createOscillator(),g=ctx.createGain()
   o.type=type;o.frequency.value=freq;g.gain.value=gain;o.connect(g).connect(master);o.start();return g.gain
 }
 function start(){
   if(ctx){ctx.resume();return}
   ctx=new AudioContext();master=ctx.createGain();master.gain.value=volume;master.connect(ctx.destination)
   traffic=ctx.createGain();traffic.connect(master)
   hum=tone(54,.085);tone(109,.018);buzz=tone(100,.002,'triangle')
   noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
   let samples=noise.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
   const fan=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
   fan.buffer=noise;fan.loop=true;filter.frequency.value=195
   const gain=ctx.createGain();gain.gain.value=.24;fan.connect(filter).connect(gain).connect(master);fan.start()
   setInterval(()=>!ambience&&burst(82,2.7,.055,0,true),15300)
 }
 function burst(hz,length,power,delay=0,rustle=false){
   if(!ctx)return
   const t=ctx.currentTime+delay,g=ctx.createGain()
   let o
   if(rustle){
     o=ctx.createBufferSource();o.buffer=noise;o.loop=true
     const f=ctx.createBiquadFilter();f.frequency.value=hz;f.Q.value=3;o.connect(f).connect(g)
   }else{o=ctx.createOscillator();o.frequency.value=hz;o.connect(g)}
   g.connect(master);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(power,t+length*.055)
   g.gain.exponentialRampToValueAtTime(.0001,t+length);o.start(t);o.stop(t+length)
 }
 let alarmLoop
 function alarm(on){
   clearInterval(alarmLoop)
   if(!on||!ctx)return
   let beat=0
   function ring(){
     const note=[659,831,988,1318,0,988,831,0,0,0][beat++%10]
     if(note&&ctx.state==='running'){
       burst(note,.26,.125);burst(note*2,.15,.028);burst(note*1.004,.21,.036)
     }
   }
   ring();alarmLoop=setInterval(ring,176)
 }
 function campus(on){
   if(!ctx)return
   const now=ctx.currentTime
   if(ambience){
     ambience.gain.gain.setTargetAtTime(0,now,.08)
     ambience.sources.forEach(o=>o.stop(now+.45));ambience=null
   }
   if(!on)return
   const gain=ctx.createGain(),sources=[]
   gain.gain.value=.12;gain.connect(master)
   for(let i=0;i<12;i++){
     const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),volume=ctx.createGain()
     source.buffer=noise;source.loop=true;source.playbackRate.value=.72+i*.041
     filter.type='bandpass';filter.frequency.value=260+i*96;filter.Q.value=5
     for(let j=0;j<44;j++)volume.gain.linearRampToValueAtTime(Math.random()**2,now+j*.26)
     source.connect(filter).connect(volume).connect(gain);source.start();sources.push(source)
   }
   ambience={gain,sources}
 }
 function stomach(){
   const t=ctx.currentTime,wind=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain()
   wind.buffer=noise;wind.loop=true;filter.type='lowpass';filter.Q.value=12
   g.gain.value=0
   for(let i=0;i<=40;i++){
     const a=i/40,at=t+1.85*a
     filter.frequency.linearRampToValueAtTime(88+68*Math.sin(a*9)**2+Math.random()*51,at)
     g.gain.linearRampToValueAtTime(Math.sin(Math.PI*a)*(.22+Math.random()*.58),at)
     if(i%5===1)burst(72+Math.random()*52,.26,.07,i*.042)
   }
   wind.connect(filter).connect(g).connect(master);wind.start();wind.stop(t+1.86)
 }
 let motor=null
 function microwave(on){
   if(!ctx||on===!!motor)return
   const t=ctx.currentTime
   if(!on){
     motor.gain.gain.setTargetAtTime(0,t,.027)
     motor.sources.forEach(source=>source.stop(t+.17));motor=null
     return
   }
   const gain=ctx.createGain(),sources=[]
   gain.gain.value=0;gain.gain.linearRampToValueAtTime(.15,t+.14);gain.connect(master)
   for(const hz of [50,99.4,101,200]){
     const osc=ctx.createOscillator(),level=ctx.createGain()
     level.gain.value=hz===200?.19:.55
     osc.frequency.value=hz;osc.connect(level).connect(gain);osc.start();sources.push(osc)
   }
   const fan=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
   fan.buffer=noise;fan.loop=true;filter.frequency.value=690
   fan.connect(filter).connect(gain);fan.start();sources.push(fan)
   motor={gain,sources}
 }
 function dread(){
   if(!ctx)return ()=>{}
   const bass=[41,42.4,79].map(hz=>{
     const osc=ctx.createOscillator(),g=ctx.createGain()
     osc.frequency.value=hz;g.gain.value=0;g.gain.setTargetAtTime(.096,ctx.currentTime,.35)
     osc.connect(g).connect(master);osc.start();return {osc,g}
   })
   return ()=>bass.forEach(({osc,g})=>{g.gain.setTargetAtTime(0,ctx.currentTime,.09);osc.stop(ctx.currentTime+.48)})
 }
 function bow(hz,finish,length,level,vibrato,rate){
   const t=ctx.currentTime,o=ctx.createOscillator(),v=ctx.createOscillator()
   const depth=ctx.createGain(),amp=ctx.createGain(),filter=ctx.createBiquadFilter()
   o.type='sawtooth';o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(finish,t+length)
   v.frequency.value=rate;depth.gain.value=vibrato;v.connect(depth).connect(o.frequency)
   filter.type='bandpass';filter.frequency.value=hz*1.7;filter.Q.value=2
   amp.gain.value=0;amp.gain.linearRampToValueAtTime(level,t+.06)
   for(let i=1;i<length*16;i++)amp.gain.linearRampToValueAtTime(level*(i%2?.59:1)*(1-i/(length*16)),t+i/16)
   amp.gain.linearRampToValueAtTime(0,t+length)
   o.connect(filter).connect(amp).connect(master)
   for(const node of [o,v]){node.start();node.stop(t+length)}
 }
 function cue(id){
   if(!ctx)return
   switch(id){
     case 'echoAir':
       for(const d of [0,.24,.47])burst(610,1.12,.1*Math.exp(-3*d),d,true)
       break
     case 'strain':
       burst(155,1.04,.14);burst(640,.91,.17,0,true);burst(1380,.58,.12,.3,true);break
     case 'pocket':
       for(const d of [0,.19,.38]){burst(2340,.038,.21*Math.exp(-7*d),d,true);burst(810,.09,.08*Math.exp(-7*d),d)}
       break
     case 'faint':burst(68,4,.19);burst(284,4,.21,0,true);break
     case 'wind':burst(480,4,.082,0,true);burst(156,4,.23,0,true);break
     case 'quake':burst(43,1.45,.28);burst(134,1.5,.56,0,true);break
     case 'snap':for(let i=0;i<6;i++)burst(900+i*530,.14,.32,i*.047,true);break
     case 'snow':burst(1270,.32,.21,0,true);burst(109,.23,.1);break
     case 'pulse':burst(62,.27,.27);burst(57,.22,.21,.19);break
     case 'blade':burst(4600,.36,.24,0,true);burst(930,.22,.35,.09,true);break
     case 'shot':
       for(const d of [0,.23,.51,.86]){
         const v=Math.exp(-4*d)
         burst(85,.7,.7*v,d);burst(620,.74,1.3*v,d,true);burst(6400,.19,.6*v,d,true)
       }break
     case 'drive':burst(76,3,.14);burst(119,3,.19,0,true);break
     case 'dreamEnd':burst(3700,.24,.21,0,true);burst(370,1.1,.42,0,true);break
     case 'badEnd':burst(39,2,.5);burst(185,1.32,.75,0,true);break
     case 'trueEnd':burst(61,5,.23);burst(245,5,.28,0,true);burst(1200,4,.05,.1,true);break
     case 'copy':burst(1350,.05,.05);burst(1950,.04,.04,.048);break
     case 'shutter':burst(2400,.09,.27,0,true);burst(340,.08,.21);burst(3700,.13,.19,.105,true);break
     case 'inbox':burst(970,.24,.11);burst(1450,.38,.08,.11);break
     case 'tube':burst(4100,.15,.044,0,true);burst(122,.21,.055);break
     case 'locked':
       for(const d of [0,.16,.28]){burst(205,.14,.17,d);burst(1510,.08,.32,d,true);burst(680,.1,.11,d+.018)}
       break
     case 'bathKnock':
       for(const d of [0,.145]){burst(134,.18,.29,d);burst(560,.14,.35,d,true)}
       break
     case 'switch':
       burst(1690,.038,.49,0,true);burst(445,.07,.13,.012);burst(2920,.025,.22,.031,true);break
     case 'electric':burst(120,.52,.09);burst(1530,.33,.09,.02,true);break
     case 'shock':
       burst(53,1,.47);burst(104,.86,.32);burst(2680,.75,.67,0,true)
       bow(970,237,.96,.26,27,19);bow(514,85,.8,.19,18,13);break
     case 'fall':
       burst(61,.67,.46);burst(137,.36,.24);burst(385,.46,.73,0,true);burst(820,.56,.21,.09,true);break
     case 'laugh':{
       const t=ctx.currentTime
       for(const [i,hz] of [175,219,200,185,152].entries()){
         const at=t+i*.194,voice=ctx.createOscillator(),gain=ctx.createGain()
         voice.type='sawtooth';voice.frequency.setValueAtTime(hz*.83,at)
         voice.frequency.exponentialRampToValueAtTime(hz*1.17,at+.05)
         voice.frequency.exponentialRampToValueAtTime(hz*.67,at+.175)
         gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.31,at+.049)
         gain.gain.exponentialRampToValueAtTime(.001,at+.18);gain.connect(master)
         for(const freq of [750,1180,2510]){
           const band=ctx.createBiquadFilter();band.type='bandpass';band.frequency.value=freq;band.Q.value=5
           voice.connect(band).connect(gain)
         }
         burst(950,.145,.19,i*.194,true);voice.start(at);voice.stop(at+.19)
       }
       break
     }
     case 'printer':
       for(let i=0;i<3;i++){
         const d=i*.8
         burst(310,.11,.24,d,true);burst(118,.12,.16,d+.03)
         for(let j=0;j<14;j++){
           const at=d+.06+j*.046,hz=104+55*Math.sin(j*.225)
           burst(hz,.094,.075,at);burst(3*hz,.073,.034,at)
           burst(1260,.082,.059,at,true)
         }
         burst(2700,.27,.093,d+.56,true);burst(162,.12,.125,d+.71)
       }
       break
     case 'tape':
       for(let i=0;i<18;i++)burst(1810+Math.random()*2250,.052,.14,i*.011,true)
       burst(640,.17,.48,.21,true);burst(180,.15,.11,.25);break
     case 'paper':
       for(let i=0;i<12;i++)burst(720+Math.sin(i*.3)*2400,.096,.084,i*.029,true)
       burst(430,.16,.13,.27,true);break
     case 'stamp':
       burst(115,.18,.36);burst(470,.11,.63,0,true);burst(2080,.048,.26,.012,true)
       burst(243,.14,.085,.051);burst(780,.09,.12,.135,true);break
     case 'missingRecord':
       for(let i=0;i<14;i++)burst(380+Math.random()*5300,.054,.26,i*.032,true)
       bow(164,64,.77,.13,9,11);burst(44,1.1,.21);break
     case 'tap':burst(1150,.07,.055);burst(480,.09,.035);break
     case 'unlock':burst(488,.15,.045);burst(732,.22,.068,.065);break
     case 'send':bow(510,1030,.28,.066,3,2);burst(1400,.22,.02,.13);break
     case 'coldLook':bow(148,137,2.48,.086,4,2);bow(590,584,2.32,.038,6,3);bow(593,588,2.14,.022,5,2);break
     case 'fabric':
       for(let i=0;i<7;i++)burst(520+Math.random()*1140,.31,.13,i*.12,true)
       break
     case 'tapWater':
     case 'shower':{
       const t=ctx.currentTime
       for(const hz of (id==='tapWater'?[930,3260]:[680,2400,6600])){
         const src=ctx.createBufferSource(),eq=ctx.createBiquadFilter(),g=ctx.createGain()
         src.buffer=noise;src.loop=true;src.playbackRate.value=.93+Math.random()*.16
         eq.type='bandpass';eq.frequency.value=hz;eq.Q.value=.74
         g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.17,t+.24)
         g.gain.setValueAtTime(.17,t+2.76);g.gain.linearRampToValueAtTime(0,t+3)
         src.connect(eq).connect(g).connect(master);src.start(t);src.stop(t+3)
       }
       for(let i=0;i<72;i++)burst(900+Math.random()*3900,.085,.04,i*.04,true)
       break
     }
     case 'fridgeOpen':burst(116,.28,.14);burst(720,.32,.36,0,true);burst(225,.45,.047,.08);break
     case 'fridgeClose':burst(81,.3,.22);burst(411,.2,.51,0,true);burst(1200,.08,.21,.04,true);break
     case 'ding':burst(1175,1.72,.17);burst(1181,1.59,.107);burst(2395,.91,.084);burst(3690,.34,.038);break
     case 'eat':
       for(const delay of [.48,1.26]){
         for(let i=0;i<15;i++)burst(640+55*i+Math.random()*220,.14,.104,delay+i*.033,true)
         burst(180,.23,.076,delay+.49,true);burst(92,.22,.046,delay+.55)
       }
       break
     case 'yawn':burst(340,2.05,.41,0,true);bow(128,88,1.65,.093,3,3);burst(640,1.03,.16,.83,true);break
     case 'woodKnock':
       for(const delay of [0,.59,1.26]){
         for(const [offset,level] of [[0,1],[.094,.32],[.218,.13]]){
           burst(108,.36,.39*level,delay+offset);burst(186,.22,.23*level,delay+offset)
           burst(730,.18,.67*level,delay+offset,true)
         }
       }
       break
     case 'heavyDoor':bow(209,86,1.47,.21,13,9);burst(420,.38,.48,0,true);break
     case 'heavyClose':bow(110,260,.84,.15,9,7);burst(72,.62,.41,.79);burst(390,.4,.71,.8,true);break
     case 'screech':
       bow(911,1558,2.49,.19,35,6.8);bow(944,1488,2.37,.17,29,7.1);bow(1375,2020,1.86,.11,50,6)
       for(let i=0;i<10;i++){
         const delay=.15+i*.189,level=.86**i
         burst(91,.28,.29*level,delay);burst(456,.25,.63*level,delay,true)
         burst(162,.37,.12*level,delay+.106)
       }
       break
     case 'blanket':bow(158,83,1.37,.107,9,6);burst(980,1.26,.32,.16,true);burst(540,1.65,.47,1.04,true);break
     case 'wind':burst(260,4,.52,0,true);burst(1150,3.1,.115,.48,true);burst(37,4,.2);break
     case 'group':burst(659,.45,.145);burst(988,.57,.135,.115);burst(1318,.65,.081,.24);break
     case 'chat':burst(630,.13,.066);burst(845,.17,.05,.048);break
     case 'kill':burst(405,.26,.095);burst(810,.36,.06,.065);burst(1550,.14,.107,0,true);break
     case 'report':burst(880,.09,.062);burst(492,.128,.053,.04);break
     case 'purr':
       for(let i=0;i<47;i++){
         const amp=.095*Math.sin(Math.PI*i/47)
         burst(82+6*Math.sin(i*.17),.11,amp,i*.039)
         burst(310,.082,amp*1.4,i*.039,true)
       }
       break
     case 'search':burst(330,.31,.085);burst(495,.44,.1,.08);break
     case 'found':for(const [i,hz] of [392,587,784].entries())burst(hz,1.15,.15,i*.094);break
     case 'defeat':burst(58,2.6,.31);burst(86,2.2,.18);burst(117,1.4,.1,.17);burst(320,1.5,.21,0,true);break
     case 'type':burst(1450,.047,.033,0,true);break
     case 'click':burst(705,.085,.041);burst(1410,.062,.017);break
     case 'stomach':stomach();break
     case 'lid':burst(180,.15,.16);burst(1900,.09,.42,0,true);break
     case 'zip':
       for(let i=0;i<29;i++)burst(980+i*66,.045,.19,i*.015,true)
       break
     case 'five':burst(275,.11,.22);burst(3600,.19,.68,0,true);burst(1700,.25,.18,.042,true);break
     case 'open':burst(700,.18,.5,0,true);burst(155,.54,.068,.1);break
     case 'close':burst(96,.4,.26);burst(450,.27,.64,.025,true);break
     case 'drop':burst(74,.46,.29);burst(350,.52,.67,0,true);break
     case 'title':burst(46,3.5,.33);burst(48,3.2,.25);burst(83,2.8,.13);burst(140,3,.39,0,true);break
   }
 }
 function quiet(silent){
   if(ctx){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setValueAtTime(silent?0:volume,ctx.currentTime)}
 }
 let washerMotor
 return {washer(on){
   if(!ctx)return
   washerMotor??=tone(78,0,'triangle')
   washerMotor.setTargetAtTime(on?.12:0,ctx.currentTime,.24)
 },start,quiet,alarm,needsGesture:()=>ctx?.state==='suspended',campus,cue,dread,
   breath(level){burst(175,1.9,.19*level,0,true);burst(83,1.42,.041*level,.13);burst(302,1.29,.093*level,1.65,true)},microwave,volume(v){volume=v;if(ctx)master.gain.setTargetAtTime(v,ctx.currentTime,.03)},
   passBy(direction,distance){
     if(!ctx)return
     const t=ctx.currentTime,engine=ctx.createOscillator(),tires=ctx.createBufferSource()
     const pan=ctx.createStereoPanner(),gain=ctx.createGain(),lp=ctx.createBiquadFilter()
     tires.buffer=noise;tires.loop=true
     lp.frequency.setValueAtTime(190,t);lp.frequency.linearRampToValueAtTime(510,t+1.2)
     lp.frequency.linearRampToValueAtTime(145,t+3.2)
     engine.frequency.setValueAtTime(97,t);engine.frequency.linearRampToValueAtTime(72,t+2.7)
     const motor=ctx.createGain();motor.gain.value=.09
     engine.connect(motor).connect(lp);tires.connect(lp);lp.connect(gain).connect(pan).connect(traffic)
     pan.pan.setValueAtTime(-direction*.65,t);pan.pan.linearRampToValueAtTime(direction*.65,t+2.6)
     gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(.42/(1+distance*.35),t+1.2)
     gain.gain.exponentialRampToValueAtTime(.0001,t+3.2)
     for(const source of [engine,tires]){source.start(t);source.stop(t+3.2)}
   },
   location(wash){if(ctx){traffic.gain.setTargetAtTime(wash?0:1,ctx.currentTime,.07);buzz.setTargetAtTime(wash?.095:.002,ctx.currentTime,.18);hum.setTargetAtTime(wash?.025:.085,ctx.currentTime,.2)}},
   step(){burst(280+Math.random()*120,.29,.55,0,true);burst(69,.16,.09)},
   knock(){for(let t of [0,.26,.59]){burst(128,.24,.23,t);burst(510,.15,.52,t,true)}},
   notify(){burst(740,.32,.12);burst(988,.48,.115,.125)}
 }
})()
