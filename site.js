// Behaviour of the approved professional sections: recruiter brief, copy button, project filter, language switch.
'use strict'
{
 const root=document.documentElement,$=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],brief=$('#brief')
 const openBrief=()=>{if(!brief.open)brief.showModal()}
 all('[data-brief],[data-copy]').forEach(b=>b.hidden=false)
 $('[data-brief]').onclick=openBrief;$('[data-close]').onclick=()=>brief.close()
 brief.addEventListener('click',e=>{if(e.target===brief||e.target.closest('a'))brief.close()})
 const pick=()=>{const k=$('[name=track]:checked').value;all('.track').forEach(s=>s.hidden=s.dataset.t!==k)};all('[name=track]').forEach(r=>r.onchange=()=>{pick();brief.scrollTop=0});pick()
 if(new URLSearchParams(location.search).get('hr')==='1')openBrief()
 all('[data-copy]').forEach(b=>{const label=b.textContent;b.setAttribute('aria-live','polite');b.onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(b.dataset.copy)}catch{ok=false}b.textContent=ok?b.dataset.done:b.dataset.fail;setTimeout(()=>b.textContent=label,2200)}})
 const reveal=h=>{const p=/^#[\w-]+$/.test(h)&&$(h);if(p&&p.matches('.prj')&&!p.checkVisibility()){$('[name=field]').click();p.scrollIntoView()}}
 addEventListener('hashchange',()=>reveal(location.hash));document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a)reveal(a.hash)});reveal(location.hash)
 const lang=$('.lang'),links=all('#nav a'),secs=links.map(a=>$(a.hash)),base=lang.getAttribute('href')
 let queued=false
 const spy=()=>{queued=false
  const end=innerHeight+scrollY>=root.scrollHeight-4,cur=end?secs.at(-1):secs.findLast(s=>s.getBoundingClientRect().top<=innerHeight*.35)
  links.forEach((a,i)=>secs[i]===cur?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))
  lang.href=base+(cur?'#'+cur.id:'')}
 addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(spy)}},{passive:true});addEventListener('resize',spy,{passive:true});spy()
}
