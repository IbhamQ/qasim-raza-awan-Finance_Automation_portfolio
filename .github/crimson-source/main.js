import {animate,stagger} from 'motion'
import {PerspectiveCamera,Vector3,CatmullRomCurve3,MathUtils} from 'three'
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
let paused=reduce.matches
let activeAnimations=[]
const move=(el,key,opts)=>{if(!paused)return animate(el,key,opts)}
function setMotion(){
 document.body.classList.toggle('paused',paused)
 for(const a of activeAnimations)paused?a.pause():a.play()
 document.documentElement.style.scrollBehavior=paused?'auto':''
}
reduce.onchange=()=>{paused=reduce.matches;setMotion()}
setMotion()
const menu=$('#menu')
function toggle(open){$('#nav').classList.toggle('open',open);menu.setAttribute('aria-expanded',open)}
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
function header(){document.body.classList.toggle('scrolled',scrollY>40)}
header();addEventListener('scroll',header,{passive:true})
const dialog=$('#sheet')
if($('#resume'))$('#resume').onclick=()=>{
 $('article').replaceChildren($('#cv').content.cloneNode(true));$('#dmeta').textContent='Résumé';dialog.showModal();dialog.scrollTop=0;$('#print').onclick=()=>print()
 move(dialog,{opacity:[0,1],y:[16,0]},{duration:.22})
}
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&&(e.clientX<dialog.offsetLeft||e.clientX>dialog.offsetLeft+dialog.offsetWidth||e.clientY<dialog.offsetTop||e.clientY>dialog.offsetTop+dialog.offsetHeight))dialog.close()}
if($('#query')){
 const q=$('#query'),type=$('#type')
 function filter(){
 let n=0
 for(let row of $$('.entry')){
 row.hidden=(type.value!==''&&type.value!==row.dataset.type)||!q.value.toLowerCase().trim().split(/\s+/).every(s=>(row.textContent+' '+row.dataset.find).toLowerCase().includes(s))
 if(!row.hidden)n++
 }
 $('#count').textContent=n+' project'+(n===1?'':'s');$('#empty').hidden=!!n
 }
 $('#clear').onclick=()=>{q.value=type.value='';filter();q.focus()}
 q.oninput=type.onchange=filter;addEventListener('pageshow',filter);filter()
}
if($('#check'))$('#check').onclick=()=>{
 const ids=Array.from({length:36},(_,i)=>4001+i),seen=new Set(ids.filter(n=>![4006,4023,4033].includes(n)))
 $('#out').textContent=seen.size+' matched. Follow up on '+ids.filter(n=>!seen.has(n)).map(v=>'INV-'+v).join(', ')+'.'
 move($('#out'),{opacity:[0,1],y:[9,0]},{duration:.36})
}
if($('#runs')){let r=$('#runs');r.oninput=()=>$('#out').textContent=r.value+' runs save '+(118*r.value/60).toFixed(1)+' hours a month at 118 minutes per run.';r.oninput()}
const ease=[.22,.7,.22,1]
if(!$('#scene'))move('main .pad:first-child',{opacity:[.35,1],y:[14,0]},{duration:.42,ease})
else start()
// Animated Beam, adapted from Magic UI by Dillion Verma for a non-React page.
function wires(){
 const el=$('#beam'),svg=$('#wires'),items=$$('#beam img')
 svg.innerHTML=[0,1].map(i=>'<defs><linearGradient id="beam'+i+'" gradientUnits="userSpaceOnUse" x1="0%" x2="26%"><stop stop-color="#ff002f" stop-opacity="0"/><stop offset=".75" stop-color="#ff4155"/><stop offset=".9" stop-color="white"/><stop offset="1" stop-color="#ff002f" stop-opacity="0"/></linearGradient></defs><path stroke="#595058" fill="none"/><path stroke="url(#beam'+i+')" stroke-width="2" fill="none"/>').join('')
 new ResizeObserver(()=>{
  let r=el.getBoundingClientRect(),centers=items.map(e=>{let a=e.getBoundingClientRect();return [a.left-r.left+a.width/2,a.top-r.top+a.height/2]})
  svg.setAttribute('viewBox','0 0 '+r.width+' '+r.height)
  svg.querySelectorAll('path').forEach((path,j)=>{let i=j>>1,[x,y]=centers[i],[u,v]=centers[i+1];path.setAttribute('d','M'+x+','+y+' Q'+(x+u)/2+','+y+' '+u+','+v)})
 }).observe(el)
 activeAnimations.push(animate('#wires linearGradient',{x1:['-28%','101%'],x2:['0%','129%']},{duration:2.65,ease:'linear',repeat:Infinity}),animate('.tinybars i',{scaleY:[1,.44,1]},{duration:2,delay:stagger(.15),repeat:Infinity}))
 if(paused)setMotion()
}
function start(){
 wires()
 const scene=$('#scene'),canvas=$('#world'),c=canvas.getContext('2d'),intro=$('.intro'),lab=$('#lab'),strip=$('#strip'),orbit=$('#orbit')
 const img=new Image();img.src='portrait.webp'
 const {sin,cos,PI,min,max,abs,pow}=Math,clamp=(x,lo=0,hi=1)=>min(hi,max(lo,x)),mix=(a,b,q)=>a+(b-a)*q,smooth=(a,b,x)=>{let q=clamp((x-a)/(b-a));return q*q*(3-2*q)}
 let W,H,D,w,x,y,h,bottom,mobile,anchor,originX,originY,chartWidth,chartHeight,topH,barTop,copyRight,active=true,t=0,lt=0,prev=-2,focus=-1,selected=0,tilt=.28,rot=0,hit=[],mouse={x:-500,y:-500},mx=0,my=0,stage=2,runStart=-10,played=false,needs=true
 let seed=27183;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const months='January February March April May June July August September October November December'.split(' ')
 const names=['Revenue','Costs','Margin']
 const rev=[26,31,27,38,35,44,39,46,42,48,50,54],cost=[21,24,22,29,26,34,31,33,30,36,37,37]
 const series=[rev,cost,rev.map((r,i)=>r-cost[i])],values=rev.slice()
 const camera=new PerspectiveCamera(30,1,.1,100),v=new Vector3()
 const tmp=document.createElement('canvas'),tc=tmp.getContext('2d',{willReadFrequently:true}),cloud=[]
 const sprite=document.createElement('canvas');sprite.width=sprite.height=96
 const sc=sprite.getContext('2d'),gr=sc.createRadialGradient(48,48,0,48,48,48)
 ;['#fff','#ff758c','#ff1533a0','#ff002929','#ff103000'].forEach((col,i)=>gr.addColorStop([0,.048,.16,.46,1][i],col));sc.fillStyle=gr;sc.fillRect(0,0,96,96)
 function flare(x,y,r){c.drawImage(sprite,x-r,y-r,r*2,r*2)}
 const curve=new CatmullRomCurve3([[356,303,-4],[396,310,2],[465,322,5],[507,343,9],[473,366,11],[413,395,13],[301,432,13],[258,448,14],[166,479,20],[69,510,25],[-26,530,27]].map(a=>new Vector3(...a)))
 const path=curve.getSpacedPoints(440)
 const dust=Array.from({length:540},()=>[rand(),rand(),rand(),rand()])
 const skyline=document.createElement('canvas')
 const lights=[]
 function texture(){
  if(!img.naturalWidth)return
  const n=tmp.width=tmp.height=img.naturalWidth
  tc.drawImage(img,0,0,n,n)
  let pixels
  try{pixels=tc.getImageData(0,0,n,n).data}catch{pixels=new Uint8Array(n*n*4)}
  for(let j=0;j<40000;j++){
   let a=~~(rand()*n),b=~~(rand()*n),i=(b*n+a)*4
   if(pixels[i]<54)continue
   cloud.push([a*546/n,b*546/n,'rgb('+pixels[i]+','+pixels[i+1]+','+pixels[i+2]+')',rand(),rand(),rand()])
  }
  // Blend only the outer edge of the square artwork into the full-width stage.
  tc.globalCompositeOperation='destination-in'
  for(let [x,y] of [[n,0],[0,n]]){
   let edge=tc.createLinearGradient(0,0,x,y)
   edge.addColorStop(0,'transparent');edge.addColorStop(.075,'black');edge.addColorStop(.932,'black');edge.addColorStop(1,'transparent')
   tc.fillStyle=edge;tc.fillRect(0,0,n,n)
  }
  tc.globalCompositeOperation='source-over';needs=true
 }
 // A fixed-seed city in three depth planes. Cache the windows, animate roof lights separately.
 function buildCity(){
  skyline.width=1800;skyline.height=1000
  const g=skyline.getContext('2d')
  const glow=g.createRadialGradient(920,660,130,920,660,720)
  glow.addColorStop(0,'#ee082788');glow.addColorStop(.52,'#cb012951');glow.addColorStop(1,'#74051f00')
  g.fillStyle=glow;g.fillRect(0,0,1800,1000)
  for(let depth=0;depth<3;depth++){
   for(let u=0;u<1790;){
    const z=.5+depth*.27,width=(20+rand()*42)*z,f=rand()
    const scale=clamp((u-115)/485)*clamp((1820-u)/300)
    let roof=900-scale*(100+f*f*456-depth*39)+sin(u*.014)*32
    let face=width*(.54+rand()*.32)
    g.globalAlpha=(.39+depth*.25)*scale
    let shade=g.createLinearGradient(u,roof,u+face,roof)
    shade.addColorStop(0,'#5c1020');shade.addColorStop(.12,'#240c16');shade.addColorStop(1,'#100911')
    g.fillStyle=shade;g.fillRect(u,roof,width,1000-roof)
    g.fillStyle='#100711';g.fillRect(u+face,roof,width-face,1000-roof)
    g.fillStyle='#fa173994';g.fillRect(u,roof,width,1.5);g.fillRect(u,roof,1.5,1000-roof)
    if(f>.7){
     g.fillStyle='#ec324e9f';g.fillRect(u+face,roof-32*z,1,32*z)
     g.fillRect(u+face*.5,roof-7*z,face*.67,7*z)
     lights.push([u+face,roof-32*z,rand(),scale])
    }
    for(let j=roof+6*z;j<985;j+=7*z){
     let bright=rand()>.93
     for(let k=u+3*z;k<u+width-2*z;k+=5*z){
      if(rand()<.55&&!bright)continue
      g.fillStyle=bright?'#ffc6bb99':rand()>.86?'#ff6978a8':'#c91e484d'
      g.fillRect(k,j,2.6*z,z*2)
     }
    }
    u+=width*(.86+rand()*.61)
   }
  }
 }
 buildCity()
 function horizon(X,Y,S){
  c.save()
  const cx=X+w*.49-mx*27,cy=Y+h*.48-my*24
  // Fine orbital tracks behind the head, interrupted by the skyline.
  c.translate(cx,cy);c.rotate(-.41+.032*sin(.35*t))
  for(let i=0;i<8;i++){
   const rx=(.51+i*.024)*w,ry=(.317+i*.006+my*.06)*h
   c.beginPath();c.ellipse(0,0,rx,ry,0,0,2*PI)
   c.strokeStyle=i===2?'#ff425692':i%2?'#ff0b2c35':'#ff53601c';c.lineWidth=(i===2?1.1:.65)*S
   c.stroke()
   let a=t*.18+i*2.37
   flare(rx*cos(a),ry*sin(a),(i===2?16:7)*S)
  }
  c.restore()
  let lx=X-w*.36-mx*42,ly=Y-my*20
  c.drawImage(skyline,lx,ly,1.8*w,h)
  for(let [a,b,j,f] of lights)if(f>.53)flare(lx+w*a/1000,ly+h*b/1000,(6+4*sin(j*74+t*1.46))*S)
  c.save()
  c.globalCompositeOperation='lighter'
  for(let [a,b,z,j] of dust){
   let px=X+(a*1.68-.28)*w+mx*z*70+sin(j*13+t*.32)*14,py=Y+h*((b+1-(t*.021*(.34+z))%1)%1)+my*z*37
   if(!mobile&&px<W*.482&&py<barTop)continue
   c.fillStyle=j<.34?'#fff4ea80':'#ff1d36ad';let f=(.4+z*1.3)*S*(.7+.3*cos(t*2+j*35));c.fillRect(px,py,f,f)
   if(z>.94)flare(px,py,6*S)
  }
  c.restore()
 }
 if(img.complete)texture();else img.onload=texture
 function size(){
 W=scene.clientWidth;H=scene.clientHeight;mobile=W<=820;D=min(devicePixelRatio||1,1.85,2600/W)
 canvas.width=W*D;canvas.height=H*D;c.setTransform(D,0,0,D,0,0)
 bottom=H-strip.offsetHeight
 let introB=intro.offsetTop+intro.offsetHeight
 topH=mobile?intro.offsetTop+1:bottom
 h=mobile?min(topH-54,W*1.08):min(bottom-51,W*.57,1020)
 w=h;x=mobile?(W-w)/2:W/2+min(W*.232,375)-w*.535
 y=mobile?topH-h-11:bottom-h+6
 anchor=max(W*.027,W*.5-804)
 copyRight=intro.offsetLeft+$('.wide').offsetLeft+intro.offsetWidth
 barTop=mobile?topH*.45:introB+12
 const r=orbit.getBoundingClientRect(),s=scene.getBoundingClientRect()
 originX=r.left+r.width*.5;originY=r.top-s.top+r.height*(mobile?.61:.70);chartWidth=r.width*.85;chartHeight=min(r.height*(mobile?.44:.54),chartWidth*.53)
 needs=true
 }
 new ResizeObserver(size).observe(scene);new ResizeObserver(size).observe(intro)
 document.fonts.ready.then(size);size()
 new IntersectionObserver(([e])=>{active=e.isIntersecting;needs=true}).observe(scene)
 addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY},{passive:true})
 function setStep(n){stage=n;needs=true
 $$('#steps button').forEach((e,i)=>e.setAttribute('aria-pressed',i===n))
 $('#task').textContent=['Excel supplies monthly revenue and costs. Each pair of columns represents one month.','Python subtracts costs from revenue and checks that the totals balance across all 12 months.','Switch metrics and select a month to inspect the figures behind the annual total.'][n]
 update()
 }
 function update(){
 let data=series[selected];let val=focus<0?data.reduce((a,v)=>a+v,0):data[focus]
 $('.total').textContent='AED '+(val*1000).toLocaleString('en-US')
 $('#period').textContent=(focus<0?'Annual '+names[selected].toLowerCase():months[focus]+' '+names[selected].toLowerCase())+' · Sample data'
 orbit.setAttribute('aria-label',$('#period').textContent+', '+$('.total').textContent+'. Use arrow keys for months, Home to reset.')
 $$('#metrics button').forEach((e,i)=>e.setAttribute('aria-pressed',selected===i))
 needs=true
 }
 function choose(j){focus=j;update()}
 function startWorkflow(){runStart=t;chosen(0);setStep(paused?2:0);if(paused)runStart=-10}
 function chosen(i){selected=i;focus=-1;update()}
 $$('#steps button').forEach((b,i)=>{b.setAttribute('aria-label',b.textContent);b.onclick=()=>{runStart=-10;chosen([0,2,0][i]);setStep(i)}})
 $$('#metrics button').forEach((b,i)=>b.onclick=()=>{runStart=-10;chosen(i);setStep(2)})
 orbit.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return
  e.preventDefault();runStart=-10
  choose(e.key==='Home'?-1:e.key==='ArrowLeft'?(focus<1?11:focus-1):(focus+1)%12)
 }
 orbit.onclick=e=>{
  if(!hit.length)return
  runStart=-10
  const ix=hit.reduce((a,p,i)=>abs(p[0]-e.clientX)<abs(hit[a][0]-e.clientX)?i:a,0)
  choose(ix===focus?-1:ix)
 }
 setStep(2)
 let lastScroll=0,settled=0
 function frame(now){
 requestAnimationFrame(frame)
 if(!active||document.hidden||dialog.open){lt=now;return}
 const raw=-scene.parentElement.getBoundingClientRect().top/H
 const p=clamp(raw),out=paused?0:smooth(1,1.68,raw)
 if(p!==prev)lastScroll=now
 const target=paused||now-lastScroll>145?(p<.355?0:1):smooth(.018,.68,p)
 settled=paused||prev<0?target:mix(settled,target,1-Math.exp(-min(.1,(now-lt)/1000)*13))
 if(abs(settled-target)<.001)settled=target
 const q=settled
 if(!needs&&p===prev&&paused)return
 let dt=min(.15,(now-lt)/1000);lt=now;prev=p;needs=false
 if(!paused)t+=dt
 let follow=paused?1:1-Math.exp(-dt*8)
 mx=mix(mx,!paused&&mouse.x>=0?mouse.x/W-.5:0,follow);my=mix(my,!paused&&mouse.y>=0?mouse.y/H-.5:0,follow)
 rot=mix(rot,paused?0:.065*sin(t*.52)+mx*.13,follow)
 let alpha=1-smooth(.04,.45,q),beta=smooth(.48,.95,q)
 intro.style.opacity=strip.style.opacity=alpha;intro.style.transform='translateY('+(-q*H*.31)+'px)'
 intro.inert=strip.inert=q>.38;lab.inert=q<.52;lab.style.opacity=beta*(1-out);scene.style.opacity=1-out*.91
 lab.style.transform='translateY('+((1-beta)*55)+'px)'
 if(q>.92&&!played){played=true;startWorkflow()}
 if(runStart>=0){
 let elapsed=t-runStart,next=paused?2:min(2,Math.floor(elapsed/1.55))
 if(next!==stage){chosen([0,2,0][next]);setStep(next)}
 if(next===2)runStart=-10
 }
 values.forEach((v,i)=>values[i]=mix(v,series[selected][i],follow))
 c.clearRect(0,0,W,H)
 if(q<1)portrait(q)
 c.save()
 if(out){
  c.translate(originX,originY);c.scale(1-out*.25,1-out*.36);c.translate(-originX,-originY)
 }
 bars(q)
 c.restore()
 if(q>.9){
  const bounds=scene.getBoundingClientRect()
  window.chartVertices=hit.map(([x,y])=>[originX+(x-originX)*(1-out*.25),bounds.top+originY+(y-originY)*(1-out*.36)])
 }
 if(mobile&&q<.45){
  c.save();c.globalAlpha=1-smooth(.01,.45,q)
  c.globalCompositeOperation='destination-out'
  const fade=c.createLinearGradient(0,topH-49,0,topH-4)
  fade.addColorStop(0,'transparent');fade.addColorStop(1,'black')
  c.fillStyle=fade;c.fillRect(0,topH-49,W,H)
  c.restore()
 }
 }
 function portrait(q){
 const X=x+mx*15,Y=y+my*9,S=h/546
 c.save();c.globalAlpha=1-smooth(.02,.52,q)
 horizon(X,Y,S)
 // Occlude the moving backdrop around the subject, retaining the surrounding city.
 c.save()
 c.translate(X+w*.468,Y+h*.408);c.scale(w,h*1.27)
 const shade=c.createRadialGradient(0,0,.21,0,0,.46)
 shade.addColorStop(0,'black');shade.addColorStop(.28,'#000f');shade.addColorStop(1,'transparent')
 c.fillStyle=shade;c.fillRect(-.55,-.55,1.1,1.1)
 c.restore()
 c.globalCompositeOperation='screen'
 if(tmp.width>300)c.drawImage(tmp,X,Y,w,h)
 c.globalCompositeOperation='lighter'
 for(let j=0;j<3;j++){
 const wave=sin(t*.8+j*1.5)
 c.beginPath()
 for(let k=0;k<path.length;k+=2){
 let v=path[k],dd=(j+1)*sin(k*.047+t*.8+j*.7),dz=cos(k*.018+t*.4)*8
 let xx=X+S*(v.x+mx*(dz+v.z)*.48+dd*.8), yy=Y+S*(v.y+my*v.z*.48+dd+wave*3)
 c.lineTo(xx,yy)
 }
 c.lineWidth=.7*S;c.strokeStyle='rgba(255,87,93,'+(.14+wave*.065)+')';c.stroke()
 }
 for(let k=0;k<19;k++){
 let index=(k*23+t*48)%440
 for(let j=0;j<17;j++){let a=path[Math.floor((index-j+440)%440)];let xx=X+(a.x+mx*a.z*.52+sin(k*32)*3)*S,yy=Y+(a.y+my*a.z*.52+sin(k*7)*3)*S
 c.fillStyle='rgba(255,84,98,'+(1-j/17)*.74+')';c.fillRect(xx,yy,1.4*S,1.4*S)
 if(!j)flare(xx,yy,(k%4===1?12:6)*S)
 }}
 c.restore()
 if(q>.005&&q<.996){
 c.save()
 const stride=mobile?3:2
 for(let n=0;n<cloud.length;n+=stride){
 let [u,v,color,a,b,z]=cloud[n],r=smooth(a*.28,.71+a*.28,q)
 if(r<=0||r>=1)continue
 let depth=sin(r*PI),angle=b*6.28+t*.38+4*r
 let ox=originX+(n%12-5.5)*chartWidth/12,oy=originY-series[0][n%12]*chartHeight/54*b
 let xx=mix(X+u*S,ox,r)+depth*(z-.4)*W*.26,yy=mix(Y+v*S,oy,r)+depth*(sin(angle)*H*.26-H*.12)
 let dz=1+depth*cos(angle)*.34
 let f=(1.05+z*1.85)*dz
 c.globalAlpha=min(1,depth*4);c.fillStyle=r<.45?color:n%5?'#ff2941':'#ffd4cb';c.fillRect(W/2+(xx-W/2)*dz,H/2+(yy-H/2)*dz,f,f)
 }
 c.restore()
 }
 }
 function bars(q){
 let a=rot-.23*q-.29*(1-q)+mx*.12*(1-q),angle=tilt*q+.12*(1-q)
 camera.position.set(24*sin(a)*cos(angle),24*sin(angle),24*cos(a)*cos(angle));camera.lookAt(0,0,0);camera.updateMatrixWorld()
 const gap=chartWidth/12,scale=24*Math.tan(PI/12)*gap
 function proj(i,j,k){v.set(i,j,k).project(camera);return [originX+scale*v.x,originY-scale*v.y]}
 const surf=(pts,fill,edge,w=1)=>{
  c.beginPath();for(let a of pts)c.lineTo(...a);c.closePath();c.fillStyle=fill;c.fill()
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
 }
 function line(pts,color,w){c.beginPath();for(let p of pts)c.lineTo(...p);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 const city=1-smooth(.04,.72,q),labOpacity=smooth(.26,.87,q)
 const base=mobile?topH*.96:bottom*.949,firstX=mobile?W*.02:anchor,endX=mobile?W*.55:x+w*.252
 let span=endX-firstX
 const growth=[0,.055,.024,.17,.12,.29,.36,.31,.48,.55,.71,1]
 const rise=mobile?topH*.10:max(28,min(bottom*.225,(base-barTop-10)*1.64))
 let points=[],heights=[],coords=[]
 for(let i=0;i<12;i++){
 let z=i/11,noise=sin(i*2.9+t*.88)*.023+my*.025
 let xx=firstX+z*span+mx*22*(1-z),yy=base-rise*(growth[i]+noise)-14
 if(!mobile&&xx<copyRight)yy=max(barTop+6,yy)
 coords.push([xx,yy])
 let hh=values[i]/54*chartHeight/gap
 heights.push(hh)
 let [tx,ty]=proj(i-5.5,hh,0)
 points.push([mix(xx,tx,q),mix(yy,ty,q)])
 }
 if(q<1){
 c.save();c.globalAlpha=city;c.globalCompositeOperation='lighter'
 for(let i=0;i<88;i++){
 let f=i/88*11,k=~~f,z=sin(i*397.41)*.5+.5,px=mix(coords[k][0],coords[k+1][0],f-k),py=mix(coords[k][1],coords[k+1][1],f-k)
 let wd=span/132*(1+z),ground=(mobile?topH:bottom)+7,ht=(ground-py)*(.23+.72*z)
 px+=mx*32*z
 let g=c.createLinearGradient(px,ground-ht,px,ground);g.addColorStop(0,'#ff163222');g.addColorStop(1,'#dc071107');c.fillStyle=g;c.fillRect(px,ground-ht,wd,ht)
 c.fillStyle=z>.72?'#ff3a5555':'#ec15353d'
 for(let u=0;u<ht;u+=6)if(sin(i*u+u*2.736)>-.2)c.fillRect(px+1,ground-ht+u,wd*.27,1.3)
 if(i%4===1){line([[px,ground-ht],[px,ground-ht-10]],'#fd465c59',.7);flare(px,ground-ht-10,5)}
 }
 c.restore()
 }
 if(labOpacity>0){
 c.save();c.globalAlpha=labOpacity
 surf([proj(-6.6,0,-2.2),proj(6.6,0,-2.2),proj(6.6,0,2.2),proj(-6.6,0,2.2)],'#410b1933','#ff54604d')
 for(let j=-6;j<=6;j++)line([proj(j,0,-2.2),proj(j,0,2.2)],'#f8aacc2a',1)
 for(let j=-2;j<=2;j++)line([proj(-6.6,0,j),proj(6.6,0,j)],'#ff909626',1)
 c.restore()
 }
 hit=points
 let order=Array.from({length:12},(_,i)=>a<0?11-i:i)
 function block(i,ht,z,clr){
 let u=i-5.5,f=mobile?.294:.31
 const pt=(xx,yy,zz)=>{let [x,y]=proj(u+xx,yy,z+zz);return [mix(coords[i][0]+xx*span/11*.55,x,q),mix((mobile?topH:bottom)+(coords[i][1]-(mobile?topH:bottom))*(yy/ht)+zz*6,y,q)]}
 const pt1=pt(-f,ht,f),pt2=pt(f,ht,f),pt3=pt(f,ht,-f),pt4=pt(-f,ht,-f),s=sin(a)*24-u>0?f:-f
 let g=c.createLinearGradient(...pt1,...pt(-f,0,f));g.addColorStop(0,clr?'#fff3ec':'#ff344e');g.addColorStop(.12,clr?'#ff7682':'#cf082c');g.addColorStop(1,'#48051444')
 let edge=clr?'#ffb6ac':'#ff405999'
 surf([pt(s,0,-f),pt(s,0,f),pt(s,ht,f),pt(s,ht,-f)],clr?'#ff4059':'#570416bd',edge,.7)
 surf([pt(-f,0,f),pt(f,0,f),pt2,pt1],g,edge,.85)
 surf([pt1,pt2,pt3,pt4],clr?'white':'#ff8891','#ffc5c9',.8)
 }
 c.save();c.globalAlpha=.23+.77*labOpacity
 if(stage===0&&q>.95)for(let i of order)block(i,cost[i]/54*chartHeight/gap,-1.3,true)
 for(let i of order)block(i,heights[i],0,i===focus)
 c.restore()
 c.save();c.globalAlpha=1-.55*labOpacity;c.lineJoin='round'
 if(q<1){for(let i=0;i<12;i++){let [xx,yy]=points[i];line([[xx,yy],[xx,bottom-(mobile?bottom-topH:0)]],'rgba(240,54,78,'+city*.4+')',.85)}}
 c.shadowBlur=13;c.shadowColor='#ff0b32';line(points,'#ff1539',3);c.shadowBlur=5;line(points,'#ffece6',1.3);c.shadowBlur=0;c.globalCompositeOperation='lighter'
 points.forEach(([x,y],i)=>flare(x,y,i===focus?27:mobile?8:13+sin(i+t)*3))
 for(let j=0;j<2;j++){
 let val=(t*2.6+j*5.5)%11,i=~~val,k=val-i
 flare(mix(points[i][0],points[i+1][0],k),mix(points[i][1],points[i+1][1],k),mobile?13:24)
 }
 c.restore()
 if(labOpacity>0){c.save();c.globalAlpha=labOpacity;c.textAlign='center';c.font='12px Plex, monospace'
 points.forEach(([x,y],i)=>{
 let b=proj(i-5.5,0,1)
 if((mobile||abs(rot)>.76)&&i%2&&i!==focus)return
 c.fillStyle=i===focus?'#fff':'#ccc5cb';c.fillText(months[i].slice(0,3),b[0],b[1]+24)
 if(i===focus||(!mobile&&abs(rot)<.45&&i%2===0))c.fillText(series[selected][i]+'k',x,y-14)
 });c.restore()}
 }
 requestAnimationFrame(frame)
 if(!scrollY)move('.intro>*',{opacity:[0,1],y:[15,0]},{duration:.68,delay:stagger(.07),ease})
}

import {flow} from './flow.js'
flow(reduce)
