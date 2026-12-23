// The Intruder. One field of lines, one visitor. The field is the system; the plus that leaves the AB mark is you.
// Nothing about the visitor is stored or sent: the trail lives in the `trail` array and goes when the page closes.
'use strict'
{
const root=document.documentElement,$=s=>document.querySelector(s),t=(a,e)=>root.lang==='ar'?a:e,rtl=root.dir==='rtl'
const hero=$('#hero'),canvas=$('#lines'),ctx=canvas.getContext('2d'),story=$('#story'),you=$('#you'),stepIn=$('#step-in'),place=$('.place'),copy=$('.h-copy')
const calm=matchMedia('(prefers-reduced-motion:reduce)')
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),smooth=v=>(v=clamp(v,0,1),v*v*(3-2*v)),gauss=(d,r)=>Math.exp(-((d/r)**2))

/* ---------- the field ---------- */
let W=0,H=0,N=0,M=0,ropes=0,per=0,X,Y,VX,VY,EY,FX,FY,TX,TY,GX,GY,quiet=0
let mode='hero',morphAt=-1e9,morphFor=0,reveal=0,floor=0
const me={x:0,y:0,gx:0,gy:0,on:0,want:0,heat:0,seen:0}          // where the visitor is, where they are heading, how present, how restless
let rest={x:0,y:0,rx:1,ry:1,s:1}                                 // the opening kept in the front page's field
let weak=-1,hint=false,gap=null,held=-1,join=0,slot=null,dim=1,dimTo=1
const smp=i=>-24+i*(W+48)/(M-1)

const AB={ // the approved mark drawn as bundles of parallel lines, in the mark's own 62 × 48 units
 thick:4.4,met:{},
 meet(d){const key=Math.round(d*100);if(this.met[key])return this.met[key];let q=.5 // how far along the upper curve a line touches the lower bowl
  for(;q<1;q+=.004){const p=1-q,dx=39*(1-2*q),dy=96*p*q,n=Math.hypot(dx,dy)||1;if(7+16*(3*p*q*q+q*q*q)-dx/n*d>23-this.thick/2-.35)break}
  return this.met[key]=q},
 line(g,o,u){const d=o*this.thick
  if(g===0){const s=d*2.286,k=(43-5-s)*18/37,v=u*2-1;return [21+v*k,5+s+Math.abs(v)*(38-s)]}
  if(g===1)return [12.3+u*17.4,29+d]
  const top=g===2,a=top?[36,7]:[41,23],b=top?[45,7]:[47,23],h=top?16:18,bulge=top?13:15,end=top?41:44
  const l1=b[0]-a[0],l2=h*1.75,l3=top?0:b[0]-end,s=u*(l1+l2*(top?this.meet(d):1)+l3)
  if(s<l1)return [a[0]+s,a[1]-d]
  if(s>l1+l2)return [b[0]-(s-l1-l2),a[1]+h+d]
  const q=(s-l1)/l2,p=1-q,x=b[0]+3*p*q*bulge,y=a[1]+h*(3*p*q*q+q*q*q),dx=3*bulge*(1-2*q),dy=6*h*p*q,n=Math.hypot(dx,dy)||1
  return [x+dy/n*d,y-dx/n*d]}
}
const abBox=()=>{const s=Math.min(W*.86/62,(floor-56)/48,11);return {s,x:W/2-31*s,y:28+(floor-56-48*s)/2}}

function target(i,j){ // resting position of sample j of line i in the current arrangement
 const x=smp(j)
 if(mode==='hero'){
  const f=N>1?i/(N-1):0
  if(W<900)return [x,heroBox.y0+f*(heroBox.y1-heroBox.y0)]
  const m=smooth((rtl?x-(heroBox.edge-230):heroBox.edge+230-x)/230),y=18+f*(H-36),half=N/2
  const by=i<half?heroBox.top-(half-1-i)*heroBox.s1:heroBox.bot+(i-half)*heroBox.s2
  return [x,y+(by-y)*m]}
 if(mode==='open')return [x,22+i/(N-1)*(floor-44)]
 if(mode==='ropes'){const r=Math.floor(i/per),k=i%per-(per-1)/2;let y=ropeY(r)+k*3.2
  if(gap&&r===weak){const reach=Math.min(150,W*.22),d=x<=gap.mid?(x-(gap.a-reach))/reach:(gap.b+reach-x)/reach,q=clamp(d,0,1)**2;y+=q*gap.sag+k*q*4}
  return [x,y]}
 const b=abBox(),q=N/4,g=Math.floor(i/q),p=AB.line(g,(i%q)/(q-1)-.5,j/(M-1))
 return [b.x+p[0]*b.s,b.y+p[1]*b.s]
}
const ropeY=r=>30+r*(floor-60)/(ropes-1)
let heroBox={}

function measure(){
 const r=hero.getBoundingClientRect(),c=copy.getBoundingClientRect(),p=place.getBoundingClientRect()
 const nw=r.width,nh=r.height;if(!nw)return
 const small=nw<900,n=small?24:36,m=small?64:132,dpr=Math.min(devicePixelRatio||1,2)
 if(canvas.width!==Math.round(nw*dpr)||canvas.height!==Math.round(nh*dpr)){canvas.width=Math.round(nw*dpr);canvas.height=Math.round(nh*dpr)}
 ctx.setTransform(dpr,0,0,dpr,0,0)
 const fresh=n!==N;W=nw;H=nh
 if(fresh){N=n;M=m;ropes=small?8:9;per=N/ropes;[X,Y,VX,VY,EY,FX,FY,TX,TY,GX,GY]=Array.from({length:11},()=>new Float32Array(N*M));if(weak>=ropes-1)weak=ropes-2}
 floor=story.hidden?H:$('.tell').getBoundingClientRect().top-r.top-14
 if(mode==='hero'){
  const top=c.top-r.top,bot=c.bottom-r.top,half=N/2
  heroBox=small?{y0:bot+22,y1:H-20}:{edge:rtl?c.left-r.left-24:c.right-r.left+24,top:top-34,bot:bot+34,s1:clamp((top-46)/half,1.5,6),s2:clamp((H-bot-46)/half,1.5,6)}
  rest={x:p.left-r.left+p.width/2,y:p.top-r.top+p.height/2,rx:small?142:168,ry:small?54:70,s:rest.s}}
 if(gap){const k=W/gap.w;gap.a*=k;gap.b*=k;gap.mid*=k;gap.w=W}
 arrange(0);if(fresh){X.set(TX);Y.set(TY);VX.fill(0);VY.fill(0)}
 me.gx=clamp(me.gx,0,W);me.gy=clamp(me.gy,0,floor);wake()
}
function arrange(ms){ // move the whole field into the current mode's arrangement
 FX.set(TX);FY.set(TY)
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const p=target(i,j),k=i*M+j;TX[k]=p[0];TY[k]=p[1]}
 morphFor=calm.matches?0:ms;morphAt=performance.now();if(!morphFor){FX.set(TX);FY.set(TY)}
 wake()
}

function aim(dt,now){ // once per frame: where every point wants to be, given the visitor
 const e=1-Math.exp(-dt*26);me.x+=(me.gx-me.x)*e;me.y+=(me.gy-me.y)*e;me.on+=(me.want-me.on)*(1-Math.exp(-dt*7))
 me.heat*=Math.exp(-dt*1.5);dim+=(dimTo-dim)*(1-Math.exp(-dt*4))
 const ropesOn=mode==='ropes',hot=mode==='hero',ry=mode==='ab'?0:ropesOn?Math.min(42,(floor-60)/(ropes-1)*.8):hot?46:chapter==='defend'?20:52
 const rx=ropesOn?80:hot?96:86,cinch=chapter==='defend'&&mode==='open'?Math.min(.86,me.heat):0,wide=Math.min(330,W*.42)
 const morphing=now-morphAt<morphFor+N*9,here=me.on>.01
 for(let i=0;i<N;i++){
  const numb=ropesOn&&!join&&Math.floor(i/per)===weak,m=morphing?smooth((now-morphAt-i*9)/morphFor):1,off=i*M
  for(let j=0;j<M;j++){const k=off+j
   const bx=morphing?FX[k]+(TX[k]-FX[k])*m:TX[k];let y=morphing?FY[k]+(TY[k]-FY[k])*m:TY[k]
   if(hot){const d=(bx-rest.x)/rest.rx,q=d*d*d*d;if(q<6){const dy=y-rest.y;y=rest.y+(dy<0?-1:1)*Math.sqrt(dy*dy+rest.ry*rest.ry*Math.exp(-q))}}
   if(here&&!numb){const dx=bx-me.x
    if(cinch&&Math.abs(dx)<wide*2.5){const dy=y-me.y;y-=dy*cinch*gauss(dx,wide)*gauss(dy,floor*.75)}
    if(ry&&Math.abs(dx)<rx*2.5){const dy=y-me.y;y=me.y+(dy<0?-1:1)*Math.sqrt(dy*dy+ry*ry*gauss(dx,rx)*me.on)}}
   GX[k]=bx;GY[k]=y}}
}
function step(dt){ // springs along every line; plain arithmetic only, so it stays cheap
 let busy=0
 for(let i=0;i<N;i++){const a=i*M,b=a+M
  for(let k=a;k<b;k++){EY[k]=Y[k]-GY[k];VX[k]+=((GX[k]-X[k])*150-VX[k]*22)*dt;X[k]+=VX[k]*dt}
  for(let k=a;k<b;k++){const e=EY[k],l=k>a?EY[k-1]:e,r=k<b-1?EY[k+1]:e
   VY[k]+=(-e*135+(l+r-2*e)*2600-VY[k]*9)*dt}
  for(let k=a;k<b;k++){Y[k]+=VY[k]*dt;const s=Math.abs(VY[k])+Math.abs(EY[k])+Math.abs(VX[k]);if(s>busy)busy=s}}
 if(busy<.05){VX.fill(0);VY.fill(0)}
 return busy
}

function trace(i,from,to){let k=i*M+from;ctx.moveTo(X[k],Y[k])
 for(let j=from+1;j<to;j++){k=i*M+j;ctx.quadraticCurveTo(X[k],Y[k],(X[k]+X[k+1])/2,(Y[k]+Y[k+1])/2)}
 k=i*M+to;ctx.lineTo(X[k],Y[k])}
function draw(now){
 ctx.clearRect(0,0,W,H);ctx.save()
 if(reveal<1){const w=W*smooth(reveal);ctx.beginPath();ctx.rect(rtl?0:W-w,0,w,H);ctx.clip()}
 const g=ctx.createRadialGradient(me.x,me.y,0,me.x,me.y,Math.max(230,W*.3)),lift=me.on
 g.addColorStop(0,`rgba(${211},197,255,${(.5+.5*lift)*dim})`);g.addColorStop(1,`rgba(188,167,255,${.5*dim})`)
 ctx.lineWidth=mode==='ab'?(W<900?1.5:2):mode==='ropes'?1.8:1.35;ctx.lineJoin=ctx.lineCap='round';ctx.strokeStyle=mode==='ab'?'#ac8cff':g
 ctx.beginPath()
 for(let i=0;i<N;i++){const isWeak=mode==='ropes'&&Math.floor(i/per)===weak
  if(isWeak&&(hint||gap))continue
  trace(i,0,M-1)}
 ctx.stroke()
 if(mode==='ropes'&&(hint||gap)){ctx.strokeStyle='#F6F6FF';ctx.beginPath()
  for(let i=weak*per;i<(weak+1)*per;i++){
   if(!gap){trace(i,0,M-1);continue}
   const a=gap.ja,b=gap.jb;trace(i,0,a);trace(i,b,M-1)
   if(held>=0){const k=i*M+(held?b:a),o=(i%per-(per-1)/2)*3.2,mx=(X[k]+me.x)/2,my=(Y[k]+me.y)/2+Math.max(0,60-Math.abs(X[k]-me.x)*.2)
    ctx.moveTo(X[k],Y[k]);ctx.quadraticCurveTo(mx,my+o,me.x,me.y+o)}}
  ctx.stroke()}
 ctx.restore()
 if(trailAt)drawTrail(now)
 if(slot&&!slot.done){ctx.strokeStyle='#F6F6FF';ctx.lineWidth=1.6;ctx.lineJoin='miter';const a=slot.r,b=slot.r*.29;ctx.beginPath()
  ;[[-b,-a],[b,-a],[b,-b],[a,-b],[a,b],[b,b],[b,a],[-b,a],[-b,b],[-a,b],[-a,-b],[-b,-b]].forEach((p,i)=>ctx[i?'lineTo':'moveTo'](slot.x+p[0],slot.y+p[1]));ctx.closePath();ctx.fillStyle='#090B18';ctx.fill();ctx.stroke()}
}

/* ---------- the trail ---------- */
let trail=[],trailAt=0
function leaveTrace(now){const p=trail.at(-1);if(!p||Math.hypot(p.x*W-me.x,p.y*floor-me.y)>5){if(trail.length<6000)trail.push({x:me.x/W,y:me.y/floor,t:now})}}
function drawTrail(now){
 const q=calm.matches?1:clamp((now-trailAt)/2600,0,1),n=Math.max(1,Math.floor(q*(trail.length-1)))
 ctx.strokeStyle='#F6F6FF';ctx.lineWidth=2.4;ctx.lineJoin=ctx.lineCap='round';ctx.beginPath()
 for(let i=0;i<=n&&i<trail.length;i++)ctx[i?'lineTo':'moveTo'](trail[i].x*W,trail[i].y*floor)
 ctx.stroke();ctx.strokeStyle='#BCA7FF';ctx.fillStyle='#090B18';let last=null
 for(let i=1;i<=n&&i<trail.length;i++){const wait=trail[i].t-trail[i-1].t;if(wait<450)continue
  const x=trail[i-1].x*W,y=trail[i-1].y*floor;if(last&&Math.hypot(last[0]-x,last[1]-y)<26)continue
  last=[x,y];ctx.beginPath();ctx.arc(x,y,clamp(5+wait/260,6,20),0,7);ctx.fill();ctx.stroke()}
}

/* ---------- the plus ---------- */
let flight=null
const logo=()=>{const r=$('#logo-plus').getBoundingClientRect(),h=hero.getBoundingClientRect();return {x:r.left+r.width/2-h.left,y:r.top+r.height/2-h.top,s:$('.mark').getBoundingClientRect().width/62*12}}
const SIZE=30
function fly(to,size,then){const f=flight?{x:flight.x,y:flight.y,s:flight.s}:root.classList.contains('out')?{x:me.x,y:me.y,s:you.s||SIZE}:logo()
 flight={from:f,x:f.x,y:f.y,s:f.s,to,size,at:performance.now(),ms:calm.matches?1:950,then};root.classList.add('out');wake()}
function movePlus(now){
 if(!root.classList.contains('out'))return
 let x=me.x,y=me.y,s=you.s||SIZE
 if(flight){const f=flight,q=smooth((now-f.at)/f.ms),to=typeof f.to==='function'?f.to():f.to,lift=Math.sin(q*Math.PI)*-34
  x=f.x=f.from.x+(to.x-f.from.x)*q;y=f.y=f.from.y+(to.y-f.from.y)*q+lift;s=f.s=f.from.s+(f.size-f.from.s)*q
  if(q>=1){flight=null;you.s=f.size;me.x=me.gx=to.x;me.y=me.gy=to.y;f.then?.()}
  else if(y>0&&!story.hidden){me.x=me.gx=x;me.y=me.gy=y}}
 const h=hero.getBoundingClientRect();you.style.transform=`translate(${h.left+x-s/2}px,${h.top+y-s/2}px) scale(${s/12})`
}

/* ---------- clock: sleeps whenever nothing moves ---------- */
let raf=0,last=0,acc=0,visible=true
function wake(){if(!raf&&(visible||flight)&&!document.hidden){last=performance.now();raf=requestAnimationFrame(frame)}}
function frame(now){
 raf=0;const gone=clamp((now-last)/1000,0,.05);acc+=gone;last=now;let busy=0
 const dt=Math.min(.05,gone);aim(dt,now)
 if(calm.matches){X.set(GX);Y.set(GY);acc=0}
 while(acc>=1/120){quiet=step(1/120);acc-=1/120}
 busy=calm.matches?0:quiet
 if(reveal<1)reveal=calm.matches?1:Math.min(1,reveal+.016)
 movePlus(now);tick(now);draw(now)
 const moving=busy>.6||reveal<1||flight||!story.hidden||now-morphAt<morphFor+400||Math.abs(me.want-me.on)>.01||Math.hypot(me.gx-me.x,me.gy-me.y)>.3
 if(moving)wake()
}
new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible)wake()}).observe(hero)
document.addEventListener('visibilitychange',wake)

function pluck(x,y,force,lineOnly){ // set the nearest line (or rope) ringing
 if(calm.matches)return;let best=0,d=1e9
 const j0=clamp(Math.round((x+24)/(W+48)*(M-1)),0,M-1)
 for(let i=0;i<N;i++){const e=Math.abs(Y[i*M+j0]-y);if(e<d){d=e;best=i}}
 const own=lineOnly??(mode==='ropes'?Math.floor(best/per):-1)
 for(let i=0;i<N;i++){const f=own>=0?(Math.floor(i/per)===own?1:0):gauss(i-best,1.4);if(f<.02)continue
  for(let j=0;j<M;j++)VY[i*M+j]+=force*f*gauss(X[i*M+j]-x,60)}
 wake()}

/* ---------- the story ---------- */
let chapter='',since=0,stillSince=0,walked=0,misses=0,armed=0,touch=matchMedia('(hover:none)').matches,keys=false,done=false,said=''
const word=$('#word'),say=$('#say'),note=$('#note'),moves=$('#moves'),hear=$('#hear'),marks=[...document.querySelectorAll('#motto i')]
const btn=(label,fn,cls='primary')=>{const b=document.createElement('button');b.type='button';b.className='btn '+cls;b.textContent=label;b.onclick=fn;return b}
const link=(label,id)=>{const a=document.createElement('a');a.className='lnk';a.href='#'+id;a.textContent=label;return a}
function tell(s,n,...acts){say.textContent=said=s;note.textContent=n||'';const had=story.contains(document.activeElement)&&document.activeElement!==story;moves.replaceChildren(...acts);if(keys||had)(acts.find(a=>a.matches('.primary'))||story).focus({preventScroll:true})}
const skip=fn=>btn(t('تجاوز هذه الخطوة','Skip this step'),fn,'line')
const next=fn=>btn(t('تابع','Continue'),fn)
function act(name){chapter=name;since=stillSince=performance.now();misses=0;const w={defend:'DEFEND',test:'TEST',build:'BUILD'}[name]
 if(w||name==='enter'||name==='slot'){word.textContent=w||'';story.dataset.act=name}
 marks.forEach(m=>m.classList.toggle('lit',m.textContent===w||name==='end'));wake()}

const acts={
 enter(){act('enter');mode='open';measure();arrange(1100);me.want=1
  tell(t('كل شيء هنا في مكانه. إلا أنت.','Everything here has a place. Except you.'),keys?t('تحرّك بمفاتيح الأسهم.','Move with the arrow keys.'):touch?t('حرّك إصبعك بين الخطوط.','Move your finger through the lines.'):t('تحرّك بين الخطوط.','Move through the lines.'),skip(acts.defend))},
 defend(){act('defend');me.heat=1;dimTo=1
  tell(t('لاحظ النظام حركتك.','The system noticed you moving.'),t('توقّف، وسيهدأ.','Hold still and it will settle.'),skip(acts.trail))},
 trail(){act('defend-done');trailAt=performance.now();dimTo=.3;me.want=0
  tell(t('هذا أثرك منذ دخلت.','This is the trail you left.'),t('الدوائر هي الأماكن التي توقفت عندها. من آثار كهذه يبدأ التحقيق الرقمي. أثرك يبقى في هذه الصفحة ولا يُحفظ.','The circles mark where you paused. Digital forensics starts from traces like these. Yours stays on this page and is never saved.'),next(acts.test),link(t('دراسة حالة في التحقيق الجنائي الرقمي','DFIR Case Study'),'dfir'))},
 test(){trailAt=0;dimTo=1;act('test');mode='ropes';gap=null;join=0;held=-1;hint=false;weak=1+Math.floor(Math.random()*(ropes-2));me.want=1;arrange(1000)
  tell(t('خط واحد لا يتفاعل معك.','One line doesn’t react to you.'),keys?t('مرّ على الخطوط بالأسهم، ثم اضغط Enter عند الخط الثابت.','Pass over them with the arrow keys, then press Enter on the one that stays put.'):t('مرّ على الخطوط كلها، ثم اضغط على الخط الثابت.','Pass over them all, then press the one that stays put.'),skip(()=>found(W/2)))},
 build(){act('build');armed=performance.now()+500
  tell(t('انقطع الخط. صِل طرفيه.','The line has come apart. Join it.'),t('اقترب من أحد الطرفين، ثم خذه إلى الآخر.','Go to one end, then carry it across to the other.'),skip(mend))},
 slot(){act('slot');mode='ab';hint=false;gap=null;me.want=0;arrange(1500);const b=abBox();slot={x:b.x+31*b.s,y:b.y+9*b.s,r:6*b.s};armed=performance.now()+1500
  fly({x:clamp(slot.x+(rtl?-1:1)*Math.min(300,W*.3),40,W-40),y:floor-50},SIZE)
  tell(t('بقي مكان واحد فارغ.','One place is still empty.'),t('خذ مكانك.','Take it.'),btn(t('خذ مكانك','Take your place'),take))},
 end(){act('end');done=true;root.classList.add('known')
  $('#step-in b').textContent=t('مكانك محفوظ','Your place is kept');$('#step-in span').textContent=t('أعد التجربة','Play it again')
  tell(t('صار لك مكان هنا.','Now there is a place for you here.'),t('لنصنع شيئًا يستحق المشاركة.','Let’s build something worth sharing.'),btn(t('استعرض المشاريع','See the projects'),()=>leave('work')),btn(t('وسائل التواصل','Contact details'),()=>leave('contact'),'line'))}
}
function found(x){if(chapter!=='test')return;act('test-done');hint=true
 const w=clamp(W*.42,190,380);x=clamp(x,w/2+50,W-w/2-50);gap={a:x-w/2,b:x+w/2,mid:x,w:W,sag:Math.min(54,(floor-60)/(ropes-1)*.8)}
 if(weak===ropes-1)gap.sag*=-1
 const near=v=>clamp(Math.round((v+24)/(W+48)*(M-1)),1,M-2);gap.ja=near(gap.a);gap.jb=near(gap.b);arrange(500)
 for(let i=weak*per;i<(weak+1)*per;i++)for(const j of [gap.ja,gap.jb])for(let d=-3;d<=3;d++)if(!calm.matches)VY[i*M+clamp(j+d,0,M-1)]-=500
 tell(t('وجدت نقطة الضعف.','You found the weak point.'),t('هذا عمل الاختبار: أن نصل إليها قبل أن يصل إليها غيرنا.','That is what testing is for: getting there before someone else does.'),next(acts.build),link(t('محاكاة فحص المنافذ والاستغلال','Port Scanning & Exploitation Simulation'),'scan'))}
function mend(){if(chapter!=='build')return;act('build-done');join=1;held=-1;const x=gap.mid;gap=null;hint=false;arrange(350)
 if(!calm.matches)for(let r=0;r<ropes;r++)setTimeout(()=>mode==='ropes'&&pluck(x,ropeY(r),r%2?700:-700,r),Math.abs(r-weak)*70)
 tell(t('الخط متصل، ويتفاعل معك الآن.','The line holds, and now it reacts to you.'),t('البناء الآمن يبدأ مما كشفه الاختبار.','Secure building starts from what testing found.'),next(acts.slot),link('Agent Behavior Guard','abg'))}
function take(){if(chapter!=='slot'||slot.done||flight&&flight.home)return;fly({x:slot.x,y:slot.y},slot.r*2,()=>{slot.done=true;if(!calm.matches)for(let k=0;k<N*M;k++){const dx=X[k]-slot.x,dy=Y[k]-slot.y,d=Math.hypot(dx,dy)||1;VX[k]+=dx/d*420*gauss(d,170);VY[k]+=dy/d*420*gauss(d,170)}acts.end()});flight.home=true}

function tick(now){ // what each chapter waits for
 if(story.hidden)return
 if(!flight&&['enter','defend','test'].includes(chapter))leaveTrace(now)
 if(chapter==='enter'&&walked>Math.min(900,W*1.1)&&now-since>3200)acts.defend()
 else if(chapter==='defend'){
  if(now-me.seen<120)stillSince=now
  if(now-stillSince>2300&&now-since>2600)acts.trail()
  else if(now-since>9000&&now-stillSince<200&&!misses){misses=1;note.textContent=t('كل حركة تطيل أثرك. توقّف.','Every move makes your trail longer. Hold still.')}}
 else if(chapter==='test'){if(!hint&&(misses>2||now-since>26000)){hint=true;note.textContent=t('انظر إلى الخط الأبيض.','Look at the white line.')}}
 else if(chapter==='build'&&now>armed){
  const y=ropeY(weak)+gap.sag,ends=[[gap.a,y],[gap.b,y]],reach=touch?62:50,at=(i,k=1)=>Math.hypot(ends[i][0]-me.x,ends[i][1]-me.y)<reach*k
  if(held<0){if(at(0))held=0;else if(at(1))held=1;if(held>=0)note.textContent=t('الطرف معك. خذه إلى الآخر.','You have it. Carry it to the other end.')}
  else if(at(1-held,1.7))mend()}
 else if(chapter==='slot'&&!flight&&now>armed&&Math.hypot(me.x-slot.x,me.y-slot.y)<slot.r+26)take()
}

function enter(){
 if(!story.hidden)return
 trail=[];walked=0;trailAt=0;slot=null;gap=null;dimTo=1
 scrollTo({top:0,behavior:'instant'});story.hidden=false;root.classList.add('story');story.focus({preventScroll:true})
 acts.enter();fly({x:W/2,y:floor/2},SIZE);trail.push({x:clamp(logo().x/W,0,1),y:0,t:performance.now()})
}
function leave(to){
 if(story.hidden)return
 chapter='';story.hidden=true;root.classList.remove('story');
 marks.forEach(m=>m.classList.remove('lit'));trailAt=0;slot=null;gap=null;hint=false;join=0;dimTo=1;me.want=0;mode='hero';measure();arrange(1000)
 fly(logo,logo().s,()=>root.classList.remove('out'))
 if(to){const s=document.getElementById(to);s.scrollIntoView({behavior:calm.matches?'instant':'smooth'});history.replaceState(null,'','#'+to);const h=s.querySelector('h2,h4');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
 else stepIn.focus({preventScroll:true})
}

/* ---------- the visitor's hand ---------- */
let down=null
const spot=(e,lift)=>{const r=hero.getBoundingClientRect();return {x:clamp(e.clientX-r.left,0,W),y:clamp(e.clientY-r.top-lift,0,story.hidden?H:floor)}}
function go(p,now=performance.now()){const d=Math.hypot(p.x-me.gx,p.y-me.gy);me.gx=p.x;me.gy=p.y;if(d>1.5){walked+=d;me.heat=Math.min(1,me.heat+d/260);me.seen=now}wake()}
const free=()=>!story.hidden&&!flight&&chapter!=='end'
canvas.addEventListener('pointermove',e=>{
 touch=e.pointerType==='touch';keys=false
 if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>10)down.moved=true
 if(story.hidden){if(!me.want){const p=spot(e,0);me.x=me.gx=p.x;me.y=me.gy=p.y;me.want=1}go(spot(e,0));return}
 if(free())go(spot(e,touch?54:0))})
canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};touch=e.pointerType==='touch';keys=false
 if(story.hidden){const p=spot(e,0);me.x=me.gx=p.x;me.y=me.gy=p.y;me.want=1;pluck(p.x,p.y,900);wake()}else canvas.setPointerCapture(e.pointerId)})
canvas.addEventListener('pointerup',e=>{const tap=down&&!down.moved;down=null
 if(story.hidden){if(e.pointerType==='touch')me.want=0,wake();return}
 if(!tap||!free())return
 const p=spot(e,0);if(chapter==='test'){go(p);choose(p)}else go(p)})
for(const n of ['pointerleave','pointercancel'])canvas.addEventListener(n,()=>{down=null;if(story.hidden){me.want=0;wake()}})
function near(y){let r=0;for(let k=1;k<ropes;k++)if(Math.abs(ropeY(k)-y)<Math.abs(ropeY(r)-y))r=k;return r}
function choose(p){if(chapter!=='test'||performance.now()-since<900)return
 const r=near(p.y);if(r===weak)return found(p.x)
 misses++;pluck(p.x,ropeY(r),1500,r);note.textContent=t('هذا الخط سليم. جرّب غيره.','That one holds. Try another.')}
document.addEventListener('keydown',e=>{
 if(story.hidden||$('#brief').open)return
 if(e.key==='Escape'){keys=true;return leave()}
 const on=e.target.closest?.('a,button');if(e.key==='Tab')keys=true
 const k={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
 if(k&&free()){e.preventDefault();keys=true
  if(chapter==='test'&&k[1]){const r=clamp(near(me.gy)+k[1],0,ropes-1);go({x:me.gx,y:ropeY(r)+1})
   hear.textContent=r===weak?t(`الخط ${r+1}: لا يتحرك`,`Line ${r+1}: does not move`):t(`الخط ${r+1}: ينحني`,`Line ${r+1}: bends`)}
  else go({x:clamp(me.gx+k[0]*44,0,W),y:clamp(me.gy+k[1]*36,0,floor)})}
 else if(e.key==='Enter'&&!on&&free()){e.preventDefault();if(chapter==='test')choose({x:me.gx,y:me.gy});else if(chapter==='slot')take()}
})
stepIn.hidden=false;stepIn.onclick=e=>{keys=e.detail===0;enter()};$('#leave').onclick=()=>leave()
// Any link to the professional content works during the story too: it leaves the story and goes there.
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&!story.hidden){e.preventDefault();a.hash==='#hero'?leave():leave(a.hash.slice(1))}})

new ResizeObserver(()=>root.style.setProperty('--hh',$('#top').offsetHeight+'px')).observe($('#top'))
let sizing=0
new ResizeObserver(()=>{cancelAnimationFrame(sizing);sizing=requestAnimationFrame(()=>{measure();if(slot&&!slot.done&&mode==='ab'){const b=abBox();Object.assign(slot,{x:b.x+31*b.s,y:b.y+9*b.s,r:6*b.s})}else if(slot&&mode==='ab'){const b=abBox();me.x=me.gx=b.x+31*b.s;me.y=me.gy=b.y+9*b.s;you.s=12*b.s}})}).observe(hero)
measure();document.fonts.ready.then(()=>{measure();setTimeout(()=>story.hidden&&pluck(rest.x-rest.rx,rest.y-rest.ry,1100),1500)})
root.classList.add('ready')
}
