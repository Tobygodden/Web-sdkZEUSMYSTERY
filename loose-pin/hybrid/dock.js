// UI only. Host supplies formatted values and owns all game state.
const paths={
 menu:'M4 6h16M4 12h12M4 18h16',
 up:'M5 12h14M12 5v14',down:'M5 12h14',
 spin:'M20 11A8 8 0 0 0 6 6L4 9m0-5v5h5M4 13a8 8 0 0 0 14 5l2-3m0 5v-5h-5',
 auto:'M20 9a8.5 8.5 0 1 0 0 7M20 4v5h-5M10 9l5 3-5 3z',
 turbo:'M14 2 4 14h7l-1 8 10-13h-7z',
 stop:'M6 6h12v12H6z'
}
export function icon(key){
 if(key==='spin')return '<svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true"><path id="lp-arrow" d="M3 24A21 21 0 0 1 38.6 8.9L44 4v17H27l6.5-6.5A13.5 13.5 0 0 0 10.5 24Z"/><path transform="rotate(180 24 24)" d="M3 24A21 21 0 0 1 38.6 8.9L44 4v17H27l6.5-6.5A13.5 13.5 0 0 0 10.5 24Z"/></svg>'
 if(key==='auto')return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 6.9 17 12l-8 5.1z"/><path d="M20 8a9 9 0 1 0 0 8M20 3v5h-5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.1"/></svg>' 
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['turbo','stop'].includes(key)?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>'
}
export function mountDock(root,action,mark){
 root.className='lp v3'
 const btn=(key,label,content=icon(key))=>'<button type="button" class="'+key+'" data-id="'+key+'" aria-label="'+label+'">'+content+'</button>'
 const value=(key)=>'<span class="read '+key+'"><small>'+key+'</small><b></b></span>'
 root.innerHTML=btn('bonus','Buy bonus','<img alt="" fetchpriority="high"><strong>BUY <br>BONUS</strong>')+
 btn('menu','Menu')+value('balance')+value('win')+btn('down','Decrease bet')+btn('stake','Change bet',value('bet'))+
 btn('up','Increase bet')+
 btn('spin','Spin')+btn('auto','Autoplay')+btn('turbo','Turbo')
 root.querySelector('img').src=mark
 const items=Object.fromEntries([...root.querySelectorAll('button')].map(b=>[b.dataset.id,b]))
 root.onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)action(b.dataset.id)}
 function fit(){
  root.querySelectorAll('b').forEach(b=>{
   b.style.fontSize=''
   if(b.scrollWidth>b.clientWidth)b.style.fontSize=Math.max(9,parseFloat(getComputedStyle(b).fontSize)*b.clientWidth/b.scrollWidth-0.4)+'px'
  })
 }
 const observer=new ResizeObserver(fit)
 observer.observe(root)
 return {destroy(){observer.disconnect();root.replaceChildren();root.onclick=null},render(s){
  root.toggleAttribute('data-quiet',!!s.quiet)
  root.style.setProperty('--progress',((s.remaining||0)/Math.max(1,s.total||1)*100)+'%')
  if(s.stop)items.auto.dataset.count=s.remaining
  else delete items.auto.dataset.count
  for(const k of ['balance','win','bet']){
   const el=root.querySelector('.'+k+' b')
   if(el.textContent===s[k])continue
   if(el.textContent&&k!=='balance'&&!s.quiet&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    el.animate([{transform:'translateY(2px)',opacity:.55},{transform:'none',opacity:1}],{duration:175})
   }
   el.textContent=s[k]
  }
  for(const k of ['bonus','stake','up','down','auto'])items[k].disabled=!!s.busy||(k==='up'&&s.max)||(k==='down'&&s.min)
  items.turbo.setAttribute('aria-pressed',!!s.turbo)
  const kind=s.stop?'stop':'spin'
  if(items.spin.dataset.kind!==kind){
   items.spin.innerHTML=icon(kind);items.spin.dataset.kind=kind
   items.spin.setAttribute('aria-label',s.stop?'Stop automatic spins':'Spin')
  }
  items.spin.disabled=!!s.busy&&!s.stop
  root.classList.toggle('busy',!!s.busy)
  fit()
 }}
}
