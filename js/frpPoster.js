// Oyundaki baskı ve A4 dosyası aynı çizimden üretilir.
function drawFRPPoster(){
 const c=document.createElement('canvas')
 c.width=1800;c.height=2546
 const g=c.getContext('2d')
 g.scale(2,2)
 let seed=318
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const night='#060e24',ice='#cdfaff',gold='#ffbe68'
 function shape(color,pts){
   g.fillStyle=color;g.beginPath()
   for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
   g.closePath();g.fill()
 }
 function line(color,pts,width=2){
   g.beginPath();g.strokeStyle=color;g.lineWidth=width
   for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
   g.stroke()
 }
 function circle(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
 function text(str,y,size,color,font='Georgia',spacing=0){
   g.fillStyle=color;g.textAlign='center';g.font='bold '+size+'px '+font
   g.letterSpacing=spacing+'px';g.fillText(str,450+spacing/2,y,808)
 }
 const sky=g.createLinearGradient(0,100,0,1080)
 ;[night,'#11296a','#337bd7','#8bebff','#235394',night].forEach((v,i)=>sky.addColorStop(i/5,v))
 g.fillStyle=sky;g.fillRect(0,0,900,1273)
 for(let i=0;i<460;i++)circle(900*rand(),900*rand(),rand()*1.6,'#ddfcffaa')
 for(const [x,y,r] of [[116,430,14],[737,367,8],[814,484,18],[260,357,9],[603,398,12],[160,267,7]]){
   shape(ice,[x,y-r*2,x+3,y-3,x+r,y,x+3,y+3,x,y+2*r,x-3,y+3,x-r,y,x-3,y-3])
 }
 const halo=g.createRadialGradient(450,618,100,450,618,370)
 halo.addColorStop(0,'#ffecd8');halo.addColorStop(1,'#80faff00')
 circle(450,618,370,halo);circle(450,618,194,'#ffffe5')
 for(const r of [207,218]){g.strokeStyle=ice;g.lineWidth=1;g.beginPath();g.arc(450,618,r,0,7);g.stroke()}
 for(let i=0;i<2;i++)for(let j=0;j<10;j++){
   const x=j*115-70+60*i,y=470+rand()*130+Math.sin(j*.34)*122+80*i
   shape(i?'#2254a2':'#639ee1',[x-210,890,x,y,x+245,890])
   shape(i?'#103672':'#3460a7',[x,y,x+245,890,x+54,855,x+82,782,x+15,y+75])
   shape('#c7f5ff',[x,y,x+42,y+58,x+4,y+32,x-12,y+57,x-10,y+31,x-40,y+66])
 }
 shape(night,[145,931,312,745,407,706,482,688,566,728,751,944])
 function spire(x,base,h,w){
   const y=base-h
   g.fillStyle='#0c2051';g.fillRect(x-w/2,y,w,h)
   g.fillStyle='#183d80';g.fillRect(x-w/2,y,w*.24,h)
   shape(night,[x-w*.7,y,x,y-w*1.83,x+w*.7,y])
   shape('#3873bd',[x-w*.7,y,x,y-w*1.83,x-w*.23,y])
   line(night,[x,y-w*1.78,x,y-w*2.25],3)
   shape('#d85438',[x,y-w*2.25,x+w*.78,y-w*2.13,x,y-w*1.97])
   for(let k=0;k<3;k++){g.fillStyle=gold;g.fillRect(x-2,y+13+26*k,5,12)}
 }
 for(const s of [-1,1]){
   spire(450+86*s,735,s>0?168:129,38);spire(450+43*s,733,121,46)
   spire(450+117*s,752,82,29)
 }
 spire(450,742,225,58)
 g.fillStyle=gold;g.beginPath();g.arc(450,693,17,Math.PI,2*Math.PI);g.lineTo(467,736);g.lineTo(433,736);g.fill()
 shape('#f0ad5f',[433,728,467,728,395,777,529,820,310,980,248,980,486,822,372,778])
 for(let k=0;k<2;k++)for(let i=0;i<76;i++){
   const x=rand()*900,d=Math.abs(450-x)
   if(d<136)continue
   const y=1000-d*.46+k*92,h=d*(.17+rand()*.59)
   for(let j=0;j<5;j++){
     const v=y-h+j*h*.18,w=h*(.046+j*.026)
     shape(k?night:'#102759',[x,v,x+w,v+h*.42,x-w,v+h*.42])
   }
   g.fillStyle=k?night:'#102759';g.fillRect(x-h*.12,y,h*.24,1100-y)
 }
 shape(night,[0,782,450,960,900,782,900,1273,0,1273])
 for(const s of [-1,1])line(gold,[450+s*378,882,450+s*73,996],2)
 g.save();g.translate(450,965)
 const edges=[0,-80,69,-40,69,40,0,80,-69,40,-69,-40,0,-80]
 shape('#12295b',edges);line(gold,edges,4)
 for(const a of [[0,-80,0,-48,-69,-40],[-69,40,-43,25,-69,-40],[69,40,43,25,69,-40],[0,80,43,25,-43,25,0,80],[69,-40,0,-48,43,25],[-43,25,0,-48]])line(gold,a)
 g.fillStyle=ice;g.textAlign='center';g.font='bold 29px Georgia';g.fillText('20',0,13);g.restore()
 text('IŞIK ÜNİVERSİTESİ',90,22,gold,'Arial',7)
 text('AYAZ',232,145,ice,'Georgia',7)
 text('KALESİ',343,117,ice,'Georgia',6)
 text('F R P   G E C E S İ',1110,49,ice,'Arial',2)
 text('Zarını at. Kalenin kaderini sen yaz.',1165,29,gold,'Georgia')
 text('BİLİM KURGU  •  FANTASTİK KURGU  •  ESPOR',1220,16,ice,'Arial',2)
 g.globalCompositeOperation='screen';g.drawImage(badge,46,52,154,154);g.globalCompositeOperation='source-over'
 g.strokeStyle='#f9c281';g.lineWidth=2;g.strokeRect(26,26,848,1221)
 for(const x of [26,874])for(const y of [26,1247])shape(gold,[x-10,y,x,y-10,x+10,y,x,y+10])
 return c
}
