const glyph={
 menu:'M3 6h18M3 12h12M3 18h18',
 down:'M5 12h14',up:'M5 12h14M12 5v14',
 auto:'M20.5 8a9 9 0 1 0 .1 8M20.5 3v5h-5',
 turbo:'M14 2 4 14h7l-1 8 10-13h-7z'
}
function icon(k){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='turbo'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="'+glyph[k]+'"/>'+(k==='auto'?'<path fill="currentColor" stroke="none" d="M9 7v10l8-5z"/>':'')+'</svg>'
}
const arrow='M7 34A26 26 0 0 1 49 12L55 6V26H35L42 19A16 16 0 0 0 17 34Z'
const dial='<svg aria-hidden="true" viewBox="0 0 64 64"><g fill="currentColor"><path d="'+arrow+'"/><path transform="rotate(180 32 32)" d="'+arrow+'"/></g><rect x="18" y="18" width="28" height="28" rx="4"/></svg>'
export function mountDock(root,action,mark){
 root.className='apex'
 const button=(k,label,child=icon(k))=>'<button class="'+k+'" data-key="'+k+'" aria-label="'+label+'">'+child+'</button>'
 const read=k=>'<span class="meter '+k+'"><small>'+k+'</small><b></b></span>'
 root.innerHTML=button('bonus','Buy bonus','<img alt=""><em>BUY <br>BONUS</em>')+
 button('menu','Menu')+read('balance')+read('win')+
 button('down','Decrease bet')+button('stake','Choose bet',read('bet'))+button('up','Increase bet')+
 button('spin','Spin',dial)+button('auto','Autoplay',icon('auto')+'<strong></strong><small>Auto</small>')+
 button('turbo','Turbo',icon('turbo')+'<small>Turbo</small>')
 root.querySelector('img').src=mark
 const keys=Object.fromEntries([...root.querySelectorAll('button')].map(el=>[el.dataset.key,el]))
 root.onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)action(b.dataset.key)}
 const fit=()=>root.querySelectorAll('b').forEach(el=>{
  el.style.fontSize=''
  if(el.scrollWidth>el.clientWidth)el.style.fontSize=(parseFloat(getComputedStyle(el).fontSize)*el.clientWidth/el.scrollWidth-.5)+'px'
 })
 const observer=new ResizeObserver(fit)
 observer.observe(root)
 document.fonts.ready.then(fit)
 return {destroy(){observer.disconnect();root.onclick=null;root.replaceChildren()},render(s){
  root.classList.toggle('quiet',s.quiet)
  root.classList.toggle('busy',s.busy)
  root.classList.toggle('stopping',s.stop)
  root.style.setProperty('--progress',100*s.remaining/Math.max(s.total,1)+'%')
  keys.turbo.setAttribute('aria-pressed',s.turbo)
  keys.spin.setAttribute('aria-label',s.stop?'Stop autoplay':'Spin')
  keys.auto.querySelector('strong').textContent=s.remaining
  keys.auto.querySelector('small').textContent=s.stop?'Left':'Auto'
  for(const k of ['bonus','up','down','stake','auto'])keys[k].disabled=s.busy||k==='up'&&s.max||k==='down'&&s.min
  keys.spin.disabled=s.busy&&!s.stop
  for(const k of ['bet','balance','win']){
   const b=root.querySelector('.'+k+' b')
   if(b.textContent===s[k])continue
   if(b.textContent&&!s.quiet&&!matchMedia('(prefers-reduced-motion: reduce)').matches)b.animate([{opacity:.6,transform:'translateY(2px)'},{opacity:1,transform:'none'}],{duration:160})
   b.textContent=s[k]
  }
  fit()
 }}
}
