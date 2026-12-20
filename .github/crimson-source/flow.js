import {animate} from 'motion'
const {sin,cos,PI,min,max,pow}=Math
const tau=2*PI,clamp=t=>min(1,max(0,t)),mix=(x,y,t)=>x+(y-x)*t
function smooth(x){x=clamp(x);return x*x*(3-2*x)}
function dot(c,x,y,r,clr){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=clr;c.fill()}
function stroke(c,clr,width=1){c.lineWidth=width;c.strokeStyle=clr;c.stroke()}
function line(c,a,b,u,v,clr,w){c.beginPath();c.moveTo(a,b);c.lineTo(u,v);stroke(c,clr,w)}
function label(c,text,x,y,size,color='#fff',weight=600){
 c.font=weight+' '+size+'px Manrope, sans-serif';c.fillStyle=color;c.fillText(text,x,y)
}
function drawPreview(el,t,s){
 const cn=el.firstElementChild,c=cn.getContext('2d')
 if(cn.width!==800){cn.width=800;cn.height=506}
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,400,253)
 const type=el.dataset.demo
 const hot=el.matches(':hover')
 c.textAlign='left'
 if(type==='meridian'){
  label(c,'Revenue',29,39,15,'#efc4ca')
  label(c,'18 months',285,39,15,'#efc4ca')
  let series=[10,17,16,21,28,21,33,26,40,42,39,54,45,57,50,62,64,74]
  for(let j=0;j<4;j++)line(c,28,75+j*44,373,75+j*44,'#ffe0e322')
  let points=series.map((n,i)=>[30+i*20,207-n*1.86])
  let progress=(t*.135)%1
  for(let [i,[x,y]] of points.entries()){
   let h=(224-y)*.63*s*(.88+.09*sin(i+t))
   let grad=c.createLinearGradient(0,222-h,0,222)
   grad.addColorStop(0,'#ff355981');grad.addColorStop(1,'#77031c26')
   c.fillStyle=grad;c.fillRect(x-5,222-h,10,h)
  }
  c.save();c.beginPath();c.rect(0,0,390*s,241);c.clip()
  c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y))
  c.shadowColor='#ff2846';c.shadowBlur=16;stroke(c,'#ff2443',4);stroke(c,'#ffe4e5',1.65);c.shadowBlur=0
  let f=(hot?.86:progress)*17,i=Math.floor(f),x=30+f*20,y=mix(points[i][1],points[i+1][1],f-i)
  line(c,x,y,x,222,'#ff5067aa');dot(c,x,y,10,'#ff214657');dot(c,x,y,4,'white')
  c.restore()
 }else if(type==='payroll'){
  for(const [i,name] of ['Restaurant365','Humi'].entries()){
   c.textAlign='center';label(c,name,i?317:85,46,16)
   for(let j=0;j<4;j++){
    let x=i?264:31,y=67+j*39
    c.fillStyle='#ffffff09';c.beginPath();c.roundRect(x,y,106,29,6);c.fill();stroke(c,'#ffffff26')
    dot(c,x+14,y+14,4,i?'#ff7886':'#bcacb6')
    line(c,x+26,y+14,x+46+(i?28-j*5:10+j*5),y+14,'#a79aa6',3)
   }
  }
  for(let j=0;j<4;j++){
   let y=81+j*39,v=81+[1,3,0,2][j]*39
   c.beginPath();c.moveTo(137,y);c.bezierCurveTo(200,y,200,v,264,v);stroke(c,'#ff597266',1.25)
   let f=(t*.37+j*.24)%1
   let x=137+189*f-189*f*f+127*f*f*f
   c.shadowBlur=15;c.shadowColor='#ff0624';dot(c,x,mix(y,v,smooth(f)),3.1,'#ffb2be');c.shadowBlur=0
  }
 }else{
  c.textAlign='center'
  label(c,'Voice assistant',200,42,16,'#efc4ca')
  c.globalCompositeOperation='lighter'
  for(let j=0;j<30;j++){
   c.beginPath()
   for(let i=0;i<=154;i++){
    let a=i/154,b=j*.075+t*1.7,v=sin(PI*a)
    let y=132+(53*sin(a*14-b)+19*cos(22*a+b+t))*v*v*s
    c.lineTo(23+354*a,y+sin(j*.26+i*.065+t)*13*v)
   }
   stroke(c,j%7===0?'#ff7b8a88':'#ff12332b',.94)
  }
  c.globalCompositeOperation='source-over'
  for(let i=0;i<49;i++){
   let h=1+sin(i*.7+t)*sin(i*.7+t)*(1+6*sin(i*PI/49))
   line(c,56+i*6,214-h,56+i*6,214+h,'#ff8492ab',1.8)
  }
 }
}
export function flow(reduce){
 const all=q=>[...document.querySelectorAll(q)],one=q=>document.querySelector(q)
 const bg=one('#current'),c=bg.getContext('2d'),home=one('#home'),footer=one('footer')
 const previews=all('.live-art'),cards=all('.portal'),routes=all('.paths a')
 const pieces=all('.marks span, .selection .topline, .features a, .areas h2, .portal,.paths a,.channels a,.offer,.job,.entry,.study,.capture,.cert span,.logos span')
 const reveal=new IntersectionObserver(records=>{
  for(const {target:el,isIntersecting} of records){
   if(!isIntersecting)continue
   reveal.unobserve(el)
   if(reduce.matches || el.getBoundingClientRect().top<0)continue
   const i=[...el.parentElement.children].indexOf(el)
   animate(el,{opacity:[.04,1],y:[34,0],filter:['blur(4px)','blur(0px)']},{duration:.64,delay:(i%3)*.066,ease:[.18,.72,.18,1]})
  }
 },{threshold:0,rootMargin:'0px 0px 4% 0px'})
 pieces.forEach(el=>reveal.observe(el))
 for(const [i,el] of [...cards,...routes].entries()){
  el.style.setProperty('--lag',(-1.24*i)+'s')
  el.addEventListener('pointermove',e=>{
   if(e.pointerType==='touch'||reduce.matches)return
   const b=el.getBoundingClientRect(),x=(e.clientX-b.x)/b.width,y=(e.clientY-b.y)/b.height
   el.style.setProperty('--px',100*x+'%');el.style.setProperty('--py',100*y+'%')
   el.style.setProperty('--shift',((x-.5)*18)+'px')
   el.style.rotate=(.5-y)+' '+(x-.5)+' 0 '+(Math.hypot(x-.5,y-.5)*8)+'deg'
  })
  el.addEventListener('pointerleave',()=>{el.style.removeProperty('rotate');el.style.removeProperty('--shift');el.style.removeProperty('--px');el.style.removeProperty('--py')})
 }
 let W,H,D,px=.68,py=.5,mx=.68,my=.5,last=0,redraw=true,time=1
 function resize(){W=document.documentElement.clientWidth;H=innerHeight;D=min(1.5,devicePixelRatio||1,2340/W);bg.width=W*D;bg.height=H*D;c.setTransform(D,0,0,D,0,0);redraw=true}
 resize()
 addEventListener('resize',resize)
 addEventListener('scroll',()=>redraw=true,{passive:true})
 reduce.addEventListener('change',()=>redraw=true)
 addEventListener('pointermove',e=>{px=e.clientX/W;py=e.clientY/H},{passive:true})
 const glow=document.createElement('canvas');glow.width=glow.height=64
 const g=glow.getContext('2d'),shade=g.createRadialGradient(32,32,0,32,32,32)
 ;['#fff4e9','#ff5267','#ff18385c','#ff103016','#ff153000'].forEach((color,i)=>shade.addColorStop([0,.08,.2,.6,1][i],color))
 g.fillStyle=shade;g.fillRect(0,0,64,64)
 function light(x,y,r){c.drawImage(glow,x-r,y-r,r*2,r*2)}
 function frame(now){
  requestAnimationFrame(frame)
  if(document.hidden||(!redraw&&(reduce.matches||now-last<26)))return
  let dt=min(.06,(now-last)*.001);last=now;redraw=false
  if(!reduce.matches){time+=dt;mx=mix(mx,px,dt*5);my=mix(my,py,dt*5)}
  const top=home?home.getBoundingClientRect().bottom:0
  if(top>=H-1){if(bg.style.visibility!=="hidden")bg.style.visibility="hidden";return}
  if(bg.style.visibility==="hidden")bg.style.visibility="visible"
  c.clearRect(0,0,W,H)
  const floor=footer.getBoundingClientRect().top
  const t=time,exit=home?smooth((H-top)/(.7*H)):1
  const compact=W<760
  const workBoxes=previews.map(el=>el.getBoundingClientRect())
  const visible=cards.map(el=>el.getBoundingClientRect()).filter(b=>b.top<H+80&&b.bottom>0)
  // The original chart vertices feed a continuous helix as the chart leaves the viewport.
  if(home&&top>0&&window.chartVertices&&exit>0){
   c.save();c.globalCompositeOperation='lighter'
   let knotX=W*(.63+.15*sin(t*.36+exit*2)),knotY=top+55
   for(let [j,[x,y]] of window.chartVertices.entries()){
    let x1=x+cos(.5*j+t)*W*.1,u=knotX-sin(.7*j+exit*4)*W*.09
    c.globalAlpha=exit*.94
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x1,top-14,u,knotY-130,knotX,knotY)
    c.bezierCurveTo(knotX,top+120,.45*W,top+215,W*.04,top+165)
    stroke(c,'#fb1f4165',1)
    for(let n=0;n<65;n++){
     let a=(n/65+t*.17+j*.37)%1,b=1-a
     let k=b*b*b*x+3*b*b*a*x1+3*b*a*a*u+a*a*a*knotX+sin(n*13+j+t)*a*17
     let l=b*b*b*y+3*b*b*a*(top-14)+3*b*a*a*(knotY-130)+a*a*a*knotY
     c.fillStyle=n%4?'#fe264a':'#ffd9cd';c.fillRect(k,l,1.65,1.65)
     if(n%9===1)light(k,l,8)
    }
   }
   c.restore()
  }
  const attenuation=(home?1:.54)*exit
  c.save()
  // Parallel projected strands share the same phase in document space.
  const start=max(-75,top-200),scale=min(W,1660)
  for(let j=0;j<21;j++){
   c.beginPath()
   for(let y=start;y<H+100;y+=10){
    let v=(y+scrollY)*.0046+t*.21
    let angle=v*.89+j*.102+scrollY*.001+(mx-.5)*.53
    let z=sin(angle)*.37,depth=1/(1-z*.64)
    let x=W*.51+scale*(.38*sin(v+.3)+.165*cos(angle)*depth)+scale*.06*(mx-.5)*z
    c.lineTo(x,y+z*61+14*sin(angle*2+t))
   }
   c.globalAlpha=attenuation*(j%6===1?.19:.064);stroke(c,'#ff284d',j%6===1?1.1:.76)
  }
  c.globalCompositeOperation='lighter'
  for(let i=0;i<(compact?235:540);i++){
   let f=i*.75487766%1,z=sin(i*34.36+t*.26)
   let y=((i*.618034+20-t*.014-scrollY/(H+100)*(.4+f*.5))%1+1)%1*(H+100)-50
   let x=(f*W+26*sin(i+t*.45)+60*z*(mx-.5))
   if(y<start)continue
   let size=1.03+.77*z
   c.globalAlpha=attenuation*(.19+.19*z)
   c.fillStyle=i%6?'#ff3659':'#ffecdd';c.fillRect(x,y,size,size)
   if(i%14===0)light(x,y,8)
  }
  // Moving highlights travel with the strands between destinations, even when scroll is idle.
  if(home){
   for(let j=0;j<94;j++){
    const step=(j*.21345+t*.071+scrollY*.00058)%1,y=step*(H+150)-75
    if(y<start)continue
    const v=(y+scrollY)*.0046+t*.21,a=v*.89+(j%21)*.102+scrollY*.001+(mx-.5)*.53
    const z=sin(a)*.37
    const u=W*.51+scale*(.38*sin(v+.3)+.165*cos(a)/(1-z*.64))+scale*.06*(mx-.5)*z
    c.globalAlpha=attenuation*(.35+z*.6)
    light(u,y+z*61+14*sin(a*2+t),j%7===0?12:5)
   }
   for(const b of visible){
    let x=b.x+b.width*.5,y=b.y+min(144,b.height*.42)
    c.globalAlpha=.23*attenuation
    for(let j=0;j<3;j++){
     c.beginPath();c.moveTo(x-b.width*.7,y-80+j*5)
     c.bezierCurveTo(x-b.width*.46,y-70,x-b.width*.5,y+110+j*11,x,y)
     c.bezierCurveTo(x+b.width*.55,y-95+j*7,x+b.width*.49,y+27+j*8,x+b.width*.7,y+24)
     stroke(c,'#ff335967')
    }
   }
  }
  // The trail folds into a rotating torus knot beside the final contact links.
  if(floor<H){
   const radius=min(202,W*(compact?.27:.145)),cx=compact?W*.82:W*.83,cy=floor+(compact?195:185)
   const angle=t*.32+scrollY*.0016+mx*.44
   c.globalAlpha=compact?.32:.68
   for(let j=0;j<15;j++){
    c.beginPath()
    for(let k=0;k<=162;k++){
     let a=k/162*tau,r=.64+.225*cos(3*a+angle)+j*.009
     let u=r*cos(2*a),v=r*sin(2*a),z=.43*sin(3*a+angle+j*.06)
     let xx=u*cos(angle)-z*sin(angle),zz=u*sin(angle)+z*cos(angle)
     const scale=radius/(1-zz*.27)
     let x=cx+scale*xx,y=cy+scale*(v*.75+zz*(.32+my*.16))
     c.lineTo(x,y)
     if(j%4===0&&(k+Math.floor(t*13+j*5))%19===0)light(x,y,6+zz*3)
    }
    stroke(c,j%5?'#ed123742':'#ff566c81',1)
   }
  }
  c.restore()
  workBoxes.forEach((b,i)=>{
   if(b.bottom<0||b.top>H)return
   drawPreview(previews[i],t,reduce.matches?1:smooth((H-b.top)/(b.height*.79)))
  })
 }
 requestAnimationFrame(frame)
}
