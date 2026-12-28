$('#stills').innerHTML=['swan','hamlet','anna'].map(id=>{const x=show(id);return `<article class="show">${shot(id,x.t)}<div class="side"><p>${x.k} · ${x.d[0].join(', ')}</p>${btn('seat.html?id='+id,'Buy tickets')}</div><h2 aria-label="${x.t}">${[...x.t].map((c,i)=>`<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('')}</h2></article>`}).join('');
$('#posters').innerHTML=['hamlet','anna','carmen','giselle'].map(id=>poster(show(id))).join('');
$('#track').innerHTML=[['traviata','February'],['nutcracker','February'],['romeo','March'],['swan','April'],['carmen','April']].map(([id,m])=>`<a href="show.html?id=${id}"><figure class="col">${shot(id,show(id).t)}</figure><p>${show(id).t}<span>${m}</span></p></a>`).join('');
const week=['anna','traviata','nutcracker','swan','carmen'];
$('#backs').innerHTML=week.map(id=>shot(id)).join('');
$('#nights').innerHTML=week.map(id=>{const x=show(id);return `<article class="night"><h4>${x.t}</h4><p><span>${x.d[0].join(' · ')}</span><span>${x.k}</span>${btn('seat.html?id='+id,'Tickets','sm')}</p></article>`}).join('');

$('#seatcta').innerHTML=btn('view.html','Find your seat');
/* a mouse click opens the hall; a finger only chooses, and the button carries the chair over */
hall($('#seat'),{sold:false,onPick:s=>{const to=`view.html?seat=${s.dataset.key}`;matchMedia('(pointer:coarse)').matches?$('#seatcta a').href=to:location.href=to}});
footer();$('footer').classList.add('solidify');$('footer').style.position='relative';$('footer').style.zIndex=2;
navState();

const fit=()=>$$('.show').forEach(el=>{const h=$('h2',el);h.style.fontSize='100px';const s=Math.min((el.clientWidth-48)/h.offsetWidth*100,innerHeight*.33);h.style.fontSize=s+'px';$('.side',el).style.setProperty('--b',s*.8+56+'px')});
addEventListener('resize',fit);fit();document.fonts.ready.then(fit);

if(!still){
 document.documentElement.classList.add('motion');
 if(!sessionStorage.getItem('seen')){sessionStorage.setItem('seen',1);document.body.insertAdjacentHTML('beforeend',`<div class="intro" aria-hidden="true"><i class="col"></i><i class="col"></i><i class="col"></i>${mark()}</div>`);$('.show').style.setProperty('--d','1.5s')}
 const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')),{threshold:.3});
 $$('.show').forEach(el=>io.observe(el));
}

const stills=$$('.show'),season=$('#season'),track=$('#track'),nights=$$('.night'),backs=$$('#backs img');
const size=()=>season.style.height=innerHeight+Math.max(track.scrollWidth-innerWidth,0)+'px';
addEventListener('resize',size);addEventListener('load',size);size();
const move=()=>{const vh=innerHeight;
 // each picture travels a quarter slower than its frame, as on a24films.com
 if(!still)stills.forEach(el=>$('img',el).style.translate=`0 ${-Math.max(el.getBoundingClientRect().top,0)*.25}px`);
 const max=track.scrollWidth-innerWidth,p=max>0?Math.min(Math.max(-season.getBoundingClientRect().top/max,0),1):0;
 track.style.transform=`translateX(${-p*max}px)`;$('.progress i').style.transform=`scaleX(${p})`;
 let best=0,d=1e9;nights.forEach((n,i)=>{const r=n.getBoundingClientRect(),c=r.top+r.height/2-vh/2;if(Math.abs(c)<d){d=Math.abs(c);best=i}
  if(!still)$('h4',n).style.transform=`translateX(${c/vh*(i%2?-5:5)}vw)`});
 nights.forEach((n,i)=>n.classList.toggle('on',i===best));backs.forEach((b,i)=>b.classList.toggle('on',i===best));
};
addEventListener('scroll',move,{passive:true});move();
