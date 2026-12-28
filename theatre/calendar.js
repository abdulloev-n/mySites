/* calendar: the season as one list, month by month */
const MON={Dec:[2026,11],Jan:[2027,0],Feb:[2027,1],Mar:[2027,2]};
const date=d=>{const[,n,m]=d.split(' ');return new Date(MON[m][0],MON[m][1],+n)};
const long=(d,o)=>d.toLocaleDateString('en-GB',o);
const all=SHOWS.flatMap(x=>x.d.map((d,i)=>({x,i,day:date(d[0]),t:d[1]}))).sort((a,b)=>a.day-b.day||a.t.localeCompare(b.t));
const agenda=$('.agenda'),tabs=$('.tabs');

let month='';
all.forEach(e=>{
 const m=long(e.day,{month:'long'});
 if(m!==month){month=m;agenda.insertAdjacentHTML('beforeend',`<section class="month"><h2>${m}<small>${e.day.getFullYear()}</small></h2></section>`)}
 agenda.lastElementChild.insertAdjacentHTML('beforeend',`<article class="night" data-kind="${e.x.k}">
  <p class="day"><b>${e.day.getDate()}</b><span>${long(e.day,{weekday:'short'})}</span></p>
  ${shot(e.x.id)}
  <div class="what"><a href="show.html?id=${e.x.id}">${e.x.t}</a><p>${e.t} · ${e.x.k} · ${e.x.len}</p></div>
  ${btn(`seat.html?id=${e.x.id}&d=${e.i}`,'Seats','sm line')}
 </article>`);
});

tabs.innerHTML=['All','Ballet','Opera'].map((k,i)=>`<button type="button" aria-pressed="${!i}">${k}</button>`).join('');
tabs.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b)return;
 const k=b.textContent;
 $$('button',tabs).forEach(x=>x.setAttribute('aria-pressed',x===b));
 $$('.night').forEach(r=>r.hidden=k!=='All'&&r.dataset.kind!==k);
 $$('.month').forEach(m=>m.hidden=!$('.night:not([hidden])',m));
});
footer();navState();
