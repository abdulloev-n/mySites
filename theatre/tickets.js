/* a ticket is a small poster: the night seen through the three shapes of the mark */
const get=()=>JSON.parse(localStorage.getItem('tickets')||'[]');
const SHAPES='<path d="M82 137L128 89H245L291 137V567H82Z"/><path d="M365 138L410 89H531L576 138V518L531 567H410L365 518Z"/><path d="M650 125L685 89H816L858 133V245L827 296L858 336V525L819 567H650Z"/>';
const art=x=>{const px=parseFloat(x.pos)/100;return `<svg viewBox="66 72 809 512" role="img" aria-label="${x.t}"><clipPath id="c-${x.id}">${SHAPES}</clipPath><g clip-path="url(#c-${x.id})"><image href="${pic(x.id)}" x="${66-231*px}" y="72" width="1040" height="512" preserveAspectRatio="xMidYMid slice"/></g></svg>`};
/* bars drawn from the ticket number, so every ticket has its own */
const code=n=>{let s=Number(n)%2147483647||7,at=0,out='';while(at<200){s=s*48271%2147483647;const w=1+s%4;out+=`<rect x="${at}" width="${w}" height="40"/>`;at+=w+2+(s>>4)%3}return `<svg class="code" viewBox="0 0 ${at} 40" preserveAspectRatio="none" aria-hidden="true">${out}</svg>`};

const ticket=v=>{const x=show(v.id),[day,time]=v.when.split(' · '),[wd,num,mon]=day.split(' '),no=String(v.n).slice(-6);
 return `<article class="ticket">
  <div class="art">${art(x)}<p><span>Sadriddin Ayni Theatre</span><span>Dushanbe</span></p></div>
  <div class="body">
   <p class="top"><span>${x.k} · Main stage</span><span>No. ${no}</span></p>
   <div><h2>${x.t}</h2><p class="by">${x.by}</p></div>
   <div class="low">
    <p class="date"><b>${num}</b><span>${mon} · ${wd}<br>${time}</span></p>
    <ul>${v.seats.map(k=>{const[r,n]=k.split('-');return `<li><small>Row ${r}</small><b>${n}</b><small>Seat</small></li>`}).join('')}</ul>
   </div>
  </div>
  <div class="stub">
   ${mark()}
   <p><span>Admit ${v.seats.length}</span><b>${v.sum}</b></p>
   <div>${code(v.n)}<span class="no">TOB ${no}</span></div>
  </div>
 </article>
 <p class="acts"><a href="seat.html?id=${x.id}&swap=${v.n}">Exchange</a><button type="button" data-r="${v.n}">Return</button></p>`};

const draw=()=>{const t=get();$('#list').innerHTML=t.length?t.map(v=>`<div class="pass">${ticket(v)}</div>`).join(''):`<p class="empty">No tickets yet. Pick a night and a chair.</p>${btn('calendar.html','Open the calendar')}`};
$('#list').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.textContent==='Confirm return'){localStorage.setItem('tickets',JSON.stringify(get().filter(v=>v.n!=b.dataset.r)));draw()}else b.textContent='Confirm return'};

/* the card leans after the pointer and catches the light */
if(!still){
 $('#list').addEventListener('pointermove',e=>{const c=e.target.closest('.ticket');if(!c||e.pointerType!=='mouse')return;
  const b=c.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
  c.style.cssText=`--x:${x*100}%;--y:${y*100}%;--rx:${(.5-y)*5}deg;--ry:${(x-.5)*4}deg`});
 $('#list').addEventListener('pointerout',e=>{const c=e.target.closest('.ticket');c&&!c.contains(e.relatedTarget)&&(c.style.cssText='')});
}
draw();footer();navState();
