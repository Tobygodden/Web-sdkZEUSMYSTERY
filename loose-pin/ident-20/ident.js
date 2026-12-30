const $=q=>document.querySelector(q),canvas=$('canvas'),ctx=canvas.getContext('2d',{alpha:true})
const main=$('main'),sky=$('#sky'),haze=$('#haze'),status=$('#status')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const art=async name=>{const image=new Image();image.src='./'+name+'.webp';await image.decode();return image}
const clamp=x=>Math.min(1,Math.max(0,x)),ramp=(v,a,b)=>clamp((v-a)/(b-a))
const ease=(t,a,b)=>{const v=ramp(t,a,b);return v*v*(3-2*v)}
const bell=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c)
const pi=Math.PI,lime='#cbff00',blue='#68dfff'
let w,h,unit,mark,logo,raf,start,rate,elapsed=0,ready=false,finishAt,context,enabled=false
const layer=(x,y)=>Object.assign(document.createElement('canvas'),{width:x,height:y})
const word=layer(1998,310),wc=word.getContext('2d')
function fit(){
 const d=Math.min(devicePixelRatio,2,Math.sqrt(3500000/(main.clientWidth*main.clientHeight)))
 w=canvas.width=Math.round(main.clientWidth*d);h=canvas.height=Math.round(main.clientHeight*d)
 unit=Math.min(w/1240,h/635,1.98*d)
 ctx.setTransform(unit,0,0,unit,w/2,h/2)
}
function path(d,color,width){
 ctx.beginPath();const p=new Path2D(d)
 if(width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(p)}
 else{ctx.fillStyle=color;ctx.fill(p)}
}
function orb(x,y,r,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*pi);ctx.fill()
}
const lights={}
function light(x,y,rx,ry,color,strength){
 if(strength<=0)return
 if(!lights[color]){
 const tile=lights[color]=layer(160,160),g=tile.getContext('2d')
 const fill=g.createRadialGradient(80,80,0,80,80,80)
 fill.addColorStop(0,color);fill.addColorStop(.25,color+'70');fill.addColorStop(1,color+'00')
 g.fillStyle=fill;g.fillRect(0,0,160,160)
 }
 ctx.save();ctx.globalAlpha*=clamp(strength);ctx.globalCompositeOperation='lighter'
 ctx.drawImage(lights[color],x-rx,y-ry,rx*2,ry*2);ctx.restore()
}
let seed=77
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const dust=Array.from({length:88},()=>[rand()*2*pi,.25+.75*rand(),rand(),rand()])
function embers(t,x,y,color,n,pull=false){
 ctx.save();ctx.globalCompositeOperation='lighter'
 for(let i=0;i<n;i++){
 const [a,k,b,c]=dust[i],u=pull?((t+b)%1):t-b*.15
 if(u<0||u>=1)continue
 const dist=(1-(1-u)**3)*k*(pull?174:415)
 const dx=pull?-.95:Math.cos(a),dy=Math.sin(a)*(pull?.36:.7)
 const px=x+dx*dist,py=y+dy*dist+u*u*45
 ctx.globalAlpha=(1-u)**2;ctx.strokeStyle=c>.8?'#ffffff':color;ctx.lineWidth=.75+b*2.1
 ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-dx*(1-u)*32,py-dy*(1-u)*32);ctx.stroke()
 }
 ctx.restore()
}
// Hold the fixed collar on the mascot. Its detachable steel ring has its own pivot.
const body=new Path2D('M0 0H480V80L388 79L359 87L339 100L318 116L299 149L292 190L328 241L352 480H0Z')
const eye=new Path2D('M106 247 Q141 278 186 295 Q169 321 132 308 Q93 290 106 247Z')
function mascot(t,force,catching){
 const pop=ramp(t,30,540),rise=1-Math.pow(1-pop,3)*Math.cos(5.6*pop)
 const kick=bell(t,505,598,790),jolt=bell(t,595,713,1080)
 const tilt=-.24*(1-rise)+force*.115-jolt*.105-.09*catching
 const bx=-423+24*force-14*jolt-13*catching,by=-26+100*(1-rise)+6*kick
 const size=.66*(.84+.16*rise)
 ctx.save();ctx.translate(bx,by);ctx.rotate(tilt);ctx.scale(size,size);ctx.translate(-194,-292)
 ctx.save();ctx.clip(body);ctx.drawImage(mark,0,0,480,480);ctx.restore()
 const blink=bell(t,485,552,631)+bell(t,2400,2455,2550)
 ctx.save();ctx.clip(eye);ctx.fillStyle='white';ctx.fillRect(87,230,110,100)
 orb(152+14*ease(t,660,1490)-16*ease(t,2090,2300),274+6*force,21,'#08090a')
 if(blink>0){ctx.fillStyle=lime;ctx.fillRect(88,225,115,22+blink*75)}
 ctx.restore()
 ctx.restore()
 const pt=(x,y)=>[bx+size*((x-194)*Math.cos(tilt)-(y-292)*Math.sin(tilt)),by+size*((x-194)*Math.sin(tilt)+(y-292)*Math.cos(tilt))]
 return [pt(384,176),pt(368,106)]
}
function ring(x,y,angle,twist,t){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(twist,1)
 const g=ctx.createLinearGradient(-39,-54,42,52)
 for(const [s,c] of [[0,'#ffffff'],[.18,lime],[.39,'#a9cf0c'],[.54,'#e5ff9a'],[.72,lime],[1,'#79ad08']])g.addColorStop(s,c)
 for(const [r,c,b] of [[48,'#060707',20],[48,g,11],[53,'#eeffbd',1.2]]){
 ctx.beginPath();ctx.arc(0,0,r,0,2*pi);ctx.lineWidth=b;ctx.strokeStyle=c;ctx.stroke()
 }
 const a=t*.004-1.2
 ctx.beginPath();ctx.arc(0,0,48,a,a+.52);ctx.lineWidth=3;ctx.strokeStyle='white';ctx.stroke()
 light(49*Math.cos(a),49*Math.sin(a),24,24,'#edffae',.7)
 ctx.restore()
}
function drawWord(t,p,back){
 const x=-248-25*back,y=-52-19*back,width=788,height=122
 ctx.save();ctx.beginPath()
 const edge=x-65+905*p
 ctx.moveTo(x,y);ctx.lineTo(edge+44,y);ctx.lineTo(edge-12,y+height);ctx.lineTo(x,y+height);ctx.clip()
 const sweep=ramp(t,1310,2090)
 if(sweep>0&&sweep<1){
 wc.clearRect(0,0,1998,310);wc.drawImage(logo,549,114,1998,310,0,0,1998,310)
 wc.globalCompositeOperation='source-atop'
 const k=sweep*2600-420, shine=wc.createLinearGradient(k,0,k+250,120)
 for(const [n,c] of [[0,'#ffffff00'],[.2,'#57748244'],[.29,'#bdeada22'],[.46,'white'],[.68,'#63778a30'],[1,'#ffffff00']])shine.addColorStop(n,c)
 wc.fillStyle=shine;wc.fillRect(0,0,1998,310);wc.globalCompositeOperation='source-over'
 ctx.drawImage(word,x,y,width,height)
 }else ctx.drawImage(logo,549,114,1998,310,x,y,width,height)
 ctx.restore()
}
function draw(t){
 const z=finishAt===null?-1:t-finishAt
 const still=reduced.matches
 const reveal=still?ease(z,0,220):ease(z,85,570)
 sky.style.opacity=reveal
 sky.style.transform='scale('+(still?1:1+.13*(1-ease(z,50,955)))+')'
 canvas.style.opacity=1-reveal
 haze.style.opacity=(1-reveal)*ease(t,0,540)
 ctx.clearRect(-w/unit,-h/unit,2*w/unit,2*h/unit)
 if(reveal>=1)return
 const p=still?1:ease(t,585,1820)
 const back=still?1:ease(t,2165,2435)
 const impact=still?0:bell(t,2400,2450,2700)
 const pull=still?0:bell(t,255,573,665)+.32*bell(t,750,910,1340)
 const launch=still?0:bell(t,575,629,950)
 ctx.save()
 ctx.globalAlpha=still?1:ease(t,0,300)
 ctx.translate(0,35)
 const punch=1+.023*impact+.034*ease(z,0,235)
 ctx.scale(punch,punch)
 if(!still){
 for(const [a,k,b,c] of dust){
 const x=Math.cos(a)*(180+790*k),y=Math.sin(a)*k*435-13*Math.sin(t/1110+b*7)
 orb(x,y,b*1.55+.45,'rgba(192,226,127,'+(.04+c*.27*(.65+.35*Math.sin(t/450+b*12)))+')')
 }
 }
 const shift=still?0:1-ease(t,420,970)
 const bar=(1-back)*ease(t,575,910)
 const sx=394*shift
 light(-412+sx,101-43*shift,179,28,lime,.125)
 ctx.save();ctx.translate(sx,-43*shift)
 const [home,hook]=mascot(still?2700:t,pull,impact)
 ctx.restore()
 home[0]+=sx;home[1]-=43*shift;hook[0]+=sx;hook[1]-=43*shift
 const arc=Math.sin(pi*back)
 // The hook leaves with the body. Give the ring its own momentum while
 // the counterweight slides left, then reunite both on the return arc.
 const detach=ease(t,550,815)
 const flight=48+442*p
 const x=home[0]+(flight-home[0])*detach*(1-back)
 const y=home[1]+(-119-home[1])*detach*(1-back)-104*arc-19*launch
 const length=Math.max(0,x-hook[0])
 ctx.save();ctx.globalAlpha*=bar
 ctx.fillStyle='#30352b';ctx.fillRect(-294+sx,-120,785-sx,3)
 for(let j=0;j<=40;j++){
 if(19.5*j<sx)continue;ctx.fillStyle=j%5?'#ffffff24':'#ecffd678';ctx.fillRect(-289+19.5*j,-134,1.6,j%5?3:7)
 }
 ctx.fillStyle=lime;ctx.fillRect(hook[0],-121,length,4.7)
 light(hook[0]+length/2,-119,length/2,20,lime,.21*p)
 ctx.restore()
 const twist=1-.5*Math.sin(pi*p)**2-.86*Math.sin(2*pi*back)**2
 const a=.3*launch-.18*Math.sin(pi*p)+pi*2*back
 if(!still&&t<2480){
 light(x,y,135,108,lime,.13+.34*launch)
 if(t>630&&t<1810)embers(t/300,x-35,y,lime,25,true)
 if(t>570)embers((t-570)/495,hook[0],hook[1],lime,43)
 }
 drawWord(t,still?1:ease(t,829,1810),back)
 ring(x,y,a,twist,still?0:t)
 // Front edge of the hinge crosses the ring again as it seats.
 ctx.save();ctx.translate(...hook);ctx.rotate(pull*.115-.09*impact);ctx.lineCap='round'
 const latch='M-9 -21 Q4 -10 5 7 Q6 13 -1 12'
 path(latch,'#08090a',16);path(latch,lime,8)
 ctx.restore()
 const sign=still?1:ease(t,1905,2110)
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle'
 if(sign<1){
 ctx.globalAlpha*=1-ease(t,1815,1900)
 ctx.font='700 32px LP, sans-serif';ctx.fillStyle='#ccd2ca'
 ctx.fillText(Math.round(p*(ready?100:94))+' %',0,132)
 }
 ctx.restore()
 ctx.save();ctx.globalAlpha*=sign
 ctx.font='700 36px LP, sans-serif';ctx.fillStyle=lime;ctx.textAlign='center';ctx.textBaseline='middle'
 const letters='EXPECT TROUBLE.'
 for(let j=0;j<letters.length;j++){
 const f=still?1:ease(t,1875+j*11,2070+j*11)
 ctx.save();ctx.globalAlpha*=f;ctx.fillText(letters[j],(j-7)*26,135+18*(1-f));ctx.restore()
 }
 for(const dir of [-1,1]){
 ctx.save();ctx.scale(dir,1);ctx.fillStyle='#caff0088';ctx.fillRect(222,134,109*sign,2)
 path('M340 128h5l-6 14h-5z M350 128h5l-6 14h-5z',lime);ctx.restore()
 }
 ctx.restore()
 if(!still){
 light(hook[0],hook[1],270,215,blue,impact)
 embers((t-2434)/555,hook[0],hook[1],blue,78)
 const flash=bell(z,0,138,495)
 light(0,0,w/unit,h/unit,'#147aff',flash)
 light(0,0,w/unit,41+flash*116,'#acfcff',flash)
 light(0,0,620,370,'#d9ffff',flash*.81)
 }
 ctx.restore()
}
function play(speed=1){
 cancelAnimationFrame(raf)
 main.classList.remove('done')
 status.hidden=true
 rate=speed;start=performance.now();finishAt=null;elapsed=0
 let cue=0
 const beats=[[200,155,.15,.1],[578,1770,.068,.085],[598,2680,.11,.04],[620,96,.14,.22],[1820,523,.114,.055],[2435,1300,.15,.065],[2460,2100,.12,.045],[2935,87,.32,.19]]
 function step(now){
 elapsed=Math.max(0,(now-start)*rate)
 if(!ready&&elapsed>1760){start=now-1760/rate;elapsed=1760}
 if(!reduced.matches)while(cue<beats.length&&elapsed>=beats[cue][0])tick(...beats[cue++])
 const min=reduced.matches?1300:2900
 if(ready&&elapsed>=min&&finishAt===null)finishAt=elapsed
 draw(elapsed)
 if(finishAt!==null&&elapsed-finishAt>=(reduced.matches?225:970)){
 main.classList.add('done')
 return
 }
 raf=requestAnimationFrame(step)
 }
 raf=requestAnimationFrame(step)
}
function tick(at,freq,duration,gain){
 if(!enabled||!context)return
 const t=context.currentTime,source=context.createOscillator(),env=context.createGain()
 source.type=freq>500?'triangle':'sine'
 source.frequency.setValueAtTime(freq,t)
 source.frequency.exponentialRampToValueAtTime(freq*(freq>500?.95:.42),t+duration)
 env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(gain,t+.004)
 env.gain.exponentialRampToValueAtTime(.0001,t+duration)
 source.connect(env).connect(context.destination);source.start(t);source.stop(t+duration+.005)
}
$('#sound').onclick=async()=>{
 if(!enabled){
 try{context??=new AudioContext();await context.resume()}catch{return}
 }
 enabled=!enabled
 $('#sound').title=enabled?'Mute':'Enable sound and replay'
 $('#sound').setAttribute('aria-label',$('#sound').title)
 $('#waves').setAttribute('d',enabled?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 10l5 5m0-5-5 5')
 if(enabled)play()
}
$('#replay').onclick=()=>play()
$('#slow').onclick=()=>play(.5)
let hiddenAt
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)hiddenAt=performance.now()
 else if(hiddenAt){start+=performance.now()-hiddenAt;hiddenAt=0}
})
new ResizeObserver(()=>{fit();if(mark&&logo)draw(elapsed)}).observe(main)
fit()
Promise.all([art('lpmark'),art('lplogo'),document.fonts.load('700 36px LP')]).then(assets=>{
 ;[mark,logo]=assets
 play()
 $('#sky img').decode().then(()=>ready=true).catch(()=>{status.hidden=false;status.textContent='Tap to retry';status.onclick=()=>location.reload()})
}).catch(()=>{status.textContent='Tap to retry';status.onclick=()=>location.reload()})
