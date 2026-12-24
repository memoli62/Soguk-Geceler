// Vadi Arenası · tüm çizimler oyun içinde oluşturulur.
function createValley(canvas){
 const c=canvas.getContext('2d'),{sin,cos,PI}=Math
 const blue='#79f7ef',red='#ff656e',gold='#ffe2a5'
 function poly(color,...p){
   c.fillStyle=color;c.beginPath()
   for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
   c.closePath();c.fill()
 }
 function disk(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
 function text(label,x,y,size,color){
   c.fillStyle=color;c.font='bold '+size+'px Segoe UI, sans-serif';c.textAlign='center';c.fillText(label,x,y)
 }
 function sky(colors){
   const g=c.createLinearGradient(0,0,0,720)
   colors.forEach((x,i)=>g.addColorStop(i/(colors.length-1),x))
   c.fillStyle=g;c.fillRect(0,0,1280,720)
 }
 function pine(x,y,h,m){
   for(let i=0;i<4;i++){
     const w=h*(.08+i*.044),b=y-h*(.56-i*.18)
     poly(m,x-w,b,x,b-.46*h,x+w,b)
   }
 }
 function lobby(){
   canvas.hidden=false
   sky(['#091027','#44467a','#ed8168','#ffca72','#1d3744'])
   for(let i=0;i<190;i++)disk(i*127%1280,i*i*3%290,1+i%3*.35,'#fff8')
   disk(640,322,177,'#ffdf8722');disk(640,322,147,'#fff1b2')
   for(let j=0;j<4;j++){
     const color=['#66506b','#44385a','#212844','#10172d'][j]
     for(let i=0;i<14;i++){
       const x=i*113-60,y=505+66*j-Math.abs(x-640)*.39-123*Math.abs(sin(i*2.4+j))
       poly(color,x-246,720,x-86,y+104,x,y,x+130,y+125,x+260,720)
       poly('#ffdbb531',x,y,x+130,y+125,x+45,y+77,x+36,y+100)
     }
   }
   for(const s of [-1,1]){
     for(let i=0;i<66;i++){
       const d=245+i*7
       pine(640+s*d,750-d*.39,33+i*3+75*sin(i*4)**2,'#080f20')
     }
     for(let i=0;i<4;i++){
       const x=640+s*(320+46*i),y=344-i*37
       poly('#172038',x-26,590,x-21,y,x,y-85,x+21,y,x+24,590)
       for(let k=0;k<4;k++)disk(x,y+9+k*17,3,gold)
     }
   }
   poly('#0a1426',0,510,640,615,1280,510,1280,720,0,720)
 }
 const field=document.createElement('canvas')
 field.width=1280;field.height=720
 function terrain(){
   sky(['#101830','#1e414b','#0d192d'])
   for(let i=0;i<700;i++)disk(i*139%1280,i*71%720,5+i%23,'#799d9b0b')
   for(const [width,color] of [[152,'#0c2c47'],[123,'#265775'],[98,'#216581']]){
     c.beginPath();c.moveTo(368,-100);c.bezierCurveTo(404,420,870,200,940,810)
     c.strokeStyle=color;c.lineWidth=width;c.stroke()
   }
   for(let j=-1;j<=1;j++){
     for(const [w,m] of [[106,'#132635'],[92,'#57636b'],[82,'#374956']]){
       c.beginPath();c.moveTo(220,541);c.quadraticCurveTo(640+300*j,360+580*j,1060,179)
       c.strokeStyle=m;c.lineWidth=w;c.stroke()
     }
   }
   for(let i=0;i<190;i++){
     const x=i*137%1280,y=i*59%720
     if(Math.abs(y-635+.43*x)>116&&(x<204||x>1070||y<113||y>620))pine(x,y,38+i%46,'#0e2633')
   }
   field.getContext('2d').drawImage(canvas,0,0)
 }
 function draw(t){
   if(t===0)terrain()
   c.drawImage(field,0,0)
   const k=Math.min(1,Math.max(0,t-.72)/.28)
   for(const s of [-1,1]){
     const x=640+s*420,y=360-s*181,color=s<0?blue:red
     disk(x,y,73,'#091721');disk(x,y,65,color+'50');disk(x,y,60,'#152532')
     const h=s<0?1-k:1
     c.shadowColor=color;c.shadowBlur=23
     poly(color,x-34*h,y,x,y-75*h,x+34*h,y,x,y+37*h)
     c.shadowBlur=0
     for(let i=0;i<5;i++){
       const u=s>0?845-t*545:401-118*t
       const px=u+65*cos(i*1.4+t*7),py=635-.43*px+67*sin(i*1.4+t*7)
       if(s<0&&t>.72+i*.035)continue
       disk(px,py,25,'#0c1524');disk(px,py,21,color)
       poly('#22283f',px-12,py+10,px,py-15,px+12,py+10,px,py+4)
       c.fillStyle='#08111a';c.fillRect(px-26,py-39,52,8)
       c.fillStyle=color;c.fillRect(px-25,py-38,50*(s<0?1-t:.82),6)
       const f=(t*5+i*.2)%1
       disk(px+f*((s>0?220:740-410*t)-px),py+f*((s>0?541:324)-py),6,color)
     }
   }
   if(k>0){
     for(let i=0;i<46;i++)disk(220+k*(70+4*i)*cos(i*7),541+k*(70+4*i)*sin(i*7),7*(1-k)+3,gold)
     c.strokeStyle=red;c.lineWidth=9*(1-k);c.beginPath();c.arc(220,541,270*k,0,2*PI);c.stroke()
   }
   c.fillStyle='#080e1ff5';c.fillRect(420,0,440,74)
   text('12',485,49,35,blue);text('26 : '+(57+Math.min(2,Math.floor(t*3))),640,49,32,gold);text(String(20+Math.floor(5*t)),795,49,35,red)
   text('KUZEY GEÇİDİ',640,682,21,'#e8f6ff')
 }
 function play(){
   return new Promise(resolve=>{
     const start=performance.now()
     function tick(now){
       const u=Math.min(1,Math.max(0,(now-start)/3000))
       draw(u)
       if(u<1)requestAnimationFrame(tick);else resolve()
     }
     requestAnimationFrame(tick)
   })
 }
 return {lobby,draw,play,hide(){canvas.hidden=true}}
}
