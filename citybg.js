/* Animated 3D Saigon street fly-through behind the page (canvas, no external assets).
   A drone-style camera glides along a perspective street. Buildings, trees, lanterns, vendors, buses and scooters follow the selected district and mood.
   Details are inspired by the team's reference photos; it is an illustration, not a map. */
(()=>{
const cv=document.createElement('canvas');cv.id='cityBg';cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none';document.body.prepend(cv);
const g=cv.getContext('2d'),slow=matchMedia('(prefers-reduced-motion: reduce)').matches;let W=0,H=0,t=0,last=0,cz=0;
const res=()=>{W=cv.width=Math.ceil(innerWidth*.8);H=cv.height=Math.ceil(innerHeight*.8)};res();addEventListener('resize',res);
const R=(a,b=0)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)},HX={},hex=c=>HX[c]||(HX[c]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
const mix=(a,b,k)=>{const p=hex(a),q=hex(b);return 'rgb('+p.map((v,i)=>Math.round(v+(q[i]-v)*k)).join(',')+')'};
const MOOD=[{t:'#6db8e6',b:'#fbe3b0',f:'#e9efe6'},{t:'#e8855a',b:'#ffd08a',f:'#f3c7a0'},{t:'#8d9fae',b:'#c9d4da',f:'#bcc8d0'},{t:'#f6c97a',b:'#fdeccb',f:'#f6e2bc'},{t:'#0e1633',b:'#4a2a5e',f:'#2a2147'}];
const FALL=['#f2e3b8','#e8d08a','#f6efe0','#d9c9a8','#b9d3e0','#e7b98e','#c9d6c8','#f0d6c0'],CL=['#e8573f','#3f8fe8','#4ab36a','#f1c8dc','#8a63d2'];
const CFG={q1:{tree:.3,tall:.5,vend:.1,crowd:.5,neon:1},q2:{tree:.5,tall:.7,vend:.05,crowd:.15},q3:{tree:1,canopy:1,vend:.12,crowd:.2},q4:{tree:.2,vend:.14,crowd:.35,neon:.5},cholon:{tree:.15,lan:1,vend:.1,crowd:.35},q6:{tree:.15,lan:1,vend:.12,crowd:.3},q7:{tree:.9,tall:.6,vend:.04,crowd:.1},q10:{tree:.3,vend:.1,crowd:.3},q11:{tree:.6,vend:.1,crowd:.2},q12:{tree:.7,vend:.12,crowd:.15}};
const V=Array.from({length:30},(_,i)=>({t:i%6<3?'moto':i%6<5?'car':'bus',x:[-7.2,-3.6,3.6,7.2][i%4],v:(i%4<2?-1:1)*(4+R(i,2)*5),z:R(i)*220,i}));
function frame(ms){requestAnimationFrame(frame);if(document.hidden||ms-last<(slow?1000:33))return;const dt=slow?0:Math.min(.08,(ms-last)/1000);last=ms;t+=dt;cz+=dt*9;
const pal=(window.sgBridge&&sgBridge.pal)||0,night=pal===4,K=(window.SG&&window.SG.k)||'q1',C=CFG[K]||CFG.q1,wall=(window.SG&&window.SG.wall)||FALL,M=MOOD[pal]||MOOD[0];
const f=Math.max(W,H*1.3)*.82,hz=H*.4,cx=W/2,camX=Math.sin(t*.22)*1.6,camY=6.4+Math.sin(t*.37)*.35;
const P=(x,y,z)=>{const d=z-cz;if(d<1)return null;const k=f/d;return[cx+(x-camX)*k,hz+(camY-y)*k,k,d]};
const fg=d=>Math.min(.82,Math.max(0,(d-60)/520)),tn=(c,k,d)=>{let r=k<1?mix(c,'#000000',1-k):k>1?mix(c,'#ffffff',k-1):c;if(night)r=mix(r.startsWith('#')?r:'#808080','#0b1230',.55);return mix(rgb2hex(r),M.f,fg(d))};
const rgb2hex=c=>c.startsWith('#')?c:'#'+c.match(/\d+/g).slice(0,3).map(v=>(+v).toString(16).padStart(2,'0')).join('');
const poly=(pts,c)=>{if(pts.some(p=>!p))return;g.fillStyle=c;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()};
const glow=(x,y,r,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c+'cc');q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
// sky
const sk=g.createLinearGradient(0,0,0,hz+H*.2);sk.addColorStop(0,M.t);sk.addColorStop(1,M.b);g.fillStyle=sk;g.fillRect(0,0,W,H);
if(night){g.fillStyle='#fff';for(let i=0;i<50;i++){g.globalAlpha=.3+.5*Math.abs(Math.sin(t+i));g.fillRect((i*149.3)%W,(i*61.7)%(hz*.9),1.5,1.5)}g.globalAlpha=1;glow(W*.82,H*.1,H*.08,'#f4f0dd')}else if(pal!==2)glow(W*.8,H*.1,H*.28,'#fff3b0');
g.fillStyle=night?'#ffffff18':'#ffffff88';for(let i=0;i<5;i++){const X=((i*W*.3+t*8)%(W+200))-100,Y=H*(.08+(i%3)*.07);g.beginPath();g.ellipse(X,Y,60,13,0,0,7);g.ellipse(X+34,Y-8,40,15,0,0,7);g.fill()}
if(!night&&pal!==2){g.strokeStyle='#3a4a5a';g.lineWidth=1.5;for(let i=0;i<5;i++){const X=((i*130+t*40)%(W+80))-40,Y=H*.17+Math.sin(t*2+i)*8+i*9,w=7+Math.sin(t*9+i)*3;g.beginPath();g.moveTo(X-8,Y-w*.4);g.lineTo(X,Y);g.lineTo(X+8,Y-w*.4);g.stroke()}}
// landmark silhouettes at the vanishing point
const s=H/900,bx=cx,by=hz+6,lc=night?'#1c2347':mix('#6f86a0',M.f,.35),F=(c,x0,y0,w,h)=>{g.fillStyle=c;g.fillRect(x0,y0,w,h)};
if(K==='q1'){F(lc,bx+90*s,by-150*s,18*s,150*s);poly([[bx+90*s,by-150*s],[bx+108*s,by-150*s],[bx+104*s,by-176*s]].map(p=>[p[0],p[1],1,1]),lc);F(lc,bx-170*s,by-70*s,14*s,70*s);F(lc,bx-148*s,by-70*s,14*s,70*s);poly([[bx-170*s,by-70*s],[bx-156*s,by-70*s],[bx-163*s,by-100*s]].map(p=>[p[0],p[1],1,1]),lc)}
else if(K==='q2'||K==='q7'){[[100,170],[130,110],[70,80],[160,90],[-120,100],[-90,140]].forEach((a,i)=>F(lc,bx+a[0]*s,by-a[1]*s,20*s,a[1]*s))}
else if(K==='q3'){for(const d of[110,140]){F(mix('#c9a0a8',M.f,.3),bx+d*s,by-80*s,18*s,80*s);poly([[bx+d*s,by-80*s],[bx+(d+18)*s,by-80*s],[bx+(d+9)*s,by-120*s]].map(p=>[p[0],p[1],1,1]),mix('#c9a0a8',M.f,.3))}}
else if(K==='q4'){for(const d of[-190,-90]){F(lc,bx+d*s,by-90*s,4*s,90*s);F(lc,bx+(d+40)*s,by-90*s,4*s,90*s);F(lc,bx+(d-20)*s,by-94*s,110*s,5*s)}}
else if(K==='cholon'||K==='q6'){for(const d of[-160,150]){for(let i=0;i<3;i++){const w=(70-i*16)*s;F(mix('#8a3d33',M.f,.2),bx+d*s-w/2,by-(i*26+22)*s,w,22*s);F(mix('#a8453a',M.f,.2),bx+d*s-w/2-8*s,by-(i*26+28)*s,w+16*s,7*s)}}}
else if(K==='q11'){g.strokeStyle=lc;g.lineWidth=3;g.beginPath();g.arc(bx-150*s,by-70*s,65*s,0,7);g.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(bx-150*s,by-70*s);g.lineTo(bx-150*s+Math.cos(a)*65*s,by-70*s+Math.sin(a)*65*s);g.stroke()}}
else{[[-120,60],[-90,40],[100,50],[130,36]].forEach(a=>F(lc,bx+a[0]*s,by-a[1]*s,22*s,a[1]*s))}
// ground and road
g.fillStyle=mix('#9a9a86',M.f,.4);g.fillRect(0,hz,W,H-hz);
const zf=cz+560;poly([P(-10,0,cz+1.2),P(10,0,cz+1.2),P(10,0,zf),P(-10,0,zf)],tn('#3b4147',1,40));poly([P(-11,0,cz+1.2),P(-10,0,cz+1.2),P(-10,0,zf),P(-11,0,zf)],tn('#c3bba6',1,60));poly([P(10,0,cz+1.2),P(11,0,cz+1.2),P(11,0,zf),P(10,0,zf)],tn('#c3bba6',1,60));
if(pal===2){const wg=g.createLinearGradient(0,hz,0,H);wg.addColorStop(0,'#ffffff00');wg.addColorStop(1,'#bcd4e866');g.fillStyle=wg;g.fillRect(0,hz,W,H-hz)}
for(let z=Math.floor(cz/6)*6;z<zf;z+=6){const a=P(-.12,0,z),b=P(.12,0,z),c2=P(.12,0,z+2.6),d=P(-.12,0,z+2.6);poly([a,b,c2,d],tn('#f4e5bd',1,a?a[3]:50))}
// vehicles bucketed by segment
const L=12,i0=Math.floor(cz/L),B={};V.forEach(v=>{v.z+=v.v*dt;if(v.z<cz+1.5)v.z=cz+170+R(v.i,Math.floor(t))*60;(B[Math.floor(v.z/L)]=B[Math.floor(v.z/L)]||[]).push(v)});
const person=(X,Y,k,sd,hat)=>{g.fillStyle=tn(CL[sd%5],1,200/k*0+f/k);g.fillRect(X-.3*k,Y-1.05*k,.6*k,1.05*k);g.fillStyle='#c98b63';g.beginPath();g.arc(X,Y-1.35*k,.27*k,0,7);g.fill();if(hat){g.fillStyle='#ead8a0';g.beginPath();g.moveTo(X-.5*k,Y-1.4*k);g.lineTo(X,Y-1.95*k);g.lineTo(X+.5*k,Y-1.4*k);g.fill()}};
const lantern=(X,Y,k,ph)=>{if(night)glow(X,Y,k*1.6,'#ff6a3d');g.fillStyle='#d12f2f';g.beginPath();g.ellipse(X+Math.sin(t*1.4+ph)*k*.05,Y,.34*k,.44*k,0,0,7);g.fill();g.fillStyle='#f0b429';g.fillRect(X-.17*k,Y-.48*k,.34*k,.1*k)};
for(let i=i0+46;i>=i0;i--){const z0=i*L+1,z1=(i+1)*L-1.6;
 for(const sd of[-1,1]){if(R(i*2+(sd>0),5)<.1)continue;const key=i*2+(sd>0),h=C.tall&&R(key,3)<C.tall*.3?26+R(key,4)*16:9+R(key,1)*9,xs=sd*11,xe=sd*24,col=wall[Math.floor(R(key,2)*wall.length)],d=(z0-cz);
  poly([P(xs,0,z0),P(xe,0,z0),P(xe,h,z0),P(xs,h,z0)],tn(col,.68,d));poly([P(xs,0,z0),P(xs,0,z1),P(xs,h,z1),P(xs,h,z0)],tn(col,.9,d));
  const nf=Math.floor((h-3.4)/3.2);if(d<190){for(let fl=0;fl<nf;fl++)for(let c3=0;c3<3;c3++){const zz=z0+.7+c3*(z1-z0)/3,y=3.9+fl*3.2,lit=night&&R(key,fl*7+c3)>.4;poly([P(xs,y,zz),P(xs,y,zz+2.2),P(xs,y+1.7,zz+2.2),P(xs,y+1.7,zz)],lit?'#ffd98a':tn('#58798a',1,d))}}
  const neon=night&&(C.neon||R(key,8)<.5),sc2=neon?['#ff3d81','#35e0ff','#ffd23f','#9b5cff'][Math.floor(R(key,6)*4)]:['#174d79','#e8b64c','#a92e25','#28634f'][Math.floor(R(key,6)*4)];
  poly([P(xs,3,z0+.4),P(xs,3,z1-.4),P(xs,4.3,z1-.4),P(xs,4.3,z0+.4)],neon?sc2:tn(sc2,1,d));const sp=P(xs,3.6,(z0+z1)/2);if(neon&&sp)glow(sp[0],sp[1],sp[2]*5,sc2);
  const aw=P(xs,2.7,z0+.3),aw2=P(xs,2.7,z1-.3),aw3=P(xs-sd*1.3,2.1,z1-.3),aw4=P(xs-sd*1.3,2.1,z0+.3);poly([aw,aw2,aw3,aw4],tn(K==='cholon'||K==='q6'?'#d34b36':'#e5ad51',1,d))}
 // street objects in this segment
 for(const sd of[-1,1]){const key=i*2+(sd>0);
  if(R(key,11)<C.tree){const zt=z0+5,a=P(sd*9.3,0,zt),b=P(sd*9.3,4.6,zt);if(a&&b&&a[3]>16){g.strokeStyle=tn('#624b37',1,a[3]);g.lineWidth=Math.max(1,.45*a[2]);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();const cp=P(sd*9.3,7.2,zt),r=(C.canopy?3.7:3.1)*cp[2];g.fillStyle=tn(C.canopy?'#2f7a48':'#43865a',1,a[3]);g.beginPath();g.arc(cp[0],cp[1],r,0,7);g.arc(cp[0]-r*.6,cp[1]+r*.2,r*.7,0,7);g.arc(cp[0]+r*.6,cp[1]+r*.2,r*.7,0,7);g.fill();if(C.canopy){const c2=P(sd*4.5,8.4,zt);g.beginPath();g.arc(c2[0],c2[1],4.2*c2[2],0,7);g.fill()}}}
  if(i%2===(sd>0?0:1)){const a=P(sd*10.3,0,z0+9),b=P(sd*10.3,7.4,z0+9);if(a&&b&&a[3]>8){g.strokeStyle=tn('#394148',1,a[3]);g.lineWidth=Math.max(1,.2*a[2]);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();if(night)glow(b[0],b[1],a[2]*3,'#ffd98a');g.fillStyle='#fff3c0';g.beginPath();g.arc(b[0],b[1],Math.max(1,.3*a[2]),0,7);g.fill()}}
  const nP=Math.floor(C.crowd*2+R(key,12)*1.2);for(let n=0;n<nP;n++){const zz=z0+R(key,20+n)*(z1-z0)+Math.sin(t*.3+n)*1.2,a=P(sd*(10.2+R(key,30+n)*.7),0,zz);if(a&&a[3]>8)person(a[0],a[1],a[2],Math.floor(R(key,40+n)*5),R(key,50+n)<.35)}
  if(night&&K==='q1'&&sd>0)for(let n=0;n<3;n++){const a=P(-3+R(key,60+n)*6,0,z0+R(key,70+n)*(z1-z0));if(a)person(a[0],a[1],a[2],n+i,0)}
  if(R(key,13)<C.vend){const a=P(sd*10.6,0,z0+3),k=a?a[2]:0;if(a){g.strokeStyle='#6b4a2a';g.lineWidth=Math.max(1,.1*k);g.beginPath();g.moveTo(a[0]-1.1*k,a[1]-1.2*k);g.lineTo(a[0]+1.1*k,a[1]-1.2*k);g.stroke();g.fillStyle='#e37a4a';g.beginPath();g.ellipse(a[0]-1*k,a[1]-.3*k,.5*k,.2*k,0,0,7);g.fill();g.fillStyle='#e8a0a0';g.beginPath();g.ellipse(a[0]+1*k,a[1]-.3*k,.5*k,.2*k,0,0,7);g.fill();person(a[0],a[1],k,2,1)}}}
 if(C.lan&&i%3===0){const za=i*L+6,a=P(-10.8,7.8,za),b=P(10.8,7.8,za);if(a&&b){g.strokeStyle='#4b2e22';g.lineWidth=Math.max(1,a[2]*.05);g.beginPath();for(let q=0;q<=20;q++){const u=q/20;q?g.lineTo(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+Math.sin(u*Math.PI)*a[2]*1.1):g.moveTo(a[0],a[1])}g.stroke();for(let q=1;q<8;q++){const u=q/8;lantern(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+Math.sin(u*Math.PI)*a[2]*1.1+a[2]*.5,a[2],q+i)}}}
 (B[i]||[]).forEach(v=>{const a=P(v.x,0,v.z);if(!a||a[3]<11)return;const k=a[2],X=a[0],Y=a[1];g.fillStyle='#0004';g.beginPath();g.ellipse(X,Y,(v.t==='bus'?3.2:v.t==='car'?2.2:.7)*k,.25*k,0,0,7);g.fill();
  if(v.t==='bus'){g.fillStyle=tn('#4fb53a',1,a[3]);g.fillRect(X-3*k,Y-5*k,6*k,4.6*k);g.fillStyle=tn('#2f8f2a',1,a[3]);g.fillRect(X-3*k,Y-1.6*k,6*k,1.3*k);g.fillStyle='#fff';g.fillRect(X-3*k,Y-2.3*k,6*k,.3*k);g.fillStyle='#2f3d44';g.fillRect(X-2.5*k,Y-4.4*k,5*k,2.2*k);g.fillStyle='#10241a';g.fillRect(X-2.4*k,Y-5.1*k,4.8*k,.7*k);g.fillStyle='#ff5a3c';g.fillRect(X-2.2*k,Y-4.95*k,1.1*k,.4*k);g.fillStyle='#f6f6e8';g.fillRect(X-2.8*k,Y-1.5*k,.9*k,.6*k);g.fillRect(X+1.9*k,Y-1.5*k,.9*k,.6*k)}
  else if(v.t==='car'){const cc=['#d3322b','#2f8fd9','#f4f4ee','#46a86b'][v.i%4],body=tn(cc,1,a[3]),dark=tn(cc,.72,a[3]),L=(x,y)=>g.lineTo(X+x*k,Y+y*k),M=(x,y)=>g.moveTo(X+x*k,Y+y*k);
   g.fillStyle='#15171a';g.fillRect(X-1.55*k,Y-.5*k,.55*k,.5*k);g.fillRect(X+1*k,Y-.5*k,.55*k,.5*k);
   g.fillStyle=body;g.beginPath();M(-1.85,-.45);L(-1.9,-1.25);L(-1.45,-1.45);L(-1.0,-2.15);L(1.0,-2.15);L(1.45,-1.45);L(1.9,-1.25);L(1.85,-.45);g.closePath();g.fill();
   g.fillStyle='#31434d';g.beginPath();M(-.85,-1.4);L(-.6,-2.0);L(.6,-2.0);L(.85,-1.4);g.closePath();g.fill();
   g.fillStyle=dark;g.fillRect(X-1.85*k,Y-.75*k,3.7*k,.3*k);g.fillStyle='#c9ccd0';g.fillRect(X-1.5*k,Y-.5*k,3*k,.2*k);
   g.fillStyle='#fff3c0';g.fillRect(X-1.7*k,Y-1.15*k,.5*k,.3*k);g.fillRect(X+1.2*k,Y-1.15*k,.5*k,.3*k);g.fillStyle='#e8f0f5';g.fillRect(X-.4*k,Y-.72*k,.8*k,.22*k)}
  else{const jk=['#f1c8dc','#ffffff','#7aa6d8','#f0e6c8'][v.i%4],bc=['#f4f4f2','#2a2d30','#d9d9d4','#c44a3a'][v.i%4];g.fillStyle='#1c1f22';g.fillRect(X-.1*k,Y-.5*k,.2*k,.5*k);g.fillStyle=tn(bc,1,a[3]);g.fillRect(X-.4*k,Y-1.2*k,.8*k,.8*k);g.fillStyle=tn(jk,1,a[3]);g.fillRect(X-.3*k,Y-2.2*k,.6*k,1*k);g.fillStyle='#c98b63';g.beginPath();g.arc(X,Y-2.45*k,.24*k,0,7);g.fill();g.fillStyle=['#6ecb4a','#2a2d30','#ffffff','#9fd3ff'][v.i%4];g.beginPath();g.arc(X,Y-2.5*k,.27*k,Math.PI,0);g.fill();g.fillStyle='#f6dfe9';g.fillRect(X-.2*k,Y-2.45*k,.4*k,.22*k);g.fillStyle='#fff6c8';g.fillRect(X-.12*k,Y-1.1*k,.24*k,.16*k)}})}
g.fillStyle=(night?'#0b1230':M.f)+'22';g.fillRect(0,0,W,H);
}
requestAnimationFrame(frame);
})();
