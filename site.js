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
 // Project search: forgiving about Arabic spelling, works together with the field filter.
 const q=$('#q'),qSay=$('#q-say'),qClear=$('#q-clear'),ar=root.lang==='ar',fold=s=>s.toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0640\u0300-\u036f]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/(^|\s)(?:ال|وال|بال|لل)(?=\S{2})/g,'$1')
 const list=all('.prj').map(e=>({e,k:fold(e.dataset.k)})),count=n=>ar?n===0?'لا يوجد مشروع بهذا البحث.':n===1?'مشروع واحد':n===2?'مشروعان':n<11?n+' مشاريع':n+' مشروعًا':n?n+(n===1?' project':' projects'):'No project matches this search.'
 const seek=()=>{const w=fold(q.value.trim()).split(/\s+/).filter(Boolean),field=$('[name=field]:checked').value;let n=0
  list.forEach(p=>{const on=w.every(x=>p.k.includes(x));p.e.hidden=!on;if(on&&(field==='all'||p.e.closest('.grp').dataset.g===field))n++})
  all('.grp').forEach(g=>g.classList.toggle('none',!g.querySelector('.prj:not([hidden])')));qClear.hidden=!q.value;qSay.textContent=w.length?count(n):''}
 $('#seek').hidden=false;q.oninput=()=>{if(q.value&&!$('[name=field]').checked)$('[name=field]').checked=true;seek()};all('[name=field]').forEach(r=>r.addEventListener('change',seek))
 qClear.onclick=()=>{q.value='';seek();q.focus()};if(q.value)seek()
 all('[data-find]').forEach(a=>a.addEventListener('click',()=>{q.value=a.dataset.find;q.oninput()}));all('#facts a[href="#work"]:not([data-find])').forEach(a=>a.addEventListener('click',()=>{q.value='';q.oninput()}))
 const reveal=h=>{const p=/^#[\w-]+$/.test(h)&&$(h);if(p&&p.matches('.prj')&&!p.checkVisibility()){q.value='';$('[name=field]').checked=true;seek();p.scrollIntoView()}}
 addEventListener('hashchange',()=>reveal(location.hash));document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a)reveal(a.hash)});reveal(location.hash)
 const lang=$('.lang'),links=all('#nav a'),secs=links.map(a=>$(a.hash)),base=lang.getAttribute('href')
 let queued=false
 const spy=()=>{queued=false
  const end=innerHeight+scrollY>=root.scrollHeight-4,cur=end?secs.at(-1):secs.findLast(s=>s.getBoundingClientRect().top<=innerHeight*.35)
  links.forEach((a,i)=>secs[i]===cur?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))
  lang.href=base+(cur?'#'+cur.id:'')}
 addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(spy)}},{passive:true});addEventListener('resize',spy,{passive:true});spy()
}
