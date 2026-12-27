(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=v=>Math.min(1,Math.max(0,v)),ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const NS='http://www.w3.org/2000/svg';
const el=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e};
const icon=n=>`<svg class="i"><use href="#i-${n}"/></svg>`;
if(!still)document.documentElement.classList.add('js');
const seen=(node,fn)=>{const o=new IntersectionObserver(([e])=>{if(e.isIntersecting){o.disconnect();fn()}},{threshold:.25});o.observe(node)};
const watch=node=>{const s={on:false};new IntersectionObserver(([e])=>s.on=e.isIntersecting).observe(node);return s};

/* шапка */
const nav=$('nav.top');
const navState=()=>nav.classList.toggle('small',scrollY>40);
addEventListener('scroll',navState,{passive:true});navState();

/* первый экран: пять трасс из беспорядка в порядок */
{
const svg=$('#map'),board=$('#art');
const names=['Ningbo','Ho Chi Minh','Izmir','Porto','Gdansk'];
const messy=[
 [[0,.08],[.2,.08],[.33,.72],[.46,.72],[.58,.2],[.76,.62],[1,.86]],
 [[0,.31],[.14,.31],[.28,.04],[.55,.04],[.66,.78],[.8,.78],[1,.18]],
 [[0,.52],[.1,.52],[.26,.92],[.4,.34],[.62,.34],[.72,.96],[1,.66]],
 [[0,.72],[.18,.72],[.3,.22],[.48,.56],[.6,.94],[.78,.3],[1,.42]],
 [[0,.94],[.12,.94],[.24,.46],[.42,.1],[.56,.6],[.74,.08],[1,.06]]];
const routes=names.map(n=>({path:el('path',{class:'route'},svg),start:el('circle',{class:'node',r:5},svg),end:el('circle',{class:'node',r:5},svg),label:el('text',{},svg),boxes:[0,.5].map(o=>({o,r:el('rect',{class:'box-r',width:18,height:9,rx:2,x:-9,y:-4.5},svg)}))}));
routes.forEach((r,i)=>r.label.textContent=names[i]);
const hub=el('circle',{class:'node end',r:7},svg),dest=el('text',{'text-anchor':'end'},svg);dest.textContent='Rotterdam';
let W=0,H=0,p=still?1:0,t0=null;
const rounded=(q,rad)=>{let d=`M${q[0]}`;for(let i=1;i<q.length-1;i++){const b=q[i];const cut=c=>{const dx=c[0]-b[0],dy=c[1]-b[1],l=Math.hypot(dx,dy)||1,k=Math.min(rad,l/2)/l;return [b[0]+dx*k,b[1]+dy*k]};d+=`L${cut(q[i-1])}Q${b} ${cut(q[i+1])}`}return d+`L${q[q.length-1]}`};
const layout=()=>{const e=ease(p),gap=W<600?9:14;
 routes.forEach((r,i)=>{const y=.08+i*.215,m=.5+(i-2)*gap/Math.max(1,H-28);
  const clean=[[0,y],[.2,y],[.34,y],[.5,m],[.76,m],[.88,m],[1,.5]];
  const q=messy[i].map((a,j)=>[6+(a[0]+(clean[j][0]-a[0])*e)*(W-20),18+(a[1]+(clean[j][1]-a[1])*e)*(H-28)]);
  r.path.setAttribute('d',rounded(q,W<600?10:24));
  const a=q[0],z=q[q.length-1];
  r.start.setAttribute('cx',a[0]);r.start.setAttribute('cy',a[1]);
  r.end.setAttribute('cx',z[0]);r.end.setAttribute('cy',z[1]);r.end.style.opacity=1-e;
  r.label.setAttribute('x',a[0]+10);r.label.setAttribute('y',a[1]-9);
  r.len=r.path.getTotalLength();});
 const hy=18+.5*(H-28);hub.setAttribute('cx',W-14);hub.setAttribute('cy',hy);hub.style.opacity=e;
 dest.setAttribute('x',W);dest.setAttribute('y',hy-(W<600?32:22));dest.style.opacity=e;};
const boxes=t=>routes.forEach((r,i)=>r.boxes.forEach(b=>{const s=(((t*.06)+b.o+i*.13)%1)*r.len,a=r.path.getPointAtLength(s),n=r.path.getPointAtLength(Math.min(r.len,s+2));b.r.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${Math.atan2(n.y-a.y,n.x-a.x)*180/Math.PI})`)}));
new ResizeObserver(()=>{W=board.clientWidth;H=board.clientHeight;layout();boxes(0)}).observe(board);
const vis=watch(board);
const frame=ms=>{t0??=ms;const u=clamp((ms-t0-900)/2400);if(u!==p){p=u;layout()}if(vis.on)boxes(ms/1000);requestAnimationFrame(frame)};
if(!still)requestAnimationFrame(frame);
}

/* клиенты */
{
$('#axis').innerHTML=[2012,2015,2018,2021,2024].map(y=>`<span style="left:${(y-2012)/15*100}%">${y}</span>`).join('')+'<em>2026</em>';
$('#rows').innerHTML=[['Norrvik Home','Furniture, Sweden',2015],['Bellamar Foods','Chilled goods, Spain',2018],['Kesten Tools','Industrial parts, Germany',2020],['Oru Cycles','E-bikes, Estonia',2023],['Maison Verel','Cosmetics, France',2024]]
 .map(([n,s,y],k)=>`<li style="--from:${(y-2012)/15};--k:${k}"><div class="who"><b>${n}</b><span>${s}</span></div><div class="track-y" aria-hidden="true"><i></i></div><div class="yrs">${2026-y} years</div></li>`).join('');
const time=$('.time');seen(time,()=>time.classList.add('in'));
const stats=$('.stats');if(!still)seen(stats,()=>{let t0;const step=t=>{t0??=t;const e=1-Math.pow(1-clamp((t-t0)/1400),3);$$('dd',stats).forEach(d=>d.textContent=Math.round(d.dataset.n*e).toLocaleString('en-US')+(d.dataset.s||''));if(e<1)requestAnimationFrame(step)};requestAnimationFrame(step)});
}

/* услуги */
$('#svc').innerHTML=[['Ocean freight','Full and shared containers on major trade lanes.','ship'],['Air freight','Priority and standard capacity for urgent cargo.','plane'],['Road freight','Full and part loads across Europe.','truck'],['Customs','Import and export filings handled by our brokers.','stamp'],['Warehousing','Storage, picking and delivery from Rotterdam.','house']]
 .map(([n,d,i])=>`<li><a href="#contact"><span class="nm"><span class="ic">${icon(i)}</span>${n}</span><span class="ds">${d}</span><span class="ar">${icon('arrow')}</span></a></li>`).join('');

/* стопка кейсов */
const cards=$$('.card');
const stack=()=>{const wide=innerWidth>960;cards.forEach((c,i)=>{let d=0;if(wide)for(const n of cards.slice(i+1))d+=clamp(1-(n.getBoundingClientRect().top-c.getBoundingClientRect().top)/c.offsetHeight);c.style.transform=d?`scale(${1-d*.03})`:''})};
addEventListener('scroll',stack,{passive:true});addEventListener('resize',stack);

/* живые сцены в кейсах */
const scenes={
 load(o){o.hold.innerHTML='<i></i>'.repeat(14);const b=$$('i',o.hold);
  return t=>{const c=t%6;let n=0;b.forEach((x,i)=>{const u=clamp((c-i*.2)/.5);if(u>=1)n++;x.style.transform=`translateY(${(ease(u)-1)*40}px)`;x.style.opacity=ease(u)});o.n.textContent=n}},
 cold(o){const v=x=>3.9+Math.sin(x*1.3)*.7+Math.sin(x*3.1)*.3+Math.sin(x*.47)*.3;
  return t=>{const pts=Array.from({length:41},(_,i)=>[i*10,146-(v(t*.9+i*.22)-2)/4*112]);
   const d='M'+pts.map(p=>p.join(' ')).join('L');o.line.setAttribute('d',d);
   o.temp.textContent=v(t*.9+40*.22).toFixed(1)+'°'}},
 air(o){const li=$$('li',o.log);
  return t=>{const u=ease(clamp((t%6)/4.6)),x=(1-u)*(1-u)*24+2*(1-u)*u*200+u*u*376,y=(1-u)*(1-u)*140+2*(1-u)*u*-44+u*u*140;
   const dx=2*(1-u)*176+2*u*176,dy=2*(1-u)*-184+2*u*184;
   o.plane.setAttribute('transform',`translate(${x} ${y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})`);
   o.trail.style.strokeDashoffset=1-u;o.h.textContent=Math.round(u*18)+' h';
   li.forEach((l,i)=>l.classList.toggle('on',u>=[0,.2,.75,.99][i]))}},
 race(o){
  /* доли ширины: центры четырёх дней, потом выход к правому краю */
  const stops=[.125,.375,.625,.875];
  return t=>{const c=(t%8)/1.4,d=Math.min(3,Math.floor(c)),track=o.slow.parentNode.clientWidth,w=o.slow.offsetWidth;
   const mid=i=>stops[i]*track-w/2,end=track-w-8;
   const k=ease(clamp((c-d-.6)/.4));
   const x=c>=4?end:mid(d)+((d<3?mid(d+1):end)-mid(d))*k;
   o.slow.style.left=x+'px';
   const q=ease(clamp(c));o.quick.style.left=(8+(track-w-16)*q)+'px';
   o.day.textContent='Day '+Math.min(4,Math.max(1,Math.ceil(c)));
   o.slowTag.textContent=c>=4?'Released, day 4':'Held for papers';
   o.quickTag.textContent=c>=1?'Released, day 1':'Papers ready'}}
};
$$('[data-scene]').forEach(s=>{const o={};$$('[data-out]',s).forEach(e=>o[e.dataset.out]=e);
 const draw=scenes[s.dataset.scene](o),vis=watch(s);let t=0,last=0;
 if(still){draw(4.7);return}
 draw(0);const frame=ms=>{if(vis.on){t+=Math.min(.05,(ms-last)/1000);draw(t)}last=ms;requestAnimationFrame(frame)};requestAnimationFrame(frame)});

/* как мы работаем */
{
const sec=$('#how'),c=$('#flow'),x=c.getContext('2d');
$('#steps').innerHTML=[['Quote','Send your route and cargo. You get a price within one working day.'],['Book','Confirm online. We arrange pickup and prepare the documents.'],['Track','See every milestone on one screen and get alerts about delays.'],['Deliver','Customs cleared, goods at your door, one invoice.']]
 .map(([a,b],n)=>`<li class="${n?'':'on'}"><button type="button"><small>0${n+1}</small><b>${a}</b></button><p>${b}</p></li>`).join('');
const items=$$('#steps li'),ink='#14161d',acc='#2b4cf0',bg='#eeede8',N=9,M=64,A=4;
let W=0,H=0,p=0,goal=0,active=0;const sm=v=>v*v*(3-2*v),PAD=16;
const shape=[
 (i,u)=>.5+.3*Math.sin(u*(5+i%4*2.2)+i*2.1)+.16*Math.sin(u*(13+i%3*4)+i*5),
 (i,u)=>{const f=.1+i*.1,to=.5+Math.sign(i-A)*(46+(Math.abs(i-A)-1)*H*.03)/(H||1);return f+(to-f)*sm(clamp((u-.12)/.46))},
 i=>.14+i*.09,
 (i,u)=>{const f=.1+i*.1;return f+(.5-f)*sm(clamp((u-.3)/.55))}];
const line=i=>{const a=Math.min(2,Math.floor(p)),f=sm(clamp(p-a));return Array.from({length:M},(_,k)=>{const u=k/(M-1);return [PAD+u*(W-PAD*2),(shape[a](i,u)*(1-f)+shape[a+1](i,u)*f)*H]})};
const trace=q=>{x.beginPath();q.forEach((v,k)=>k?x.lineTo(...v):x.moveTo(...v));x.stroke()};
const near=(v,a)=>clamp(1-Math.abs(v-a)*1.6);
const draw=t=>{x.clearRect(0,0,W,H);x.lineJoin=x.lineCap='round';x.strokeStyle=ink;x.lineWidth=1.25;x.globalAlpha=.35;
 for(let i=0;i<N;i++)if(i!==A)trace(line(i));
 const m=line(A);x.globalAlpha=1;x.strokeStyle=acc;x.lineWidth=3;trace(m);
 const at=u=>{const k=u*(M-1),a=Math.floor(k),b=Math.min(M-1,a+1),f=k-a;return [m[a][0]+(m[b][0]-m[a][0])*f,m[a][1]+(m[b][1]-m[a][1])*f]};
 const tr=near(p,2),marks=[];
 const mark=(v,l,a,below)=>{if(a>.02)marks.push({v,l,a,below})};
 mark(m[0],'your cargo',near(p,0));mark(m[M-1],'price in 1 day',near(p,0),1);
 mark(m[0],'pickup booked',near(p,1));mark(m[M-1],'documents ready',near(p,1));
 ['pickup','port','customs','warehouse'].forEach((l,n)=>mark(at(n/3),l,tr,n%2));
 mark(m[M-1],'delivered, 1 invoice',near(p,3));
 /* кружки всегда непрозрачные, меняется только размер */
 x.fillStyle=bg;x.strokeStyle=acc;x.lineWidth=4;
 for(const k of marks){x.beginPath();x.arc(k.v[0],k.v[1],9*Math.min(1,k.a*1.6),0,7);x.fill();x.stroke()}
 /* грузы идут поверх кружков */
 if(tr>.02){x.fillStyle='#fff';x.lineWidth=2;const s=Math.min(1,tr*1.6),w=32*s,h=22*s;
  for(let n=0;n<4;n++){const v=at((t*.05+n/4)%1);x.beginPath();x.roundRect(v[0]-w/2,v[1]-h/2,w,h,4);x.fill();x.stroke()}}
 x.font='400 12px "JetBrains Mono",monospace';x.textAlign='left';x.strokeStyle=bg;x.lineWidth=6;x.fillStyle=ink;
 for(const k of marks){const tw=x.measureText(k.l).width,tx=Math.min(W-tw-4,Math.max(4,k.v[0]-tw/2)),ty=k.v[1]+(k.below?30:-20);x.globalAlpha=k.a;x.strokeText(k.l,tx,ty);x.fillText(k.l,tx,ty)}
 x.globalAlpha=1};
const read=()=>{const r=sec.getBoundingClientRect();goal=clamp(-r.top/(r.height-innerHeight))*3;const n=Math.round(goal);if(n!==active){active=n;items.forEach((e,k)=>e.classList.toggle('on',k===n))}if(still){p=n;draw(0)}};
new ResizeObserver(()=>{const r=Math.min(devicePixelRatio||1,2);W=c.clientWidth;H=c.clientHeight;c.width=W*r;c.height=H*r;x.setTransform(r,0,0,r,0,0);read();draw(0)}).observe(c);
const vis=watch(sec);const frame=ms=>{if(vis.on){p+=(goal-p)*.12;draw(ms/1000)}requestAnimationFrame(frame)};
items.forEach((e,n)=>$('button',e).onclick=()=>scrollTo({top:scrollY+sec.getBoundingClientRect().top+(sec.offsetHeight-innerHeight)*n/3}));
addEventListener('scroll',read,{passive:true});if(!still)requestAnimationFrame(frame);
}

/* отслеживание: отправку можно тащить по маршруту */
{
const ships=[
 {from:'Ningbo',to:'Rotterdam',what:'Furniture, 40ft container',ic:'ship',id:'TL-4821',eta:'ETA 14 Jan',d:'M60 250C180 330 260 90 400 140S600 300 740 90',start:.55,
  stops:['Picked up','At sea','Customs','Delivered'],msg:['Container loaded in Ningbo','On board, crossing the Indian Ocean','Import declaration filed in Rotterdam','Delivered to the warehouse door'],docs:['Commercial invoice','Bill of lading','Import declaration','Proof of delivery']},
 {from:'Valencia',to:'Hamburg',what:'Chilled goods, 22 pallets',ic:'truck',id:'TL-4833',eta:'ETA tomorrow 07:00',d:'M60 280L220 280Q260 280 280 250L370 130Q390 100 430 100L560 100Q600 100 620 130L660 190Q680 210 740 200',start:.7,
  stops:['Loaded','Lyon','Frankfurt','Delivered'],msg:['Reefer sealed at 3.8 °C','Passed Lyon, temperature in range','Near Frankfurt, on schedule','Delivery slot kept, seal intact'],docs:['CMR waybill','Temperature log','Delivery slot','Signed receipt']},
 {from:'Stuttgart',to:'Tallinn',what:'Spare parts, 180 kg',ic:'plane',id:'TL-4840',eta:'ETA 10:00',d:'M60 270Q380 -60 740 220',start:.2,
  stops:['Collected','Airborne','Landed','On site'],msg:['Parts collected in Stuttgart','In the air, landing at 07:00','Landed in Tallinn, truck waiting','Signed for on the factory floor'],docs:['Booking','Air waybill','Customs release','Proof of delivery']}];
const tabs=$('#tabs'),way=$('.way'),range=$('#range'),msg=$('#toast');
let cur=0,u=0,auto=!still,stage=-1,hold=0;
tabs.innerHTML=ships.map(s=>`<button type="button">${icon(s.ic)}<span>${s.to}</span></button>`).join('');
const set=v=>{u=clamp(v);const s=ships[cur];way.style.setProperty('--u',u);range.value=Math.round(u*1000);
 const k=u>=.995?3:u>=.66?2:u>=.33?1:0;
 $$('#stops li').forEach((n,i)=>n.classList.toggle('on',i<=k));
 $$('#docs li').forEach((d,i)=>d.classList.toggle('on',i<=k));
 if(k!==stage){stage=k;msg.textContent=s.msg[k];msg.classList.remove('pop');void msg.offsetWidth;msg.classList.add('pop')}};
const choose=n=>{cur=n;const s=ships[n];stage=-1;
 $$('button',tabs).forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
 $('#vicon').setAttribute('href','#i-'+s.ic);$('#eta').textContent=`${s.id} · ${s.eta}`;$('#what').textContent=`${s.from} to ${s.to}. ${s.what}.`;
 $('#stops').innerHTML=s.stops.map((t,i)=>`<li style="--at:${i/3}"><span>${t}</span></li>`).join('');
 $('#docs').innerHTML=s.docs.map(d=>`<li>${icon('check')}${d}</li>`).join('');
 set(still?s.start:0)};
$$('button',tabs).forEach((b,i)=>b.onclick=()=>{auto=!still;hold=0;choose(i)});
range.oninput=()=>{auto=false;set(range.value/1000)};
range.onpointerdown=()=>{auto=false};
choose(0);
const vis=watch(way);let last=0;
const frame=ms=>{const dt=Math.min(.05,(ms-last)/1000);last=ms;if(vis.on&&auto){if(u>=1){hold+=dt;if(hold>2){hold=0;set(0)}}else set(u+dt/8)}requestAnimationFrame(frame)};
requestAnimationFrame(frame);
}

/* формы: никуда не отправляют, отвечают на месте */
$('#quote').addEventListener('submit',e=>{e.preventDefault();const f=e.target,d=new FormData(f),p=$('.done',f);p.textContent=`Thanks. Your ${d.get('mode').toLowerCase()} quote for ${d.get('from')} to ${d.get('to')} will reach ${d.get('email')} within one working day.`;p.hidden=false});
$('#news').addEventListener('submit',e=>{e.preventDefault();$('[role=status]',e.target).hidden=false});
const tick=()=>$('#clock').textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Amsterdam',hour:'2-digit',minute:'2-digit'}).format(new Date());tick();setInterval(tick,10000);

/* футер открывается из-под страницы, только если помещается в экран */
{
const foot=$('#foot'),inner=$('.inner',foot),page=$('.page');
const fit=()=>{const g=$('.giant',foot),cs=getComputedStyle(inner),room=inner.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);g.style.fontSize='100px';g.style.fontSize=Math.floor(100*room/g.offsetWidth)+'px';foot.classList.toggle('reveal',!still&&foot.offsetHeight<=innerHeight);move()};
const move=()=>{const open=clamp((innerHeight-page.getBoundingClientRect().bottom)/foot.offsetHeight);inner.style.setProperty('--y',foot.classList.contains('reveal')?(1-open)*120+'px':'0px')};
addEventListener('scroll',move,{passive:true});addEventListener('resize',fit);document.fonts.ready.then(fit);fit();
}
})();
