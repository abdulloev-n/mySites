/* The auditorium of the Ayni Theatre, modelled by eye after photographs of the real hall.
   Metres. The stage edge is z=0, the audience sits at +z. The seat plan and the camera read the same SEATS. */
const ROWS=12;
const SEATS=(()=>{const list=[];for(let r=0;r<ROWS;r++){
 const n=18+r,z=5+r*1.12+(r>3?.7:0)+(r>7?.7:0),y=r<4?r*.05:r<8?.15+(r-3)*.14:.71+(r-7)*.3;
 for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.63;list.push({r,n:i+1,a:(i-(n-1)/2)/(n/2),x,y,z:z-x*x/70,key:`${r+1}-${i+1}`})}}
 return list})();

async function view3d(el){
 const T=await import('https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js');
 const renderer=new T.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 el.append(renderer.domElement);
 const scene=new T.Scene();scene.background=new T.Color(0x050304);
 const camera=new T.PerspectiveCamera(55,1,.1,120);

 /* ---------- painted textures ---------- */
 const paint=(w,h,draw,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
 const CREAM='#e9dfc9',GOLD='#bd9347',LIGHT='#f4eee0',CRIMSON='#6d0a1c';
 const star=(g,x,y,r,col,lw)=>{g.strokeStyle=col;g.lineWidth=lw;g.beginPath();for(let k=0;k<=16;k++){const a=k*Math.PI/8,q=k%2?r*.48:r;g[k?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}g.stroke();g.beginPath();g.arc(x,y,r*.22,0,7);g.stroke()};
 const lattice=(rx,ry)=>paint(256,256,(g,w)=>{g.fillStyle=LIGHT;g.fillRect(0,0,w,w);g.fillStyle='#b98f3e';[[w/2,0],[0,w/2],[w,w/2],[w/2,w]].forEach(([x,y])=>{g.beginPath();g.moveTo(x,y-46);g.lineTo(x+46,y);g.lineTo(x,y+46);g.lineTo(x-46,y);g.fill()});[[0,0],[w,0],[0,w],[w,w],[w/2,w/2]].forEach(p=>star(g,p[0],p[1],w*.3,'#b98f3e',9));g.strokeStyle=LIGHT;g.lineWidth=14;g.strokeRect(0,0,w,w)},rx,ry);
 const scroll=(rx,ry)=>paint(256,128,(g,w,h)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,h);g.strokeStyle=GOLD;g.lineWidth=9;g.lineCap='round';
  g.beginPath();for(let x=0;x<=w;x+=4){g.lineTo(x,h/2+Math.sin(x/w*Math.PI*4)*26)}g.stroke();
  for(let k=0;k<4;k++){const x=k*64+32,y=h/2+(k%2?20:-20);g.beginPath();g.arc(x,y,15,0,5);g.stroke()}
  g.fillStyle=GOLD;g.fillRect(0,6,w,7);g.fillRect(0,h-13,w,7)},rx,ry);
 const panel=paint(128,512,(g,w,h)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,h);g.strokeStyle=GOLD;g.lineWidth=6;g.strokeRect(10,10,w-20,h-20);g.lineWidth=2;g.strokeRect(22,22,w-44,h-44);
  g.lineWidth=4;[90,200,312,422].forEach(y=>{star(g,w/2,y,30,GOLD,4);g.beginPath();g.moveTo(w/2,y+32);g.bezierCurveTo(w/2-42,y+50,w/2+42,y+62,w/2,y+80);g.stroke()})});
 const wallTex=paint(512,512,(g,w)=>{g.fillStyle=CREAM;g.fillRect(0,0,w,w);for(let i=0;i<5000;i++){g.fillStyle=`rgba(120,90,50,${Math.random()*.035})`;g.fillRect(Math.random()*w,Math.random()*w,3,3)}},3,2);
 const ceil=paint(1024,1024,(g,w)=>{g.fillStyle='#dccb a6'.replace(' ','');g.fillRect(0,0,w,w);
  for(let k=0;k<12;k++){const t=64+k*81.5;for(const[x,y]of[[t,60],[t,w-60],[60,t],[w-60,t]]){g.fillStyle='#cfae72';g.beginPath();g.arc(x,y,32,0,7);g.fill();star(g,x,y,26,'#a98148',4)}}
  [112,128].forEach(m=>{g.strokeStyle='#b89458';g.lineWidth=5;g.strokeRect(m,m,w-2*m,w-2*m)});
  g.fillStyle=LIGHT;g.beginPath();g.ellipse(w/2,w/2,300,240,0,0,7);g.fill();g.strokeStyle='#c4a266';g.lineWidth=16;g.stroke();star(g,w/2,w/2,120,'#c4a266',7)});
 const laurel=(g,x,y,s)=>{g.fillStyle='#d5ac55';for(const d of[-1,1])for(let k=0;k<9;k++){const a=Math.PI/2+d*(k*.27+.2),px=x+Math.cos(a)*s,py=y+Math.sin(a)*s*1.25;g.save();g.translate(px,py);g.rotate(a+d*.9);g.beginPath();g.ellipse(0,-s*.16,s*.09,s*.26,0,0,7);g.fill();g.restore()}
  g.fillRect(x-s*.05,y-s*.5,s*.1,s*.9);g.beginPath();g.arc(x,y-s*.7,s*.14,0,7);g.fill()};
 const velvet=(g,w,h)=>{g.fillStyle=CRIMSON;g.fillRect(0,0,w,h)};
 const valanceTex=paint(2048,320,(g,w,h)=>{velvet(g,w,h);g.fillStyle='#c79c4c';g.fillRect(0,h-34,w,10);g.fillRect(0,h-12,w,12);
  for(let x=30;x<w;x+=58){if(Math.abs(x-w/2)<130)continue;star(g,x,h-82,27,'#d5ac55',7);g.beginPath();g.arc(x,h-130,7,0,7);g.fillStyle='#d5ac55';g.fill()}
  g.strokeStyle='#e0ba62';g.lineWidth=14;g.lineCap='round';const c=w/2,y=h-70;g.beginPath();g.moveTo(c-70,y-120);g.bezierCurveTo(c-20,y-110,c-105,y-20,c-35,y+10);g.lineTo(c+35,y+10);g.bezierCurveTo(c+105,y-20,c+20,y-110,c+70,y-120);g.stroke();
  g.lineWidth=5;[-18,0,18].forEach(o=>{g.beginPath();g.moveTo(c+o,y-85);g.lineTo(c+o,y+8);g.stroke()});g.beginPath();g.moveTo(c-42,y-85);g.lineTo(c+42,y-85);g.stroke()});
 const curtainTex=paint(2048,1024,(g,w,h)=>{velvet(g,w,h);for(let x=150;x<w;x+=250)laurel(g,x,h-130,84);g.fillStyle='#b98f42';g.fillRect(0,h-22,w,22)});

 /* ---------- materials and primitives ---------- */
 const mat=(o)=>new T.MeshStandardMaterial({roughness:.85,...o});
 const M={wall:mat({map:wallTex}),cream:mat({color:0xece3d0,roughness:.6}),gold:mat({color:0xc19a4e,metalness:.3,roughness:.38}),
  velvet:mat({color:0x74091c,roughness:.92}),drape:mat({color:0x5a1018,roughness:.9,side:T.DoubleSide}),seat:mat({color:0xa40f1f,roughness:.9}),dark:mat({color:0x17110f,roughness:.7}),
  wood:mat({color:0x6d4a2f,roughness:.55}),apron:mat({color:0x2b2022,roughness:.7}),carpet:mat({color:0x3a0c10,roughness:1}),brass:mat({color:0xd8cfc0,metalness:.35,roughness:.25}),
  glow:new T.MeshBasicMaterial({color:0x6e4a2c})};
 const add=(geo,m,x,y,z,p=scene)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
 const box=(w,h,d,m,x,y,z,p)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,p);
 const plane=(w,h,m,x,y,z,ry=0,p)=>{const o=add(new T.PlaneGeometry(w,h),m,x,y,z,p);o.rotation.y=ry;o.castShadow=false;return o};
 /* cloth: a plane pushed into folds */
 const cloth=(w,h,m,fold,amp,x,y,z,festoon=0,p)=>{const g=new T.PlaneGeometry(w,h,Math.ceil(w*26),festoon?Math.ceil(h*24):1),q=g.attributes.position;
  for(let i=0;i<q.count;i++){const px=q.getX(i),py=q.getY(i);let d=Math.sin(px/fold*6.283)*amp+Math.sin(px/fold*2.3)*amp*.4;if(festoon){const f=v=>v-Math.floor(v),a=Math.sin(Math.PI*f(px/1.1)),b=Math.sin(Math.PI*f((py+.3*a)/.75));d=d*.4+(.2*a+.12*Math.sqrt(Math.max(0,b)))*festoon/.2}q.setZ(i,d)}
  g.computeVertexNormals();return add(g,m,x,y,z,p)};

 const W=11,SY=.85,OW=14,OH=8.2,PZ=-1.2,TOP=12.4,BACK=SEATS[SEATS.length-1].z+6;

 /* floor: every step follows the curve of its row */
 box(2*W,.4,BACK+3,M.carpet,0,-.75,BACK/2);
 for(let r=0;r<ROWS;r++){const q=SEATS.find(s=>s.r===r),z0=q.z+q.x*q.x/70,sh=new T.Shape();
  for(let i=0;i<=44;i++){const x=-W+i*W/22;sh[i?'lineTo':'moveTo'](x,z0-x*x/70-.5)}sh.lineTo(W,BACK);sh.lineTo(-W,BACK);
  const g=new T.ExtrudeGeometry(sh,{depth:q.y+.56,bevelEnabled:false});g.rotateX(Math.PI/2);add(g,M.carpet,0,q.y-.001*(ROWS-r),0)}

 /* seats */
 const rounded=(w,h,d,r)=>{const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x,y);s.lineTo(x+w,y);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:6,curveSegments:16});g.translate(0,0,-d/2);return g};
 const parts=[[rounded(.53,.62,.09,.17),M.seat,0,.72,.28,-.1],[rounded(.5,.11,.44,.04),M.seat,0,.43,.02,0],[rounded(.05,.06,.36,.02),M.wood,-.31,.56,.08,0],[rounded(.04,.34,.08,.01),M.dark,-.31,.36,.12,0],[new T.BoxGeometry(.4,.38,.3),M.dark,0,.19,.08,0]];
 const dummy=new T.Object3D(),gone=new T.Matrix4().makeScale(0,0,0);
 const inst=parts.map(([g,m])=>{const o=new T.InstancedMesh(g,m,SEATS.length);o.castShadow=o.receiveShadow=true;scene.add(o);return o});
 const place=(i,hide)=>{const s=SEATS[i],ry=Math.atan2(s.x,s.z+16);parts.forEach((p,k)=>{if(hide)return inst[k].setMatrixAt(i,gone);
   dummy.position.set(s.x,s.y,s.z);dummy.rotation.set(0,ry,0);dummy.translateX(p[2]);dummy.translateY(p[3]);dummy.translateZ(p[4]);dummy.rotateX(-p[5]);dummy.updateMatrix();inst[k].setMatrixAt(i,dummy.matrix)});inst.forEach(o=>o.instanceMatrix.needsUpdate=true)};
 SEATS.forEach((s,i)=>place(i,false));

 /* stage, apron, orchestra pit and its rails */
 box(2*W,.3,12,M.wood,0,SY-.15,-6);
 box(2*W,SY+.55,.25,M.apron,0,(SY-.55)/2,0);const lip=add(new T.CylinderGeometry(.11,.11,OW+2,20),M.cream,0,SY-.06,.12);lip.rotation.z=Math.PI/2;
 box(2*W,.02,2.4,M.dark,0,-.54,1.4);box(12,.75,.14,M.dark,0,-.18,2.75);box(12.1,.07,.2,M.wood,0,.22,2.75);
 for(const d of[-1,1]){for(let k=0;k<7;k++)box(.04,1,.04,M.brass,d*(6.2+k*.6),-.05,3.1);[.45,.2,-.05].forEach(y=>box(3.7,.035,.035,M.brass,d*8,y,3.1))}

 /* portal: wall around the opening, carved frame, emblem */
 const side=(2*W-OW)/2;
 for(const d of[-1,1]){box(side,TOP,.5,M.wall,d*(OW/2+side/2),TOP/2,PZ);
  for(const x of[9.3,10.45])plane(.7,5.2,mat({map:panel}),d*x,SY+4.4,PZ+.27);
  box(.55,2.1,.5,M.dark,d*9.3,SY+1.05,PZ+.6)}
 box(OW,TOP-SY-OH,.5,M.wall,0,SY+OH+(TOP-SY-OH)/2,PZ);
 const frame=(t,out,z,rx)=>{const m=mat({map:scroll(rx,1),roughness:.55}),m2=mat({map:scroll(rx*.65,1),roughness:.55}),iw=OW+out*2;
  plane(iw+t*2,t,m,0,SY+OH+out+t/2,z);for(const d of[-1,1]){const v=plane(OH+out,t,m2,d*(iw/2+t/2),SY+(OH+out)/2,z);v.rotation.z=d*-Math.PI/2}};
 frame(1.2,.08,PZ+.33,9);frame(.18,1.34,PZ+.42,22);
 for(const[w,o,z]of[[.1,0,.45],[.1,1.24,.5],[.14,1.52,.55]]){box(OW+2*(o+w),w,.14,M.gold,0,SY+OH+o,PZ+z);for(const d of[-1,1])box(w,OH+o,.14,M.gold,d*(OW/2+o),SY+(OH+o)/2,PZ+z)}
 const medal=paint(256,256,(g,w)=>{g.fillStyle=LIGHT;g.fillRect(0,0,w,w);g.fillStyle=GOLD;g.strokeStyle=GOLD;g.lineWidth=10;g.beginPath();g.arc(128,128,110,0,7);g.stroke();
  g.beginPath();g.moveTo(68,178);g.lineTo(78,116);g.lineTo(106,148);g.lineTo(128,98);g.lineTo(150,148);g.lineTo(178,116);g.lineTo(188,178);g.fill();for(let k=0;k<7;k++){const a=Math.PI*(1.15+k*.117);g.beginPath();g.arc(128+Math.cos(a)*76,132+Math.sin(a)*76,8,0,7);g.fill()}});
 const med=add(new T.CircleGeometry(.62,40),mat({map:medal}),0,SY+OH+1.45,PZ+.68);med.castShadow=false;

 /* curtains: valance, house curtain (parts), stage drapes, scalloped backcloth */
 const vm=mat({map:valanceTex,roughness:.8});cloth(OW,1.9,vm,.75,.025,0,SY+OH-.95,PZ-.02);
 const cm=mat({map:curtainTex,roughness:.93}),halves=[-1,1].map(d=>{const t=curtainTex.clone();t.repeat.set(.5,1);t.offset.set(d<0?0:.5,0);t.needsUpdate=true;
  return{d,o:cloth(OW/2+.1,OH-1.5,mat({map:t,roughness:.93}),.55,.11,d*OW/4,SY+(OH-1.5)/2,PZ-.25)}});
 cm.dispose();
 for(const d of[-1,1])for(const[x,z]of[[7.1,-4],[6.7,-6.5]])cloth(2.2,OH,M.drape,.5,.13,d*x,SY+OH/2,z);
 const tulle=mat({color:0xbfb0bc,roughness:.5});
 cloth(15,OH,tulle,.95,.07,0,SY+OH/2,-9.6,.22);cloth(15,1.8,tulle,.8,.12,0,SY+OH-2.1,-7.4,.2);
 box(2*W,TOP,.3,M.dark,0,TOP/2,-11.8);for(const d of[-1,1])box(.3,TOP,11,M.dark,d*(W-.1),TOP/2,-6.6);

 /* side walls: lower wall, boxes with curved lattice fronts, columns, drapes, chandeliers */
 const bays=[];for(let z=2.6;z<BACK-2;z+=3.7)bays.push(z);
 const latM=mat({map:lattice(6,1),roughness:.6,side:T.DoubleSide}),latBack=mat({map:lattice(30,1),roughness:.6});
 const crystal=mat({color:0xfff6e4,emissive:0x1c1208,roughness:.15,metalness:.2}),bulb=new T.SphereGeometry(.05,8,8),drop=new T.ConeGeometry(.028,.17,5);
 const chandelier=(x,y,z,s,p=scene,chain=1.6)=>{const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(s);p.add(g);
  const bit=(geo,m,a,b,c)=>{const o=add(geo,m,a,b,c,g);o.castShadow=false;return o};
  bit(new T.CylinderGeometry(.018,.018,chain,6),M.gold,0,.7+chain/2,0);bit(new T.CylinderGeometry(.05,.09,1,10),M.gold,0,.2,0);
  [[.56,0,14],[.38,.3,10],[.2,.58,7]].forEach(([r,h,n])=>{bit(new T.TorusGeometry(r,.014,6,32),M.gold,0,h,0).rotation.x=Math.PI/2;
   for(let k=0;k<n;k++){const a=k*6.283/n,cx=Math.cos(a),cz=Math.sin(a);bit(bulb,M.glow,cx*r,h+.09,cz*r);bit(drop,crystal,cx*r,h-.11,cz*r).rotation.x=Math.PI;bit(drop,crystal,cx*r*.72,h-.24,cz*r*.72).rotation.x=Math.PI}});
  for(let k=0;k<8;k++){const a=k*.785;bit(drop,crystal,Math.cos(a)*.14,-.42,Math.sin(a)*.14).rotation.x=Math.PI}bit(new T.SphereGeometry(.1,10,8),crystal,0,-.56,0)};
 for(const d of[-1,1]){
  plane(BACK+1.5,TOP,M.wall,d*W,TOP/2,(BACK-1.5)/2,-d*Math.PI/2).receiveShadow=false;
  box(.16,.14,BACK,M.gold,d*(W-.06),3.55,BACK/2);
  plane(BACK,.8,mat({map:scroll(24,1)}),d*(W-.12),10.2,BACK/2,-d*Math.PI/2);box(.6,.2,BACK,M.cream,d*(W-.2),10.7,BACK/2);
  for(const z of[5,10.5,16]){plane(1.2,2.5,M.wood,d*(W-.03),1.6,z,-d*Math.PI/2).receiveShadow=false;box(.1,.14,1.5,M.gold,d*(W-.06),2.95,z);for(const o of[-1.1,1.1]){add(new T.SphereGeometry(.09,10,8),M.glow,d*(W-.14),2.5,z+o);box(.08,.3,.1,M.gold,d*(W-.08),2.3,z+o)}}
  bays.forEach((z,i)=>{const g=new T.Group();g.position.set(d*(W-.05),0,z);g.rotation.y=-d*Math.PI/2;scene.add(g); /* +z of the group points into the hall */
   const curve=(r,h,m,y,open)=>{const c=add(new T.CylinderGeometry(r,r,h,40,1,open,-Math.PI/2,Math.PI),m,0,y,0,g);c.scale.z=.82;return c};
   curve(1.45,1.05,latM,4.75,true);curve(1.52,.14,M.cream,4.2,false);curve(1.53,.1,M.cream,5.3,true);curve(1.55,.09,M.velvet,5.4,true);
   [[1.15,4.05],[.85,3.87],[.55,3.69]].forEach(([r,y])=>{curve(r,.04,M.cream,y+.08,false);curve(r,.03,M.cream,y-.07,false);for(let k=0;k<=12;k++){const a=-Math.PI/2+k*Math.PI/12;box(.05,.14,.05,M.gold,Math.sin(a)*r,y,Math.cos(a)*r*.82,g)}});
   plane(2.9,3.7,M.dark,0,7.2,.03,0,g);cloth(2.7,3.6,M.drape,.42,.09,0,7.15,.16,0,g);cloth(2.8,.55,M.velvet,.55,.1,0,8.9,.3,.06,g);
   chandelier(0,8.2,1.1,.9,g);
   const col=new T.Group();col.position.set(1.85,0,.75);g.add(col);
   add(new T.CylinderGeometry(.34,.39,6,24),M.cream,0,6.6,0,col);box(.88,.16,.88,M.cream,0,3.55,0,col);add(new T.CylinderGeometry(.55,.35,.45,24),M.cream,0,9.8,0,col);box(1.12,.14,1.12,M.gold,0,10.08,0,col);
   box(.5,.1,.5,M.gold,0,3.68,0,col)})}

 /* rear wall with the central box, as behind the last rows */
 plane(2*W,TOP,M.wall,0,TOP/2,BACK,Math.PI);
 box(9,1.1,.9,mat({map:lattice(9,1)}),0,5.3,BACK-.45);box(9.2,.12,1,M.velvet,0,5.92,BACK-.45);plane(8.6,2.8,M.dark,0,7.4,BACK-.03,Math.PI);cloth(8.6,.9,M.velvet,.9,.13,0,8.55,BACK-.3,.08).rotation.y=Math.PI;box(8.6,.07,.08,M.gold,0,8.08,BACK-.42);
 for(const x of[-4.5,4.5])box(.22,2.9,.2,M.gold,x,7.4,BACK-.1);
 for(const x of[-9,-7,7,9])plane(.9,4.6,mat({map:panel}),x,6,BACK-.04,Math.PI);
 for(const x of[-8,8]){box(1.5,2.9,.1,M.wood,x,SEATS[SEATS.length-1].y+1.2,BACK-.08)}

 /* ceiling, cornice with dentils */
 const top=add(new T.PlaneGeometry(2*W,BACK+1.5),mat({map:ceil}),0,TOP,(BACK-1.5)/2);top.rotation.x=Math.PI/2;top.castShadow=false;
 const oval=add(new T.TorusGeometry(6.4,.12,8,80),M.cream,0,TOP-.05,(BACK-1.5)/2);oval.rotation.x=Math.PI/2;oval.scale.y=(BACK+1.5)*.234/6.4;oval.castShadow=false;
 box(2*W,.5,.5,M.cream,0,TOP-1.1,PZ+.5);box(2*W,.18,.7,M.gold,0,TOP-.75,PZ+.55);
 for(let x=-W+.3;x<W;x+=.62)box(.22,.26,.4,M.cream,x,TOP-1.47,PZ+.55);
 for(const d of[-1,1]){box(.7,.5,BACK,M.cream,d*(W-.3),TOP-1.1,BACK/2);box(.9,.18,BACK,M.gold,d*(W-.35),TOP-.75,BACK/2)}
 chandelier(0,10.6,11,2.3,scene,.2);

 /* light */
 /* house lights are down: the stage is the only source, the rest is read by its spill */
 scene.add(new T.HemisphereLight(0x9a7a86,0x2a1014,.7));
 const spill=new T.DirectionalLight(0xff8a76,1.7);spill.position.set(0,7,-6);spill.target.position.set(0,0,10);scene.add(spill,spill.target);
 const spot=(c,i,from,to,angle,shadow)=>{const l=new T.SpotLight(c,i,0,angle,.55,1.4);l.position.set(...from);l.target.position.set(...to);scene.add(l,l.target);
  if(shadow){l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0008;l.shadow.normalBias=.04}};
 spot(0xfff0dc,270,[0,11,6.5],[0,3.6,-2],.6,true);
 spot(0xfff6ea,95,[0,8.8,-2.2],[0,1.5,-7],1.05);
 const lamp=(c,i,x,y,z,r=0)=>{const l=new T.PointLight(c,i,r,1.6);l.position.set(x,y,z);scene.add(l)};
 lamp(0xffe2c0,30,0,6.5,-8,9);lamp(0xff6a5a,14,-6,4,-4,8);lamp(0xff6a5a,14,6,4,-4,8);

 /* ---------- camera ---------- */
 let cur=-1,yaw=0,pitch=0,frame3d=0,open=true,openK=1;
 const pos=new T.Vector3(0,3,13),look=new T.Vector3(0,3.6,-2),toPos=pos.clone();
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 function draw(){frame3d=0;const k=reduce?1:.14;pos.lerp(toPos,k);const goal=open?1:0;openK+=(goal-openK)*(reduce?1:.1);
  halves.forEach(({d,o})=>{const s=1-openK*.84;o.scale.x=s;o.position.x=d*(OW/2-(OW/4)*s)});
  camera.position.copy(pos);const dir=look.clone().sub(pos),dist=dir.length();
  const a=Math.atan2(dir.x,-dir.z)+yaw,b=Math.asin(dir.y/dist)+pitch;
  camera.lookAt(pos.x+Math.sin(a)*Math.cos(b),pos.y+Math.sin(b),pos.z-Math.cos(a)*Math.cos(b));
  renderer.render(scene,camera);
  if(pos.distanceTo(toPos)>.004||Math.abs(goal-openK)>.003)ask()}
 const ask=()=>frame3d||(frame3d=requestAnimationFrame(draw));
 function size(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h);camera.aspect=w/h;
  camera.fov=Math.min(78,Math.max(42,2*Math.atan(Math.tan(41*Math.PI/180)/camera.aspect)*180/Math.PI));camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;ask()}
 new ResizeObserver(size).observe(el);size();
 /* drag to turn the head */
 let drag=null;const c=renderer.domElement;
 c.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY,yaw,pitch];c.setPointerCapture(e.pointerId)});
 c.addEventListener('pointermove',e=>{if(!drag)return;yaw=Math.max(-3.14,Math.min(3.14,drag[2]-(e.clientX-drag[0])*.004));pitch=Math.max(-.5,Math.min(.7,drag[3]+(e.clientY-drag[1])*.003));ask()});
 c.addEventListener('pointerup',()=>drag=null);c.addEventListener('pointercancel',()=>drag=null);

 return{
  sit(key){const i=SEATS.findIndex(s=>s.key===key);if(i<0||i===cur)return;if(cur>-1)place(cur,false);place(i,true);cur=i;const s=SEATS[i];
   toPos.set(s.x,s.y+1.18,s.z);yaw=pitch=0;renderer.shadowMap.needsUpdate=true;ask()},
  curtain(v){open=v;renderer.shadowMap.needsUpdate=true;ask()}
 };
}
