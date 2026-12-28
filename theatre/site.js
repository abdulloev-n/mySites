const SHOWS=[
 {id:'swan',pos:'50% 30%',t:'Swan Lake',k:'Ballet',by:'Pyotr Tchaikovsky',price:18,len:'2 h 50 min',d:[['Sat 2 Jan','14:00'],['Sun 3 Jan','17:00']],s:'A prince, an enchanted woman and a promise he breaks by mistake.'},
 {id:'hamlet',pos:'50% 30%',t:'Hamlet',k:'Ballet',by:'after William Shakespeare',price:14,len:'2 h 20 min',d:[['Thu 14 Jan','14:00'],['Fri 29 Jan','18:00']],s:'A son is asked for revenge and hides behind a face that is not his.'},
 {id:'anna',pos:'50% 70%',t:'Anna Karenina',k:'Ballet',by:'after Leo Tolstoy',price:16,len:'2 h 30 min',d:[['Tue 29 Dec','18:00'],['Fri 15 Jan','15:00']],s:'A marriage, a love affair and a train that keeps arriving.'},
 {id:'carmen',pos:'88% 40%',t:'Carmen',k:'Opera',by:'Georges Bizet',price:15,len:'3 h',d:[['Sat 2 Jan','18:00'],['Sun 17 Jan','18:00']],s:'She will not be kept. He cannot accept it.'},
 {id:'giselle',pos:'38% 30%',t:'Giselle',k:'Ballet',by:'Adolphe Adam',price:14,len:'2 h 10 min',d:[['Thu 21 Jan','18:00']],s:'Betrayed in life, she protects him after death.'},
 {id:'traviata',pos:'50% 30%',t:'La Traviata',k:'Opera',by:'Giuseppe Verdi',price:15,len:'2 h 45 min',d:[['Wed 30 Dec','18:00'],['Sat 6 Feb','18:00']],s:'A season of happiness, paid for in full.'},
 {id:'nutcracker',pos:'50% 30%',t:'The Nutcracker',k:'Ballet',by:'Pyotr Tchaikovsky',price:12,len:'2 h',d:[['Thu 31 Dec','15:00']],s:'One winter night a wooden soldier wakes up.'},
 {id:'romeo',pos:'50% 30%',t:'Romeo and Juliet',k:'Ballet',by:'Sergei Prokofiev',price:16,len:'2 h 40 min',d:[['Sat 13 Mar','18:00']],s:'Two families, one night, no time left.'}];
const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)];
const show=id=>SHOWS.find(x=>x.id===id)||SHOWS[0];
const param=k=>new URLSearchParams(location.search).get(k);
const pic=id=>`img/${id}.jpg`;
const shot=(id,alt='')=>`<img src="${pic(id)}" alt="${alt}" style="object-position:${show(id).pos}">`;
const btn=(href,text,cls='')=>`<a class="btn ${cls}" href="${href}">${text}</a>`;
const mark=(cls='')=>`<svg class="mark ${cls}" viewBox="66 72 809 512" aria-hidden="true"><use href="#tob"/></svg>`;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* mark: the vector file of Sheroz Saifidinov's identity */
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><g id="tob"><path pathLength="1" d="M82.4971 136.55L128.243 89.13H245.364L291.11 136.55V567.05H82.4971V136.55ZM186.804 89.1348L186.452 567.055"/><path pathLength="1" d="M365.073 138.44L409.937 89.13H530.719L575.583 138.44V517.74L530.719 567.05H409.937L365.073 517.74V138.44Z"/><path pathLength="1" d="M649.546 125.175L684.62 89.1348H815.697L858.159 132.755V244.655L826.775 295.855L858.159 335.685V525.335L819.396 567.055H649.546V125.175ZM649.546 295.852H826.867"/></g></defs></svg>');

const here=location.pathname.split('/').pop()||'index.html';
const link=(h,t)=>`<li><a href="${h}"${h===here?' aria-current="page"':''}>${t}</a></li>`;
document.body.insertAdjacentHTML('afterbegin',`<nav class="nav"><button class="menu" type="button" aria-expanded="false">Menu</button><ul>${link('repertoire.html','Repertoire')}${link('calendar.html','Calendar')}${link('theatre.html','Theatre')}</ul><a href="index.html" aria-label="Ayni Theatre, home">${mark()}</a><ul>${link('view.html','Your seat')}${link('tickets.html','My tickets')}</ul></nav>`);

document.body.insertAdjacentHTML('beforeend',`<div class="sheet">${[['repertoire.html','Repertoire'],['calendar.html','Calendar'],['theatre.html','Theatre'],['view.html','Your seat'],['tickets.html','My tickets']].map(([h,t])=>`<a href="${h}"${h===here?' aria-current="page"':''}>${t}</a>`).join('')}</div>`);
{const b=$('.menu'),sheet=$('.sheet');
 const open=on=>{sheet.classList.toggle('open',on);$('.nav').classList.toggle('open',on);b.setAttribute('aria-expanded',on);b.textContent=on?'Close':'Menu';document.body.style.overflow=on?'hidden':''};
 b.onclick=()=>open(!sheet.classList.contains('open'));
 addEventListener('keydown',e=>e.key==='Escape'&&sheet.classList.contains('open')&&open(false));
 addEventListener('resize',()=>innerWidth>860&&sheet.classList.contains('open')&&open(false));}

function footer(){
 document.body.insertAdjacentHTML('beforeend',`<footer>
  <div class="f-top"><h3>The lights go down<br>at six.</h3>${btn('calendar.html','Choose a night')}</div>
  <div class="f-cols">
   <div><h5 class="label">On stage</h5><a href="repertoire.html?k=Ballet">Ballet</a><a href="repertoire.html?k=Opera">Opera</a><a href="calendar.html">Calendar</a></div>
   <div><h5 class="label">Your visit</h5><a href="theatre.html#visit">Plan a visit</a><a href="view.html">Find your seat</a><a href="tickets.html">Returns and exchange</a></div>
   <div><h5 class="label">The house</h5><a href="theatre.html">About the theatre</a><a href="theatre.html#member">Season card</a></div>
   <div><h5 class="label">Find us</h5><p>Dushanbe, Tajikistan<br>Box office from noon</p></div>
  </div>
  <div class="f-base"><span>Concept project, not the theatre’s official website. Programme, dates and prices are sample content.</span><span>Identity: Sheroz Saifidinov</span></div>
  <svg class="f-word" viewBox="0 0 1000 118" aria-label="Ayni Theatre"><text x="0" y="116" textLength="1000" lengthAdjust="spacingAndGlyphs" font-family="Inter Tight,Arial" font-weight="800" font-size="160">AYNI THEATRE</text></svg>
 </footer>`);
}

const poster=x=>{const words=x.t.split(' '),size=Math.min(22,128/Math.max(...words.map(w=>w.length)));return `<article data-k="${x.k}"><a class="poster" href="show.html?id=${x.id}">${shot(x.id,x.t)}<img class="own" src="img/posters/${x.id}.jpg" alt="${x.t} poster" onerror="this.remove()">${mark()}<h4 style="font-size:${size}cqw">${words.join('<br>')}</h4></a><div class="under"><p><span class="label">${x.d[0][0]}</span><b>${x.k}</b></p>${btn('seat.html?id='+x.id,'Buy tickets','sm line')}</div></article>`};

/* seat plan and the view from the chair: both are drawn from SEATS in hall3d.js */
function hall(root,{price=18,sold=true,picked=new Set(),onPick}={}){
 const stage=$('.stage',root),box=$('.plan',root);
 if(!root.view){stage.innerHTML='<div class="gl" role="img" aria-label="3D view of the stage from the chosen seat"></div><span class="hint">Drag to look around</span>';
  const gl=$('.gl',stage);root.view=new Promise(go=>new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();go()}},{rootMargin:'600px'}).observe(root)).then(()=>view3d(gl));
  root.view.catch(e=>{console.error(e);stage.innerHTML='<p class="nogl">The 3D view needs WebGL and a network connection.</p>'})}
 box.innerHTML=`<div class="mapbox"><svg class="map" viewBox="140 -26 520 350" role="group" aria-label="Seat map, stage at the top"><path d="M260 -22H540L552 -10V-2H248V-10Z" fill="#f6f4f1"/></svg></div><div class="read" aria-live="polite"><span class="label">${matchMedia('(pointer:coarse)').matches?'Swipe the plan, tap a chair':'Point at a chair'}</span><b>Your view</b></div><button class="drape" type="button" aria-pressed="false">Close the curtain</button>`;
 const svg=$('svg',box),read=$('.read',box),drape=$('.drape',box);
 svg.insertAdjacentHTML('beforeend',SEATS.map(s=>{const taken=sold&&(s.n*7+s.r*5)%11===0,x=400+s.x*25.5,y=30+(s.z-5)*18.6;
  return `<rect x="${x-7.25}" y="${y-8.5}" width="14.5" height="17" rx="4" data-r="${s.r}" data-n="${s.n}" data-p="${price+(s.r<4?6:s.r<8?3:0)}" data-key="${s.key}" class="${taken?'sold':picked.has(s.key)?'on':''}" tabindex="${taken?-1:0}" aria-label="Row ${s.r+1}, seat ${s.n}${taken?', sold':''}"/>`}).join(''));
 let view,key='6-12',shut=false;
 root.view.then(v=>{view=v;v.sit(key);v.curtain(!shut)},()=>{});
 const look=s=>{const r=+s.dataset.r;key=s.dataset.key;view&&view.sit(key);
  read.innerHTML=`<span class="label">${r<4?'Front stalls':r<8?'Stalls':'Back stalls'}${s.classList.contains('sold')?' · sold':''}</span><b>Row ${r+1} · Seat ${s.dataset.n}</b>`};
 const pick=s=>{if(s.classList.contains('sold'))return;onPick&&onPick(s,look)};
 let wait;svg.addEventListener('pointerover',e=>{clearTimeout(wait);e.target.dataset.key&&(wait=setTimeout(look,90,e.target))});
 svg.addEventListener('focusin',e=>e.target.dataset.key&&look(e.target));
 svg.addEventListener('click',e=>{if(!e.target.dataset.key)return;clearTimeout(wait);look(e.target);pick(e.target)});
 svg.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset.key){e.preventDefault();pick(e.target)}});
 drape.onclick=()=>{shut=!shut;drape.textContent=shut?'Open the curtain':'Close the curtain';drape.setAttribute('aria-pressed',shut);view&&view.curtain(!shut)};
 /* on a narrow screen the plan is wider than its window: open it in the middle */
 requestAnimationFrame(()=>{const m=$('.mapbox',box);m.scrollLeft=(m.scrollWidth-m.clientWidth)/2});
 return{svg,look};
}

/* header turns solid once the page leaves the top or a light block is under it */
function navState(){
 const bar=$('.nav'),f=()=>bar.classList.toggle('solid',here==='index.html'?$$('.solidify').some(x=>{const b=x.getBoundingClientRect();return b.top<=34&&b.bottom>34}):scrollY>10||!$('.hero,.hall'));
 addEventListener('scroll',f,{passive:true});f();
}
