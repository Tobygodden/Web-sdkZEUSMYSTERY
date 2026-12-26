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
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['turbo','stop'].includes(key)?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>'
}
export function mountDock(root,action,mark){
 root.className='lp'
 const btn=(key,label,content=icon(key))=>'<button type="button" class="'+key+'" data-id="'+key+'" aria-label="'+label+'">'+content+'</button>'
 const value=(key)=>'<span class="read '+key+'"><small>'+key+'</small><b></b></span>'
 root.innerHTML=btn('bonus','Buy bonus','<img alt=""><strong>BUY<br>BONUS</strong>')+
 btn('menu','Menu')+value('balance')+value('win')+btn('stake','Change bet',value('bet'))+
 '<div class="step">'+btn('up','Increase bet')+btn('down','Decrease bet')+'</div>'+
 btn('spin','Spin')+'<div class="tools">'+btn('auto','Autoplay')+btn('turbo','Turbo')+'</div>'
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
  for(const k of ['balance','win','bet'])root.querySelector('.'+k+' b').textContent=s[k]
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
