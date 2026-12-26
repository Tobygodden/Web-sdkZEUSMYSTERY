import {mountDock as mountOld} from '../dock2/dock.js'
import {mountDock} from './dock.js'
const $=s=>document.querySelector(s),assets='../olympus2/',modal=$('dialog'),board=$('#board')
const themes=[
 ['Mystery of Zeus','temple_sky',5,3,'#ffdc65','#ffcb6b'],
 ['Prism Rush','storm',7,7,'#62ffdb','#b697ff'],
 ['Royal Ember','heaven',5,4,'#ff9565','#ffae67']
]
const values=[10,20,50,100,200,500,1000,2000],money=n=>(n/100).toLocaleString("en-US",{style:"currency",currency:"USD"})
let theme=0,index=3,balance=100000,win=0,busy=false,turbo=false,left=0,stop=false,quiet=false,feature=false
let total=0,ui=mountDock($('nav'),action,assets+'lpmark.webp')
function draw(){
 ui.render({quiet,total,remaining:left,balance:money(balance),win:win?money(win):'—',bet:money(values[index]),busy,turbo,stop:busy&&!feature&&left>0&&!stop,min:index===0,max:index===values.length-1})
}
const colors=['#fa5791','#6dcfff','#ffb345','#9b77ff','#3dffc9','#ff7164','#e8ff83']
function cell(i){
 let color=colors[i%7],symbol
 if(theme===0)symbol='<img alt="" src="'+assets+['HELMET','DELTA','WINGS','HORN','PI','PHI','SWORDS','SCATTER','MYSTERY','ALPHA','PILLAR','WILD'][i]+'.webp">'
 if(theme===1)symbol='<svg viewBox="0 0 100 100"><path fill="'+color+'" d="M50 3 91 26 91 74 50 97 9 74 9 26Z"/><path fill="#fff6" d="M9 26 50 3 91 26 69 38 31 38Z"/><path fill="#20123770" d="M9 74 31 38 50 97 91 74 69 38Z"/><path fill="#fff9" d="M50 14 72 29 34 29Z"/></svg>'
 if(theme===2)symbol=['A','K','Q','J','♠','♥','♦'][i]
 return '<div class="cell" style="color:'+color+'">'+symbol+'</div>'
}
function setup(t){
 theme=t
 const [title,bg,c,r,accent,trim]=themes[t]
 $('h1').textContent=title
 for(const [key,v] of Object.entries({accent,trim,ratio:c/r,cols:c,rows:r,scene:'url('+assets+bg+'.webp)'}))document.body.style.setProperty('--'+key,v)
 board.replaceChildren()
 for(let j=0;j<c;j++){
 const el=document.createElement('div');el.className='col'
 el.innerHTML='<div class="track">'+Array.from({length:r},(_,k)=>cell((j*5+k*3+Math.floor(j/2))%(t?7:12))).join('')+'</div>';board.append(el)
 }
 draw()
}
function panel(title,info,options){
 $('h2').textContent=title
 const a=$('article');a.replaceChildren()
 a.className=title==='Choose bet'?'bets':''
 if(info){let p=document.createElement('p');p.textContent=info;a.append(p)}
 for(const [label,fn,on] of options){
 const b=document.createElement('button');const [name,detail]=label.split(' · ')
 b.textContent=name
 if(detail){
 const tag=document.createElement('span');tag.textContent=detail;b.append(tag)
 }
 if(['On','Off'].includes(detail)){
 b.className='toggle';b.setAttribute('aria-pressed',detail==='On')
 b.onclick=()=>{fn();b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')}
 a.append(b);continue
 }
 if(on)b.className='selected'
 b.onclick=()=>{modal.close();fn()};a.append(b)
 }
 modal.showModal();modal.scrollTop=0
}
$('#close').onclick=()=>modal.close()
$('#scene').onclick=()=>{if(!busy)panel('Preview scenes','Same controls, different artwork and grid sizes.',themes.map(([name,,c,r],i)=>[name+' · '+c+' × '+r,()=>setup(i),i===theme]))}
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function run(n=1,mult=0){
 if(busy)return
 const cost=values[index]*(mult||1)
 if(cost>balance)return panel('Insufficient demo balance','Lower your bet or reset the demo balance.',[['Reset to $1,000',reset]])
 total=n;busy=true;feature=!!mult;stop=false;left=n;win=0
 if(mult)balance-=cost
 while(left&&!stop){
 if(!mult){if(balance<cost)break;balance-=cost;win=0}
 left--;draw()
 $('#status').textContent=mult?(mult===300?'Super bonus':'Bonus')+' · '+(n-left)+' / '+n:''
 await Promise.all([...board.querySelectorAll('.track')].map(async(el,j)=>{
 const rows=themes[theme][3],fresh=Array.from({length:rows},()=>cell(Math.floor(Math.random()*(theme?7:12)))).join('')
 el.innerHTML=fresh+fresh+el.innerHTML
 const a=el.animate([{transform:'translateY(-200%)'},{transform:'translateY(2%)',offset:.91},{transform:'translateY(0)'}],{duration:quiet?100:turbo?270+25*j:670+110*j,easing:'ease-in-out'})
 await a.finished;el.innerHTML=fresh
 }))
 win+=values[index]*(mult?(mult===300?30:10):[0,0,2,0,1][Math.floor(Math.random()*5)])
 if(!mult)balance+=win
 draw();if(left&&!stop)await wait(turbo?120:370)
 }
 if(mult)balance+=win
 busy=false;left=0;$('#status').textContent='';draw()
}
function reset(){balance=100000;win=0;draw()}
function action(k){
 if(k==='turbo'){turbo=!turbo;draw();return}
 if(busy&&!feature&&left&&k==='spin'){stop=true;draw();return}
 if(k==='menu')return panel('Loose Pin','Control preview only. Demo credits and illustrative payouts are independent of the symbols. No wallet connection.',[
 ['Turbo · '+(turbo?'On':'Off'),()=>action('turbo')],['Reduced motion · '+(quiet?'On':'Off'),()=>{quiet=!quiet;draw()}],...busy?[]:[['Switch scene',()=>$('#scene').click()],['Reset to $1,000',reset]]])
 if(busy)return
 if(k==='spin')return run()
 if(k==='auto')return panel('Autoplay','Total cost shown at '+money(values[index])+' per spin. Tap the square to stop after the current spin.',[5,10,20].map(n=>[n+' spins · '+money(values[index]*n),()=>run(n)]))
 if(k==='stake')return panel('Choose bet','',values.map((v,i)=>[money(v),()=>{index=i;draw()},index===i]))
 if(k==='bonus')return panel('Buy bonus','8 spins per feature. Bonus costs 100× your bet and Super costs 300×. Demo awards are fixed.',[100,300].map(m=>{
 const label=m===100?'Bonus':'Super bonus',price=money(values[index]*m)
 return [label+' · '+price,()=>panel(label,'Use '+price+' in demo credits for 8 spins?',[['Confirm '+price,()=>run(8,m),true],['Cancel',()=>{}]])]
 }))
 index=Math.min(values.length-1,Math.max(0,index+(k==='up'?1:-1)));draw()
}
modal.addEventListener('click',e=>{
 if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}
})
quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
setup(0)

document.querySelectorAll('[data-version]').forEach(btn=>btn.onclick=()=>{
 ui.destroy()
 const nav=$('nav')
 nav.removeAttribute('data-quiet')
 ui=(btn.dataset.version==='3'?mountDock:mountOld)(nav,action,assets+'lpmark.webp')
 document.querySelectorAll('[data-version]').forEach(b=>b.setAttribute('aria-pressed',b===btn))
 draw()
})
