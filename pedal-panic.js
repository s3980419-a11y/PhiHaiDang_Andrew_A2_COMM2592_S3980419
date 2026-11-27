(()=>{const c=document.getElementById('game'),ctx=c.getContext('2d'),W=820,H=540;
/* Roadside scroll rate (scenery on both sides of the road only). Rider speed, obstacles and lane markings are unchanged.
   Last minute keeps the same 1.3x speed-up as before, just from a calmer baseline so the eyes stay comfortable. */
const ROADSIDE_K=.0042,ROADSIDE_K_RUSH=.0055;
const riders=[['Mina','🧑🏻‍🦱'],['Kai','👩🏽‍🦰'],['Duy','🧔🏻'],['Linh','👩🏻‍🦱'],['An','👨🏿‍🦱'],['Bo','👩🏾‍🦱'],['Sunny','🧑🏼‍🦰'],['Tú','👩🏻‍🦳']];const riderLooks=[{jersey:'#e05c49',skin:'#e5b18d',helmet:'#ffd45f',trim:'#fff0b0'},{jersey:'#448ec3',skin:'#c98769',helmet:'#f17a64',trim:'#d2f0ff'},{jersey:'#49a879',skin:'#d9a27c',helmet:'#f4cd5f',trim:'#e0ffe8'},{jersey:'#a663bd',skin:'#f0c5a2',helmet:'#63bdc5',trim:'#f7dcff'},{jersey:'#dd943c',skin:'#8b583e',helmet:'#d6e86c',trim:'#fff0c7'},{jersey:'#d85685',skin:'#b77c61',helmet:'#ffd36a',trim:'#ffe5ee'},{jersey:'#30998a',skin:'#e3b68d',helmet:'#ff7757',trim:'#d4fff4'},{jersey:'#6576c5',skin:'#ead0b5',helmet:'#e49dc1',trim:'#eceeff'}];
const palettes=[{name:'Nắng Sài Gòn',sky:'#7fd0ee',road:'#4a4e52',accent:'#ffd23f',ground:'#6dae6a',paper:'#fff4d6',page:'#ffe2a8',ink:'#3a2a1c',coral:'#e5483a',panel:'#fffaf0',muted:'#7a6a52'},{name:'Hoàng hôn Bến Bạch Đằng',sky:'#ff9d6e',road:'#3d3a4a',accent:'#ffb000',ground:'#5f8f6a',paper:'#ffe9dc',page:'#ffc7a6',ink:'#3b2230',coral:'#d8433d',panel:'#fff6ef',muted:'#85665f'},{name:'Mưa Sài Gòn',sky:'#9fb4c4',road:'#3f474d',accent:'#6ec6b8',ground:'#4f8f78',paper:'#e6eef0',page:'#c4d4da',ink:'#1f3340',coral:'#e86a55',panel:'#f6fbfc',muted:'#5f7580'},{name:'Sớm Chợ Lớn',sky:'#ffd98a',road:'#4b4540',accent:'#e03b3b',ground:'#6a9a5a',paper:'#fff0d0',page:'#f5d38a',ink:'#3a2012',coral:'#c92a2a',panel:'#fffaf0',muted:'#80674a'},{name:'Đêm Sài Gòn',sky:'#1c2347',road:'#1a1f30',accent:'#d6256b',ground:'#1f4650',paper:'#0e1a3d',page:'#0a1535',ink:'#f4f0dd',coral:'#ff8a5c',panel:'#1b2f66',muted:'#b8c4d6'}];
let sceneU=0,sceneK=.0042,rider=0,pal=0,state='menu',time=120,stamina=100,speed=34,danger=0,crashes=0,destination='Riverside Park',helmetStyle='classic',lane=1,lanePos=1,riderDepth=.84,riderDepthTarget=.84,jump=-1,world=0,last=0,obstacles=[],spawn=0,audio=null,volume=.35,muted=false,musicOn=true,musicTimer=null,musicStep=0,flash=0,introMode='menu';
const overlay=document.getElementById('overlay'),mainBtn=document.getElementById('mainBtn'),stage=document.querySelector('.stage'),testHud=document.getElementById('testHud'),bikeSpecs=document.getElementById('bikeSpecs'),testRideBtn=document.getElementById('testRideBtn'),winMenuBtn=document.getElementById('winMenuBtn'),resultPanel=document.getElementById('resultPanel'),scoreBoard=document.getElementById('scoreBoard'),scoreEl=document.getElementById('scoreHud'),nameInput=document.getElementById('playerName');
function roster(){const el=document.getElementById('roster');el.innerHTML='';riders.forEach((r,i)=>{let b=document.createElement('button');b.className='char'+(i===rider?' selected':'');b.innerHTML='<span>'+r[1]+'</span>'+r[0];b.onclick=()=>{rider=i;roster();document.getElementById('riderName').textContent=riders[i][0];document.getElementById('riderIcon').textContent=riders[i][1]};el.appendChild(b)})}
function themeList(){let el=document.getElementById('themes');el.innerHTML='';palettes.forEach((p,i)=>{let b=document.createElement('button');b.className='swatch'+(pal===i?' sel':'');b.title=p.name;b.setAttribute('aria-label',p.name+' color theme');b.style.background=p.accent;b.onclick=()=>{pal=i;applyPalette();themeList()};el.appendChild(b)})} function applyPalette(){let p=palettes[pal],r=document.documentElement;r.style.setProperty('--paper',p.paper);r.style.setProperty('--ink',p.ink);r.style.setProperty('--accent',p.accent);r.style.setProperty('--coral',p.coral);r.style.setProperty('--panel',p.panel);r.style.setProperty('--muted',p.muted);r.style.setProperty('--page',p.page);r.style.setProperty('--sky',p.sky);document.querySelector('.stage').style.background=p.sky}
roster();themeList();applyPalette();
const safetyChecks=[...document.querySelectorAll('.safety-check')];
const prepPanel=document.getElementById('prepPanel');
function safetyReady(){return safetyChecks.length===3&&safetyChecks.every(x=>x.checked)}
function updateSafetyState(){const ready=safetyReady();mainBtn.disabled=!ready;mainBtn.textContent=ready?'START YOUR RIDE →':'COMPLETE SAFETY CHECK →';document.getElementById('safetyHint').textContent=ready?'All checks complete. Ride safely!':'Complete the safety check to unlock your ride.'}
safetyChecks.forEach(x=>x.addEventListener('change',updateSafetyState));
document.getElementById('destinationSelect').addEventListener('change',e=>{
 const selected=HOODS[e.target.value]||HOODS.q1;
 destination=selected.name;
 document.getElementById('destinationHud').textContent=selected.name;
});

updateSafetyState();
async function getAudio(){if(!audio){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return null;audio=new Audio()}if(audio.state==='suspended')await audio.resume();return audio} function beep(f=440,d=.12){if(muted||volume===0)return;getAudio().then(a=>{if(!a)return;const o=a.createOscillator(),g=a.createGain(),now=a.currentTime;o.type='triangle';o.frequency.setValueAtTime(f,now);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume*.2),now+.015);g.gain.exponentialRampToValueAtTime(.0001,now+d);o.connect(g);g.connect(a.destination);o.start(now);o.stop(now+d+.01)}).catch(err=>console.warn('Audio could not start:',err))}
function musicTone(freq,duration,level,type='triangle'){if(!audio||!freq)return;let now=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,now);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume*level),now+.025);g.gain.exponentialRampToValueAtTime(.0001,now+duration);o.connect(g);g.connect(audio.destination);o.start(now);o.stop(now+duration+.02)}
async function startMusic(){if(!musicOn||musicTimer)return;try{await getAudio();musicStep=0;const melody=[523,659,784,659,587,698,880,698,523,659,784,988,880,784,659,587];musicTimer=setInterval(()=>{if(!audio||audio.state!=='running')return;let i=musicStep%melody.length;musicTone(melody[i],.19,.075,'triangle');if(i%4===0)musicTone([131,147,110,123][Math.floor(i/4)%4],.38,.11,'sine');if(i%2===0)musicTone(melody[i]*2,.08,.025,'sine');musicStep++},230)}catch(err){console.warn('Background music could not start:',err)}}
function stopMusic(){if(musicTimer){clearInterval(musicTimer);musicTimer=null}}
function setOverlay(title,copy,button,menu=false){prepPanel.hidden=state!=='menu';resultPanel.hidden=!(state==='win'||state==='lose');scoreBoard.hidden=state!=='pause';stage.classList.toggle('celebrate',state==='win');overlay.classList.toggle('win',state==='win');winMenuBtn.style.display=(state==='win'||state==='lose')&&!menu?'':'none';document.getElementById('ovTitle').innerHTML=title;document.getElementById('ovCopy').textContent=copy;mainBtn.textContent=button;mainBtn.style.display=menu?'none':'';document.getElementById('menuBtns').style.display=menu?'flex':'none';testRideBtn.style.display=(menu||state==='win'||state==='lose')?'none':'';bikeSpecs.hidden=true;testHud.hidden=true;stage.classList.remove('test-mode');overlay.classList.remove('hidden')}
function start(){if(!safetyReady()){showActionToast('Complete all safety checks first');return}destination=document.getElementById('destinationSelect').value;helmetStyle='classic';document.getElementById('destinationHud').textContent=destination;introMode='menu';state='play';time=120;stamina=100;speed=17;danger=0;crashes=0;document.getElementById('crashCount').textContent='CRASHES 0/5';lane=1;lanePos=1;riderDepth=.84;riderDepthTarget=.84;jump=-1;obstacles=[];items=[];popups=[];itemSpawn=1;resetScore();scoreBoard.hidden=false;rushShown=false;announce=null;document.getElementById('timer').parentElement.classList.remove('urgent');spawn=.8;last=performance.now();stage.classList.remove('test-mode','celebrate');overlay.classList.remove('win');testHud.hidden=true;overlay.classList.add('hidden');requestAnimationFrame(loop);if(musicOn)startMusic();beep(550)}
function pause(){if(state==='play'){state='pause';rideSound(0,false);setOverlay('Take a breather.','Your bike is stopped. Press P or resume when you’re ready.','',true)}else if(state==='pause'){state='play';last=performance.now();overlay.classList.add('hidden');requestAnimationFrame(loop)}}
function end(win){state=win?'win':'lose';rideSound(0,false);resetWin();stats.bonus=win?200+Math.max(0,3-crashes)*50:0;const final=getScore(),res=saveScore(final,win);try{window.sgLog&&window.sgLog.record(win,final)}catch(e){}showResult(final,res);requestAnimationFrame(ambient);setOverlay(win?'You have reached the destination!':(window.fpWhy==='fines'?'Too many fines!\nRide over.':'Too many crashes!\nRide over.'),win?`Welcome to ${destination}, ${playerName()}! You rode the whole route.`:(window.fpWhy==='fines'?`The police fined you too many times for running red lights or riding on the pavement. Stay on the road, wait 3 seconds at every red light and try again.`:`You couldn't reach ${destination}. Saigon traffic is tough. Try again and watch for oncoming vehicles.`),win?'RIDE AGAIN →':'TRY AGAIN →');if(win)[523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>beep(f,.28),i*130));else beep(150,.2)}
function showBikeCheck(fromTest=false){introMode=fromTest?'test-details':'bike-check';setOverlay('Meet your bike.','This is the bicycle you will ride in Saigon MVP. Check its setup, then take it for a calm practice spin.',fromTest?'RESUME TEST RIDE →':'START FREE TEST RIDE →');bikeSpecs.hidden=false;testRideBtn.textContent=fromTest?'BACK TO TEST RIDE':'BACK TO MENU'}
function startTestRide(){introMode='test';state='test';speed=24;lane=1;lanePos=1;riderDepth=.84;riderDepthTarget=.84;jump=-1;danger=0;obstacles=[];items=[];popups=[];last=performance.now();stage.classList.add('test-mode');testHud.hidden=false;overlay.classList.add('hidden');if(musicOn)startMusic()}
function resumeTestRide(){introMode='test';state='test';bikeSpecs.hidden=true;testHud.hidden=false;stage.classList.add('test-mode');overlay.classList.add('hidden');last=performance.now()}
function returnToMenu(){let wasGame=state==='play'||state==='pause';introMode='menu';prepPanel.hidden=false;state='menu';bikeSpecs.hidden=true;testHud.hidden=true;stage.classList.remove('test-mode');setOverlay('Ride the Saigon <br>you remember.','Pick a neighbourhood, cycle its streets, discover real places and leave a memory for others.','START RIDING →');testRideBtn.textContent='BIKE CHECK + TEST RIDE ↗';last=performance.now();if(wasGame)requestAnimationFrame(ambient)}mainBtn.onclick=()=>{if(introMode==='bike-check')startTestRide();else if(introMode==='test-details')resumeTestRide();else if(!safetyReady()){showActionToast('Complete all safety checks first')}else start()};testRideBtn.onclick=()=>{if(introMode==='test-details')resumeTestRide();else if(introMode==='bike-check')returnToMenu();else showBikeCheck(false)};document.getElementById('bikeDetailsBtn').onclick=()=>showBikeCheck(true);document.getElementById('garageBtn').onclick=returnToMenu;document.getElementById('chaseBtn').onclick=()=>start();document.getElementById('resumeBtn').onclick=()=>pause();document.getElementById('menuBtn').onclick=returnToMenu;winMenuBtn.onclick=returnToMenu;document.getElementById('quickMenuBtn').onclick=returnToMenu;
function input(k){if(state!=='play'&&state!=='test')return;if(k==='left')lane=Math.max(0,lane-1);if(k==='right')lane=Math.min(2,lane+1);if(k==='jump'&&jump<0){jump=0;beep(650)}if(k==='up')riderDepthTarget=Math.max(.62,riderDepthTarget-.12);if(k==='down')riderDepthTarget=Math.min(.84,riderDepthTarget+.12)}
function jumpHeight(){return jump<0?0:Math.sin(Math.min(1,jump/.9)*Math.PI)} let held={};window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Control'].includes(e.key))e.preventDefault();if(e.key.toLowerCase()==='p'){if(state==='play'||state==='pause')pause();return}if(e.repeat)return;if(e.key==='ArrowLeft')input('left');if(e.key==='ArrowRight')input('right');if(e.key==='ArrowUp'||e.key==='w'||e.key==='W')held.up=true;if(e.key==='ArrowDown'||e.key==='s'||e.key==='S')held.brake=true;if(e.code==='Space')input('jump');if(e.key==='Control')held.boost=true});
window.addEventListener('keyup',e=>{if(e.key==='Control')held.boost=false;if(e.key==='ArrowUp'||e.key==='w'||e.key==='W')held.up=false;if(e.key==='ArrowDown'||e.key==='s'||e.key==='S')held.brake=false});window.addEventListener('blur',()=>{held.up=held.brake=held.boost=false});
document.querySelectorAll('.mobileControls button').forEach(b=>{let k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();if(k==='boost')held.boost=true;else input(k)});b.addEventListener('pointerup',()=>{if(k==='boost')held.boost=false});b.addEventListener('pointerleave',()=>{if(k==='boost')held.boost=false})});
const fullscreenBtn=document.getElementById('fullscreenBtn'),snapshotBtn=document.getElementById('snapshotBtn');
function syncFullscreenButton(){let active=document.fullscreenElement===stage||document.webkitFullscreenElement===stage;fullscreenBtn.textContent=active?'EXIT FULL SCREEN':'FULL SCREEN ⛶'}
async function toggleFullscreen(){try{if(document.fullscreenElement===stage||document.webkitFullscreenElement===stage){if(document.exitFullscreen)await document.exitFullscreen();else if(document.webkitExitFullscreen)document.webkitExitFullscreen()}else if(stage.requestFullscreen)await stage.requestFullscreen();else if(stage.webkitRequestFullscreen)stage.webkitRequestFullscreen();else showActionToast('Fullscreen is unavailable in this browser')}catch(e){showActionToast('Could not enter fullscreen')}}
document.addEventListener('fullscreenchange',syncFullscreenButton);document.addEventListener('webkitfullscreenchange',syncFullscreenButton);fullscreenBtn.onclick=toggleFullscreen;
function showActionToast(message){let el=document.getElementById('toast');el.textContent=message;el.classList.add('show');clearTimeout(window.pedalToastTimer);window.pedalToastTimer=setTimeout(()=>el.classList.remove('show'),1500)}
function savePicture(){let filename='saigon-mvp-'+new Date().toISOString().replace(/[:.]/g,'-')+'.png';function download(blob){if(!blob){showActionToast('Could not save picture');return}let url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);showActionToast('Game picture saved') }try{if(c.toBlob)c.toBlob(download,'image/png');else{let a=document.createElement('a');a.href=c.toDataURL('image/png');a.download=filename;a.click();showActionToast('Game picture saved')}}catch(e){showActionToast('Could not save picture')}}
snapshotBtn.onclick=savePicture;document.getElementById('volume').oninput=e=>{volume=e.target.value/100;document.getElementById('volText').textContent=e.target.value+'%'};document.getElementById('musicOn').onchange=e=>{musicOn=e.target.checked;if(musicOn)startMusic();else stopMusic()};document.getElementById('soundOn').onchange=e=>muted=!e.target.checked;document.getElementById('testSound').onclick=()=>beep(660,.2);
/* ===== Bicycle riding sound effects (synthesized, no external assets) ===== */
let ride=null,tickAcc=0,wasAir=false;
function noiseBuf(a){if(!a._nb){const b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;a._nb=b}return a._nb}
function ensureRide(){if(ride)return ride;if(!audio||audio.state!=='running')return null;const a=audio,src=a.createBufferSource();src.buffer=noiseBuf(a);src.loop=true;
const tyreF=a.createBiquadFilter();tyreF.type='lowpass';tyreF.frequency.value=380;const tyreG=a.createGain();tyreG.gain.value=0;
const windF=a.createBiquadFilter();windF.type='bandpass';windF.frequency.value=1400;windF.Q.value=.6;const windG=a.createGain();windG.gain.value=0;
src.connect(tyreF);tyreF.connect(tyreG);tyreG.connect(a.destination);src.connect(windF);windF.connect(windG);windG.connect(a.destination);src.start();
ride={tyreF,tyreG,windF,windG};return ride}
function chainTick(vol){const a=audio,now=a.currentTime,s=a.createBufferSource();s.buffer=noiseBuf(a);const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=2300+Math.random()*900;f.Q.value=3;const g=a.createGain();g.gain.setValueAtTime(vol*(.8+Math.random()*.4),now);g.gain.exponentialRampToValueAtTime(.0001,now+.035);s.connect(f);f.connect(g);g.connect(a.destination);s.start(now,Math.random()*1.5,.05)}
function landThump(vol){const a=audio,now=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.setValueAtTime(130,now);o.frequency.exponentialRampToValueAtTime(55,now+.14);g.gain.setValueAtTime(Math.max(.0002,vol*.45),now);g.gain.exponentialRampToValueAtTime(.0001,now+.16);o.connect(g);g.connect(a.destination);o.start(now);o.stop(now+.18);chainTick(vol*1.6)}
function rideSound(dt,on){const r=ensureRide();if(!r)return;const a=audio,now=a.currentTime,vol=(muted||!on)?0:volume,air=on&&jump>=0,sp=Math.min(1,speed/64),boost=on&&state==='play'&&held.boost&&stamina>0;
  // Keep a soft, warm tyre-and-chain ambience; wind is intentionally very faint.
  r.tyreG.gain.setTargetAtTime(air?vol*.08:vol*(.22+.28*sp),now,.12);r.tyreF.frequency.setTargetAtTime(180+speed*5,now,.15);
  r.windG.gain.setTargetAtTime(vol*(.001+sp*sp*(boost?.008:.003)),now,.2);r.windF.frequency.setTargetAtTime(700+speed*12+(boost?180:0),now,.2);
  if(vol>0&&!air){tickAcc+=dt*(1.2+speed*.035);let n=0;while(tickAcc>=1&&n++<2){tickAcc-=1;chainTick(vol*.28)}}else tickAcc=Math.min(tickAcc,1);
  if(wasAir&&!air&&on&&vol>0)landThump(vol*.45);wasAir=air}

/* ===== Celebration: destination scenes + fireworks ===== */
const sparks=[],rockets=[];let fwTimer=0,winT=0;
function resetWin(){sparks.length=0;rockets.length=0;fwTimer=0;winT=0}
function fwWhistle(){if(muted||volume===0||!audio||audio.state!=='running')return;const a=audio,now=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.setValueAtTime(500,now);o.frequency.exponentialRampToValueAtTime(1500,now+.5);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume*.05),now+.05);g.gain.exponentialRampToValueAtTime(.0001,now+.5);o.connect(g);g.connect(a.destination);o.start(now);o.stop(now+.52)}
function fwPop(){if(muted||volume===0||!audio||audio.state!=='running')return;const a=audio,now=a.currentTime,n=a.createBufferSource();n.buffer=noiseBuf(a);const f=a.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(2200,now);f.frequency.exponentialRampToValueAtTime(180,now+.4);const g=a.createGain();g.gain.setValueAtTime(Math.max(.0002,volume*1.2),now);g.gain.exponentialRampToValueAtTime(.0001,now+.42);n.connect(f);f.connect(g);g.connect(a.destination);n.start(now,Math.random()*1.4,.45)}
function fwBurst(x,y){const cols=[['#ff4d6d','#ffd166'],['#4dd2ff','#ffffff'],['#7cff6b','#fff27a'],['#ff9f1c','#ff4d6d'],['#c77dff','#ffd6ff'],[palettes[pal].accent,'#ffffff']],cc=cols[Math.floor(Math.random()*cols.length)],n=50+Math.floor(Math.random()*26),ring=Math.random()<.35;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.random()*.08,s=ring?150:50+Math.random()*135;sparks.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,decay:.55+Math.random()*.35,col:cc[i%2],size:2+Math.random()*1.7})}if(sparks.length>900)sparks.splice(0,sparks.length-900);fwPop()}
function updateFireworks(dt){fwTimer-=dt;if(fwTimer<=0){rockets.push({x:Math.random()<.65?(Math.random()<.5?50+Math.random()*170:600+Math.random()*170):90+Math.random()*640,y:310,ty:50+Math.random()*105,vy:-(300+Math.random()*90)});fwTimer=.3+Math.random()*.5;fwWhistle()}
for(let i=rockets.length-1;i>=0;i--){const k=rockets[i];k.y+=k.vy*dt;k.vy*=.992;ctx.strokeStyle='#ffe9a8';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(k.x,k.y);ctx.lineTo(k.x,k.y+15);ctx.stroke();if(k.y<=k.ty||k.vy>-40){fwBurst(k.x,k.y);rockets.splice(i,1)}}
ctx.globalCompositeOperation='lighter';for(let i=sparks.length-1;i>=0;i--){const s=sparks[i];s.vx*=.985;s.vy=s.vy*.985+80*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=s.decay*dt;if(s.life<=0){sparks.splice(i,1);continue}ctx.globalAlpha=Math.max(0,s.life);ctx.fillStyle=s.col;ctx.beginPath();ctx.arc(s.x,s.y,s.size*(.5+s.life*.5),0,Math.PI*2);ctx.fill();ctx.globalAlpha=Math.max(0,s.life*.35);ctx.beginPath();ctx.arc(s.x-s.vx*.03,s.y-s.vy*.03,s.size*.9,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
function disc(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function skyFill(stops,hy){const g=ctx.createLinearGradient(0,0,0,hy);stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));ctx.fillStyle=g;ctx.fillRect(0,0,W,hy+1)}
function starField(t,n,maxY){ctx.fillStyle='#fff';for(let i=0;i<n;i++){ctx.globalAlpha=.25+.55*Math.abs(Math.sin(t*1.4+i*1.7));const s=i%4===0?2.4:1.4;ctx.fillRect((i*149.3)%W,(i*61.7)%maxY,s,s)}ctx.globalAlpha=1}
function glowAt(x,y,r,c){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c+'cc');g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
function ridge(base,amp,f,ph,col){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,H);for(let x=0;x<=W;x+=8)ctx.lineTo(x,base-amp*(Math.sin(x*f+ph)+.5*Math.sin(x*f*2.3+ph*1.7)));ctx.lineTo(W,H);ctx.closePath();ctx.fill()}
function treeAt(x,y,s,c1,c2){ctx.fillStyle='#5b3a29';ctx.fillRect(x-s*.06,y-s*.35,s*.12,s*.35);disc(x,y-s*.62,s*.34,c1);disc(x-s*.24,y-s*.45,s*.26,c1);disc(x+s*.24,y-s*.45,s*.26,c1);disc(x-s*.08,y-s*.7,s*.2,c2)}
function lampPost(x,y,h,t,c='#ffd98a'){ctx.strokeStyle='#2a2f3a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-h);ctx.stroke();glowAt(x,y-h,46+Math.sin(t*3+x)*4,c);disc(x,y-h,6,'#fff6c8')}
function fireflies(t,n,y0,y1){for(let i=0;i<n;i++){const x=(i*173.7+Math.sin(t*.7+i)*20+W)%W,y=y0+((i*97.3)%(y1-y0))+Math.cos(t*.9+i*2)*10;ctx.globalAlpha=.4+.6*Math.abs(Math.sin(t*2+i));disc(x,y,2,'#eaff8a');ctx.globalAlpha=.18;disc(x,y,6,'#eaff8a')}ctx.globalAlpha=1}
function sceneRiver(t){const hy=290;skyFill(['#2d4f86','#d98a93','#ffd9a0'],hy);starField(t,26,150);glowAt(600,hy,190,'#ffd27a');disc(600,hy,32,'#fff0b8');
ridge(hy+8,16,.011,1,'#3c7a63');ridge(hy+22,12,.017,3,'#2f6a52');
const gg=ctx.createLinearGradient(0,hy+20,0,H);gg.addColorStop(0,'#3d8a58');gg.addColorStop(1,'#276a45');ctx.fillStyle=gg;ctx.fillRect(0,hy+20,W,H);
const rg=ctx.createLinearGradient(0,hy+20,0,H);rg.addColorStop(0,'#ffcf9a');rg.addColorStop(.3,'#58bccd');rg.addColorStop(1,'#237a98');ctx.fillStyle=rg;ctx.beginPath();ctx.moveTo(360,hy+20);ctx.lineTo(450,hy+20);ctx.lineTo(700,H);ctx.lineTo(120,H);ctx.closePath();ctx.fill();
for(let i=0;i<14;i++){const y=hy+30+i*i*1.5,w=8+i*5+Math.sin(t*2+i)*5;ctx.fillStyle='rgba(255,236,170,'+(.6-i*.035)+')';ctx.fillRect(405-w/2+Math.sin(t+i)*3,y,w,2.5)}
for(let i=0;i<16;i++){const k=(i*.0617+t*.03)%1,y=hy+26+k*(H-hy-26),l=360-240*k+30,r=450+250*k-30;ctx.strokeStyle='rgba(255,255,255,'+(.15+k*.2)+')';ctx.lineWidth=1+k*2;const x=l+((i*83)%100)/100*(r-l),w=10+k*40;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+w/2,y-3-k*4,x+w,y);ctx.stroke()}
ctx.strokeStyle='#8b5a3c';ctx.lineWidth=10;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(319,hy+60);ctx.quadraticCurveTo(405,hy+8,492,hy+60);ctx.stroke();ctx.strokeStyle='#c78f5f';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(319,hy+52);ctx.quadraticCurveTo(405,hy,492,hy+52);ctx.stroke();
const trees=[[230,hy+50,100],[610,hy+45,100],[90,hy+90,150],[730,hy+85,160],[40,hy+170,200],[790,hy+180,210]];trees.forEach(a=>treeAt(a[0],a[1],a[2],'#2e8a55','#4db070'));
lampPost(170,hy+125,95,t);lampPost(650,hy+125,95,t);
for(let i=0;i<46;i++){const x=(i*97)%W,y=hy+40+(i*53)%220,k=(y-hy-20)/(H-hy-20);if(x>360-240*k-14&&x<450+250*k+14)continue;disc(x,y,2.5,['#ff8fb1','#ffe066','#ffffff'][i%3])}
fireflies(t,18,hy+20,H-40)}
function sceneMarket(t){const hy=300;skyFill(['#2a2160','#a8408f','#ff9f80'],hy);starField(t,34,150);glowAt(170,105,90,'#fff2c0');disc(170,105,24,'#fff7d6');
for(let i=-1;i<16;i++){const h=90+((i*73+200)%110),x=i*58;ctx.fillStyle=i%2?'#241c4a':'#2f2563';ctx.fillRect(x,hy+10-h,54,h);for(let r=0;r<Math.floor(h/18);r++)for(let c=0;c<3;c++){if((i+r*3+c*2)%3===0)continue;ctx.fillStyle=((i+r+c)%5===0&&Math.sin(t*2+i+r)>.4)?'#ffffff44':'#ffd98acc';ctx.fillRect(x+6+c*16,hy+10-h+8+r*18,9,10)}}
const pg=ctx.createLinearGradient(0,hy+10,0,H);pg.addColorStop(0,'#7a566a');pg.addColorStop(1,'#3c2d3d');ctx.fillStyle=pg;ctx.fillRect(0,hy+10,W,H);
ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=1;for(let i=-9;i<=9;i++){ctx.beginPath();ctx.moveTo(410,hy+10);ctx.lineTo(410+i*115,H);ctx.stroke()}for(let k=1;k<9;k++){const y=hy+10+(H-hy-10)*Math.pow(k/9,1.7);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
const stall=[['#ff5d5d','#ffffff'],['#ffc23d','#ffffff'],['#3ecf8e','#ffffff'],['#6fa8ff','#ffffff']],goods=['#ff4d4d','#ffb300','#7bd34f','#ff8fb1'];
[110,290,530,710].forEach((cx,n)=>{const y=hy+40,w=130;ctx.strokeStyle='#4a3326';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(cx-w/2+6,y+30);ctx.lineTo(cx-w/2+6,y+100);ctx.moveTo(cx+w/2-6,y+30);ctx.lineTo(cx+w/2-6,y+100);ctx.stroke();ctx.fillStyle='#6b4630';ctx.fillRect(cx-w/2+6,y+72,w-12,34);ctx.fillStyle='#00000030';ctx.fillRect(cx-w/2+6,y+72,w-12,5);
for(let g=0;g<7;g++){disc(cx-w/2+16+g*16,y+66,7,goods[(n+g)%4])}
for(let s=0;s<6;s++){ctx.fillStyle=stall[n][s%2];ctx.fillRect(cx-w/2+s*w/6,y,w/6+.5,32)}for(let s=0;s<6;s++){ctx.fillStyle=stall[n][s%2];ctx.beginPath();ctx.arc(cx-w/2+s*w/6+w/12,y+32,w/12,0,Math.PI);ctx.fill()}ctx.fillStyle='#00000022';ctx.fillRect(cx-w/2,y,w,5)});
ctx.strokeStyle='#e9dcc0';ctx.lineWidth=1.5;const bc=['#ff5d5d','#ffd23d','#3ecf8e','#6fa8ff','#c77dff'];for(let seg=0;seg<2;seg++){const x0=seg*W/2,x1=x0+W/2;ctx.beginPath();for(let x=x0;x<=x1;x+=10){const y=62+34*Math.sin(Math.PI*(x-x0)/(x1-x0));x===x0?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke();for(let x=x0+16;x<x1;x+=32){const k=Math.PI*(x-x0)/(x1-x0),y=62+34*Math.sin(k),sw=Math.sin(t*2.2+x*.05)*3;ctx.fillStyle=bc[Math.floor(x/32)%5];ctx.beginPath();ctx.moveTo(x-8,y);ctx.lineTo(x+8,y);ctx.lineTo(x+sw,y+19);ctx.closePath();ctx.fill()}}
[[330,170],[490,165],[60,190],[760,185]].forEach((l,i)=>{ctx.strokeStyle='#ddd';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(l[0],l[1]-26);ctx.lineTo(l[0],l[1]-10);ctx.stroke();glowAt(l[0],l[1],42,'#ff9a4d');ctx.fillStyle='#ff7a3d';ctx.beginPath();ctx.ellipse(l[0],l[1],9,12+Math.sin(t*3+i)*.6,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffd27a';ctx.fillRect(l[0]-4,l[1]-9,8,3)});
fireflies(t,10,hy+30,H-60)}
function scenePier(t){const hy=280;skyFill(['#1f3566','#f07a7a','#ffcf80'],hy);starField(t,24,130);glowAt(410,hy,230,'#ffd37a');disc(410,hy,46,'#fff0c0');
const sg=ctx.createLinearGradient(0,hy,0,H);sg.addColorStop(0,'#2b6fa1');sg.addColorStop(1,'#0f3560');ctx.fillStyle=sg;ctx.fillRect(0,hy,W,H-hy);
for(let i=0;i<16;i++){const y=hy+4+i*i*.95,w=Math.max(12,110-i*4)+Math.sin(t*2+i)*10;ctx.fillStyle='rgba(255,226,154,'+Math.max(.08,.65-i*.035)+')';ctx.fillRect(410-w/2+Math.sin(t*1.5+i)*4,y,w,2.5+i*.15)}
for(let i=0;i<22;i++){const k=((i*.0473)+t*.04)%1,y=hy+8+k*(H-hy-8),x=((i*211)%W),w=14+k*60;ctx.strokeStyle='rgba(255,255,255,'+(.12+k*.2)+')';ctx.lineWidth=1+k*2.2;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+w/2,y-4-k*5,x+w,y);ctx.stroke()}
disc(130,hy+5,1,'#000');ctx.fillStyle='#3a3a48';ctx.beginPath();ctx.ellipse(130,hy+8,40,9,0,0,Math.PI*2);ctx.fill();
const lx=130,lb=hy+4;for(let s=0;s<4;s++){const y0=lb-s*26,y1=y0-26,w0=26-s*2.2,w1=26-(s+1)*2.2;ctx.fillStyle=s%2?'#f5f2ea':'#d9453b';ctx.beginPath();ctx.moveTo(lx-w0/2,y0);ctx.lineTo(lx+w0/2,y0);ctx.lineTo(lx+w1/2,y1);ctx.lineTo(lx-w1/2,y1);ctx.closePath();ctx.fill()}ctx.fillStyle='#2b2b36';ctx.fillRect(lx-9,lb-110,18,6);ctx.fillStyle='#ffe38a';ctx.fillRect(lx-6,lb-122,12,12);ctx.fillStyle='#d9453b';ctx.beginPath();ctx.moveTo(lx-10,lb-122);ctx.lineTo(lx,lb-134);ctx.lineTo(lx+10,lb-122);ctx.closePath();ctx.fill();
const beam=Math.sin(t*1.6);glowAt(lx,lb-116,40,'#ffe38a');ctx.fillStyle='rgba(255,236,160,'+Math.abs(beam)*.28+')';ctx.beginPath();ctx.moveTo(lx,lb-116);ctx.lineTo(lx+(beam>0?1:-1)*260,lb-150);ctx.lineTo(lx+(beam>0?1:-1)*260,lb-80);ctx.closePath();ctx.fill();
const bx=620,by=hy+24+Math.sin(t*1.3)*1.5;ctx.fillStyle='#2a2a3a';ctx.beginPath();ctx.moveTo(bx-22,by);ctx.lineTo(bx+22,by);ctx.lineTo(bx+14,by+8);ctx.lineTo(bx-14,by+8);ctx.closePath();ctx.fill();ctx.fillStyle='#fff7e6';ctx.beginPath();ctx.moveTo(bx,by-2);ctx.lineTo(bx,by-34);ctx.lineTo(bx+17,by-2);ctx.closePath();ctx.fill();ctx.fillStyle='#ffb8a0';ctx.beginPath();ctx.moveTo(bx-2,by-2);ctx.lineTo(bx-2,by-26);ctx.lineTo(bx-15,by-2);ctx.closePath();ctx.fill();
const pg=ctx.createLinearGradient(0,hy+30,0,H);pg.addColorStop(0,'#b98a5d');pg.addColorStop(1,'#7a5434');ctx.fillStyle=pg;ctx.beginPath();ctx.moveTo(365,hy+30);ctx.lineTo(455,hy+30);ctx.lineTo(720,H);ctx.lineTo(100,H);ctx.closePath();ctx.fill();
ctx.strokeStyle='rgba(60,35,20,.45)';ctx.lineWidth=1.5;for(let k=1;k<14;k++){const kk=Math.pow(k/14,1.6),y=hy+30+(H-hy-30)*kk;ctx.beginPath();ctx.moveTo(365-265*kk,y);ctx.lineTo(455+265*kk,y);ctx.stroke()}
const ks=[.08,.22,.42,.68,.95],lt=[];ctx.strokeStyle='#5a3a24';ctx.lineWidth=3;ks.forEach(k=>{const y=hy+30+(H-hy-30)*k,h=18+70*k;[365-265*k,455+265*k].forEach(x=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-h);ctx.stroke();lt.push([x,y-h,k])})});
for(let s=0;s<2;s++){ctx.beginPath();ks.forEach((k,i)=>{const p=lt[i*2+s];i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});ctx.stroke()}
lt.forEach((p,i)=>{if(i===2||i===3||i===6||i===7){glowAt(p[0],p[1]-8,36+p[2]*20,'#ffd98a');disc(p[0],p[1]-8,3+p[2]*3,'#fff6c8')}});
for(let i=0;i<3;i++){const x=((t*38+i*290)%(W+100))-50,y=70+i*34+Math.sin(t*2+i)*7,w=Math.sin(t*7+i)*6;ctx.strokeStyle='#ffffffdd';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(x-12,y-w);ctx.quadraticCurveTo(x-5,y-w-5,x,y);ctx.quadraticCurveTo(x+5,y-w-5,x+12,y-w);ctx.stroke()}}
function sceneHill(t){const hy=330;skyFill(['#0e1236','#5b2f86','#ff8a73'],hy);starField(t,80,210);glowAt(640,95,110,'#fff2c0');disc(640,95,26,'#fff7d6');disc(632,88,4,'#e6dbb8');disc(648,102,5,'#e6dbb8');
ridge(300,60,.008,0,'#3b2b6e');ridge(335,45,.012,2,'#2a1f55');
for(let i=0;i<70;i++){const x=(i*131)%W,y=330+(i*17)%22;ctx.globalAlpha=.35+.65*Math.abs(Math.sin(t*2+i));disc(x,y,1.5,'#ffd98a')}ctx.globalAlpha=1;
ridge(385,24,.006,1,'#1b4a40');
const gg=ctx.createLinearGradient(0,380,0,H);gg.addColorStop(0,'#1f5a46');gg.addColorStop(1,'#11352c');ctx.fillStyle=gg;ctx.fillRect(0,400,W,H);
ctx.fillStyle='#3b4a4455';ctx.beginPath();ctx.moveTo(380,400);ctx.lineTo(440,400);ctx.lineTo(560,H);ctx.lineTo(250,H);ctx.closePath();ctx.fill();
ctx.strokeStyle='#8a5e3c';ctx.lineWidth=5;ctx.lineCap='round';for(let x=20;x<W;x+=64){ctx.beginPath();ctx.moveTo(x,445);ctx.lineTo(x,400);ctx.stroke()}ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,412);ctx.lineTo(W,412);ctx.moveTo(0,428);ctx.lineTo(W,428);ctx.stroke();
const tx=640,ty=400;ctx.strokeStyle='#2a2f3a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx-14,ty+46);ctx.moveTo(tx,ty);ctx.lineTo(tx+14,ty+46);ctx.moveTo(tx,ty);ctx.lineTo(tx,ty+46);ctx.stroke();ctx.fillStyle='#c9ced6';ctx.save();ctx.translate(tx,ty);ctx.rotate(-.5);ctx.fillRect(-4,-30,10,34);ctx.restore();
const fx=170;ctx.strokeStyle='#cfd3da';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(fx,420);ctx.lineTo(fx,270);ctx.stroke();ctx.fillStyle='#ff6b5e';ctx.beginPath();ctx.moveTo(fx,274);for(let i=0;i<=20;i++)ctx.lineTo(fx+i*3,274+Math.sin(t*5-i*.4)*3+i*.1);for(let i=20;i>=0;i--)ctx.lineTo(fx+i*3,300+Math.sin(t*5-i*.4)*3+i*.1);ctx.closePath();ctx.fill();disc(fx,268,4,'#ffe27a');
for(let i=0;i<50;i++){const x=(i*89)%W,y=440+(i*41)%90;disc(x,y,2.4,['#ff8fb1','#ffe066','#c9b6ff'][i%3])}
fireflies(t,22,380,H-30)}
function drawWin(dt){winT+=dt;const t=winT;const sc={'Riverside Park':sceneRiver,'City Market':sceneMarket,'Seaside Pier':scenePier,'Hilltop Lookout':sceneHill}[destination]||sceneRiver;ctx.save();ctx.globalAlpha=1;sc(t);ctx.restore();updateFireworks(dt);
const pop=1+Math.sin(t*4)*.02,txt='🎉 WELCOME TO '+destination.toUpperCase()+' 🎉';ctx.save();ctx.translate(W/2,38);ctx.scale(pop,pop);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 24px Arial, "Segoe UI", sans-serif';ctx.lineJoin='round';ctx.lineWidth=3.5;ctx.strokeStyle='rgba(23,37,34,.8)';ctx.strokeText(txt,0,0);ctx.fillStyle='#fff7c2';ctx.fillText(txt,0,0);ctx.restore()}
/* ===== Helmets ===== */
function starShape(x,y,R,col){ctx.fillStyle=col;ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?R*.45:R;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath();ctx.fill()}
function drawHelmet(hx,hy,u,style,look,t){u*=1.25;const p=palettes[pal],lw=Math.max(1.6,u*.075);
const dome=(rx,ry,cy,bulge)=>{ctx.beginPath();ctx.ellipse(hx,cy,rx,ry,0,Math.PI,Math.PI*2);ctx.quadraticCurveTo(hx,cy+bulge,hx-rx,cy);ctx.closePath()};
const outline=(fill,glow,blur)=>{ctx.save();ctx.lineJoin='round';ctx.lineWidth=lw*2.6;ctx.strokeStyle='rgba(255,255,255,.95)';ctx.stroke();if(glow){ctx.shadowColor=glow;ctx.shadowBlur=blur}ctx.fillStyle=fill;ctx.fill();ctx.restore();ctx.save();ctx.lineJoin='round';ctx.lineWidth=lw;ctx.strokeStyle='#142126';ctx.stroke();ctx.restore()};
const shade=(rx,ry,cy)=>{const g=ctx.createLinearGradient(0,cy-ry,0,cy+u*.2);g.addColorStop(0,'rgba(255,255,255,.38)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.28)');ctx.fillStyle=g;ctx.fill()};
const gloss=(cx,cy,rx,ry,a)=>{ctx.fillStyle='rgba(255,255,255,'+a+')';ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,-.6,0,Math.PI*2);ctx.fill()};
const strap=(rx,cy)=>{ctx.save();ctx.strokeStyle='#142126';ctx.lineWidth=Math.max(1.4,u*.07);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(hx-rx*.8,cy+u*.04);ctx.lineTo(hx-u*.3,hy+u*.44);ctx.moveTo(hx+rx*.8,cy+u*.04);ctx.lineTo(hx+u*.3,hy+u*.44);ctx.stroke();ctx.fillStyle='#f4f1e6';ctx.fillRect(hx-u*.37,hy+u*.4,u*.14,u*.08);ctx.fillRect(hx+u*.23,hy+u*.4,u*.14,u*.08);ctx.restore()};
if(style==='aero'){const rx=u*.56,ry=u*.74,cy=hy-u*.05,ga=ctx.createLinearGradient(hx-rx,cy-ry,hx+rx,cy+u*.2);ga.addColorStop(0,'#4cc9f0');ga.addColorStop(1,'#7209b7');
ctx.beginPath();ctx.moveTo(hx-u*.36,cy);ctx.lineTo(hx,hy+u*.62);ctx.lineTo(hx+u*.36,cy);ctx.closePath();outline('#5b21b6');
dome(rx,ry,cy,u*.22);outline(ga,p.accent,u*.35);shade(rx,ry,cy);
ctx.save();dome(rx,ry,cy,u*.22);ctx.clip();ctx.fillStyle=p.accent;ctx.beginPath();ctx.moveTo(hx-rx,cy-ry*.55);ctx.lineTo(hx-rx,cy-ry*.25);ctx.lineTo(hx+rx,cy-ry*.7);ctx.lineTo(hx+rx,cy-ry*1.0);ctx.closePath();ctx.fill();ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(hx+u*.12,cy-ry*.62);ctx.lineTo(hx-u*.12,cy-ry*.12);ctx.lineTo(hx,cy-ry*.12);ctx.lineTo(hx-u*.1,cy+u*.12);ctx.lineTo(hx+u*.16,cy-ry*.25);ctx.lineTo(hx+u*.03,cy-ry*.25);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(20,33,38,.55)';ctx.lineWidth=lw*.8;ctx.beginPath();ctx.moveTo(hx,cy-ry);ctx.lineTo(hx,cy+u*.1);ctx.stroke();ctx.restore();
gloss(hx-rx*.4,cy-ry*.62,u*.2,u*.1,.5);strap(rx,cy)}
else if(style==='skater'){const rx=u*.68,ry=u*.52,cy=hy+u*.02;
dome(rx,ry,cy,u*.16);outline('#2b3f7a','#ffffff',u*.22);shade(rx,ry,cy);
ctx.save();dome(rx,ry,cy,u*.16);ctx.clip();ctx.fillStyle=look.helmet;ctx.fillRect(hx-rx,cy-u*.14,rx*2,u*.1);ctx.fillStyle='#ffffff';ctx.fillRect(hx-rx,cy-u*.04,rx*2,u*.03);starShape(hx-u*.3,cy-ry*.55,u*.22,'#ff5d73');starShape(hx+u*.28,cy-ry*.42,u*.18,'#ffe066');starShape(hx+u*.02,cy-ry*.9,u*.12,'#ffffff');ctx.restore();
disc(hx,cy-ry,u*.07,'#142126');[-1,1].forEach(k=>{disc(hx+k*rx*.98,cy+u*.08,u*.14,'#ffffff');disc(hx+k*rx*.98,cy+u*.08,u*.1,'#2a3640')});
gloss(hx-rx*.4,cy-ry*.55,u*.2,u*.085,.3);strap(rx,cy)}
else if(style==='bright'){const rx=u*.62,ry=u*.66,cy=hy-u*.04,pulse=.55+.3*Math.sin(t*5),g=ctx.createLinearGradient(hx-rx,cy-ry,hx+rx,cy+u*.2);g.addColorStop(0,'#e4ff2a');g.addColorStop(1,'#ff9f1c');
dome(rx,ry,cy,u*.2);outline(g,'#d6ff1f',u*pulse*1.1);shade(rx,ry,cy);
ctx.save();dome(rx,ry,cy,u*.2);ctx.clip();[cy-ry*.55,cy-ry*.12].forEach(y=>{ctx.fillStyle='#e8f1f5';ctx.fillRect(hx-rx,y,rx*2,u*.12);ctx.fillStyle='rgba(20,33,38,.4)';ctx.fillRect(hx-rx,y+u*.12,rx*2,u*.02)});const sx=hx+Math.sin(t*3)*rx*.85;ctx.fillStyle='rgba(255,255,255,.95)';[cy-ry*.55,cy-ry*.12].forEach(y=>ctx.fillRect(sx-u*.09,y,u*.18,u*.12));ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(hx-u*.04,cy-ry,u*.08,ry*.4);ctx.restore();
gloss(hx-rx*.42,cy-ry*.7,u*.2,u*.1,.55);strap(rx,cy);const on=Math.floor(t*3)%2===0;ctx.save();ctx.shadowColor='#ff2b2b';ctx.shadowBlur=on?u*.7:0;disc(hx,cy+u*.14,u*.09,on?'#ff2b2b':'#7a1111');ctx.restore()}
else{const rx=u*.6,ry=u*.64,cy=hy-u*.04;
dome(rx,ry,cy,u*.22);outline(look.helmet,'#ffffff',u*.3);shade(rx,ry,cy);
ctx.save();dome(rx,ry,cy,u*.22);ctx.clip();ctx.fillStyle='rgba(20,33,38,.55)';ctx.lineCap='round';[-52,-30,30,52].forEach(d=>{const a=d*Math.PI/180;ctx.strokeStyle='rgba(20,33,38,.5)';ctx.lineWidth=u*.09;ctx.beginPath();ctx.moveTo(hx+Math.sin(a)*rx*.3,cy-Math.cos(a)*ry*.3);ctx.lineTo(hx+Math.sin(a)*rx*.82,cy-Math.cos(a)*ry*.82);ctx.stroke()});ctx.fillStyle='#ffffff';ctx.fillRect(hx-u*.09,cy-ry,u*.18,ry+u*.3);ctx.fillStyle=look.trim;ctx.fillRect(hx-u*.035,cy-ry,u*.07,ry+u*.3);ctx.fillStyle='#142126';ctx.fillRect(hx-u*.09,cy-ry,u*.012,ry+u*.3);ctx.fillRect(hx+u*.078,cy-ry,u*.012,ry+u*.3);ctx.restore();starShape(hx,cy-ry*.55,u*.13,'#ffb703');
gloss(hx-rx*.45,cy-ry*.62,u*.2,u*.1,.5);strap(rx,cy)}}

/* ===== Final-minute announcement ===== */
let rushShown=false,announce=null;
function announceRush(){announce={t:0};[880,660,880,660,880].forEach((f,i)=>setTimeout(()=>beep(f,.16),i*190));const t=document.getElementById('toast');t.textContent='🚨 RUSH HOUR! Heavier traffic and a faster ride';t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3200)}
function drawAnnounce(dt){if(!announce)return;announce.t+=dt;const t=announce.t;if(t>3.4){announce=null;return}const k=Math.min(1,t/.25),sc=.6+.4*(1-Math.pow(1-k,3))+Math.sin(t*10)*.012,alpha=t>2.9?(3.4-t)/.5:1,bw=540,bh=104;ctx.save();ctx.globalAlpha=Math.max(0,alpha);ctx.translate(W/2,255);ctx.scale(sc,sc);
ctx.fillStyle=Math.floor(t*4)%2?'#e63946':'#b5121f';ctx.strokeStyle='#ffffff';ctx.lineWidth=5;ctx.lineJoin='round';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(-bw/2,-bh/2,bw,bh,18);else ctx.rect(-bw/2,-bh/2,bw,bh);ctx.fill();ctx.stroke();
ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 40px Arial, "Segoe UI", sans-serif';ctx.lineWidth=3.5;ctx.strokeStyle='rgba(60,8,8,.85)';ctx.strokeText('🚨 RUSH HOUR!',0,-14);ctx.fillStyle='#fff7c2';ctx.fillText('🚨 RUSH HOUR!',0,-14);
ctx.font='800 19px Arial, "Segoe UI", sans-serif';ctx.lineWidth=2.5;ctx.strokeStyle='rgba(60,8,8,.8)';ctx.strokeText('Speed is rising. Stay sharp!',0,28);ctx.fillStyle='#ffffff';ctx.fillText('Speed is rising. Stay sharp!',0,28);ctx.restore();
ctx.save();ctx.globalAlpha=Math.max(0,alpha)*.5;ctx.strokeStyle='#ffffff';ctx.lineWidth=2;for(let i=0;i<14;i++){const side=i%2?1:-1,y=90+((i*67+t*600)%380),x=W/2+side*(260+((i*53)%140)),l=40+(i%4)*14;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+l);ctx.stroke()}ctx.restore()}
/* ===== Scoring, collectibles and leaderboard ===== */
function proj(x,z,lift=0){let scale=24+z*310;return{x:W/2+x*scale,y:177+z*363-lift*(.18+z*.82),scale}}
function polyFill(points,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y);ctx.closePath();ctx.fill()}
let items=[],popups=[],itemSpawn=1,jumpStreak=0,stats={};
function resetScore(){stats={jumps:0,collect:0,jump:0,dist:0,bonus:0,banhMi:0,banhTet:0,suaDa:0,nonLa:0};jumpStreak=0}
resetScore();
function getScore(){return Math.floor(stats.collect+stats.jump+stats.dist+stats.bonus)}
const ITEM={};
function addPopup(text,col){const q=proj((lanePos-1)*.66,riderDepth);popups.push({x:q.x,y:q.y-95,t:0,text,col:col||'#fff7c2'})}
function spawnItems(){}
function collectItem(it){}
function jumpScored(){const pts=25+Math.min(5,jumpStreak)*5;stats.jump+=pts;stats.jumps++;jumpStreak++;addPopup('JUMP! +'+pts+(jumpStreak>1?'  x'+jumpStreak:''),'#9dffb0');beep(880,.08)}
function scoreStep(dt){stats.dist+=dt*speed*.11;itemSpawn-=dt;if(itemSpawn<=0){spawnItems();itemSpawn=1.2+Math.random()*1.4}
const contactY=250+riderDepth*340,adv=dt*(150+speed*1.2);
for(const it of items){it.y+=adv;if(!it.got&&Math.abs(it.y-contactY)<26&&Math.abs((it.lane-1)*.66-(lanePos-1)*.66)<.3)collectItem(it)}
items=items.filter(it=>!it.got&&it.y<610);
for(const o of obstacles){if(o.hit||o.scored||o.veh)continue;const dy=o.y-contactY;if(Math.abs(dy)<26&&Math.abs((o.lane-1)*.66-(lanePos-1)*.66)<.14&&jumpHeight()>=.24)o.jumped=true;if(dy>=26&&o.jumped){o.scored=true;jumpScored()}}}
function drawItems(dt){}
function drawPopups(dt){for(let i=popups.length-1;i>=0;i--){const p=popups[i];p.t+=dt;if(p.t>1.1){popups.splice(i,1);continue}ctx.save();ctx.globalAlpha=Math.min(1,(1.1-p.t)*2);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 19px Arial, "Segoe UI", sans-serif';ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle='rgba(23,37,34,.8)';const y=p.y-p.t*46;ctx.strokeText(p.text,p.x,y);ctx.fillStyle=p.col;ctx.fillText(p.text,p.x,y);ctx.restore()}}
const LB_KEY='pedalPanicLeaderboard.v1',NAME_KEY='pedalPanicPlayerName';let lbMem=[];
function lbLoad(){try{const v=JSON.parse(localStorage.getItem(LB_KEY)||'null');if(Array.isArray(v))return v.filter(e=>e&&Number.isFinite(+e.score)).map(e=>({id:String(e.id),name:String(e.name||'Rider').slice(0,14),icon:String(e.icon||'🚴'),score:Math.round(+e.score),dest:String(e.dest||''),win:!!e.win,t:+e.t||0}))}catch(e){}return lbMem.slice()}
function lbSave(a){lbMem=a.slice();try{localStorage.setItem(LB_KEY,JSON.stringify(a))}catch(e){}}
function playerName(){return (nameInput.value.trim().slice(0,14))||riders[rider][0]}
function saveScore(score,win){const list=lbLoad(),e={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:playerName(),icon:riders[rider][1],score,dest:destination,win,t:Date.now()};list.push(e);list.sort((a,b)=>b.score-a.score||a.t-b.t);lbSave(list.slice(0,50));return{id:e.id,rank:list.findIndex(x=>x.id===e.id)+1,total:list.length,list}}
function renderLb(ol,list,hl,limit){ol.innerHTML='';if(!list.length){const li=document.createElement('li');li.className='empty';li.textContent='No scores yet. Be the first!';ol.appendChild(li);return}
const add=(e,i)=>{const li=document.createElement('li');if(e.id===hl)li.className='me';const rk=document.createElement('span');rk.className='rk';rk.textContent=i<3?['🥇','🥈','🥉'][i]:'#'+(i+1);const nm=document.createElement('span');nm.className='nm';nm.textContent=e.icon+' '+e.name;nm.title=e.dest+(e.win?' · arrived':' · did not finish');const sc=document.createElement('span');sc.className='sc';sc.textContent=e.score.toLocaleString();li.append(rk,nm,sc);ol.appendChild(li)};
list.slice(0,limit).forEach((e,i)=>add(e,i));const idx=list.findIndex(e=>e.id===hl);if(idx>=limit){const g=document.createElement('li');g.className='gap';g.textContent='⋯';ol.appendChild(g);add(list[idx],idx)}}
function refreshSideLb(){renderLb(document.getElementById('lbSide'),lbLoad(),null,10)}
function showResult(final,res){document.getElementById('finalScore').textContent=final.toLocaleString();document.getElementById('rankBadge').textContent=res.rank===1?'🏆 NEW HIGH SCORE!':'Rank #'+res.rank+' of '+res.total;
const c=Math.round(stats.collect),j=Math.round(stats.jump),d=Math.round(stats.dist),b=Math.round(stats.bonus);document.getElementById('scoreChips').innerHTML=`<div><b>${d}</b>📏 Distance</div><div><b>${c}</b>👀 Close calls</div><div><b>${j}</b>🦘 Hops</div><div><b>${b}</b>🏁 Arrival</div>`;
renderLb(document.getElementById('lbEnd'),res.list,res.id,state==='win'?3:5);refreshSideLb();if(window.sgArrive)window.sgArrive(state==='win')}
nameInput.value=(()=>{try{return localStorage.getItem(NAME_KEY)||''}catch(e){return ''}})();nameInput.addEventListener('input',()=>{try{localStorage.setItem(NAME_KEY,nameInput.value.trim().slice(0,14))}catch(e){}});
document.getElementById('clearLb').onclick=()=>{if(confirm('Clear all saved high scores on this device?')){lbSave([]);refreshSideLb()}};refreshSideLb();
/* ===== Roadside scenery: city blocks, parks, houses, side streets, street furniture ===== */
const hx=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const mixh=(a,b,t)=>{const A=hx(a),B=hx(b);return'#'+A.map((v,i)=>('0'+Math.round(v+(B[i]-v)*t).toString(16)).slice(-2)).join('')};
const R=(a,b=0)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)};
function drawRoadside(p,u){
const night=pal===4,t=performance.now()/1000,haze=mixh(p.sky,'#e9f2e4',.55),L=.2;let hzNow=0;
const tn=(c,k=1)=>{let r=k<1?mixh(c,'#0c1218',1-k):k>1?mixh(c,'#ffffff',k-1):c;if(hzNow)r=mixh(r,haze,Math.min(.8,hzNow));return night?mixh(r,'#0b1736',.5):r};
const X=(x,z,h=0)=>{const q=proj(x,z);return{x:q.x,y:q.y-h*q.scale}};
const Zc=z=>Math.max(z,.0008);
const quad=(s,a0,a1,z0,z1,col)=>polyFill([X(s*a0,Zc(z0)),X(s*a1,Zc(z0)),X(s*a1,Zc(z1)),X(s*a0,Zc(z1))],col);
// distant skyline on the horizon
for(let li=0;li<2;li++){const w=li?20:30,o=u*(li?60:30),col=tn(mixh(p.sky,li?'#9db2c4':'#b9c9d4',.5)),g=Math.floor(o/w);ctx.fillStyle=col;for(let i=-1;i<W/w+2;i++){const h=(li?8:14)+R(i+g,li+2)*(li?26:34);ctx.fillRect(i*w-(o%w),177-h,w+1,h+3)}}window.sgSky&&sgSky(u,tn);
// pavement strip + ground + side streets
for(const s of[-1,1])quad(s,1.13,1.3,0,1.3,tn('#d9c59d'));
const objs=[],add=(row,z,f,s,aI)=>{if(z>1.3)return;const q=proj(s*aI,Math.max(z,.003));if(s>0?q.x>W+40:q.x<-40)return;objs.push({row,z,f})};
const SGS=window.SG||{},wallC=SGS.wall||['#c9785f','#e0b86a','#9bb7c2','#d9c9a8','#8fa9a0','#b98ba6','#d98e73','#a9b5c8'],roofC=SGS.roof||['#a8553f','#5d6670','#8a4b3a','#6d5a4a'],shopC=SGS.shop||['#ef8068','#58a8a1','#e7b84e','#9b83c7','#e58eae','#78a6d5'];
const winC=()=>[tn(mixh('#7fb0c6',p.sky,.3),.95),night?'#ffd877':tn('#d8ecf2')];
const box=(s,aI,aO,z0,z1,h0,h1,c)=>{const xi=s*aI,xo=s*aO;polyFill([X(xi,z0,h1),X(xo,z0,h1),X(xo,z1,h1),X(xi,z1,h1)],tn(c,1.15));polyFill([X(xi,z0,h0),X(xi,z1,h0),X(xi,z1,h1),X(xi,z0,h1)],tn(c,.8));polyFill([X(xi,z1,h0),X(xo,z1,h0),X(xo,z1,h1),X(xi,z1,h1)],tn(c,.96))};
const wins=(s,aI,aO,z0,z1,h,g,seed)=>{const fh=.3,nf=Math.max(1,Math.floor((h-g-.06)/fh)),xi=s*aI,dz=z1-z0,nc=Math.max(2,Math.round(dz/.05)),na=Math.max(2,Math.round((aO-aI)/.24)),[gl,li]=winC();
for(let f=0;f<nf;f++){const v0=g+f*fh+fh*.2,v1=g+f*fh+fh*.78;
for(let c=0;c<nc;c++){const za=z0+dz*(c+.2)/nc,zb=z0+dz*(c+.8)/nc;polyFill([X(xi,za,v0),X(xi,zb,v0),X(xi,zb,v1),X(xi,za,v1)],R(seed,f*13+c)<(night?.6:.18)?li:gl)}
for(let c=0;c<na;c++){const xa=xi+s*(aO-aI)*(c+.2)/na,xb=xi+s*(aO-aI)*(c+.8)/na;polyFill([X(xa,z1,v0),X(xb,z1,v0),X(xb,z1,v1),X(xa,z1,v1)],R(seed,f*7+c+50)<(night?.6:.18)?li:gl)}}};
const bld=(s,aI,aO,z0,z1,h,c,seed,kind)=>{z0=Zc(z0);if(z1-z0<.008)return;box(s,aI,aO,z0,z1,0,h,c);
 const g=kind==='shop'?.36:0;wins(s,aI,aO,z0,z1,h,g,seed);const xi=s*aI,dz=z1-z0;
 if(kind==='shop'){const k=Math.floor(R(seed,4)*6),ac=[tn(shopC[k]),tn('#fff5de')];
  polyFill([X(xi,z0+dz*.08,.04),X(xi,z1-dz*.08,.04),X(xi,z1-dz*.08,g*.78),X(xi,z0+dz*.08,g*.78)],night?'#ffd98a':tn('#f3dfae',.95));
  for(let i=0;i<6;i++){const za=z0+dz*(.04+.92*i/6),zb=z0+dz*(.04+.92*(i+1)/6);polyFill([X(xi,za,g*.98),X(xi,zb,g*.98),X(xi-s*.15,zb,g*.74),X(xi-s*.15,za,g*.74)],ac[i%2])}
  polyFill([X(xi,z0+dz*.15,g+.11),X(xi,z1-dz*.15,g+.11),X(xi,z1-dz*.15,g+.02),X(xi,z0+dz*.15,g+.02)],tn('#fff3d6'));
  polyFill([X(xi,z0+dz*.3,g+.075),X(xi,z1-dz*.3,g+.075),X(xi,z1-dz*.3,g+.055),X(xi,z0+dz*.3,g+.055)],tn(shopC[k],.8));
  polyFill([X(xi+s*.1,z1,.03),X(s*(aO-.1),z1,.03),X(s*(aO-.1),z1,g*.8),X(xi+s*.1,z1,g*.8)],tn('#35505a'));0}
 else if(kind==='apt'){polyFill([X(xi,z0,h),X(xi,z1,h),X(xi,z1,h-.07),X(xi,z0,h-.07)],tn(c,.65));polyFill([X(xi,z0+dz*.4,.22),X(xi,z0+dz*.6,.22),X(xi,z0+dz*.6,0),X(xi,z0+dz*.4,0)],tn('#4a3b33'))}
 if(h>1.8&&R(seed,9)<.6){box(s,aI+(aO-aI)*.3,aI+(aO-aI)*.6,z0+dz*.3,z0+dz*.6,h,h+.12,'#8c9094')}};
const house=(s,aI,aO,z0,z1,h,c,rc,seed)=>{z0=Zc(z0);if(z1-z0<.008)return;const xi=s*aI,xo=s*aO,xr=s*(aI+aO)/2,rh=.26;box(s,aI,aO,z0,z1,0,h,c);wins(s,aI,aO,z0,z1,h,0,seed);const dz=z1-z0;
 polyFill([X(xi,z0+dz*.42,.26),X(xi,z0+dz*.58,.26),X(xi,z0+dz*.58,0),X(xi,z0+dz*.42,0)],tn('#6b4430'));
 polyFill([X(xo,z0,h),X(xo,z1,h),X(xr,z1,h+rh),X(xr,z0,h+rh)],tn(rc,.7));polyFill([X(xi,z0,h),X(xi,z1,h),X(xr,z1,h+rh),X(xr,z0,h+rh)],tn(rc,1.05));polyFill([X(xi,z1,h),X(xo,z1,h),X(xr,z1,h+rh)],tn(c,.92))};
const tree=(x,z,sz,k)=>{if(z<.01)return;const q=proj(x,z),sc=q.scale*sz;if(q.x<-sc||q.x>W+sc)return;ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(q.x,q.y,sc*.4,sc*.1,0,0,7);ctx.fill();ctx.fillStyle=tn('#6b4a32',.9);ctx.fillRect(q.x-sc*.05,q.y-sc*.5,sc*.1,sc*.5);
 if(k===1){[[.55,.42,'#2a6e4b'],[.78,.34,'#337f55'],[1,.24,'#3f9462']].forEach(a=>{ctx.fillStyle=tn(a[2]);ctx.beginPath();ctx.moveTo(q.x-sc*a[1],q.y-sc*(a[0]-.18)-sc*.12);ctx.lineTo(q.x+sc*a[1],q.y-sc*(a[0]-.18)-sc*.12);ctx.lineTo(q.x,q.y-sc*(a[0]+.3));ctx.fill()})}
 else{const cs=k===2?['#d98aac','#eaa9c3','#f7cddb']:['#2f8a55','#4aa862','#7cc97a'];disc(q.x,q.y-sc*.62,sc*.36,tn(cs[0]));disc(q.x-sc*.22,q.y-sc*.5,sc*.27,tn(cs[1]));disc(q.x+sc*.22,q.y-sc*.5,sc*.27,tn(cs[1]));disc(q.x-sc*.08,q.y-sc*.74,sc*.22,tn(cs[2]))}};
const lamp=(s,a,z)=>{if(z<.01)return;const x=s*a,q=proj(x,z),b=X(x,z),tp=X(x,z,.95),h=X(x-s*.2,z,.97);ctx.strokeStyle=tn('#394148');ctx.lineWidth=Math.max(1.5,q.scale*.03);ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(tp.x,tp.y);ctx.lineTo(h.x,h.y);ctx.stroke();if(night||pal===1)glowAt(h.x,h.y,q.scale*.32,'#ffd98a');disc(h.x,h.y,Math.max(2,q.scale*.035),'#fff2b8')};
const ped=(x,z,col,seed)=>{if(z<.01)return;const q=proj(x,z),sc=q.scale*.62,sw=Math.sin(t*5+seed*9)*.12,hy=q.y-sc*.42;ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(q.x,q.y,sc*.25,sc*.06,0,0,7);ctx.fill();ctx.strokeStyle=tn('#2b3640');ctx.lineWidth=Math.max(1.4,sc*.08);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(q.x,hy);ctx.lineTo(q.x+sw*sc,q.y);ctx.moveTo(q.x,hy);ctx.lineTo(q.x-sw*sc,q.y);ctx.stroke();ctx.fillStyle=tn(col);ctx.fillRect(q.x-sc*.14,q.y-sc*.86,sc*.28,sc*.46);disc(q.x,q.y-sc*.95,sc*.1,tn(['#e0b08c','#b57a58','#8a5a40','#f0c9a6'][Math.floor(R(seed,2)*4)]));ctx.fillStyle=tn('#2b2a30');ctx.beginPath();ctx.arc(q.x,q.y-sc*.97,sc*.105,Math.PI,0);ctx.fill()};
const bench=(x,z)=>{if(z<.01)return;const q=proj(x,z),sc=q.scale;ctx.fillStyle=tn('#6b4a32');ctx.fillRect(q.x-.2*sc,q.y-.13*sc,.4*sc,.035*sc);ctx.fillRect(q.x-.2*sc,q.y-.23*sc,.4*sc,.03*sc);ctx.fillStyle=tn('#2f3a40');ctx.fillRect(q.x-.18*sc,q.y-.1*sc,.025*sc,.1*sc);ctx.fillRect(q.x+.155*sc,q.y-.1*sc,.025*sc,.1*sc)};
const bin=(x,z)=>{if(z<.01)return;const q=proj(x,z),sc=q.scale;ctx.fillStyle=tn('#3b6b57');ctx.fillRect(q.x-.05*sc,q.y-.17*sc,.1*sc,.17*sc);ctx.fillStyle=tn('#2b4f40');ctx.fillRect(q.x-.06*sc,q.y-.19*sc,.12*sc,.03*sc)};
const hydrant=(x,z)=>{if(z<.01)return;const q=proj(x,z),sc=q.scale;ctx.fillStyle=tn('#d9453a');ctx.fillRect(q.x-.03*sc,q.y-.12*sc,.06*sc,.12*sc);disc(q.x,q.y-.12*sc,.035*sc,tn('#d9453a'))};
const cafe=(x,z,col)=>{if(z<.01)return;const q=proj(x,z),sc=q.scale;ctx.strokeStyle=tn('#59483a');ctx.lineWidth=Math.max(1,sc*.015);ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(q.x,q.y-.45*sc);ctx.stroke();ctx.fillStyle=tn('#e9e2d2');ctx.beginPath();ctx.ellipse(q.x,q.y-.14*sc,.11*sc,.03*sc,0,0,7);ctx.fill();ctx.fillStyle=tn(col);ctx.beginPath();ctx.ellipse(q.x,q.y-.43*sc,.22*sc,.1*sc,0,Math.PI,0);ctx.fill();disc(q.x,q.y-.53*sc,.015*sc,tn('#59483a'));[-.12,.12].forEach(d=>{ctx.fillStyle=tn('#59483a');ctx.fillRect(q.x+d*sc-.015*sc,q.y-.1*sc,.03*sc,.1*sc)})};
const signal=(s,a,z)=>{if(z<.01)return;const x=s*a,q=proj(x,z),sc=q.scale,b=X(x,z),tp=X(x,z,.8);ctx.strokeStyle=tn('#2f3a40');ctx.lineWidth=Math.max(1.5,sc*.025);ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(tp.x,tp.y);ctx.stroke();ctx.fillStyle=tn('#20282d');ctx.fillRect(tp.x-.05*sc,tp.y-.22*sc,.1*sc,.24*sc);[['#ff4b3e',.17],['#ffc233',.1],['#4be07a',.03]].forEach((l,i)=>{const on=i===2;disc(tp.x,tp.y-l[1]*sc,Math.max(1.2,.027*sc),on?l[0]:tn(l[0],.45));if(on&&(night||pal===1))glowAt(tp.x,tp.y-l[1]*sc,.12*sc,'#4be07a')})};
const car=(s,aI,aO,z,col)=>{if(z<.01)return;const d=.05,x=s*aI;box(s,aI,aO,z-d,z,.06,.2,col);box(s,aI+.22,aO-.25,z-d*.9,z,.2,.33,col);const[gl]=winC();polyFill([X(s*(aI+.26),z,.22),X(s*(aO-.29),z,.22),X(s*(aO-.29),z,.31),X(s*(aI+.26),z,.31)],gl);[aI+.2,aO-.2].forEach(a=>{const q=proj(s*a,z);disc(q.x,q.y-.05*q.scale,.07*q.scale,tn('#1c2226'));disc(q.x,q.y-.05*q.scale,.03*q.scale,tn('#aab4b8'))})};
const swing=(s,a,z)=>{if(z<.01)return;const A=[a,a+.55].map(v=>s*v),q=proj(A[0],z),sc=q.scale;ctx.strokeStyle=tn('#c24b3d');ctx.lineWidth=Math.max(1.5,sc*.025);ctx.lineCap='round';ctx.beginPath();A.forEach(v=>{const b=X(v,z),tp=X(v,z,.55);ctx.moveTo(b.x,b.y);ctx.lineTo(tp.x,tp.y)});const t1=X(A[0],z,.55),t2=X(A[1],z,.55);ctx.moveTo(t1.x,t1.y);ctx.lineTo(t2.x,t2.y);ctx.stroke();ctx.strokeStyle=tn('#59483a');ctx.lineWidth=Math.max(1,sc*.008);const sw=Math.sin(t*2+z*9)*.08;ctx.beginPath();[.14,.4].forEach(o=>{const m=s*(a+o+sw),tp=X(s*(a+o),z,.55);ctx.moveTo(tp.x,tp.y);ctx.lineTo(X(m,z,.12).x,X(m,z,.12).y)});ctx.stroke();ctx.fillStyle=tn('#e8b64a');[.14,.4].forEach(o=>{const m=X(s*(a+o+sw),z,.12);ctx.fillRect(m.x-.05*sc,m.y,.1*sc,.025*sc)})};
// ---- layout, cell by cell ----
for(let m=Math.ceil((u-1.3)/L);m<=Math.floor((u+L)/L);m++){
 const zc=u-m*L,bk=Math.floor(m/5),r=m-bk*5,cross=r===4&&R(bk,3)<.6;
 if(cross&&zc+.2>0){for(let i=0;i<10;i++){const x=-.9+i*.2;polyFill([X(x,Zc(zc+.165)),X(x+.1,Zc(zc+.165)),X(x+.1,Zc(zc+.2)),X(x,Zc(zc+.2))],'#ffffffb0')}}
 for(const s of[-1,1]){const si=s>0?1:0,bt=R(bk,5+si*7),ty=bt<(SGS.b0??.5)?0:bt<(SGS.b1??.78)?1:2,k=R(m,20+si),k2=R(m,30+si),k3=R(m,40+si);
  if(zc+L<=0)continue;
  quad(s,1.3,14,zc,zc+L,ty===0?tn('#b8b2a3'):tn(mixh(p.ground,'#86d070',.3+(m&1)*.06)));
  if(cross){quad(s,1,14,zc+.045,zc+.155,tn(p.road));for(let i=0;i<8;i++)quad(s,1.6+i*1.1,2.05+i*1.1,zc+.098,zc+.102,tn('#fff3cf'));for(let i=0;i<5;i++)quad(s,1.16,1.3,zc+.055+i*.022,zc+.066+i*.022,tn('#ffffff'));
   add(1,zc+.17,()=>signal(s,1.16,zc+.17),s,1.16);add(1,zc+.03,()=>lamp(s,1.17,zc+.03),s,1.17);
   [.058,.14].forEach((zo,i)=>{if(R(m,50+i+si*3)<.7)add(1,zc+zo,()=>car(s,2.3+R(m,60+i)*1.5,3.5+R(m,60+i)*1.5,zc+zo,wallC[Math.floor(R(m,70+i+si)*8)]),s,2.3)});
   [2.8,5.2,7.6].forEach(a=>{add(1,zc+.04,()=>tree(s*a,zc+.04,.7,0),s,a);add(1,zc+.165,()=>tree(s*a,zc+.165,.7,0),s,a)});continue}
  // sidewalk furniture
  window.sgDeco&&sgDeco(add,s,si,m,zc,L);
  if(ty!==1){add(1,zc+L*.25,()=>tree(s*1.22,zc+L*.25,.62,R(m,13)<.2?2:0),s,1.22);if(m%2===0)add(1,zc+L*.7,()=>lamp(s,1.17,zc+L*.7),s,1.17);
   if(k2<.14)add(1,zc+L*.5,()=>hydrant(s*1.2,zc+L*.5),s,1.2);else if(k2<.28)add(1,zc+L*.5,()=>bin(s*1.2,zc+L*.5),s,1.2);else if(k2<.42&&ty===0)add(1,zc+L*.5,()=>{cafe(s*1.2,zc+L*.5,shopC[Math.floor(k*6)]);cafe(s*1.2,zc+L*.8,shopC[Math.floor(k3*6)])},s,1.2);else if(k2<.52)add(1,zc+L*.45,()=>bench(s*1.2,zc+L*.45),s,1.2);
   if(k3<.45){const pz=zc+L*(.15+k*.7);add(1,pz,()=>ped(s*(1.04+k2*.07),pz+Math.sin(t*.3+m)*.03,['#e05c49','#448ec3','#49a879','#a663bd','#dd943c','#d85685'][Math.floor(k3*13)%6],m+si),s,1.04)}}
  if(ty===0){const f=R(m,22+si);
   if(f<.5)add(1,zc+.012,()=>bld(s,1.3,1.3+.6+k*.5,zc+.012,zc+L-.012,.85+k2*.4,shopC[Math.floor(k3*6)],m*2+si,'shop'),s,1.3);
   else if(f<.85)add(1,zc+.012,()=>bld(s,1.3,1.3+.6+k*.5,zc+.012,zc+L-.012,1.5+k2*1.1,wallC[Math.floor(k3*8)],m*2+si,'apt'),s,1.3);
   else add(1,zc+.012,()=>bld(s,1.3,1.3+.7,zc+.012,zc+L-.012,2.6+k2*1.2,'#5f8ca3',m*2+si,'glass'),s,1.3);
   add(2,zc,()=>bld(s,2.4+k*.2,3.3,zc,zc+L,1.8+k2*2,wallC[Math.floor(k3*8)],m*3+si,'apt'),s,2.4);
   if(zc<.45)add(3,zc,()=>bld(s,3.8,4.8,zc,zc+L,3+k3*2.2,wallC[Math.floor(k*8)],m*5+si,'apt'),s,3.8)}
  else if(ty===1){
   quad(s,2.2,2.4,zc,zc+L,tn('#e6d3a8'));quad(s,1.3,2.3,zc+L/2-.025,zc+L/2+.025,tn('#e6d3a8'));
   add(1,zc,()=>{box(s,1.3,1.38,Zc(zc),zc+L/2-.03,0,.1,'#3f8f55');box(s,1.3,1.38,zc+L/2+.03,zc+L,0,.1,'#3f8f55')},s,1.3);
   const pk=R(m,44+si);
   if(pk<.25){const cx=3.8,cz=zc+.1;ctx.fillStyle=tn('#6cc3e0');ctx.beginPath();for(let i=0;i<=24;i++){const a=i/24*Math.PI*2,q=proj(s*(cx+.9*Math.cos(a)),Zc(cz+.075*Math.sin(a)));i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)}ctx.fill();ctx.fillStyle=tn('#a9e3f2');ctx.beginPath();for(let i=0;i<=24;i++){const a=i/24*Math.PI*2,q=proj(s*(cx-.15+.5*Math.cos(a)),Zc(cz-.01+.035*Math.sin(a)));i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)}ctx.fill()}
   else if(pk<.4)add(1,zc+.1,()=>swing(s,3.4,zc+.1),s,3.4);
   else if(pk<.6){ctx.save();for(let i=0;i<8;i++){const q=proj(s*(2.7+(i%4)*.22),Zc(zc+.05+Math.floor(i/4)*.04)),sc=q.scale;ctx.fillStyle=tn(['#ff6f91','#ffd166','#c77dff','#ff9f1c'][i%4]);ctx.beginPath();ctx.ellipse(q.x,q.y,.07*sc,.03*sc,0,0,7);ctx.fill()}ctx.restore()}
   if(k2<.5)add(1,zc+.15,()=>bench(s*2.55,zc+.15),s,2.5);
   add(1,zc+.05,()=>lamp(s,2.1,zc+.05),s,2.1);
   for(let i=0;i<3;i++){const tz=zc+R(m,80+i+si)*L,ta=1.7+R(m,90+i+si*3)*3.4,kk=R(m,100+i);if(Math.abs(tz-(zc+L/2))<.04&&ta<2.4)continue;add(1,tz,()=>tree(s*ta,tz,.8+R(m,110+i)*.5,kk<.3?1:kk<.45?2:0),s,ta)}
   for(let i=0;i<2;i++){const tz=zc+R(m,120+i+si)*L,ta=5.2+R(m,130+i+si)*4;add(2,tz,()=>tree(s*ta,tz,1+R(m,140+i)*.5,i?1:0),s,ta)}
   if(k<.55&&zc<.4)add(3,zc,()=>bld(s,6+k*2,7.2+k*2,zc,zc+L,2.5+k2*2.5,wallC[Math.floor(k3*8)],m*7+si,'apt'),s,6)}
  else{
   quad(s,1.3,1.9,zc+L/2-.03,zc+L/2+.03,tn('#aaa59a'));
   add(1,zc,()=>{box(s,1.3,1.35,Zc(zc),zc+L/2-.04,0,.12,'#f3efe4');box(s,1.3,1.35,zc+L/2+.04,zc+L,0,.12,'#f3efe4')},s,1.3);
   add(1,zc+.015,()=>house(s,1.9,2.6,zc+.015,zc+L-.015,.5+k*.3,wallC[Math.floor(k3*8)],roofC[Math.floor(k2*4)],m*2+si),s,1.9);
   if(k2<.4)add(1,zc+L*.5+.02,()=>car(s,1.4,2.0,zc+L*.5+.02,wallC[Math.floor(k*8)]),s,1.4);
   add(1,zc+L*.2,()=>tree(s*1.55,zc+L*.2,.75,R(m,15)<.2?2:0),s,1.55);
   add(2,zc+.015,()=>house(s,3.3,4.0,zc+.015,zc+L-.015,.55+k2*.3,wallC[Math.floor(k*8)],roofC[Math.floor(k3*4)],m*3+si),s,3.3);
   add(2,zc+.05,()=>tree(s*2.9,zc+.05,.8,0),s,2.9);add(2,zc+.14,()=>tree(s*4.6,zc+.14,.9,R(m,16)<.3?2:1),s,4.6);
   if(zc<.4)add(3,zc,()=>bld(s,5.4+k*1.5,6.4+k*1.5,zc,zc+L,2+k3*2.4,wallC[Math.floor(k2*8)],m*9+si,'apt'),s,5.4)}
 }}
objs.sort((a,b)=>b.row-a.row||a.z-b.z);
for(const o of objs){hzNow=(o.row===3?.5:o.row===2?.18:0)+Math.max(0,.3-o.z)*.8;o.f()}
hzNow=0;
const g=ctx.createLinearGradient(0,120,0,215);g.addColorStop(0,haze+'00');g.addColorStop(.6,haze+'cc');g.addColorStop(1,haze+'00');ctx.fillStyle=g;ctx.fillRect(0,120,W,95);
}

function draw(dt){if(state==='win'){drawWin(dt);return}
const p=palettes[pal];world+=dt*(speed+10);{const tk=(state==='play'&&time<=60)?ROADSIDE_K_RUSH:ROADSIDE_K;sceneK+=(tk-sceneK)*Math.min(1,dt*1.5);sceneU+=dt*(speed+10)*sceneK}
const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,p.sky);sky.addColorStop(.48,'#dff1dc');sky.addColorStop(.49,p.ground);sky.addColorStop(1,p.ground);ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
const pulse=1+Math.sin(world*.018)*.04;const sun=ctx.createRadialGradient(650,82,5,650,82,90*pulse);sun.addColorStop(0,'#fffbd9');sun.addColorStop(.45,'#ffe7a9aa');sun.addColorStop(1,'#ffe7a900');ctx.fillStyle=sun;ctx.fillRect(550,0,200,180);ctx.fillStyle='#fff1b7';ctx.beginPath();ctx.arc(650,82,27*pulse,0,Math.PI*2);ctx.fill();
for(let i=0;i<4;i++){let x=((i*270-world*.18)%(W+240)+W+240)%(W+240)-100,y=52+(i%3)*27;ctx.fillStyle='#ffffff99';ctx.beginPath();ctx.ellipse(x,y,34,9,0,0,Math.PI*2);ctx.ellipse(x+18,y-6,20,13,0,0,Math.PI*2);ctx.ellipse(x+34,y,29,9,0,0,Math.PI*2);ctx.fill()}
function project(x,z,lift=0){let scale=24+z*310;return{x:W/2+x*scale,y:177+z*363-lift*(.18+z*.82),scale}}
function poly(points,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y);ctx.closePath();ctx.fill()}
function block(x,z,w,d,h,color){let a=project(x-w/2,z),b=project(x+w/2,z),c=project(x+w/2,z+d),e=project(x-w/2,z+d),at=project(x-w/2,z,h),bt=project(x+w/2,z,h),ct=project(x+w/2,z+d,h),et=project(x-w/2,z+d,h);poly([at,bt,ct,et],color);poly([bt,b,c,ct],'#253a3b99');poly([et,ct,c,e],'#172e3470');let rows=Math.max(1,Math.floor(h/22));for(let r=0;r<rows;r++){for(let col=0;col<3;col++){let wx=x-w*.32+col*w*.31,wy=(r+.5)*h/rows,pt=project(wx,z+d*.55,wy);ctx.fillStyle='#fff4b988';ctx.fillRect(pt.x-2,pt.y-3,Math.max(3,pt.scale*.022),Math.max(4,pt.scale*.035))}}}

const farL=project(-1.03,0),farR=project(1.03,0),nearL=project(-1.03,1),nearR=project(1.03,1);poly([{x:0,y:177},{x:W,y:177},nearR,nearL],p.ground);
const roadFarL=project(-.98,0),roadFarR=project(.98,0),roadNearL=project(-.98,1),roadNearR=project(.98,1);poly([roadFarL,roadFarR,roadNearR,roadNearL],p.road);
poly([project(-1.13,0),roadFarL,roadNearL,project(-1.13,1)],'#e8c894');poly([roadFarR,project(1.13,0),project(1.13,1),roadNearR],'#e8c894');

drawRoadside(p,sceneU);
for(let laneMark=1;laneMark<=2;laneMark++){for(let i=0;i<12;i++){let z=((i/12+world*.018)%1);let z2=Math.min(1,z+.035);let a=project(-1+laneMark*2/3,z),b=project(-1+laneMark*2/3,z2);let width=1+z*4;ctx.strokeStyle='#fff3cf';ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
for(let i=0;i<8;i++){let x=((i*117-world*.006)%(W+30)+W+30)%(W+30)-15,y=240+((i*61+world*.08)%260);ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(world*.025+i)*.6);ctx.fillStyle=i%2?'#e5ff73aa':'#ffd172bb';ctx.beginPath();ctx.ellipse(0,0,4,2,0,0,Math.PI*2);ctx.fill();ctx.restore()}
const laneX=[-.66,0,.66];
for(const o of obstacles){o.y+=dt*(150+speed*1.2+(o.dv||0));let z=Math.max(0,Math.min(1,(o.y-250)/340)),q=project(o.lf!=null?(o.lf-1)*.66:laneX[o.lane],z),s=5+z*28;if(z>0){if(o.veh){window.sgVehDraw&&sgVehDraw(o,q,s,z)}else if(o.icon==='🕳️'){ctx.fillStyle='#111820';ctx.beginPath();ctx.ellipse(q.x,q.y,s*1.25,s*.45,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#f3cc52';ctx.lineWidth=2;ctx.stroke()}else if(o.icon==='🚧'){poly([{x:q.x-s,y:q.y},{x:q.x+s,y:q.y},{x:q.x+s*.72,y:q.y-s*1.8},{x:q.x-s*.72,y:q.y-s*1.8}],'#e8573f');ctx.fillStyle='#fff0d0';ctx.fillRect(q.x-s*.65,q.y-s*1.13,s*1.3,s*.28);ctx.fillStyle='#263e43';ctx.fillRect(q.x-s*1.2,q.y,s*2.4,s*.18)}else{let h=s*(o.icon==='🪨'?.7:1.15),w=s*1.4;poly([{x:q.x-w/2,y:q.y-h},{x:q.x+w/2,y:q.y-h},{x:q.x+w/2,y:q.y},{x:q.x-w/2,y:q.y}],o.icon==='🪨'?'#7f8079':'#ca8b53');poly([{x:q.x-w/2,y:q.y-h},{x:q.x-w*.15,y:q.y-h-s*.35},{x:q.x+w*.7,y:q.y-h-s*.35},{x:q.x+w/2,y:q.y-h}],'#e2b672');poly([{x:q.x+w/2,y:q.y-h},{x:q.x+w*.7,y:q.y-h-s*.35},{x:q.x+w*.7,y:q.y-s*.35},{x:q.x+w/2,y:q.y}],'#95613e')}}}
obstacles=obstacles.filter(o=>o.y<590&&!o.hit);drawItems(dt);
const bx=(lanePos-1)*.66,z=riderDepth,bike=project(bx,z),front=project(bx,z-.11),rear=project(bx,z+.055),r=10+z*13,jumpLift=jumpHeight()*100;
ctx.fillStyle='#0004';ctx.beginPath();ctx.ellipse(bike.x,bike.y+3,r*1.7,r*.36,0,0,Math.PI*2);ctx.fill();
ctx.save();ctx.translate(bike.x,bike.y);ctx.rotate((lanePos-1)*-.065);ctx.translate(-bike.x,-bike.y);function drawWheel(cx,cy,rx,ry,phase){ctx.save();ctx.translate(cx,cy);ctx.scale(rx,ry);ctx.strokeStyle='#202b30';ctx.lineWidth=.14;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#c2ceca';ctx.lineWidth=.045;for(let spoke=0;spoke<8;spoke++){let a=phase+spoke*Math.PI/4;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*.88,Math.sin(a)*.88);ctx.stroke()}ctx.fillStyle='#a8b5b0';ctx.beginPath();ctx.arc(0,0,.075,0,Math.PI*2);ctx.fill();ctx.restore()}drawWheel(rear.x,rear.y-jumpLift,r*.62,r,world*.32);drawWheel(front.x,front.y-jumpLift,r*.5,r*.82,world*.42);
ctx.strokeStyle='#26363a';ctx.lineWidth=4+z;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(rear.x,rear.y-jumpLift);ctx.lineTo(bike.x-r*.6,bike.y-r*.73-jumpLift);ctx.lineTo(front.x,front.y-jumpLift);ctx.lineTo(bike.x,bike.y-jumpLift);ctx.lineTo(rear.x,rear.y-jumpLift);ctx.moveTo(bike.x-r*.6,bike.y-r*.73-jumpLift);ctx.lineTo(bike.x+r*.45,bike.y-r*.78-jumpLift);ctx.stroke();ctx.strokeStyle='#98a8a3';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(rear.x,rear.y-jumpLift);ctx.lineTo(front.x,front.y-jumpLift);ctx.stroke();let crankY=bike.y-r*.73-jumpLift;ctx.fillStyle='#35474a';ctx.beginPath();ctx.arc(bike.x,crankY,r*.2,0,Math.PI*2);ctx.fill();ctx.strokeStyle=p.accent;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(bike.x,crankY,r*.26,0,Math.PI*2);ctx.stroke();ctx.save();ctx.translate(bike.x,crankY);ctx.rotate(world*.45);ctx.strokeStyle='#27383c';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(r*.34,0);ctx.stroke();ctx.fillStyle='#26363a';ctx.fillRect(r*.29,-2,r*.2,4);ctx.restore();
ctx.strokeStyle='#29363a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(bike.x,bike.y-r*1.2-jumpLift);ctx.lineTo(bike.x,bike.y-r*2.25-jumpLift);ctx.stroke();let look=riderLooks[rider];ctx.fillStyle=look.jersey;ctx.beginPath();ctx.ellipse(bike.x,bike.y-r*1.68-jumpLift,r*.55,r*.73,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle=look.trim;ctx.lineWidth=Math.max(1,r*.08);ctx.beginPath();ctx.moveTo(bike.x-r*.38,bike.y-r*1.68-jumpLift);ctx.lineTo(bike.x+r*.38,bike.y-r*1.68-jumpLift);ctx.stroke();ctx.fillStyle=look.skin;ctx.beginPath();ctx.arc(bike.x,bike.y-r*2.48-jumpLift,r*.42,0,Math.PI*2);ctx.fill();drawHelmet(bike.x,bike.y-r*2.48-jumpLift,r,helmetStyle,look,performance.now()/1000);ctx.restore();
drawPopups(dt);drawAnnounce(dt);if(flash>0){ctx.fillStyle='#ff573344';ctx.fillRect(0,0,W,H);flash-=dt}
}
function loop(now){if(state!=='play')return;let elapsed=Math.max(0,(now-last)/1000),dt=Math.min(elapsed,.05),timerDt=Math.min(elapsed,.25);last=now;lanePos+=(lane-lanePos)*(1-Math.exp(-dt*(pal===2?6:9)));riderDepth+=(riderDepthTarget-riderDepth)*(1-Math.exp(-dt*10));if(jump>=0){jump+=dt;if(jump>=.9)jump=-1}time=999;const rush=time<=60||(window.sgProg||0)>=.5;if(rush&&!rushShown){rushShown=true;announceRush()}
if(held.boost&&stamina>0){speed=Math.min(rush?30:28,speed+dt*9);stamina=Math.max(0,stamina-dt*22)}else if(held.up&&!held.brake&&stamina>0){speed=Math.min(rush?27:25,speed+dt*7);stamina=Math.max(0,stamina-dt*8)}else{if(held.brake)speed=Math.max(3,speed-dt*13);else speed+=((rush?23:20.5)-speed)*dt*.8;if(stamina<100)stamina=Math.min(100,stamina+dt*15)}rideSound(dt,true);

scoreStep(dt);fpStep(dt);
danger=0;if(crashes>=5||window.fpFines>3){end(false);return}
let secondsLeft=Math.ceil(time),minutesLeft=Math.floor(secondsLeft/60),displaySeconds=secondsLeft%60;document.getElementById('timer').parentElement.classList.toggle('urgent',rush);document.getElementById('timer').textContent=String(minutesLeft).padStart(2,'0')+':'+String(displaySeconds).padStart(2,'0');document.getElementById('speed').textContent=Math.round(speed);document.getElementById('stam').style.width=stamina+'%';document.getElementById('stamTxt').textContent=Math.round(stamina)+'%';
scoreEl.textContent=getScore().toLocaleString();draw(dt);requestAnimationFrame(loop)}
function ambient(now){if(state==='play'||state==='pause')return;let dt=Math.min((now-last)/1000||.016,.05);last=now;lanePos+=(lane-lanePos)*(1-Math.exp(-dt*(pal===2?6:9)));riderDepth+=(riderDepthTarget-riderDepth)*(1-Math.exp(-dt*10));if(jump>=0){jump+=dt;if(jump>=.9)jump=-1}if(state==='test'){if(held.boost)speed=Math.min(28,speed+dt*8);else if(held.up&&!held.brake)speed=Math.min(25,speed+dt*7);else if(held.brake)speed=Math.max(3,speed-dt*13);else speed+=(18-speed)*dt*.7;document.getElementById('speed').textContent=Math.round(speed)}rideSound(dt,state==='test');draw(dt);requestAnimationFrame(ambient)}requestAnimationFrame(ambient);

/* ===== Saigon neighbourhood, live street signs and collectible layer ===== */
/* Ride Saigon layer: neighbourhood routes, street names, shop discovery, memories, postcards.
   Loaded after pedal-panic.js; uses its globals (state, stats, time, danger, crashes, c, start, end). */
(()=>{
const HOODS={
q1:{name:'Quận 1 · Trung tâm Sài Gòn',len:470,streets:[[0,'Đường Đồng Khởi'],[45,'Đường Nguyễn Huệ'],[95,'Đường Lê Lợi'],[150,'Đường Lê Thánh Tôn'],[200,'Đường Thái Văn Lung'],[240,'Đường Hai Bà Trưng'],[290,'Đường Pasteur'],[340,'Đường Nguyễn Trãi'],[395,'Đường Bùi Viện'],[440,'Bến Bạch Đằng']],shops:[{id:'opera',at:15,icon:'🎭',name:'Nhà hát Thành phố (Saigon Opera House)',street:'Lê Lợi – Đồng Khởi, Q.1',blurb:'A French colonial theatre from 1897, lit up at night in the heart of the city.',prompt:'Bạn đã xem biểu diễn hay chụp ảnh ở đây chưa?'},
{id:'walk',at:62,icon:'🚶',name:'Phố đi bộ Nguyễn Huệ',street:'Nguyễn Huệ, Q.1',blurb:'A wide pedestrian street leading to the Saigon River, full of people in the evening.',prompt:'Bạn đã dạo phố đi bộ cùng ai?'},
{id:'benthanh',at:118,icon:'🏪',name:'Chợ Bến Thành',street:'Lê Lợi, Q.1',blurb:'Saigon’s best-known market, open since 1914, with a clock tower and food stalls.',prompt:'Bạn hay mua gì ở chợ Bến Thành?'},
{id:'japan',at:170,icon:'🍱',name:'Phố Nhật (Little Japan)',street:'Lê Thánh Tôn, Q.1',blurb:'Lanes of Japanese restaurants and izakaya between Lê Thánh Tôn and Thái Văn Lung.',prompt:'Bạn hay ăn gì ở khu phố Nhật?'},
{id:'book',at:268,icon:'📚',name:'Đường sách Nguyễn Văn Bình',street:'Nguyễn Văn Bình, Q.1',blurb:'A street of bookshops and reading corners beside the Central Post Office.',prompt:'Cuốn sách nào gắn với nơi này?'},
{id:'buivien',at:415,icon:'🎶',name:'Phố Tây Bùi Viện',street:'Bùi Viện, Q.1',blurb:'Backpacker and nightlife street: bars, street food and music until late.',prompt:'Đêm Bùi Viện của bạn thế nào?'},
{id:'bachdang',at:452,icon:'⛴️',name:'Bến Bạch Đằng',street:'Tôn Đức Thắng, Q.1',blurb:'The riverside promenade by the Saigon River, a favourite place to watch boats.',prompt:'Bạn đã ngắm sông Sài Gòn cùng ai?'}]},
q3:{name:'Quận 3 · Sài Gòn xưa',len:370,streets:[[0,'Đường Nam Kỳ Khởi Nghĩa'],[60,'Đường Võ Văn Tần'],[115,'Đường Nguyễn Đình Chiểu'],[165,'Đường Tú Xương'],[205,'Đường Ngô Thời Nhiệm'],[245,'Đường Nguyễn Thượng Hiền'],[285,'Đường Cao Thắng'],[325,'Đường Hai Bà Trưng']],shops:[{id:'conrua',at:20,icon:'🐢',name:'Hồ Con Rùa',street:'Công trường Quốc tế, Q.3',blurb:'A roundabout with a tower and lake, a classic evening hangout with street snacks.',prompt:'Bạn hay ăn gì quanh Hồ Con Rùa?'},
{id:'warmuseum',at:75,icon:'🏛️',name:'Bảo tàng Chứng tích Chiến tranh',street:'Võ Văn Tần, Q.3',blurb:'A museum on a shady street that many visitors and school groups remember.',prompt:'Bạn đã đến đây cùng ai?'},
{id:'cafe3',at:130,icon:'☕',name:'Quán cà phê xưa',street:'Nguyễn Đình Chiểu, Q.3',blurb:'Typical of Quận 3: old-style cafés with wooden chairs and slow iced coffee.',prompt:'Quán cà phê nào bạn nhớ nhất?',generic:1},
{id:'boutique',at:178,icon:'🛍️',name:'Tiệm thời trang độc lập',street:'Tú Xương, Q.3',blurb:'Typical of Quận 3: small independent boutiques in old houses.',prompt:'Bạn thích góc phố nào ở Quận 3?',generic:1},
{id:'villa',at:222,icon:'🏡',name:'Biệt thự cổ',street:'Ngô Thời Nhiệm, Q.3',blurb:'Typical of Ngô Thời Nhiệm: old French-era villas behind tall trees.',prompt:'Căn nhà nào gợi bạn nhớ ngày xưa?',generic:1},
{id:'eatery',at:265,icon:'🍲',name:'Quán ăn bình dân',street:'Nguyễn Thượng Hiền – Cao Thắng, Q.3',blurb:'Typical here: local eateries serving everyday family meals.',prompt:'Bữa cơm nào bạn nhớ nhất?',generic:1},
{id:'taodan',at:305,icon:'🌳',name:'Công viên Tao Đàn',street:'Trương Định, giáp Q.1 – Q.3',blurb:'A big green park for morning exercise, chess and birdsong.',prompt:'Bạn đã làm gì ở công viên buổi sáng?'},
{id:'tandinh',at:345,icon:'⛪',name:'Nhà thờ Tân Định',street:'Hai Bà Trưng, giáp Q.3',blurb:'The pink church, a landmark of Saigon’s old Catholic quarter.',prompt:'Bạn đã chụp ảnh ở nhà thờ hồng chưa?'}]},
cholon:{name:'Quận 5 · Chợ Lớn',len:340,streets:[[0,'Đường Trần Hưng Đạo'],[60,'Đường Nguyễn Trãi'],[120,'Đường Châu Văn Liêm'],[170,'Đường Hải Thượng Lãn Ông'],[230,'Đường Triệu Quang Phục'],[290,'Đường An Dương Vương']],shops:[{id:'cholon',at:25,icon:'🏮',name:'Khu Chợ Lớn',street:'Trần Hưng Đạo, Q.5',blurb:'Saigon’s historic Chinese-Vietnamese district of old shophouses and trading streets.',prompt:'Bạn nhớ gì về Chợ Lớn?'},
{id:'thienhau',at:80,icon:'🛕',name:'Chùa Bà Thiên Hậu',street:'Nguyễn Trãi, Q.5',blurb:'A Chinese-Vietnamese temple hung with incense coils and lanterns.',prompt:'Bạn đã đi lễ ở đây cùng gia đình chưa?'},
{id:'bakery',at:140,icon:'🥮',name:'Tiệm bánh Trung Hoa truyền thống',street:'Châu Văn Liêm, Q.5',blurb:'Typical of this area: traditional Chinese bakeries selling moon cakes and bánh bao.',prompt:'Bạn thích loại bánh nào nhất?',generic:1},
{id:'nghiaan',at:190,icon:'🏛️',name:'Hội quán Nghĩa An',street:'Q.5',blurb:'A traditional Chinese community assembly hall, known for its medicine-related heritage.',prompt:'Bạn có kỷ niệm nào ở các hội quán không?'},
{id:'herbal',at:215,icon:'🌿',name:'Phố thuốc Bắc Hải Thượng Lãn Ông',street:'Hải Thượng Lãn Ông, Q.5',blurb:'A street of herbal and traditional medicine shops with the smell of dried herbs.',prompt:'Mùi hương nào ở đây làm bạn nhớ nhà?'},
{id:'kimbien',at:250,icon:'🧺',name:'Chợ Kim Biên',street:'Kim Biên, Q.5',blurb:'A wholesale market nearby, known for dried goods and spices.',prompt:'Bạn hay mua gì ở chợ Kim Biên?'},
{id:'duck',at:275,icon:'🦆',name:'Hủ tiếu và vịt quay',street:'Triệu Quang Phục, Q.5',blurb:'Typical of Chợ Lớn: noodle shops, dim sum and roast duck.',prompt:'Bạn thích ăn món nào của Chợ Lớn?',generic:1},
{id:'andong',at:320,icon:'🏬',name:'Chợ An Đông',street:'An Dương Vương, Q.5',blurb:'A multi-floor market known for fabric, clothes and everyday goods.',prompt:'Bạn đã đi chợ An Đông cùng ai?'}]}};
Object.assign(HOODS,{"q2": {"name": "Quận 2 · Thảo Điền – Thủ Thiêm", "len": 380, "streets": [[0, "Đường Xuân Thủy"], [70, "Đường Thảo Điền"], [130, "Đường Quốc Hương"], [190, "Đường Nguyễn Văn Hưởng"], [250, "Đường Mai Chí Thọ"], [310, "Đường Lương Định Của"], [350, "Đường Nguyễn Cơ Thạch"]], "shops": [{"id": "q2cafe", "at": 35, "icon": "☕", "name": "Quán cà phê và bistro Thảo Điền", "street": "Xuân Thủy, Q.2", "blurb": "Typical of Thảo Điền: cafés, brunch spots and international restaurants.", "prompt": "Quán cà phê nào ở Thảo Điền bạn nhớ nhất?", "generic": 1}, {"id": "q2villa", "at": 100, "icon": "🏡", "name": "Biệt thự và quán ăn quốc tế", "street": "Thảo Điền, Q.2", "blurb": "Typical here: leafy villas, boutiques and restaurants from many countries.", "prompt": "Bạn đã ăn món gì ở đây?", "generic": 1}, {"id": "q2tunnel", "at": 255, "icon": "🚇", "name": "Hầm Thủ Thiêm (hầm sông Sài Gòn)", "street": "Mai Chí Thọ, Q.2", "blurb": "The tunnel under the Saigon River that links Thủ Thiêm with District 1.", "prompt": "Bạn đã qua hầm này lần đầu khi nào?"}, {"id": "q2river", "at": 290, "icon": "🌅", "name": "Công viên bờ sông Sài Gòn (Thủ Thiêm)", "street": "Thủ Thiêm, Q.2", "blurb": "A riverside park with a view across the water to the District 1 skyline.", "prompt": "Bạn đã ngắm hoàng hôn ở đây chưa?"}, {"id": "q2sala", "at": 345, "icon": "🏙️", "name": "Đô thị Sala", "street": "Nguyễn Cơ Thạch, Q.2", "blurb": "A modern urban area of wide boulevards, apartments and cafés.", "prompt": "Bạn nhớ góc phố hiện đại nào ở Quận 2?"}]}, "q4": {"name": "Quận 4 · Khánh Hội – Vĩnh Hội", "len": 360, "streets": [[0, "Đường Nguyễn Tất Thành"], [60, "Đường Hoàng Diệu"], [120, "Đường Đoàn Văn Bơ"], [180, "Đường Vĩnh Khánh"], [250, "Đường Tôn Đản"], [310, "Đường Bến Vân Đồn"]], "shops": [{"id": "q4nharong", "at": 25, "icon": "⛴️", "name": "Bến Nhà Rồng", "street": "Nguyễn Tất Thành, Q.4", "blurb": "A riverside museum site where Nguyễn Tất Thành left Vietnam by ship in 1911.", "prompt": "Bạn đã đến Bến Nhà Rồng cùng ai?"}, {"id": "q4port", "at": 90, "icon": "🚢", "name": "Khu cảng Khánh Hội", "street": "Hoàng Diệu, Q.4", "blurb": "Typical of this area: the historic port, warehouses and ships on the river.", "prompt": "Bạn nhớ gì về bến cảng?", "generic": 1}, {"id": "q4xomchieu", "at": 140, "icon": "🛒", "name": "Chợ Xóm Chiếu", "street": "Q.4", "blurb": "A busy neighbourhood market for fresh food and everyday goods.", "prompt": "Bạn hay mua gì ở chợ?"}, {"id": "q4vinhkhanh", "at": 205, "icon": "🦪", "name": "Phố ẩm thực Vĩnh Khánh", "street": "Vĩnh Khánh, Q.4", "blurb": "A famous night food street known for snails (ốc), seafood and grilled dishes.", "prompt": "Món ốc nào bạn nhớ nhất?"}, {"id": "q4oc", "at": 235, "icon": "🍲", "name": "Quán ốc vỉa hè", "street": "Vĩnh Khánh, Q.4", "blurb": "Typical here: small plastic stools, steaming ốc and cold drinks.", "prompt": "Bạn đã đi ăn ốc cùng nhóm bạn nào?", "generic": 1}, {"id": "q4vandon", "at": 335, "icon": "🌃", "name": "Bờ sông Bến Vân Đồn", "street": "Bến Vân Đồn, Q.4", "blurb": "Typical of the riverside: evening breezes, cafés and small eateries by the water.", "prompt": "Bạn đã ngồi bên sông ở đây chưa?", "generic": 1}]}, "q6": {"name": "Quận 6 · Chợ Lớn phía Tây", "len": 360, "streets": [[0, "Đường Hậu Giang"], [70, "Đường Lê Quang Sung"], [130, "Đường Tháp Mười"], [190, "Đường Phạm Văn Chí"], [250, "Đường Bình Tiên"], [310, "Đường Minh Phụng"]], "shops": [{"id": "q6philam", "at": 25, "icon": "🛒", "name": "Chợ Phú Lâm", "street": "Hậu Giang, Q.6", "blurb": "A big local market on Hậu Giang, busy from early morning.", "prompt": "Bạn nhớ gì ở chợ Phú Lâm?"}, {"id": "q6wholesale", "at": 85, "icon": "📦", "name": "Cửa hàng bán sỉ", "street": "Lê Quang Sung, Q.6", "blurb": "Typical of this area: wholesale shops stacked with goods near the markets.", "prompt": "Bạn đã theo ba mẹ đi mua sỉ chưa?", "generic": 1}, {"id": "q6binhtay", "at": 140, "icon": "🏬", "name": "Chợ Bình Tây", "street": "Tháp Mười, Q.6", "blurb": "The main wholesale market of Chợ Lớn, with a distinctive courtyard roof and clock tower.", "prompt": "Bạn hay mua gì ở chợ Bình Tây?"}, {"id": "q6noodle", "at": 205, "icon": "🍜", "name": "Hủ tiếu và bánh bao", "street": "Phạm Văn Chí, Q.6", "blurb": "Typical of Chợ Lớn: noodle shops, steamed buns and dim sum.", "prompt": "Món ăn Hoa nào bạn nhớ nhất?", "generic": 1}, {"id": "q6hall", "at": 265, "icon": "🏮", "name": "Chùa và hội quán người Hoa", "street": "Bình Tiên, Q.6", "blurb": "Typical here: Chinese-Vietnamese temples and assembly halls with lanterns.", "prompt": "Bạn đã đi lễ ở chùa Hoa chưa?", "generic": 1}]}, "q7": {"name": "Quận 7 · Phú Mỹ Hưng", "len": 400, "streets": [[0, "Đường Nguyễn Văn Linh"], [60, "Đường Nguyễn Hữu Thọ"], [120, "Đường Nguyễn Lương Bằng"], [180, "Đường Tôn Dật Tiên"], [240, "Đường Hoàng Văn Thái"], [300, "Đường Huỳnh Tấn Phát"], [350, "Đường Phạm Thái Bường"]], "shops": [{"id": "q7vivo", "at": 30, "icon": "🛍️", "name": "SC VivoCity", "street": "Nguyễn Văn Linh, Q.7", "blurb": "A large shopping mall, a weekend favourite for families.", "prompt": "Bạn hay đi mua sắm ở đây cùng ai?"}, {"id": "q7lotte", "at": 95, "icon": "🛒", "name": "Lotte Mart Quận 7", "street": "Nguyễn Hữu Thọ, Q.7", "blurb": "A big supermarket and shopping stop on Nguyễn Hữu Thọ.", "prompt": "Bạn thường mua gì ở đây?"}, {"id": "q7crescent", "at": 185, "icon": "🏬", "name": "Crescent Mall", "street": "Tôn Dật Tiên, Q.7", "blurb": "A modern mall beside Crescent Lake (Hồ Bán Nguyệt).", "prompt": "Bạn đã dạo quanh hồ chưa?"}, {"id": "q7lake", "at": 215, "icon": "🌉", "name": "Hồ Bán Nguyệt và cầu Ánh Sao", "street": "Tôn Dật Tiên, Q.7", "blurb": "The crescent-shaped lake with the glowing Starlight Bridge, lovely in the evening.", "prompt": "Bạn đã chụp ảnh ở cầu Ánh Sao chưa?"}, {"id": "q7korean", "at": 260, "icon": "🥘", "name": "Quán Hàn và Nhật", "street": "Hoàng Văn Thái, Q.7", "blurb": "Typical of Phú Mỹ Hưng: Korean barbecue, Japanese restaurants and lakeside cafés.", "prompt": "Quán nào ở Phú Mỹ Hưng bạn thích?", "generic": 1}, {"id": "q7pmh", "at": 355, "icon": "🌳", "name": "Đại lộ cây xanh Phú Mỹ Hưng", "street": "Phạm Thái Bường, Q.7", "blurb": "Typical here: wide tree-lined boulevards, parks and cycling in the evening.", "prompt": "Bạn đã đạp xe ở đây chưa?", "generic": 1}]}, "q10": {"name": "Quận 10 · Hòa Hưng – Bàn Cờ", "len": 380, "streets": [[0, "Đường Ba Tháng Hai"], [60, "Đường Sư Vạn Hạnh"], [120, "Đường Nguyễn Tri Phương"], [175, "Đường Hồ Thị Kỷ"], [230, "Đường Nhật Tảo"], [285, "Đường Thành Thái"], [335, "Đường Lý Thái Tổ"]], "shops": [{"id": "q10vanhanh", "at": 70, "icon": "🏬", "name": "Vạn Hạnh Mall", "street": "Sư Vạn Hạnh, Q.10", "blurb": "A shopping mall in the heart of the district, surrounded by busy streets.", "prompt": "Bạn nhớ gì quanh Sư Vạn Hạnh?"}, {"id": "q10alley", "at": 125, "icon": "🍜", "name": "Hẻm ăn vặt Hòa Hưng", "street": "Nguyễn Tri Phương, Q.10", "blurb": "Typical here: alley eateries with bánh mì, noodles and sweet soups.", "prompt": "Món ăn hẻm nào bạn nhớ nhất?", "generic": 1}, {"id": "q10flower", "at": 190, "icon": "💐", "name": "Chợ hoa Hồ Thị Kỷ", "street": "Hồ Thị Kỷ, Q.10", "blurb": "A famous flower market that stays open through the night, busiest before Tết.", "prompt": "Bạn đã mua hoa ở đây dịp Tết chưa?"}, {"id": "q10nhattao", "at": 245, "icon": "🔌", "name": "Chợ Nhật Tảo", "street": "Nhật Tảo, Q.10", "blurb": "A market known for electronics and gadgets.", "prompt": "Bạn đã mua đồ điện tử ở đây chưa?"}, {"id": "q10lethiRieng", "at": 350, "icon": "🌳", "name": "Công viên Lê Thị Riêng", "street": "Q.10", "blurb": "A large green park where people walk, exercise and relax.", "prompt": "Bạn đã làm gì ở công viên này?"}]}, "q11": {"name": "Quận 11 · Đầm Sen – Phú Thọ", "len": 370, "streets": [[0, "Đường Lạc Long Quân"], [60, "Đường Hòa Bình"], [120, "Đường Lãnh Binh Thăng"], [180, "Đường Lê Đại Hành"], [240, "Đường Lý Thường Kiệt"], [300, "Đường Hồng Bàng"]], "shops": [{"id": "q11damsen", "at": 40, "icon": "🎡", "name": "Công viên văn hóa Đầm Sen", "street": "Hòa Bình, Q.11", "blurb": "A family theme park with a lake, rides and water games.", "prompt": "Bạn đã đi Đầm Sen cùng ai hồi nhỏ?"}, {"id": "q11market", "at": 135, "icon": "🛒", "name": "Chợ và hàng quán địa phương", "street": "Lãnh Binh Thăng, Q.11", "blurb": "Typical here: neighbourhood market stalls and small family eateries.", "prompt": "Bạn hay ăn gì ở chợ?", "generic": 1}, {"id": "q11phutho", "at": 190, "icon": "🏟️", "name": "Nhà thi đấu Phú Thọ", "street": "Lữ Gia, Q.11", "blurb": "A well-known indoor stadium for sports events and concerts.", "prompt": "Bạn đã xem trận nào ở đây?"}, {"id": "q11coffee", "at": 255, "icon": "☕", "name": "Cà phê vỉa hè", "street": "Lý Thường Kiệt, Q.11", "blurb": "Typical of the district: sidewalk cafés with iced coffee and chatting neighbours.", "prompt": "Bạn thường uống cà phê với ai?", "generic": 1}, {"id": "q11hoa", "at": 320, "icon": "🏮", "name": "Cửa hàng người Hoa", "street": "Hồng Bàng, Q.11", "blurb": "Typical here: Chinese-Vietnamese shops with red signs and hanging lanterns.", "prompt": "Bạn nhớ cửa hàng nào trên đường Hồng Bàng?", "generic": 1}]}, "q12": {"name": "Quận 12 · Tân Chánh Hiệp – Thạnh Lộc", "len": 340, "streets": [[0, "Quốc lộ 1A"], [60, "Đường Nguyễn Ảnh Thủ"], [120, "Đường Tô Ký"], [180, "Đường Hà Huy Giáp"], [240, "Đường Lê Văn Khương"], [300, "Đường Trường Chinh"]], "shops": [{"id": "q12canteen", "at": 80, "icon": "🍚", "name": "Cơm bình dân và quán ăn công nhân", "street": "Quốc lộ 1A, Q.12", "blurb": "Typical here: affordable rice plates and noodle shops for workers and students.", "prompt": "Bữa cơm bình dân nào bạn nhớ nhất?", "generic": 1}, {"id": "q12market", "at": 150, "icon": "🥬", "name": "Chợ truyền thống", "street": "Nguyễn Ảnh Thủ, Q.12", "blurb": "Typical of the outskirts: a neighbourhood market with fresh vegetables and fish.", "prompt": "Bạn đã đi chợ sáng cùng ai?", "generic": 1}, {"id": "q12qtsc", "at": 205, "icon": "💻", "name": "Công viên phần mềm Quang Trung", "street": "Tô Ký, Q.12", "blurb": "A software park where many Vietnamese tech workers and students start their careers.", "prompt": "Bạn có làm việc hay học gần đây không?"}, {"id": "q12garden", "at": 265, "icon": "🌿", "name": "Quán cà phê sân vườn", "street": "Hà Huy Giáp, Q.12", "blurb": "Typical of the district: garden cafés with hammocks and shade trees.", "prompt": "Bạn thích góc cà phê nào?", "generic": 1}]}});
window.HOODS=HOODS;
const KEY='saigonMemories.v1',$=id=>document.getElementById(id);
const SAMPLE=[{id:'s1',name:'sample',text:'Chiều nào cũng ra Hồ Con Rùa ăn vặt.',shop:'conrua'},{id:'s2',name:'sample',text:'Mua đồ ở chợ Bến Thành rồi ăn kem.',shop:'benthanh'},{id:'s3',name:'sample',text:'Mùi hương ở chùa vẫn còn trong trí nhớ.',shop:'thienhau'}];
const load=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(Array.isArray(v))return v}catch(e){}return mem.slice()};let mem=SAMPLE.slice();
const save=a=>{mem=a;try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}};
window.sgOpenShop=s=>openShop(s);const shopById=id=>{for(const k in HOODS){const s=HOODS[k].shops.find(x=>x.id===id);if(s)return s}};
let mode='memory',hood=HOODS.q1,shown=new Set,cur=null,paused=false,cardTimer=0;
const _start=start;start=function(){_start();if(state!=='play')return;mode='memory';hood=HOODS[$('destinationSelect').value]||HOODS.q1;shown=new Set;window.sgShown=shown;document.body.classList.toggle('memory',mode==='memory');$('shopCard').hidden=true;$('sbHood').textContent=hood.name.toUpperCase();$('streetBanner').hidden=false;destination=hood.name;$('destinationHud').textContent=hood.name};
const _setOverlay=setOverlay;setOverlay=function(){_setOverlay.apply(null,arguments);if(state!=='play'&&state!=='pause'){$('streetBanner').hidden=true;$('shopCard').hidden=true}};
function showCard(s){$('scIco').textContent=s.icon;$('scName').textContent=s.name;$('scStreet').textContent=s.street+(s.generic?' · typical of this area':'');$('scBlurb').textContent=s.blurb;$('shopCard').hidden=false;$('scOpen').onclick=()=>openShop(s);clearTimeout(cardTimer);cardTimer=setTimeout(()=>$('shopCard').hidden=true,8000);beep(740,.1)}
function renderWall(){const ol=$('memWall');ol.innerHTML='';mem=load();mem.slice().reverse().slice(0,12).forEach(m=>{const li=document.createElement('li'),sm=document.createElement('small'),sp=document.createElement('span'),s=shopById(m.shop);sm.textContent=(s?s.icon+' '+s.name:'Saigon')+' · '+m.name;sp.textContent=m.text;li.append(sm,sp);ol.appendChild(li)})}
function openShop(s){cur=s;$('shopCard').hidden=true;if(state==='play'){state='pause';paused=true;rideSound(0,false)}$('mmStreet').textContent=s.street.toUpperCase();$('mmName').textContent=s.icon+' '+s.name;$('mmStory').textContent=s.blurb;$('mmPrompt').textContent=s.prompt;$('mmText').value='';const l=$('mmList');l.innerHTML='';load().filter(m=>m.shop===s.id).slice(-3).forEach(m=>{const d=document.createElement('div');d.textContent='“'+m.text+'” — '+m.name;l.appendChild(d)});$('memModal').hidden=false;$('mmText').focus()}
function closeShop(){$('memModal').hidden=true;if(paused&&state==='pause'){paused=false;state='play';last=performance.now();requestAnimationFrame(loop)}}
$('mmClose').onclick=closeShop;
$('mmSave').onclick=()=>{const t=$('mmText').value.trim();if(!t){showActionToast('Write a few words first');return}const a=load();a.push({id:Date.now().toString(36),shop:cur.id,name:playerName(),text:t});save(a);renderWall();$('mmText').value='';openShop(cur);showActionToast('Memory saved')};
function wrap(x,t,px,y,w,lh){const ws=t.split(' ');let l='';for(const wd of ws){if(x.measureText(l+wd).width>w&&l){x.fillText(l,px,y);y+=lh;l=''}l+=wd+' '}x.fillText(l,px,y)}
$('mmCard').onclick=()=>{const t=$('mmText').value.trim()||cur.prompt,k=document.createElement('canvas');const sk=c.width/820;k.width=Math.round(820*sk);k.height=Math.round(650*sk);const x=k.getContext('2d');x.scale(sk,sk);x.drawImage(c,0,0,820,540);x.fillStyle='#fff7e3';x.fillRect(0,540,820,110);x.fillStyle='#19322f';x.font='900 22px Arial, "Segoe UI", sans-serif';x.fillText(cur.icon+' '+cur.name+' · '+cur.street,18,570);x.font='italic 17px Arial, "Segoe UI", sans-serif';wrap(x,'“'+t+'”',18,598,784,22);x.font='700 12px Arial, "Segoe UI", sans-serif';x.fillStyle='#61766e';x.fillText('Saigon MVP — from '+playerName(),18,640);k.toBlob(b=>{if(!b)return;const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='saigon-postcard.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);showActionToast('Postcard saved')})};
['mmText','playerName'].forEach(id=>$(id).addEventListener('keydown',e=>e.stopPropagation()));
setInterval(()=>{if(state!=='play')return;if(mode==='memory'){danger=0;time=Math.max(time,100)}
const d=stats.dist||0;let st=hood.streets[0][1];hood.streets.forEach(s=>{if(d>=s[0])st=s[1]});$('sbStreet').textContent=st.toLocaleUpperCase('vi-VN');$('sbHood').textContent=hood.name.split(' · ')[0].toLocaleUpperCase('vi-VN')+' · ĐANG ĐẠP XE';$('sbBar').style.width=Math.min(100,d/hood.len*100)+'%';window.sgProg=Math.min(1,d/hood.len);
if(mode==='memory'){const s=hood.shops.find(x=>d>=x.at&&!shown.has(x.id));if(s){shown.add(s.id);showCard(s)}if(d>=hood.len)end(true)}},60);
const STY={q1:{b0:.8,b1:.9,wall:['#f2e3b8','#e8d08a','#f6efe0','#d9c9a8','#b9d3e0','#e7b98e','#c9d6c8','#f0d6c0'],roof:['#9a4b35','#6d5a4a','#7a3f2f','#555e66'],shop:['#e8b64c','#d9534f','#58a8a1','#3f6fb5','#e58eae','#f0873f'],signs:['CHỢ BẾN THÀNH','PHỐ NHẬT','CÀ PHÊ SÀI GÒN','BÁNH MÌ','NHÀ SÁCH','KHÁCH SẠN']},
q3:{b0:.3,b1:.52,wall:['#e9d38c','#d8a86a','#cfdcb7','#f1e4c4','#c9a58a','#e7c3a2','#b9cdb0','#efe2b8'],roof:['#a8553f','#8a4b3a','#b8643f','#6d5a4a'],shop:['#6f9a73','#c88a4a','#8aa8c0','#b86a5a','#d9b25a','#5f8f86'],signs:['CÀ PHÊ XƯA','HỒ CON RÙA','TIỆM SÁCH','QUÁN ĂN','BOUTIQUE','BÚN BÒ']},
cholon:{b0:.93,b1:.97,wall:['#c9453a','#e0a23c','#b2392e','#d98a3d','#3f7f6a','#e8cf8a','#a83a30','#cfa24a'],roof:['#8f2a22','#a8553f','#5d3a2a','#2f5f4f'],shop:['#d12f2f','#f0b429','#b32424','#e0842c','#2e7d62','#f2c94c'],signs:['THUỐC BẮC','HỦ TIẾU','VỊT QUAY','BÁNH BAO','TIỆM VÀNG','SỦI CẢO']}};
Object.assign(STY,{"q2": {"b0": 0.55, "b1": 0.85, "wall": ["#e8eef2", "#cfd9e0", "#f4efe6", "#b9c9d6", "#dfe6d0", "#e9d9c7", "#c4d3c7", "#d6dde8"], "roof": ["#7a8591", "#9aa5ae", "#6d7882", "#8b6f5a"], "shop": ["#58a8a1", "#e8b64c", "#3f6fb5", "#9bc16a", "#e58eae", "#f0873f"], "signs": ["CÀ PHÊ", "BISTRO", "BRUNCH", "NHÀ HÀNG", "TIỆM BÁNH", "SPA"]}, "q4": {"b0": 0.85, "b1": 0.93, "wall": ["#c9b79a", "#9fb7c4", "#d9a76a", "#b5c9a5", "#d97a5e", "#e6d5a8", "#8fa8b8", "#c98f6f"], "roof": ["#8a4b3a", "#556672", "#a8553f", "#6d5a4a"], "shop": ["#e8a13c", "#d9534f", "#4fa3a5", "#f0d060", "#5b8fd0", "#e57e5a"], "signs": ["ỐC", "HẢI SẢN", "NƯỚNG", "BIA", "CÀ PHÊ", "BÚN"]}, "q6": {"b0": 0.9, "b1": 0.96, "wall": ["#b8453a", "#e0a23c", "#c9784a", "#d9b36a", "#7a9b7f", "#e8cf8a", "#a83a30", "#cfa24a"], "roof": ["#8f2a22", "#a8553f", "#5d3a2a", "#2f5f4f"], "shop": ["#d12f2f", "#f0b429", "#e0842c", "#2e7d62", "#b32424", "#f2c94c"], "signs": ["BÁN SỈ", "HỦ TIẾU", "BÁNH BAO", "TẠP HÓA", "TIỆM VÀNG", "SỦI CẢO"], "deco": {"k": "lantern", "p": 0.3}}, "q7": {"b0": 0.45, "b1": 0.85, "wall": ["#f4f4f0", "#dfe9f2", "#e6ede0", "#cfe0ea", "#f0e7d6", "#d9e3f0", "#eef3e8", "#d6e4de"], "roof": ["#6f7b86", "#8a95a0", "#7a8b7a", "#6d7882"], "shop": ["#3f8fe0", "#58c1a8", "#f0b030", "#e58eae", "#7bd34a", "#e86a55"], "signs": ["MALL", "CÀ PHÊ", "BBQ", "SUSHI", "SIÊU THỊ", "SPA"]}, "q10": {"b0": 0.8, "b1": 0.88, "wall": ["#e7c38a", "#d98e73", "#f0d6a8", "#b9a58a", "#c9d6c8", "#e8b59a", "#d9c9a8", "#a9b5c8"], "roof": ["#a8553f", "#8a4b3a", "#b8643f", "#6d5a4a"], "shop": ["#e85d9a", "#f0b030", "#58a8a1", "#e57e5a", "#9b83c7", "#78a6d5"], "signs": ["HOA TƯƠI", "BÁNH MÌ", "ĐIỆN TỬ", "CHÈ", "HỦ TIẾU", "NHÀ SÁCH"], "deco": {"k": "flowers", "p": 0.3}}, "q11": {"b0": 0.55, "b1": 0.8, "wall": ["#e9d6a8", "#d98e73", "#cfdcb7", "#f1e4c4", "#c9a58a", "#b9cdb0", "#e8c3a2", "#d9c9a8"], "roof": ["#a8553f", "#8a4b3a", "#b8643f", "#6d5a4a"], "shop": ["#d9534f", "#f0b429", "#6f9a73", "#c88a4a", "#8aa8c0", "#e58eae"], "signs": ["CÀ PHÊ", "HỦ TIẾU", "TẠP HÓA", "BÁNH MÌ", "NƯỚC MÍA", "QUÁN ĂN"]}, "q12": {"b0": 0.45, "b1": 0.7, "wall": ["#f0e0c0", "#d9c9a8", "#cfdcb7", "#e8d3b8", "#c9d6c8", "#e0b9a0", "#b9cdb0", "#f4ead6"], "roof": ["#a8553f", "#8a4b3a", "#6d5a4a", "#555e66"], "shop": ["#6f9a73", "#c88a4a", "#8aa8c0", "#d9b25a", "#b86a5a", "#5f8f86"], "signs": ["CƠM BÌNH DÂN", "CHỢ", "CÀ PHÊ SÂN VƯỜN", "BÚN BÒ", "TẠP HÓA", "QUÁN ĂN"]}});Object.assign(STY.cholon,{deco:{k:'lantern',p:.42}});
const applyStyle=()=>{window.SG=STY[$('destinationSelect').value]||STY.q1;window.SG.k=$('destinationSelect').value};
$('destinationSelect').addEventListener('change',applyStyle);applyStyle();
window.sgSign=(side,xi,z0,z1,g,seed)=>{
 const streets=(hood&&hood.streets)||[];
 const distance=Math.max(0,stats.dist||0);
 let active=streets[0]||[0,'Đường Nguyễn Huệ'];
 for(const entry of streets){if(distance>=entry[0])active=entry;else break;}
 const name=String(active[1]).replace(/^Đường\\s+/i,'').toLocaleUpperCase('vi-VN');
 const q=proj(xi,(z0+z1)/2),groundY=q.y-g*q.scale;
 const plateW=Math.max(54,Math.min(178,q.scale*1.22));
 const fs=Math.max(6,Math.min(15,q.scale*.052));
 if(q.scale<34||q.scale>390)return;
 const plateH=fs*2.65,poleW=Math.max(2,q.scale*.022);
 const signX=q.x, signY=groundY-plateH*2.05;
 ctx.save();
 // Pole and cap, with a small cast shadow to give the sign depth.
 ctx.fillStyle='rgba(15,24,29,.34)';ctx.fillRect(signX+poleW*1.1,signY+plateH*.45,poleW*.8,groundY-signY-plateH*.35);
 const poleGrad=ctx.createLinearGradient(signX-poleW,0,signX+poleW,0);
 poleGrad.addColorStop(0,'#59666b');poleGrad.addColorStop(.45,'#d6d9d7');poleGrad.addColorStop(1,'#68777b');
 ctx.fillStyle=poleGrad;ctx.fillRect(signX-poleW/2,signY+plateH*.42,poleW,groundY-signY-plateH*.42);
 ctx.fillStyle='#e4e7e5';ctx.beginPath();ctx.ellipse(signX,signY+plateH*.42,poleW*.72,poleW*.42,0,0,Math.PI*2);ctx.fill();
 // Blue enamel plate with white double border, slightly raised metal edge.
 const x=signX+(side<0?plateW*.05:-plateW*.95),y=signY;
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(x+3,y+3,plateW,plateH);
 ctx.fillStyle='#0d376e';ctx.fillRect(x,y,plateW,plateH);
 ctx.strokeStyle='#dce9f4';ctx.lineWidth=Math.max(1,fs*.12);ctx.strokeRect(x+2,y+2,plateW-4,plateH-4);
 ctx.strokeStyle='#8fb4d7';ctx.lineWidth=Math.max(.6,fs*.055);ctx.strokeRect(x+5,y+5,plateW-10,plateH-10);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';
 ctx.font='700 '+Math.max(5,fs*.58)+'px Arial, "Segoe UI", sans-serif';
 ctx.fillText('ĐƯỜNG',x+plateW/2,y+plateH*.32,plateW-10);
 ctx.font='900 '+fs+'px Arial, "Segoe UI", sans-serif';
 ctx.fillText(name,x+plateW/2,y+plateH*.70,plateW-12);
 // Tiny mounting brackets and rivets.
 ctx.fillStyle='#c4cdcf';ctx.fillRect(signX-poleW*.9,signY+plateH*.38,poleW*1.8,Math.max(2,fs*.13));
 ctx.fillStyle='#f5f4e9';for(const rx of [x+5,x+plateW-5]){ctx.beginPath();ctx.arc(rx,y+plateH/2,Math.max(1,fs*.09),0,Math.PI*2);ctx.fill()}
 ctx.restore();
};
window.sgSky=(u,tn)=>{const k=window.SG.k,hy=178,o=-(u*40%1)*0,f=(c,x,y,w,h)=>{ctx.fillStyle=tn(c);ctx.fillRect(x,y,w,h)},tri=(c,a,b,d,e,g,i)=>{ctx.fillStyle=tn(c);ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(d,e);ctx.lineTo(g,i);ctx.closePath();ctx.fill()};
if(k==='q1'){f('#7f95ad',596,hy-86,16,86);tri('#7f95ad',596,hy-86,612,hy-86,612,hy-104);f('#6f86a0',640,hy-52,12,52);f('#a8a28f',212,hy-46,12,46);f('#a8a28f',236,hy-46,12,46);tri('#a8a28f',212,hy-46,224,hy-46,218,hy-66);tri('#a8a28f',236,hy-46,248,hy-46,242,hy-66);f('#a8a28f',224,hy-30,12,30)}
else if(k==='q3'){f('#c9a0a8',560,hy-52,14,52);f('#c9a0a8',590,hy-52,14,52);f('#c9a0a8',574,hy-40,16,40);tri('#c9a0a8',560,hy-52,574,hy-52,567,hy-86);tri('#c9a0a8',590,hy-52,604,hy-52,597,hy-86);tri('#c9a0a8',574,hy-40,590,hy-40,582,hy-66)}
else{[[250,1],[610,.8]].forEach(a=>{const x=a[0],z=a[1];for(let i=0;i<3;i++){const w=(54-i*12)*z,y=hy-i*20*z;f('#8a3d33',x-w/2,y-16*z,w,16*z);ctx.fillStyle=tn('#a8453a');ctx.beginPath();ctx.moveTo(x-w/2-8*z,y-14*z);ctx.quadraticCurveTo(x,y-26*z,x+w/2+8*z,y-14*z);ctx.lineTo(x+w/2,y-16*z);ctx.lineTo(x-w/2,y-16*z);ctx.closePath();ctx.fill()}})}};
// Saigon speciality collectibles are the only active pickup types.
// ITEM starts empty; only the four local speciality keys are registered below.
Object.assign(ITEM,{
 banhMi:{pts:10,col:'#d99a43',txt:'+10 🥖 Bánh mì'},
 banhTet:{pts:25,stam:10,col:'#4b9148',txt:'+25 🎋 Bánh tét · +10 stamina'},
 suaDa:{pts:50,stam:30,col:'#8a5735',txt:'+50 ☕ Cà phê sữa đá · +30 stamina'},
 nonLa:{pts:100,col:'#e8cf83',txt:'+100 👒 Nón lá'}
});
function resetSaigonCollectibles(){stats.banhMi=0;stats.banhTet=0;stats.suaDa=0;stats.nonLa=0}
const saigonResetScore=resetScore;
resetScore=function(){saigonResetScore();resetSaigonCollectibles()};
spawnItems=function(){
 const lane=Math.floor(Math.random()*3),r=Math.random(),seed=Math.random()*6;
 const type=r<.12?'nonLa':r<.30?'suaDa':r<.56?'banhTet':'banhMi';
 const count=type==='banhMi'?2+Math.floor(Math.random()*2):1;
 for(let i=0;i<count;i++)items.push({lane,y:250-i*46,type,seed:seed+i*.5});
};
collectItem=function(it){
 const d=ITEM[it.type];if(!d||it.got)return;it.got=true;stats[it.type]=(stats[it.type]||0)+1;stats.collect+=d.pts;
 if(d.stam)stamina=Math.min(100,stamina+d.stam);addPopup(d.txt,d.col);
 if(it.type==='banhMi')beep(587,.09);
 else if(it.type==='banhTet')[523,659,784].forEach((f,i)=>setTimeout(()=>beep(f,.11),i*65));
 else if(it.type==='suaDa')[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.12),i*70));
 else [784,988,1175,1568].forEach((f,i)=>setTimeout(()=>beep(f,.11),i*55));
};
const SGI={
 banhMi:(X,Y,s,tt,sd)=>{ // golden Vietnamese baguette
  ctx.save();ctx.translate(X,Y);ctx.rotate(-.18+Math.sin(tt*2+sd)*.05);ctx.fillStyle='#d99a43';ctx.strokeStyle='#80501f';ctx.lineWidth=Math.max(1,s*.07);ctx.beginPath();ctx.moveTo(-s*.95,0);ctx.quadraticCurveTo(-s*.82,-s*.55,-s*.48,-s*.48);ctx.lineTo(s*.62,-s*.4);ctx.quadraticCurveTo(s*1.03,-s*.2,s*.98,s*.12);ctx.quadraticCurveTo(s*.85,s*.52,s*.42,s*.48);ctx.lineTo(-s*.62,s*.42);ctx.quadraticCurveTo(-s*1.03,s*.3,-s*.95,0);ctx.fill();ctx.stroke();ctx.strokeStyle='#f8d58a';ctx.lineWidth=Math.max(1.2,s*.09);for(let k=-.48;k<=.48;k+=.48){ctx.beginPath();ctx.moveTo(k*s,-s*.34);ctx.lineTo((k+.18)*s,s*.26);ctx.stroke()}ctx.restore();
 },
 banhTet:(X,Y,s,tt,sd)=>{ // banana-leaf wrapped bánh tét
  ctx.save();ctx.translate(X,Y);ctx.rotate(.25+Math.sin(tt*2+sd)*.04);ctx.fillStyle='#397a3e';ctx.strokeStyle='#174c2a';ctx.lineWidth=Math.max(1,s*.07);ctx.beginPath();ctx.roundRect(-s*.8,-s*.38,s*1.6,s*.76,s*.2);ctx.fill();ctx.stroke();ctx.fillStyle='#6eaa55';ctx.fillRect(-s*.55,-s*.32,s*.12,s*.64);ctx.fillRect(s*.36,-s*.32,s*.12,s*.64);ctx.strokeStyle='#e8d9a2';ctx.lineWidth=Math.max(1.5,s*.08);ctx.beginPath();ctx.moveTo(-s*.25,-s*.38);ctx.lineTo(-s*.25,s*.38);ctx.moveTo(s*.12,-s*.38);ctx.lineTo(s*.12,s*.38);ctx.stroke();ctx.fillStyle='#b9d88b';ctx.beginPath();ctx.ellipse(-s*.8,0,s*.12,s*.34,0,0,Math.PI*2);ctx.ellipse(s*.8,0,s*.12,s*.34,0,0,Math.PI*2);ctx.fill();ctx.restore();
 },
 suaDa:(X,Y,s,tt)=>{ // iced milk coffee in a glass
  ctx.save();ctx.fillStyle='rgba(255,255,255,.38)';ctx.strokeStyle='#fff7e8';ctx.lineWidth=Math.max(1.5,s*.08);ctx.beginPath();ctx.moveTo(X-s*.48,Y-s*.52);ctx.lineTo(X-s*.34,Y+s*.5);ctx.lineTo(X+s*.34,Y+s*.5);ctx.lineTo(X+s*.48,Y-s*.52);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#6b3d25';ctx.beginPath();ctx.moveTo(X-s*.39,Y-s*.12);ctx.lineTo(X-s*.31,Y+s*.43);ctx.lineTo(X+s*.31,Y+s*.43);ctx.lineTo(X+s*.39,Y-s*.12);ctx.closePath();ctx.fill();ctx.fillStyle='#e9d6ad';ctx.fillRect(X-s*.34,Y+s*.05,s*.68,s*.13);ctx.fillStyle='#f5eee0';for(const [dx,dy] of [[-.16,-.05],[.12,.08],[.02,-.2]]){ctx.save();ctx.translate(X+dx*s,Y+dy*s);ctx.rotate(.4);ctx.fillRect(-s*.12,-s*.09,s*.24,s*.18);ctx.restore()}ctx.strokeStyle='#e34d3c';ctx.lineWidth=Math.max(1.5,s*.08);ctx.beginPath();ctx.moveTo(X+s*.12,Y-s*.35);ctx.lineTo(X+s*.35,Y-s*.95);ctx.stroke();ctx.restore();
 },
 nonLa:(X,Y,s)=>{ // conical palm-leaf hat
  ctx.save();ctx.fillStyle='#e8cf83';ctx.strokeStyle='#92723a';ctx.lineWidth=Math.max(1.2,s*.07);ctx.beginPath();ctx.moveTo(X,Y-s*.82);ctx.quadraticCurveTo(X+s*.12,Y-s*.22,X+s*.95,Y+s*.28);ctx.quadraticCurveTo(X,Y+s*.58,X-s*.95,Y+s*.28);ctx.quadraticCurveTo(X-s*.12,Y-s*.22,X,Y-s*.82);ctx.fill();ctx.stroke();ctx.strokeStyle='#b28b4c';ctx.lineWidth=Math.max(1,s*.045);for(let k=-.6;k<=.6;k+=.3){ctx.beginPath();ctx.moveTo(X,Y-s*.78);ctx.lineTo(X+k*s,Y+s*.25);ctx.stroke()}ctx.strokeStyle='#fff0bd';ctx.lineWidth=Math.max(1.5,s*.08);ctx.beginPath();ctx.ellipse(X,Y+s*.28,s*.95,s*.22,0,0,Math.PI*2);ctx.stroke();ctx.restore();
 }
};
drawItems=function(dt){const tt=performance.now()/1000;for(const it of items){if(it.got||it.y<=250)continue;const z=Math.min(1,(it.y-250)/340),q=proj((it.lane-1)*.66,z),s=5+z*28,bob=Math.sin(tt*4+it.seed)*s*.12,X=q.x;ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(X,q.y,s*.7,s*.2,0,0,Math.PI*2);ctx.fill();glowAt(X,q.y-s*1.3+bob,s*1.6,ITEM[it.type].col);SGI[it.type](X,q.y-s*1.3+bob,s,tt,it.seed)}};
// Prominent blue enamel street plates, sized for readability at normal gameplay scale.
window.sgStreet=(side,a,z)=>{const q=proj(side*a,z),sc=q.scale;if(sc<28)return;const d=(stats.dist||0)+Math.max(0,.85-z)*14;let nm=hood.streets[0][1];hood.streets.forEach(r=>{if(d>=r[0])nm=r[1]});nm=nm.toLocaleUpperCase('vi-VN');const fs=Math.min(27,Math.max(10,sc*.105));ctx.save();ctx.font='900 '+fs+'px system-ui,sans-serif';const w=Math.max(112,Math.min(300,ctx.measureText(nm).width+fs*2)),h=fs*2.5,y=q.y-1.12*sc-h*.5;ctx.strokeStyle='#626b70';ctx.lineWidth=Math.max(2,sc*.035);ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(q.x,y+h*.55);ctx.stroke();ctx.fillStyle='#124b9a';ctx.strokeStyle='#f7f2df';ctx.lineWidth=Math.max(1.5,fs*.09);ctx.beginPath();ctx.roundRect(q.x-w/2,y-h/2,w,h,Math.max(3,fs*.16));ctx.fill();ctx.stroke();ctx.strokeStyle='#d7e5f6';ctx.lineWidth=Math.max(1,fs*.035);ctx.strokeRect(q.x-w/2+fs*.15,y-h/2+fs*.13,w-fs*.3,h-fs*.26);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+fs+'px system-ui,sans-serif';ctx.fillText(nm,q.x,y-fs*.32,w-fs*.5);ctx.font='800 '+Math.max(8,fs*.55)+'px system-ui,sans-serif';ctx.fillText(hood.name.split(' · ')[0].toLocaleUpperCase('vi-VN'),q.x,y+fs*.55,w-fs*.5);ctx.restore()};

const DV=(p)=>({k:'vendor',p});Object.assign(STY.q1,{deco:[DV(.12)]});Object.assign(STY.q2,{deco:[DV(.05)]});Object.assign(STY.q3,{deco:[DV(.12)]});Object.assign(STY.q4,{deco:[DV(.12)]});Object.assign(STY.q7,{deco:[DV(.04)]});Object.assign(STY.q11,{deco:[DV(.1)]});Object.assign(STY.q12,{deco:[DV(.12)]});
Object.assign(STY.cholon,{deco:[{k:'lantern',p:.34},{k:'lstring',p:.14},DV(.1)]});Object.assign(STY.q6,{deco:[{k:'lantern',p:.24},{k:'lstring',p:.1},DV(.1)]});Object.assign(STY.q10,{deco:[{k:'flowers',p:.3},DV(.1)]});
window.sgDeco=(add,s,si,m,zc,L)=>{const Ds=[].concat((window.SG&&window.SG.deco)||[]);Ds.forEach((D,ix)=>{if(D.k==='lstring'&&s!==1)return;if(R(m,90+si*5+ix*17)>D.p)return;const z=zc+L*(.15+R(m,95+si+ix)*.7);add(1,z,()=>decoDraw(D.k,s,z,m,si),s,D.k==='vendor'?1.26:1.19)})};
const decoDraw=(kind,s,z,m,si)=>{const q=proj(s*1.19,z),sc=q.scale;if(sc<22)return;const t=performance.now()/1000;
if(kind==='lantern'){const top=q.y-1.35*sc,ax=q.x-s*.52*sc,n=2+Math.floor(R(m,97+si)*3);ctx.strokeStyle='#4b2e22';ctx.lineWidth=Math.max(1.5,sc*.022);ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(q.x,top);ctx.lineTo(ax,top-sc*.04);ctx.stroke();
for(let i=0;i<n;i++){const f=(i+1)/(n+.4),x=q.x+(ax-q.x)*f+Math.sin(t*1.6+m+i)*sc*.012,len=sc*(.14+R(m,98+i)*.14),y=top+len,rx=sc*.1,ry=sc*.13;ctx.strokeStyle='#6b4a2a';ctx.lineWidth=Math.max(1,sc*.008);ctx.beginPath();ctx.moveTo(x,top-sc*.03);ctx.lineTo(x,y-ry);ctx.stroke();
if(pal===4){const g=ctx.createRadialGradient(x,y,0,x,y,sc*.24);g.addColorStop(0,'#ff6a3dcc');g.addColorStop(1,'#ff6a3d00');ctx.fillStyle=g;ctx.fillRect(x-sc*.24,y-sc*.24,sc*.48,sc*.48)}
ctx.fillStyle='#d12f2f';ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fill();ctx.strokeStyle='#8f1d1d';ctx.lineWidth=Math.max(1,sc*.008);for(const k of[-.5,0,.5]){ctx.beginPath();ctx.ellipse(x,y,rx*Math.abs(k||.01)*1.9,ry,0,0,7);ctx.stroke()}
ctx.fillStyle='#f0b429';ctx.fillRect(x-rx*.55,y-ry-sc*.012,rx*1.1,sc*.022);ctx.fillRect(x-rx*.55,y+ry-sc*.01,rx*1.1,sc*.022);ctx.strokeStyle='#f0b429';ctx.lineWidth=Math.max(1,sc*.01);ctx.beginPath();ctx.moveTo(x,y+ry+sc*.01);ctx.lineTo(x+Math.sin(t*2+i)*sc*.008,y+ry+sc*.07);ctx.stroke()}}
else if(kind==='vendor'){const u=sc/125,x=q.x,y=q.y;ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(x,y,26*u,4*u,0,0,7);ctx.fill();ctx.fillStyle='#d9342b';ctx.fillRect(x-5*u,y-8*u,10*u,8*u);ctx.fillStyle='#2a3f66';ctx.beginPath();ctx.ellipse(x,y-20*u,9*u,12*u,0,0,7);ctx.fill();ctx.strokeStyle='#6b4a2a';ctx.lineWidth=Math.max(1,1.6*u);ctx.beginPath();ctx.moveTo(x-30*u,y-33*u);ctx.lineTo(x+30*u,y-33*u);ctx.stroke();ctx.lineWidth=Math.max(1,.8*u);for(const d of[-1,1]){const bx=x+d*26*u;ctx.beginPath();ctx.moveTo(bx,y-33*u);ctx.lineTo(bx-6*u,y-10*u);ctx.moveTo(bx,y-33*u);ctx.lineTo(bx+6*u,y-10*u);ctx.stroke();ctx.fillStyle=d<0?'#e37a4a':'#e8a0a0';ctx.beginPath();ctx.ellipse(bx,y-9*u,12*u,5*u,0,0,7);ctx.fill();for(let k2=0;k2<4;k2++){ctx.fillStyle=['#ffd23f','#7cc65a','#ff8a3d','#ffd23f'][k2];ctx.beginPath();ctx.arc(bx-6*u+k2*4*u,y-13*u,2.6*u,0,7);ctx.fill()}ctx.fillStyle='#ffffffcc';ctx.beginPath();ctx.ellipse(bx+d*4*u,y-38*u,5*u,6*u,0,0,7);ctx.fill()}
ctx.fillStyle='#c98b63';ctx.beginPath();ctx.arc(x,y-35*u,5*u,0,7);ctx.fill();ctx.fillStyle='#f3e3a8';ctx.fillRect(x-4*u,y-35*u,8*u,5*u);ctx.fillStyle='#e0a040';for(let k2=0;k2<3;k2++){ctx.beginPath();ctx.arc(x-2.4*u+k2*2.4*u,y-32.6*u,.7*u,0,7);ctx.fill()}
ctx.fillStyle='#ead8a0';ctx.strokeStyle='#b99a58';ctx.lineWidth=Math.max(1,.7*u);ctx.beginPath();ctx.moveTo(x-14*u,y-36*u);ctx.lineTo(x,y-52*u);ctx.lineTo(x+14*u,y-36*u);ctx.closePath();ctx.fill();ctx.stroke()}
else if(kind==='lstring'){const a=proj(-1.19,z),b=proj(1.19,z),k0=a.scale,y1=a.y-1.55*k0,y2=b.y-1.55*k0,n=7,sg=f=>Math.sin(f*Math.PI)*k0*.14;ctx.strokeStyle='#4b2e22';ctx.lineWidth=Math.max(1,k0*.008);ctx.beginPath();for(let i=0;i<=24;i++){const f=i/24;const X=a.x+(b.x-a.x)*f,Y=y1+(y2-y1)*f+sg(f);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)}ctx.stroke();
for(let i=1;i<n;i++){const f=i/n,X=a.x+(b.x-a.x)*f+Math.sin(t*1.4+i+m)*k0*.008,Y=y1+(y2-y1)*f+sg(f)+k0*.07,rx=k0*.05,ry=k0*.065;if(pal===4){const g=ctx.createRadialGradient(X,Y,0,X,Y,k0*.2);g.addColorStop(0,'#ff6a3daa');g.addColorStop(1,'#ff6a3d00');ctx.fillStyle=g;ctx.fillRect(X-k0*.2,Y-k0*.2,k0*.4,k0*.4)}ctx.fillStyle='#d12f2f';ctx.beginPath();ctx.ellipse(X,Y,rx,ry,0,0,7);ctx.fill();ctx.fillStyle='#f0b429';ctx.fillRect(X-rx*.5,Y-ry-k0*.01,rx,k0*.018);ctx.fillRect(X-rx*.5,Y+ry-k0*.008,rx,k0*.018);ctx.strokeStyle='#f0b429';ctx.lineWidth=Math.max(1,k0*.008);ctx.beginPath();ctx.moveTo(X,Y+ry);ctx.lineTo(X,Y+ry+k0*.05);ctx.stroke()}}
else if(kind==='flowers'){const cols=['#ff6fa5','#ffd23f','#ff8a3d','#fff3f3','#c77dff'];for(let i=0;i<3;i++){const x=q.x-s*i*.13*sc,w=sc*.1,h=sc*.09;ctx.fillStyle='#3d6f8a';ctx.fillRect(x-w/2,q.y-h,w,h);ctx.fillStyle='#4b9a52';ctx.fillRect(x-w*.4,q.y-h-sc*.05,w*.8,sc*.05);for(let k=0;k<5;k++){ctx.fillStyle=cols[Math.floor(R(m,70+i*5+k)*5)];ctx.beginPath();ctx.arc(x+(k-2)*w*.18,q.y-h-sc*.07-R(m,80+k+i)*sc*.05,sc*.034,0,7);ctx.fill()}}}};
const _sky=window.sgSky;
window.sgSky=(u,tn)=>{const k=window.SG.k,hy=178,f=(c,x,y,w,h)=>{ctx.fillStyle=tn(c);ctx.fillRect(x,y,w,h)};
if(k==='q2'){f('#7f95ad',590,hy-112,12,112);f('#7f95ad',594,hy-124,4,12);f('#8aa0b8',626,hy-72,14,72);f('#6f86a0',556,hy-58,12,58);f('#a8b8c8',660,hy-44,16,44)}
else if(k==='q4'){for(const x0 of[230,360]){f('#5b6b78',x0,hy-60,4,60);f('#5b6b78',x0+40,hy-60,4,60);f('#5b6b78',x0-20,hy-64,110,5);f('#5b6b78',x0+44,hy-64,70,3)}f('#c75b39',470,hy-14,22,14);f('#3f7fbf',494,hy-14,22,14);f('#e8b64c',482,hy-28,22,14)}
else if(k==='q6'){f('#9a6f4a',580,hy-70,14,70);f('#a8453a',576,hy-78,22,8);ctx.fillStyle=tn('#a8453a');ctx.beginPath();ctx.moveTo(574,hy-78);ctx.lineTo(587,hy-96);ctx.lineTo(600,hy-78);ctx.fill();_sky(u,tn);return}
else if(k==='q7'){const b=[[540,90],[566,60],[592,110],[618,74],[644,50]];b.forEach((a,i)=>f(i%2?'#9db8d4':'#86a6c6',a[0],hy-a[1],20,a[1]));ctx.strokeStyle=tn('#e8e4d0');ctx.lineWidth=4;ctx.beginPath();ctx.arc(250,hy+10,70,Math.PI*1.1,Math.PI*1.9);ctx.stroke()}
else if(k==='q10'){f('#a8a28f',560,hy-60,18,60);f('#c9b79a',584,hy-44,18,44);f('#a8a28f',608,hy-70,18,70);f('#c9b79a',632,hy-38,18,38)}
else if(k==='q11'){ctx.strokeStyle=tn('#6f86a0');ctx.lineWidth=3;ctx.beginPath();ctx.arc(300,hy-54,48,0,7);ctx.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(300,hy-54);ctx.lineTo(300+Math.cos(a)*48,hy-54+Math.sin(a)*48);ctx.stroke()}f('#6f86a0',296,hy-54,8,54)}
else if(k==='q12'){[[540,26],[566,34],[596,22],[626,40],[656,28]].forEach(a=>f('#b5b0a2',a[0],hy-a[1],22,a[1]));f('#9a9488',700,hy-52,8,52)}
else _sky(u,tn)};
renderWall();
})();

/* Oncoming traffic */
/* Oncoming traffic: motorbikes, cars and buses that must be steered around (they cannot be jumped).
   Vehicles are normal entries in the game's `obstacles` array with veh/dv fields (see small patches in pedal-panic.js). */
(()=>{
const T={moto:{dv:80,cols:['#f4f4f2','#2a2d30','#d9d9d4','#c44a3a']},car:{dv:50,cols:['#d3322b','#2f8fd9','#f0b030','#46a86b']},bus:{dv:25,cols:['#f2c200','#e8573f']}};
let nextT=0,lastHorn=0;
const horn=k=>{const n=performance.now();if(n-lastHorn<350)return;lastHorn=n;if(k==='moto'){beep(880,.08);setTimeout(()=>beep(880,.1),130)}else if(k==='car'){beep(420,.2);setTimeout(()=>beep(525,.2),40)}else beep(196,.55)};
const _st=start;start=function(){_st();window.sgProg=0;nextT=0;if(state==='play')showActionToast(pal===2?'Rain! Slippery roads, slower steering. Watch the traffic':'Watch out: traffic ahead! Steer around vehicles')};
const PICK=a=>a[Math.floor(Math.random()*a.length)],TT={moto:{dv:80,cols:['#f4f4f2','#2a2d30','#d9d9d4','#c44a3a']},speeder:{veh:'moto',dv:170,cols:['#2a2d30','#c44a3a']},car:{dv:50,cols:['#d3322b','#2f8fd9','#f0b030','#46a86b']},taxi:{dv:55,cols:['#f4f4ee']},bus:{dv:25,tol:.36,cols:['#4fb53a']},truck:{dv:15,tol:.5,cols:['#3f7fbf','#c75b39','#4a8f6a']}};
const mk=(kind,lane,y,x)=>{const d=TT[kind],p=window.sgProg||0;obstacles.push(Object.assign({lane,y,icon:'',veh:d.veh||kind,sub:kind,tol:d.tol,col:PICK(d.cols),dv:d.dv+Math.random()*20+p*40,seed:Math.random()*9,hit:false},x||{}))};
const spawnVeh=p=>{const busy=new Set(obstacles.filter(o=>o.veh&&!o.hit&&o.y<390).map(o=>Math.round(o.lf!=null?o.lf:o.lane))),free=[0,1,2].filter(l=>!busy.has(l));if(busy.size>=2||!free.length)return;const r=Math.random(),lane=PICK(free);
let k;if(p<.5)k=r<.45?'moto':r<.7?'car':r<.82?(p>.15?'taxi':'car'):'bus';else k=r<.2?'moto':r<.32?'speeder':r<.45?'car':r<.53?'taxi':r<.65?'bus':r<.8?'truck':r<.92?'convoy':'pack';
if(k==='convoy'){for(let i=0;i<3;i++)mk('moto',lane,250-i*70)}
else if(k==='pack'){if(busy.size||free.length<2)return;const two=free.slice(0,2);mk('moto',two[0],250);mk('moto',two[1],232)}
else if(k==='moto'&&p>=.5&&Math.random()<.5){const want=Math.round(lanePos),tl=lane===want?(lane===1?(Math.random()<.5?0:2):1):lane+Math.sign(want-lane);mk('moto',lane,250,{weave:true,lf:lane,tl})}
else mk(k,lane,250)};
let phase2=0;
setInterval(()=>{if(state!=='play'){nextT=0;phase2=0;return}const now=performance.now()/1000,p=window.sgProg||0;if(!nextT)nextT=now+2;
if(p>=.5&&!phase2){phase2=1;beep(420,.2);setTimeout(()=>beep(525,.2),150);setTimeout(()=>beep(880,.12),300)}
if(now>=nextT){spawnVeh(p);nextT=now+Math.max(.9,(2.7-1.2*p)*(p>.5?.7:1)*(p>.8?.8:1))*(.75+Math.random()*.5)}
const cy=250+riderDepth*340;for(const o of obstacles){if(!o.veh||o.hit)continue;if(o.weave&&o.y>340&&o.lf!==o.tl){const d=o.tl-o.lf;o.lf+=Math.sign(d)*Math.min(Math.abs(d),.1)}
if(!o.near&&o.y>cy+30){o.near=1;if(Math.abs(((o.lf!=null?o.lf:o.lane)-lanePos)*.66)<.9){stats.collect+=15;addPopup('Close call! +15','#ff9e5e')}}}},60);
const rr=(x,y,w,h,r,f)=>{ctx.fillStyle=f;ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h);ctx.fill()},ci=(x,y,r,f)=>{ctx.fillStyle=f;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()},ln=(a,b,c,d,col,w)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()},pg=(pts,f)=>{ctx.fillStyle=f;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill()};
window.sgVehDraw=(o,q,s,z)=>{const u=q.scale/100,x=q.x+Math.sin(performance.now()/300+o.seed)*u*.8,y=q.y,k=o.veh,c=o.col;if(!o.honked&&z>.3){o.honked=1;horn(k)}
ctx.save();ctx.lineCap='round';ctx.fillStyle='#0004';ctx.beginPath();ctx.ellipse(x,y,(k==='bus'?32:k==='car'?26:10)*u,4*u,0,0,7);ctx.fill();
if(k==='car'){rr(x-27*u,y-13*u,6*u,13*u,2*u,'#1c1f22');rr(x+21*u,y-13*u,6*u,13*u,2*u,'#1c1f22');rr(x-24*u,y-26*u,48*u,18*u,5*u,c);pg([[x-23*u,y-26*u],[x+23*u,y-26*u],[x+18*u,y-33*u],[x-18*u,y-33*u]],c);pg([[x-23*u,y-26*u],[x+23*u,y-26*u],[x+18*u,y-33*u],[x-18*u,y-33*u]],'#ffffff30');
pg([[x-17*u,y-33*u],[x+17*u,y-33*u],[x+14*u,y-47*u],[x-14*u,y-47*u]],'#9fc3d6');pg([[x-14*u,y-34*u],[x-3*u,y-34*u],[x+2*u,y-46*u],[x-11*u,y-46*u]],'#ffffff55');ci(x+7*u,y-40*u,4*u,'#c98b63');rr(x-16*u,y-51*u,32*u,5*u,2*u,c);
rr(x-26*u,y-14*u,52*u,4*u,2*u,'#d7dde2');for(const d of[-16,16]){ci(x+d*u,y-21*u,4.8*u,'#d7dde2');ci(x+d*u,y-21*u,3.4*u,'#fff3c0')}rr(x-9*u,y-23*u,18*u,9*u,1.5*u,'#2a2d30');for(let i=0;i<3;i++)ln(x-8*u,y-21.5*u+i*2.6*u,x+8*u,y-21.5*u+i*2.6*u,'#cfd6dc',.8*u);ci(x-26*u,y-34*u,2.2*u,'#d7dde2');ci(x+26*u,y-34*u,2.2*u,'#d7dde2')}
else if(k==='bus'){rr(x-31*u,y-14*u,7*u,14*u,2*u,'#1c1f22');rr(x+24*u,y-14*u,7*u,14*u,2*u,'#1c1f22');rr(x-30*u,y-54*u,60*u,42*u,5*u,'#4fb53a');rr(x-30*u,y-26*u,60*u,14*u,3*u,'#2f8f2a');rr(x-30*u,y-28*u,60*u,3*u,0,'#ffffff');rr(x-30*u,y-57*u,60*u,6*u,4*u,'#3d9c30');
rr(x-25*u,y-55*u,50*u,8*u,2*u,'#10241a');ctx.fillStyle='#ff5a3c';ctx.font='900 '+(6.5*u)+'px sans-serif';ctx.textAlign='left';ctx.fillText('149',x-22*u,y-48.5*u);ctx.fillStyle='#6fe08a';ctx.font='800 '+(4.6*u)+'px sans-serif';ctx.fillText('BẾN THÀNH',x-7*u,y-48.6*u);
rr(x-26*u,y-46*u,52*u,21*u,4*u,'#2f3d44');rr(x-24*u,y-44*u,48*u,17*u,3*u,'#8fb0bf');pg([[x-22*u,y-44*u],[x-8*u,y-44*u],[x-14*u,y-27*u],[x-22*u,y-27*u]],'#ffffff30');ci(x+11*u,y-36*u,3.8*u,'#c98b63');rr(x+7*u,y-33*u,8*u,6*u,2*u,'#3f6fb5');ln(x-20*u,y-27*u,x+1*u,y-44*u,'#1c1f22',1.1*u);ln(x+22*u,y-27*u,x+2*u,y-44*u,'#1c1f22',1.1*u);ci(x-20*u,y-39*u,2.6*u,'#e86a8a');
rr(x-14*u,y-23*u,28*u,9*u,2*u,'#d8dcdf');for(let i=0;i<3;i++)ln(x-13*u,y-21.5*u+i*2.6*u,x+13*u,y-21.5*u+i*2.6*u,'#8a9096',.8*u);ci(x,y-18.5*u,3*u,'#aab4bc');rr(x-29*u,y-22*u,11*u,8*u,3*u,'#f6f6e8');rr(x+18*u,y-22*u,11*u,8*u,3*u,'#f6f6e8');ci(x-24*u,y-12.5*u,1.6*u,'#ff9a1f');ci(x+24*u,y-12.5*u,1.6*u,'#ff9a1f');rr(x-8*u,y-13*u,16*u,5.5*u,1*u,'#ffffff');rr(x-30*u,y-11*u,60*u,3.5*u,2*u,'#cfd6dc')}
else{const jk=['#f1c8dc','#ffffff','#7aa6d8','#f0e6c8'][Math.floor(o.seed)%4],mk=['#f6dfe9','#ffffff','#f0c8c8','#cfe3ff'][Math.floor(o.seed*2)%4],hm=['#6ecb4a','#2a2d30','#ffffff','#9fd3ff'][Math.floor(o.seed*3)%4];
rr(x-2.5*u,y-13*u,5*u,13*u,2*u,'#1c1f22');rr(x-5.5*u,y-18*u,11*u,6*u,3*u,c);rr(x-8*u,y-23*u,16*u,11*u,4*u,c);rr(x-9*u,y-33*u,18*u,15*u,6*u,c);rr(x-9*u,y-33*u,18*u,15*u,6*u,'#ffffff18');ctx.fillStyle='#fff6c8';ctx.beginPath();ctx.ellipse(x,y-26*u,4.2*u,3.4*u,0,0,7);ctx.fill();ctx.strokeStyle='#9aa0a6';ctx.lineWidth=1.1*u;ctx.stroke();ci(x-8*u,y-30*u,1.5*u,'#ff9a1f');ci(x+8*u,y-30*u,1.5*u,'#ff9a1f');
ln(x-13*u,y-37*u,x+13*u,y-37*u,'#2a2d30',2*u);for(const d of[-1,1]){ln(x+d*13*u,y-37*u,x+d*14*u,y-44*u,'#2a2d30',1*u);ctx.fillStyle='#2a2d30';ctx.beginPath();ctx.ellipse(x+d*14*u,y-46*u,3.2*u,2.4*u,0,0,7);ctx.fill();ln(x+d*6*u,y-52*u,x+d*13*u,y-38*u,jk,3.2*u);ci(x+d*13*u,y-37.5*u,2*u,'#ffffff')}
rr(x-7*u,y-57*u,14*u,19*u,5*u,jk);for(let k2=0;k2<5;k2++)ci(x-4*u+k2*2*u,y-52*u+(k2%2)*5*u,.9*u,k2%2?'#e86a9a':'#ffd23f');ci(x,y-61*u,4.6*u,'#c98b63');rr(x-4.6*u,y-60*u,9.2*u,5.4*u,2*u,mk);for(let k2=0;k2<4;k2++)ci(x-3*u+k2*2*u,y-58*u+(k2%2)*2*u,.5*u,'#c46a8a');rr(x-4.8*u,y-63.2*u,9.6*u,2.2*u,1*u,'#1c1f22');ctx.fillStyle=hm;ctx.beginPath();ctx.arc(x,y-62*u,5.6*u,Math.PI,0);ctx.fill()}
if(z<.3){const a=.6+.4*Math.sin(performance.now()/120),y0=y-Math.max(26,q.scale*.62);ctx.globalAlpha=a;pg([[q.x,y0-9],[q.x+8,y0+5],[q.x-8,y0+5]],'#e5392e');ctx.fillStyle='#fff';ctx.font='900 9px sans-serif';ctx.textAlign='center';ctx.fillText('!',q.x,y0+4)}
ctx.restore()};
})();

{const old=window.sgVehDraw,rr=(x,y,w,h,r,f)=>{ctx.fillStyle=f;ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h);ctx.fill()};
window.sgVehDraw=(o,q,s,z)=>{const u=q.scale/100,x=q.x,y=q.y;
if(o.veh==='truck'){if(!o.honked&&z>.3){o.honked=1;beep(150,.6)}ctx.save();ctx.fillStyle='#0004';ctx.beginPath();ctx.ellipse(x,y,38*u,4*u,0,0,7);ctx.fill();rr(x-36*u,y-15*u,8*u,15*u,2*u,'#1c1f22');rr(x+28*u,y-15*u,8*u,15*u,2*u,'#1c1f22');rr(x-34*u,y-84*u,68*u,26*u,3*u,'#e8e4d8');rr(x-34*u,y-72*u,68*u,3*u,0,o.col);rr(x-32*u,y-60*u,64*u,46*u,6*u,o.col);rr(x-32*u,y-62*u,64*u,6*u,3*u,'#ffffff30');rr(x-26*u,y-57*u,52*u,22*u,4*u,'#2b3a44');rr(x-24*u,y-55*u,48*u,17*u,3*u,'#7f9fb3');rr(x-16*u,y-31*u,32*u,16*u,2*u,'#2a2d30');ctx.strokeStyle='#cfd6dc';ctx.lineWidth=1*u;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(x-15*u,y-28*u+i*4.5*u);ctx.lineTo(x+15*u,y-28*u+i*4.5*u);ctx.stroke()}rr(x-30*u,y-29*u,10*u,8*u,2*u,'#fff3c0');rr(x+20*u,y-29*u,10*u,8*u,2*u,'#fff3c0');rr(x-35*u,y-15*u,70*u,5*u,2*u,'#cfd6dc');rr(x-38*u,y-50*u,4*u,9*u,2*u,'#2a2d30');rr(x+34*u,y-50*u,4*u,9*u,2*u,'#2a2d30');
if(z<.3){ctx.globalAlpha=.6+.4*Math.sin(performance.now()/120);ctx.fillStyle='#e5392e';ctx.beginPath();ctx.moveTo(x,y-Math.max(30,q.scale*.9)-9);ctx.lineTo(x+8,y-Math.max(30,q.scale*.9)+5);ctx.lineTo(x-8,y-Math.max(30,q.scale*.9)+5);ctx.fill()}ctx.restore();return}
if(o.sub==='taxi'){const c2=Object.assign({},o,{veh:'car',col:'#f4f4ee'});old(c2,q,s,z);o.honked=c2.honked;ctx.save();rr(x-7*u,y-57*u,14*u,6*u,2*u,'#ffe066');ctx.fillStyle='#14532d';ctx.fillRect(x-24*u,y-24*u,48*u,2.4*u);ctx.restore();return}
old(o,q,s,z);
if(o.weave&&o.tl!==o.lane&&Math.abs(o.lf-o.tl)>.02&&Math.floor(performance.now()/180)%2===0){ctx.save();const sd=Math.sign(o.tl-o.lane);ctx.fillStyle='#ff9a1f';ctx.beginPath();ctx.arc(x+sd*14*u,y-35*u,3*u,0,7);ctx.fill();ctx.restore()}}}

/* Rain mood: falling rain on the game and the page background, ripples, wet-road gloss, lightning, rain sound (palette 'Mưa Sài Gòn'). */
(()=>{
const mk=(id,fixed)=>{const e=document.createElement('canvas');e.id=id;e.setAttribute('aria-hidden','true');e.style.cssText='position:'+(fixed?'fixed;inset:0;width:100vw;height:100vh;z-index:0':'absolute')+';pointer-events:none;display:none';return e};
const g=mk('rainFx'),p=mk('rainBg',true);g.width=W;g.height=H;c.after(g);const cb=document.getElementById('cityBg');cb?cb.after(p):document.body.prepend(p);
const gx=g.getContext('2d'),px=p.getContext('2d'),D=n=>Array.from({length:n},()=>({x:Math.random(),y:Math.random(),l:.4+Math.random()*.6,v:.8+Math.random()*.7})),dg=D(150),dp=D(120),rip=[];let flash=0,nextL=performance.now()+9000,last=0,rn=null,pend=0;
const place=()=>{const r=c.getBoundingClientRect(),s=stage.getBoundingClientRect();Object.assign(g.style,{left:r.left-s.left+'px',top:r.top-s.top+'px',width:r.width+'px',height:r.height+'px'});p.width=Math.ceil(innerWidth*.6);p.height=Math.ceil(innerHeight*.6)};
addEventListener('resize',place);setInterval(place,800);
const drops=(x,w,h,d,dt,alpha,sc)=>{x.strokeStyle='rgba(225,238,255,'+alpha+')';x.lineWidth=sc;x.beginPath();for(const q of d){q.y+=q.v*dt*1.6;q.x-=q.v*dt*.18;if(q.y>1){q.y=-.05;q.x=Math.random()*1.2}if(q.x<0)q.x+=1.1;const X=q.x*w,Y=q.y*h,L=q.l*h*.06;x.moveTo(X,Y);x.lineTo(X-L*.2,Y+L)}x.stroke()};
function frame(ms){requestAnimationFrame(frame);if(ms-last<33)return;const dt=Math.min(.1,(ms-last)/1000);last=ms;const on=pal===2&&!document.hidden;g.style.display=p.style.display=on?'block':'none';if(!on)return;
if(ms>nextL){flash=.34;nextL=ms+9000+Math.random()*12000}flash=Math.max(0,flash-dt*1.3);
gx.clearRect(0,0,W,H);gx.fillStyle='rgba(36,56,86,.2)';gx.fillRect(0,0,W,H);const gr=gx.createLinearGradient(0,250,0,H);gr.addColorStop(0,'rgba(170,200,230,0)');gr.addColorStop(1,'rgba(170,200,230,.2)');gx.fillStyle=gr;gx.fillRect(0,250,W,H-250);
if(Math.random()<.5)rip.push({x:150+Math.random()*520,y:300+Math.random()*230,t:0});for(let i=rip.length-1;i>=0;i--){const r=rip[i];r.t+=dt;if(r.t>.6){rip.splice(i,1);continue}gx.strokeStyle='rgba(235,245,255,'+(.5-r.t*.8)+')';gx.lineWidth=1.2;gx.beginPath();gx.ellipse(r.x,r.y,4+r.t*34,(4+r.t*34)*.3,0,0,7);gx.stroke()}
drops(gx,W,H,dg,dt,.55,1.3);if(flash>0){gx.fillStyle='rgba(255,255,255,'+flash+')';gx.fillRect(0,0,W,H)}
px.clearRect(0,0,p.width,p.height);px.fillStyle='rgba(30,46,72,.28)';px.fillRect(0,0,p.width,p.height);drops(px,p.width,p.height,dp,dt,.45,1);if(flash>0){px.fillStyle='rgba(255,255,255,'+flash*.8+')';px.fillRect(0,0,p.width,p.height)}}
requestAnimationFrame(frame);
setInterval(()=>{const want=pal===2&&!muted&&volume>0&&(state==='play'||state==='test'||state==='menu');if(want&&!rn&&!pend){pend=1;getAudio().then(a=>{pend=0;if(!a||rn)return;const n=a.sampleRate*2,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const s=a.createBufferSource();s.buffer=b;s.loop=true;const hp=a.createBiquadFilter();hp.type='highpass';hp.frequency.value=500;const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;const gn=a.createGain();gn.gain.value=.05*volume;s.connect(hp);hp.connect(lp);lp.connect(gn);gn.connect(a.destination);s.start();rn={s,gn}}).catch(()=>{pend=0})}else if(!want&&rn){try{rn.s.stop()}catch(e){}rn=null}else if(rn)rn.gn.gain.value=.05*volume},600);
})();

/* ===== First-person rider engine: free steering, real-scale street, traffic ===== */
(()=>{
const F=560,CX=W/2,HY0=236,EYE0=1.5,RW=3.6,SW=2.0,KM=2.53,MAXC=5,SL=4.2,RB_R=4.6,RB_O=11,RB_G=16;
const $=id=>document.getElementById(id);
const hxc=new Map,shc=new Map;
const hx=c=>{let v=hxc.get(c);if(v)return v;let s=String(c).replace('#','');if(s.length===3)s=s.split('').map(q=>q+q).join('');v=[parseInt(s.slice(0,2),16)||0,parseInt(s.slice(2,4),16)||0,parseInt(s.slice(4,6),16)||0];hxc.set(c,v);return v};
const LTS=[
{sk:['#5da6de','#cfe6f0'],haze:'#dce8ea',amb:1,fog:170,warm:0,asph:'#4d5055',walk:'#aaa292',gnd:'#8d887b'},
{sk:['#43568c','#ffb272'],haze:'#f0c39b',amb:.93,fog:140,warm:.3,asph:'#4a4a50',walk:'#a69a88',gnd:'#8a8070'},
{sk:['#77858f','#bcc6cb'],haze:'#b4bfc5',amb:.8,fog:80,warm:0,asph:'#393d43',walk:'#8c8f8e',gnd:'#767a78',wet:1},
{sk:['#82a3c9','#f4d6b8'],haze:'#ecd7c6',amb:.92,fog:70,warm:.12,asph:'#4a4c52',walk:'#a59d8e',gnd:'#8a8478'},
{sk:['#04050b','#3b2634'],haze:'#2b2131',amb:.66,fog:160,warm:.3,asph:'#33343a',walk:'#605b54',gnd:'#403b3a',night:1}];
let LT=LTS[0],LTp=-1,KEY0='';
const shade=(c,k,Z)=>{const fg=Math.min(.94,1-Math.exp(-Math.max(0,Z)/LT.fog)),key=c+'|'+((k*16)|0)+'|'+((fg*20)|0);let v=shc.get(key);if(v)return v;const a=hx(c),h=hx(LT.haze),m=k*LT.amb;let r=a[0]*m*(1+LT.warm*.35),g=a[1]*m*(1+LT.warm*.1),b=a[2]*m*(1-LT.warm*.25);if(LT.night){r*=1.02;g*=.95;b*=.97}r+=(h[0]-r)*fg;g+=(h[1]-g)*fg;b+=(h[2]-b)*fg;const q=x=>x<0?0:x>255?255:x|0;v='rgb('+q(r)+','+q(g)+','+q(b)+')';if(shc.size>9000)shc.clear();shc.set(key,v);return v};
const em=(c,Z,k=1)=>LT.night?shade(c,k/LT.amb,Z):shade(c,k*.92,Z);
const R=(a,b=0)=>{const v=Math.sin(a*127.1+b*311.7+3.3)*43758.5453;return v-Math.floor(v)};
const PK=(a,i)=>a[Math.floor(i*a.length)%a.length];
const DC={q1:{fl:[3,6],tr:.5},q2:{fl:[2,4],tr:.75},q3:{fl:[2,4],tr:.95},q4:{fl:[2,4],tr:.3},cholon:{fl:[2,4],tr:.3,lan:1},q6:{fl:[2,4],tr:.3,lan:.7},q7:{fl:[3,7],tr:.85,mod:1},q10:{fl:[3,5],tr:.45},q11:{fl:[2,4],tr:.4,lan:.5},q12:{fl:[1,3],tr:.45}};
const FALL_WALL=['#f2e3b8','#e8d08a','#f6efe0','#d9c9a8','#b9d3e0','#e7b98e','#c9d6c8','#f0d6c0'];
const sty=()=>window.SG||{},dk=()=>sty().k||'q1',dc=()=>DC[dk()]||DC.q1;
const hoodNow=()=>window.HOODS&&window.HOODS[dk()]||null;
// ---- state
const PX0=RW*.55;let px=PX0,sv=0,Dw=0,pph=0,inv=0,shake=0,spawnT=3,heal=0,objs=[],tgt=null,camX=PX0,hy=HY0,EYE=EYE0,jh=0,stallT=10,tnow=0;
const K={l:0,r:0};
const bc=new Map;let SALT=0;
// ---- input (hold to steer)
const typing=e=>{const t=e.target&&e.target.tagName;return t==='INPUT'||t==='TEXTAREA'||t==='SELECT'};
addEventListener('keydown',e=>{if(typing(e))return;const k=e.key;if(k==='ArrowLeft'||k==='a'||k==='A')K.l=1;else if(k==='ArrowRight'||k==='d'||k==='D')K.r=1;else if(k==='ArrowDown'||k==='s'||k==='S')held.brake=true});
addEventListener('keyup',e=>{const k=e.key;if(k==='ArrowLeft'||k==='a'||k==='A')K.l=0;else if(k==='ArrowRight'||k==='d'||k==='D')K.r=0;else if(k==='ArrowDown'||k==='s'||k==='S')held.brake=false});
addEventListener('blur',()=>{K.l=K.r=0;held.brake=false});
document.querySelectorAll('.mobileControls button').forEach(b=>{const k=b.dataset.key;if(k==='brake'){b.addEventListener('pointerdown',()=>{held.brake=true});['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>{held.brake=false}));return}if(k!=='left'&&k!=='right')return;const f=k==='left'?'l':'r';b.addEventListener('pointerdown',()=>{K[f]=1});['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>{K[f]=0}))});
c.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;mv(e)});c.addEventListener('pointermove',e=>{if(tgt!==null)mv(e)});['pointerup','pointercancel'].forEach(ev=>c.addEventListener(ev,()=>{tgt=null}));
function mv(e){const r=c.getBoundingClientRect();tgt=Math.max(-RW,Math.min(RW,((e.clientX-r.left)/r.width*2-1)*RW*1.15))}
// ---- projection
const sx=(X,Z)=>CX+(X-camX)*F/Z,sy=(Y,Z)=>hy+(EYE-Y)*F/Z;
const poly=(a,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)ctx.lineTo(a[i],a[i+1]);ctx.closePath();ctx.fill()};
const wq=(X,z0,z1,y0,y1,col)=>{if(z1<=.6)return;if(z0<.6)z0=.6;poly([sx(X,z0),sy(y1,z0),sx(X,z1),sy(y1,z1),sx(X,z1),sy(y0,z1),sx(X,z0),sy(y0,z0)],col)};
const wr=(X,za,zb,u0,u1,y0,y1,col)=>wq(X,za+(zb-za)*u0,za+(zb-za)*u1,y0,y1,col);
const fr=(X,Z,u0,v0,u1,v1,col)=>{const xa=sx(X+u0,Z),xb=sx(X+u1,Z),ya=sy(v1,Z),yb=sy(v0,Z);ctx.fillStyle=col;ctx.fillRect(xa,ya,xb-xa,yb-ya)};
const fe=(X,Z,u,v,ru,rv,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(sx(X+u,Z),sy(v,Z),Math.max(.3,ru*F/Z),Math.max(.3,rv*F/Z),0,0,7);ctx.fill()};
const gq=(x0,x1,z0,z1,col)=>poly([sx(x0,z0),sy(0,z0),sx(x1,z0),sy(0,z0),sx(x1,z1),sy(0,z1),sx(x0,z1),sy(0,z1)],col);
const glow=(x,y,r,col,a)=>{if(r<1)return;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');ctx.save();ctx.globalAlpha=a;ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()};
// ---- building generator (tube houses, real frontage ~4 m)
function blocks(side,kb0){const key=dk()+'|'+SALT+'|'+side+'|'+kb0;let a=bc.get(key);if(a)return a;const kb=kb0+SALT*517,cfg=dc(),st=sty(),wall=st.wall||FALL_WALL,r=R(kb,side*7.7+1),wz=kb0*SL*2;a=[];
 if(r<.06){a.push({alley:1,wz0:wz,len:SL,side,deep:6})}
 else{const wide=r>.84||(cfg.mod&&r>.55),slots=wide?[[wz,SL*2]]:[[wz,SL],[wz+SL,SL]];slots.forEach((s,i)=>{const q=R(kb*3+i,side*5.1+2),n=cfg.fl[0]+Math.floor(q*(cfg.fl[1]-cfg.fl[0]+1)),gk=R(kb+i*.37,side+9),kind=gk<.3?'shutter':gk<.65?'open':gk<.85?'door':'cafe';
  a.push({side,wz0:s[0],len:s[1],n,h:3.8+(n-1)*3.1,col:wall[Math.floor(R(kb,i+side*3)*wall.length)%wall.length],sb:R(kb*7+i,side)*.9,kind,sign:PK(st.signs||['CỬA HÀNG'],R(kb,i*2.3)),sc:PK(st.shop||['#d9534f','#e8b64c','#3f6fb5'],R(kb+1,i)),roof:R(kb*5,i)<.35?'tank':R(kb*5,i)<.55?'plant':'flat',bal:1+Math.floor(R(kb,i*4)*(Math.max(1,n-1))),lit:R(kb*9,i*3),cage:R(kb*2,i)<.5,laundry:R(kb*4,i+1)<.3,wide,deep:9,mod:cfg.mod,lan:cfg.lan&&R(kb*6,i)<cfg.lan})})}
 if(bc.size>500)bc.clear();bc.set(key,a);return a}
function inGap(wz0,wz1){for(const q of JN()){const g=q.rb?RB_G:5;if(wz1>q.z-g&&wz0<q.z+g)return true}return false}
function drawB(b){const rz0=b.wz0-Dw,rz1=rz0+b.len;if(rz1<=.5)return;const z0=Math.max(rz0,.5),side=b.side,Wx=RW+SW+(b.sb||0),X=side*Wx,Zm=(z0+rz1)/2;
 if(b.alley&&window.FPDBG&&FPDBG.noAlley)return;
 if(b.alley){wq(X+side*5,z0,rz1,0,5.5,shade('#1d1a18',1,Zm));fr(0,1,0,0,0,0,'#000');const lg=b.wz0%2?'#ffd9a0':'#cfe3ff';if(rz0>1.5&&rz0<50)glow(sx(X+side*3,Zm),sy(1.4,Zm),30*F/Zm/6,lg,.55);return}
 if(rz0>.5&&!(window.FPDBG&&FPDBG.noFront)){const xa=sx(X,rz0),xb=sx(X+side*b.deep,rz0),ya=sy(b.h,rz0),yb=sy(0,rz0);ctx.fillStyle=shade(b.col,.7,rz0);ctx.fillRect(Math.min(xa,xb),ya,Math.abs(xb-xa),yb-ya)}
 wq(X,z0,rz1,0,b.h,shade(b.col,.92,Zm));
 const night=LT.night;
 // slab ledges
 for(let f=1;f<b.n;f++){const y=3.8+(f-1)*3.1;wq(X,z0,rz1,y-.12,y+.06,shade(b.col,.62,Zm))}
 wq(X,z0,rz1,b.h-.35,b.h,shade(b.col,.7,Zm));if(Zm<90){wr(X-side*.02,rz0,rz1,0,.02,0,b.h,shade(b.col,.45,Zm))}
 const near=Zm<62,mid=Zm<36;
 if(near){
  // ground floor
  const gy=3.5;
  if(b.kind==='shutter'){wr(X,rz0,rz1,.06,.94,0,2.9,shade(PK(['#b9bec2','#c9c2b0','#9fb0a8','#c7a58a'],R(b.wz0,4)),1,Zm));if(mid)for(let i=1;i<10;i++)wr(X,rz0,rz1,.06,.94,i*.29-.02,i*.29,shade('#7c8288',1,Zm))}
  else if(b.kind==='door'){wr(X,rz0,rz1,.2,.8,0,2.6,shade('#3a2c24',1,Zm));wr(X,rz0,rz1,.22,.78,0,2.4,shade('#7a7f84',1,Zm));if(mid)for(let i=1;i<6;i++)wr(X,rz0,rz1,.22+i*.093,.235+i*.093,0,2.4,shade('#4b5056',1,Zm))}
  else{ // open shop / cafe
   wr(X,rz0,rz1,.06,.94,0,2.8,night?em(b.kind==='cafe'?'#f3c07a':'#d89a58',Zm,.85):shade(b.kind==='cafe'?'#6a5039':'#5d5048',1,Zm));
   if(mid){for(let i=0;i<5;i++){const u=.1+R(b.wz0,i)*.78;wr(X,rz0,rz1,u,u+.08,.5+R(b.wz0,i+3)*1.5,.9+R(b.wz0,i+3)*1.5,shade(PK(['#d9534f','#e8b64c','#58a8a1','#f2f2e8','#7ab55c'],R(b.wz0,i+7)),.9,Zm))}wr(X,rz0,rz1,.06,.94,1.9,2.8,night?em('#fff0c8',Zm):shade('#ffe9b0',.5,Zm))}
   // awning
   const ax=X-side*.9,za=Math.max(rz0+.1,.6),zb=rz1-.1;if(zb>.7)poly([sx(X,za),sy(2.9,za),sx(X,zb),sy(2.9,zb),sx(ax,zb),sy(2.5,zb),sx(ax,za),sy(2.5,za)],shade(b.sc,.95,Zm));
   if(mid){for(let i=1;i<6;i++){const za2=za+(zb-za)*i/6;ctx.strokeStyle=shade('#ffffff',.85,Zm);ctx.globalAlpha=.55;ctx.lineWidth=Math.max(1,.12*F/Zm);ctx.beginPath();ctx.moveTo(sx(X,za2),sy(2.9,za2));ctx.lineTo(sx(ax,za2),sy(2.5,za2));ctx.stroke();ctx.globalAlpha=1}}
   if(b.lan&&mid&&zb>1){for(let i=0;i<4;i++){const zz=Math.max(.8,za+(zb-za)*(i+.5)/4);fe(ax,zz,0,2.2,.16,.2,shade('#d12f2f',1,zz));fr(ax,zz,-.015,1.85,.015,2.0,shade('#e0a23c',1,zz));glow(sx(ax,zz),sy(2.2,zz),.5*F/zz,'#ff6a3a',night?.7:.15)}}
  }
  if(b.kind!=='door'&&Zm<48&&R(b.wz0,13)<.7){const bz=rz0+.25;if(bz>1.1){const bc_=PK(['#d9534f','#2f7fd0','#f0b429','#2e9d62','#ffffff'],R(b.wz0,14));fr(X-side*.4,bz,-.22,2.4,.22,4.0,night?em(bc_,bz,1.15):shade(bc_,1,bz));if(night&&bz<50)glow(sx(X-side*.4,bz),sy(3.2,bz),Math.max(8,Math.min(1.7*F/bz,160)),bc_,.38)}if(bz>1.1&&bz<22)fr(X-side*.4,bz,-.16,2.5,.16,2.58,shade('#fff',1,bz)+'')}
  // sign board
  if(b.kind!=='door'){const nc=PK(NEON,R(b.wz0,31));if(night){wr(X,rz0,rz1,.1,.9,3.05,3.6,em(b.sc,Zm,1.1));wr(X,rz0,rz1,.1,.9,3.58,3.62,em(nc,Zm,1.4));wr(X,rz0,rz1,.1,.9,3.03,3.07,em(nc,Zm,1.4));if(Zm>1.5&&Zm<70)glow(sx(X,Zm),sy(3.3,Zm),Math.max(10,Math.min(2.8*F/Zm,260)),nc,.3);if(Zm>1.5&&Zm<46)pool(X-side*1.1,Zm,3.0,'#ffbf70',.2)}else wr(X,rz0,rz1,.1,.9,3.05,3.6,shade(b.sc,.72,Zm));if(mid)wtext(X,rz0+(rz1-rz0)*.12,rz1-(rz1-rz0)*.12,3.32,.34,b.sign,night?em('#fffbe8',Zm):shade('#fffbe8',1,Zm),true,Math.floor(R(b.wz0,33)*FONTS.length))}
  // upper floors
  for(let f=1;f<b.n;f++){const yb=3.8+(f-1)*3.1,nW=b.wide?4:2;
   if(b.mod){wr(X,rz0,rz1,.04,.96,yb+.7,yb+2.5,shade('#4f6f86',1,Zm));if(night)wr(X,rz0,rz1,.04,.96,yb+.7,yb+2.5,em(PK(['#ffd88a','#bfe3ff','#ff9ad0'],R(b.wz0,f)),Zm,.7));continue}
   for(let i=0;i<nW;i++){const u0=(i+.18)/nW,u1=(i+.82)/nW,lit=R(b.wz0+f*3.7,i+b.side)<(night?.55:.12);
    wr(X,rz0,rz1,u0,u1,yb+.7,yb+2.3,shade('#d9d4c4',.9,Zm));
    wr(X,rz0,rz1,u0+.012,u1-.012,yb+.8,yb+2.2,lit&&night?em('#ffd27a',Zm,.95):shade(lit?'#ffd27a':(LT.wet?'#5a6c78':'#31495a'),lit?.95:1,Zm));
    if(mid){if(b.cage&&f===1){ctx.strokeStyle=shade('#2a2a2a',1,Zm);ctx.lineWidth=Math.max(1,.04*F/Zm);ctx.beginPath();for(let j=0;j<4;j++){const uu=u0+(u1-u0)*(j+.5)/4,zz=rz0+(rz1-rz0)*uu;ctx.moveTo(sx(X,zz),sy(yb+.8,zz));ctx.lineTo(sx(X,zz),sy(yb+2.2,zz))}ctx.stroke()}
     if(R(b.wz0,f*5+i)<.3)wr(X,rz0,rz1,u0,u0+(u1-u0)*.5,yb+.8,yb+2.2,shade(PK(['#4f7a5a','#8a5a3a','#3d6b86'],R(b.wz0,i)),.9,Zm))}}
   // balcony / laundry
   if(mid&&f===b.bal){const by=yb+.05;wq(X-side*.45,rz0+.15,rz1-.15,by,by+.12,shade('#a9a395',1,Zm));wq(X-side*.45,rz0+.15,rz1-.15,by+.12,by+1.0,shade('#2b2b2b',.9,Zm)+'');ctx.globalAlpha=.55;wq(X-side*.45,rz0+.15,rz1-.15,by+.12,by+1.0,shade('#58713f',1,Zm));ctx.globalAlpha=1;if(b.laundry){for(let i=0;i<5;i++)wr(X-side*.45,rz0,rz1,.12+i*.17,.2+i*.17,by+1.1,by+1.9,shade(PK(['#e8e8e0','#d65a5a','#4c86c6','#e3c04c','#f0f0f0'],R(b.wz0,i+9)),1,Zm))}}}
 }else{for(let f=1;f<b.n;f++){const yb=3.8+(f-1)*3.1;wq(X,z0,rz1,yb+.7,yb+2.3,shade('#3b4f5c',1,Zm))}}
 // roof
 if(b.roof==='tank'&&Zm<90){wr(X+side*1.5,rz0,rz1,.3,.62,b.h,b.h+1.1,shade('#3d6b86',1,Zm))}
 else if(b.roof==='plant'&&Zm<60){wr(X,rz0,rz1,.1,.9,b.h,b.h+.5,shade('#4f7a40',1,Zm))}
 if(b.n>=3&&R(b.wz0,51)<.14&&mid){const yb=3.8+(b.n-2)*3.1,bc2=PK(NEON,R(b.wz0,52));wr(X,rz0,rz1,.08,.92,yb+.3,yb+2.7,night?em(bc2,Zm,1.1):shade(bc2,.85,Zm));if(night&&Zm>2)glow(sx(X,Zm),sy(yb+1.5,Zm),Math.max(14,Math.min(3.4*F/Zm,300)),bc2,.35)}
 if(night&&near&&b.kind!=='door'){glow(sx(X,Zm),sy(2.2,Zm),Math.max(8,Math.min(2.6*F/Zm,260)),'#ffcf80',.36)}
}
// ---- sidewalk props
function tree(o,Z){const X=o.X;fr(X,Z,-.17,0,.17,4.4,shade('#5b4a3a',.9,Z));const cfg=o.big?1.25:1;const gs=['#3f7d3a','#4c8f42','#2f6a31','#5aa14a'];for(let i=0;i<7;i++){const u=(R(o.id,i)-.5)*3.6*cfg-(o.X>0?1.2:-1.2)*.3,v=5.0+R(o.id,i+9)*2.6;fe(X,Z,u,v,1.2+R(o.id,i+3)*1.1,.9+R(o.id,i+5)*.7,shade(gs[i%4],LT.wet?.8:1,Z))}
 if(Z<25){ctx.strokeStyle=shade('#5b4a3a',.8,Z);ctx.lineWidth=Math.max(1,.12*F/Z);ctx.beginPath();ctx.moveTo(sx(X,Z),sy(3.2,Z));ctx.lineTo(sx(X+.6,Z),sy(4.6,Z));ctx.stroke()}}
function pole(o,Z){const X=o.X;fr(X,Z,-.12,0,.12,8.2,shade('#9a9a94',.85,Z));fr(X,Z,-.75,7.35,.75,7.5,shade('#6f6f6a',.9,Z));if(o.tr)fr(X,Z,-.3,6.0,.35,6.8,shade('#7f858a',.9,Z));
 if(o.lamp){fr(X,Z,-.04,5.9,.04,6.0,shade('#444',1,Z));ctx.strokeStyle=shade('#555',1,Z);ctx.lineWidth=Math.max(1,.07*F/Z);ctx.beginPath();ctx.moveTo(sx(X,Z),sy(6.4,Z));ctx.lineTo(sx(X-Math.sign(X)*1.5,Z),sy(6.7,Z));ctx.stroke();fe(X-Math.sign(X)*1.5,Z,0,6.65,.28,.07,shade('#e8e8e0',1,Z));if(LT.night){glow(sx(X-Math.sign(X)*1.5,Z),sy(6.6,Z),Math.max(16,Math.min(5*F/Z,320)),'#ffd890',.85);fe(X-Math.sign(X)*1.5,Z,0,6.65,.2,.06,'#fffbe8');pool(X-Math.sign(X)*2.4,Z,6.5,'#ffcf80',.34)}}}
function wires(zA,zB,X){const a=zA-Dw,b=zB-Dw;if(b<.8||a>150)return;const za=Math.max(.9,a),zb=b;ctx.lineWidth=Math.max(1,.04*F/Math.max(8,(za+zb)/2));for(let i=0;i<5;i++){const y=7.45-i*.17-(i>2?.2:0);ctx.strokeStyle=shade('#161616',1,(za+zb)/2);ctx.beginPath();ctx.moveTo(sx(X,za),sy(y,za));const zm=(za+zb)/2;ctx.quadraticCurveTo(sx(X,zm),sy(y-.45,zm),sx(X,zb),sy(y,zb));ctx.stroke()}}
function crossWire(wz,X0,X1){const Z=wz-Dw;if(Z<1.5||Z>90)return;ctx.strokeStyle=shade('#161616',1,Z);ctx.lineWidth=Math.max(1,.05*F/Z);for(let i=0;i<2;i++){ctx.beginPath();ctx.moveTo(sx(X0,Z),sy(7.2-i*.2,Z));ctx.quadraticCurveTo(sx((X0+X1)/2,Z),sy(6.4-i*.2,Z),sx(X1,Z),sy(7.2-i*.2,Z));ctx.stroke()}}
function lstring(o,Z){if(Z<1.5||Z>70)return;const X0=-(RW+SW+.3),X1=RW+SW+.3;ctx.strokeStyle=shade('#3a2a1a',1,Z);ctx.lineWidth=Math.max(1,.03*F/Z);ctx.beginPath();ctx.moveTo(sx(X0,Z),sy(6.0,Z));ctx.quadraticCurveTo(sx(0,Z),sy(4.9,Z),sx(X1,Z),sy(6.0,Z));ctx.stroke();for(let i=0;i<=10;i++){const t=i/10,xx=X0+(X1-X0)*t,yy=6.0-4*t*(1-t)*1.1*1.0;fe(xx,Z,0,yy-.22,.15,.19,shade(i%2?'#d12f2f':'#e0a23c',1,Z));if(LT.night)glow(sx(xx,Z),sy(yy-.22,Z),Math.max(5,.9*F/Z),'#ff7a3a',.5)}}
function ped(o,Z){pedFig(o,Z)}
function stool(X,Z,col){fr(X,Z,-.16,0,.16,.36,shade(col,1,Z));fr(X,Z,-.19,.34,.19,.4,shade(col,1.1,Z))}
function stall(o,Z){const X=o.X,t=o.type;const cols={banhMi:['#c44a3a','#f2f2e8'],suaDa:['#2f8f5a','#f4efe0'],banhTet:['#6f9a3a','#c8a45a'],nonLa:['#d9b25a','#f0e2a8'],xoi:['#d9a021','#f2ead0']}[t]||['#d9534f','#fff'];
 // umbrella
 if(t==='suaDa'||t==='banhMi'||t==='xoi'){fr(X,Z,-.03,0,.03,2.3,shade('#444',1,Z));fe(X,Z,0,2.35,1.4,.34,shade(cols[0],1,Z));fe(X,Z,0,2.35,1.4,.34,shade('#ffffff',.2,Z)+'')}
 // table / cart
 if(t==='xoi'){moto({X,v:0,col:'#c8402e',noRider:1,pants:'#303030'},Z);rrp(X,Z,-.5,.72,.5,1.38,.05,shade('#cfe3ea',.9,Z));rrp(X,Z,-.44,.8,.44,1.1,.04,shade('#e8c35a',1,Z));rrp(X,Z,-.5,.55,.5,.74,.03,shade('#c8402e',1,Z))}else{fr(X,Z,-.7,.05,.7,.85,shade(t==='nonLa'?'#7a5a3a':cols[1],1,Z));fr(X,Z,-.72,.8,.72,.9,shade('#8a8a86',1,Z))}
 if(t==='banhMi'){fr(X,Z,-.62,.9,.62,1.5,shade('#cfe3ea',.9,Z));fr(X,Z,-.55,.95,.55,1.2,shade('#d7a24a',1,Z));fr(X,Z,-.7,.05,.7,.4,shade(cols[0],1,Z))}
 if(t==='suaDa'){for(let i=0;i<5;i++)fr(X,Z,-.55+i*.25,.9,-.4+i*.25,1.12,shade('#e7d6b4',1,Z));stool(X+Math.sign(X)*.55,Z+.3,'#d9534f');stool(X+Math.sign(X)*1.0,Z+.3,'#3f6fb5')}
 if(t==='banhTet'){for(let i=0;i<4;i++)fe(X,Z,-.5+i*.34,.98,.2,.15,shade('#5a8f3c',1,Z));fr(X,Z,-.7,.88,.7,.96,shade('#a8743a',1,Z))}
 if(t==='nonLa'){for(let i=0;i<5;i++)poly([sx(X-.35+i*.04-.35,Z),sy(1.0+i*.02,Z),sx(X-.35+i*.04+.35,Z),sy(1.0+i*.02,Z),sx(X-.35+i*.04,Z),sy(1.38+i*.02,Z)],shade(i%2?'#e6d9a8':'#d8c78e',1,Z));for(let i=0;i<3;i++)poly([sx(X+.55+i*.3-.28,Z),sy(.0,Z),sx(X+.55+i*.3+.28,Z),sy(.0,Z),sx(X+.55+i*.3,Z),sy(.35,Z)],shade('#e6d9a8',1,Z))}
 // vendor
 ped(Object.assign({X:X+(o.X>0?-.2:.2),ph:0,shirt:o.shirt,pants:'#3a3a3e',skin:'#c99772',hat:t!=='nonLa'&&o.hat},t==='xoi'?{mask:1,bag:'#c8402e',kind:'xoi',hat:true}:{}),Z+.3);
 if(Z<22){const nm={banhMi:'BÁNH MÌ',suaDa:'CÀ PHÊ SỮA ĐÁ',banhTet:'BÁNH TÉT',nonLa:'NÓN LÁ',xoi:'XÔI BẮP'}[t];fr(X,Z,-.62,1.55,.62,1.8,shade(cols[0],.9,Z));ftext(nm,X,Z,1.675,.17,shade('#ffffff',1,Z),true,1.15)}
 if(!o.got&&Z<26&&Z>1)ctx.globalAlpha=1;}
// ---- vehicles
const RIDER=['#d9d9d4','#3d6fb5','#c44a3a','#2f2f33','#4a8a5a','#e5b63a','#8a5ab5'],HELM=['#d9d9d4','#2a2d30','#c44a3a','#3d6fb5','#e5b63a','#4a8a5a'],PANTS=['#2d3a55','#202226','#4a4f58','#5a4a3a'];
const rrp=(X,Z,u0,v0,u1,v1,r,fill)=>{const x=sx(X+u0,Z),y=sy(v1,Z),w=(u1-u0)*F/Z,h=(v1-v0)*F/Z,rd=Math.max(0,Math.min(r*F/Z,w/2,h/2));ctx.fillStyle=fill;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,rd);else ctx.rect(x,y,w,h);ctx.fill()};
const vg=(Z,v0,v1,c0,c1)=>{const g=ctx.createLinearGradient(0,sy(v1,Z),0,sy(v0,Z));g.addColorStop(0,c0);g.addColorStop(1,c1);return g};
const tpz=(X,Z,pts,fill)=>{ctx.fillStyle=fill;ctx.beginPath();pts.forEach((q,i)=>{const a=sx(X+q[0],Z),b=sy(q[1],Z);i?ctx.lineTo(a,b):ctx.moveTo(a,b)});ctx.closePath();ctx.fill()};
const sidePoly=(xs,pts,fill)=>{ctx.fillStyle=fill;ctx.beginPath();let ok=0;pts.forEach((q,i)=>{const z=Math.max(.5,q[0]),a=sx(xs,z),b=sy(q[1],z);i?ctx.lineTo(a,b):ctx.moveTo(a,b)});ctx.closePath();ctx.fill()};
const wheelS=(xs,zz,r,col)=>{if(zz<.6)return;const x1=sx(xs,zz-r),x2=sx(xs,Math.max(.55,zz+r)),w=Math.abs(x2-x1)/2,h=r*F/zz,cx_=(x1+x2)/2,cy_=sy(r,zz);ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(cx_,cy_,Math.max(.5,w),Math.max(.5,h),0,0,7);ctx.fill();ctx.fillStyle='rgba(175,180,186,.55)';ctx.beginPath();ctx.ellipse(cx_,cy_,Math.max(.3,w*.48),Math.max(.3,h*.48),0,0,7);ctx.fill()};
const glassG=(Z,v0,v1,night)=>vg(Z,v0,v1,night?'#2b3b49':'#4c6272','#141f27');
const dots=(X,Z,u0,v0,u1,v1,col,n,seed)=>{if(Z>18)return;ctx.fillStyle=col;for(let i=0;i<n;i++){const u=u0+R(seed,i)*(u1-u0),v=v0+R(seed,i+9)*(v1-v0);ctx.beginPath();ctx.arc(sx(X+u,Z),sy(v,Z),Math.max(.7,.022*F/Z),0,7);ctx.fill()}};
const plateTxt=o=>{const n=Math.floor((o.id||.5)*100000);return '51'+'FGHKLA'[n%6]+'-'+String(n%1000).padStart(3,'0')+'.'+String(Math.floor(n/7)%100).padStart(2,'0')};
function moto(o,Z){const X=o.X,S=(c,k=1)=>shade(c,k,Z),back=o.v>=0,far=Z>46,night=LT.night||LT.wet,col=o.col,nr=o.noRider,sun=o.sun;
 fe(X,Z,0,.02,.42,.05,'rgba(0,0,0,.3)');
 if(far){fr(X,Z,-.2,0,.2,.8,S('#2a2d30'));if(!nr){fr(X,Z,-.2,.8,.2,1.45,S(o.shirt));fe(X,Z,0,1.6,.13,.13,S(o.helm))}if(back&&LT.night)glow(sx(X,Z),sy(.7,Z),F*.4/Z,'#ff2a1a',.8);if(!back&&LT.night)glow(sx(X,Z),sy(.85,Z),F*.9/Z,'#fff0c0',.9);return}
 const rider=()=>{if(nr)return;const sk='#c99772',gl=o.glove||'#ece6d6',shc=o.police?'#d8b46a':o.shirt;
  rrp(X,Z,-.36,.4,-.14,1.02,.07,S(o.pants));rrp(X,Z,.14,.4,.36,1.02,.07,S(o.pants));rrp(X,Z,-.35,.36,-.15,.48,.03,S('#15161a'));rrp(X,Z,.15,.36,.35,.48,.03,S('#15161a'));
  rrp(X,Z,-.24,.96,.24,1.52,.09,S(shc,back?1:1.02));if(sun)dots(X,Z,-.22,1.0,.22,1.5,'#ffffff',10,o.id);if(o.pack&&back)rrp(X,Z,-.18,1.02,.18,1.42,.06,S(o.packc));
  for(const sd of[-1,1]){rrp(X,Z,sd<0?-.46:.2,1.12,sd<0?-.2:.46,1.42,.06,S(shc,.88));if(sun)dots(X,Z,sd<0?-.45:.21,1.14,sd<0?-.21:.45,1.4,'#ffffff',4,o.id+sd);rrp(X,Z,sd<0?-.52:.44,1.08,sd<0?-.42:.54,1.2,.04,S(gl))}
  if(o.pass&&back){rrp(X,Z,-.22,1.0,.22,1.46,.08,S(o.pass));fe(X,Z,0,1.6,.11,.11,S(o.helm2||'#e5b63a'))}
  if(back){fr(X,Z,-.05,1.44,.05,1.52,S(sk));fe(X,Z,0,1.63,.135,.13,S(o.helm));if(!o.sun)rrp(X,Z,-.11,1.5,.11,1.54,.01,S(o.helm,.8))}
  else{fr(X,Z,-.05,1.44,.05,1.52,S(sk));fe(X,Z,0,1.65,.14,.13,S(o.helm));fe(X,Z,0,1.55,.088,.1,S(sk));rrp(X,Z,-.095,1.55,.095,1.62,.02,S('#121214'));rrp(X,Z,-.095,1.46,.095,1.55,.03,S(sun?'#f0c9d0':(o.mask||'#cfd8dc')));if(sun)dots(X,Z,-.09,1.47,.09,1.54,'#d88aa0',4,o.id)}
  if(o.police){rrp(X,Z,-.24,1.2,.24,1.26,0,S('#3b2f1a'))}};
 if(back){
  rrp(X,Z,-.055,0,.055,.6,.03,S('#111214'));rrp(X,Z,-.12,.3,.12,.62,.03,S('#2b2d30'));rrp(X,Z,-.17,.36,-.135,.64,.01,S('#4a4d52'));rrp(X,Z,.135,.36,.17,.64,.01,S('#4a4d52'));rrp(X,Z,.16,.2,.32,.36,.05,S('#a7adb1'));
  rrp(X,Z,-.14,.4,.14,.6,.02,S(o.police?'#fff':'#f4f4ee'));if(Z<15){ftext('59-D3',X,Z,.555,.055,S('#222'),true);ftext('199.85',X,Z,.455,.07,S('#222'),true)}
  rrp(X,Z,-.28,.6,.28,.94,.11,vg(Z,.6,.94,S(col,1.12),S(col,.78)));
  const on=night||o.blink||o.brake;rrp(X,Z,-.24,.69,.24,.79,.04,S(on?'#ff4a38':'#3a1311'));rrp(X,Z,-.27,.67,-.2,.81,.03,S('#b0271f'));rrp(X,Z,.2,.67,.27,.81,.03,S('#b0271f'));rrp(X,Z,-.06,.61,.06,.66,.01,S('#ff7a1f'));
  if(on)glow(sx(X,Z),sy(.74,Z),Math.max(5,F*.5/Z),'#ff2a1a',.8);
  rrp(X,Z,-.21,.93,.21,1.0,.03,S('#17181a'));if(o.top)rrp(X,Z,-.2,.99,.2,1.24,.08,S('#17181a'));
  if(o.police){rrp(X,Z,-.1,.98,.1,1.2,.03,S('#d02020'));glow(sx(X,Z),sy(1.1,Z),Math.max(6,.7*F/Z),Math.floor(tnow*4)%2?'#ff2a1a':'#2a5aff',.9)}
  rider();
  for(const sd of[-1,1]){rrp(X,Z,sd*.37-.012,1.1,sd*.37+.012,1.3,0,S('#222'));fe(X,Z,sd*.4,1.32,.065,.05,S('#101214'))}
  if(o.blink&&Math.floor(tnow*3)%2===0)fe(X,Z,o.vx>0?.34:-.34,.74,.04,.04,'#ff9a1f');
 }else{
  rrp(X,Z,-.05,0,.05,.5,.03,S('#111214'));rrp(X,Z,-.1,.46,.1,.62,.04,S(col));rrp(X,Z,-.21,.4,.21,.96,.1,vg(Z,.4,.96,S(col,1.1),S(col,.8)));
  tpz(X,Z,[[-.17,.84],[.17,.84],[.12,1.0],[-.12,1.0]],S('#f4f0dc',1.05));fe(X,Z,-.23,.9,.04,.03,S('#ff9a1f'));fe(X,Z,.23,.9,.04,.03,S('#ff9a1f'));glow(sx(X,Z),sy(.92,Z),Math.max(7,1.3*F/Z),'#fff0c0',night?1:.45);
  rrp(X,Z,-.22,1.0,.22,1.1,.04,S('#1d1f22'));tpz(X,Z,[[-.17,1.1],[.17,1.1],[.12,1.32],[-.12,1.32]],'rgba(130,160,180,.3)');
  rider();
  for(const sd of[-1,1]){rrp(X,Z,sd*.41-.012,1.1,sd*.41+.012,1.3,0,S('#222'));fe(X,Z,sd*.44,1.33,.07,.055,S('#101214'))}}
 if(o.noRider&&Z<30){}}
function carSide(o,Z,col,S){const sd=(o.X-camX)>0?-1:1,xs=o.X+sd*o.w/2,Z2=Z+o.len,L=o.len,H=o.h||1.45,suv=o.shape==='suv';
 sidePoly(xs,[[Z,.25],[Z2,.25],[Z2,.86],[Z2-.35,.98],[Z+.3,.98],[Z,.86]],S(col,.74));
 sidePoly(xs,[[Z+.5,.97],[Z+(suv?.55:1.0),H],[Z+L*(suv?.8:.62),H],[Z+L*(suv?.92:.84),.97]],S(col,.82));
 sidePoly(xs,[[Z+.65,1.02],[Z+(suv?.7:1.05),H-.05],[Z+L*(suv?.78:.6),H-.05],[Z+L*(suv?.88:.8),1.02]],S('#1b2a33',1));
 sidePoly(xs,[[Z+L*.4,1.02],[Z+L*.41,1.02],[Z+L*.42,H-.05],[Z+L*.4,H-.05]],S(col,.7));
 sidePoly(xs,[[Z+.3,.64],[Z2-.3,.64],[Z2-.3,.68],[Z+.3,.68]],S(col,.55));
 wheelS(xs,Z+.95,.34,S('#111214'));wheelS(xs,Z2-.85,.34,S('#111214'))}
function car(o,Z){carNew(o,Z)}
function busSide(o,Z,S){const sd=(o.X-camX)>0?-1:1,xs=o.X+sd*o.w/2,Z2=Z+o.len,gb='#47b432';
 sidePoly(xs,[[Z,.3],[Z2,.3],[Z2,3.0],[Z,3.0]],S(gb,.72));sidePoly(xs,[[Z,.3],[Z2,.3],[Z2,.75],[Z,.75]],S('#2e8f26',.72));sidePoly(xs,[[Z,.75],[Z2,.75],[Z2,.9],[Z,.9]],S('#eef0ea',.75));
 const n=Math.floor((o.len-1.2)/1.2);for(let i=0;i<n;i++){const a=Z+.7+i*1.2;sidePoly(xs,[[a,1.35],[a+1.0,1.35],[a+1.0,2.6],[a,2.6]],S('#1b2831',1));sidePoly(xs,[[a+.05,2.4],[a+.45,2.4],[a+.3,1.4],[a+.05,1.4]],'rgba(255,255,255,.1)')}
 sidePoly(xs,[[Z+o.len*.52,.35],[Z+o.len*.52+1.1,.35],[Z+o.len*.52+1.1,2.6],[Z+o.len*.52,2.6]],S('#2f8f2a',.8));
 wheelS(xs,Z+1.5,.5,S('#101113'));wheelS(xs,Z2-1.7,.5,S('#101113'))}
function bus(o,Z){const X=o.X,S=(c,k=1)=>shade(c,k,Z),back=o.v>=0,night=LT.night||LT.wet,gb='#47b432',hw=1.15;fe(X,Z,0,.02,1.3,.1,'rgba(0,0,0,.35)');busSide(o,Z,S);
 rrp(X,Z,-.98,0,-.62,.52,.08,S('#0f1012'));rrp(X,Z,.62,0,.98,.52,.08,S('#0f1012'));
 rrp(X,Z,-hw,.28,hw,3.0,.16,vg(Z,.28,3.0,S(gb,1.1),S(gb,.82)));rrp(X,Z,-hw,.28,hw,.74,.05,S('#2e8f26'));rrp(X,Z,-hw,.74,hw,.9,0,S('#eef0ea'));
 if(back){rrp(X,Z,-.92,1.55,.92,2.5,.1,S('#c9d3d8'));rrp(X,Z,-.87,1.6,.87,2.45,.08,glassG(Z,1.6,2.45,night));rrp(X,Z,-.75,2.1,-.15,2.4,.05,'rgba(255,255,255,.1)');
  rrp(X,Z,-.7,2.58,.7,2.84,.04,S('#0c0c0c'));if(Z<40)ftext('149',X,Z,2.71,.2,S('#ff4a3a'),true);
  rrp(X,Z,-.7,.95,.7,1.35,.05,S('#1c2a1f'));for(let i=0;i<4;i++)rrp(X,Z,-.66,1.0+i*.1,.66,1.04+i*.1,0,S('#3a4a3e'));
  for(const sd of[-1,1]){const on=night;rrp(X,Z,sd<0?-1.1:.9,.95,sd<0?-.9:1.1,1.75,.06,S(on?'#ff3a2a':'#a31b17'));if(on)glow(sx(X+sd,Z),sy(1.3,Z),Math.max(8,1.8*F/Z),'#ff2a1a',.8)}
  rrp(X,Z,-.3,.46,.3,.64,.03,S('#f6f6f0'));if(Z<30)ftext('51B-147.36',X,Z,.55,.1,S('#1a1a1a'),true);rrp(X,Z,-hw-.02,.26,hw+.02,.46,.05,S('#222426'));if(Z<30)ftext('BẾN THÀNH',X,Z,1.45,.12,S('#f2f2ea'),true)}
 else{ // front, like the real 149: LED board, teal route strip, big windscreen, mirrors, round lights, chrome grille
  rrp(X,Z,-1.05,2.62,1.05,2.9,.04,S('#08100c'));if(Z<46){ftext('149',X-.62,Z,2.76,.2,S('#ff3a2a'),true);ftext('PHẠM HÙNG',X+.3,Z,2.76,.17,S('#3be06a'),true,1.3)}
  rrp(X,Z,-1.05,2.4,1.05,2.6,.03,S('#18b7a6'));if(Z<30)ftext('BẾN THÀNH - KDC BÌNH HƯNG HÒA B',X,Z,2.5,.11,S('#ffffff'),true,2.0);
  rrp(X,Z,-1.07,1.2,1.07,2.38,.1,S('#bfc9ce'));rrp(X,Z,-1.02,1.25,1.02,2.33,.08,glassG(Z,1.25,2.33,night));tpz(X,Z,[[-.85,2.3],[-.35,2.3],[-.62,1.3],[-.97,1.3]],'rgba(255,255,255,.1)');
  if(Z<34){fe(X,Z,-.55,1.7,.17,.2,S('#2a3a52'));fr(X,Z,-.72,1.25,-.38,1.6,S('#3b6ea8'));ctx.strokeStyle=S('#111');ctx.lineWidth=Math.max(1,.03*F/Z);ctx.beginPath();ctx.moveTo(sx(X-.9,Z),sy(1.3,Z));ctx.lineTo(sx(X+.05,Z),sy(2.05,Z));ctx.moveTo(sx(X-.1,Z),sy(1.3,Z));ctx.lineTo(sx(X+.8,Z),sy(2.0,Z));ctx.stroke()}
  for(const sd of[-1,1]){rrp(X,Z,sd<0?-1.38:1.12,1.55,sd<0?-1.12:1.38,2.2,.05,S('#101214'));fr(X,Z,sd<0?-1.12:1.1,1.8,sd<0?-1.08:1.14,1.9,S('#101214'))}
  for(const sd of[-1,1]){const cxh=sd*.86;fe(X,Z,cxh,.82,.2,.17,S('#d8dde0'));fe(X,Z,cxh,.82,.15,.13,S('#f4f0dc',1.05));glow(sx(X+cxh,Z),sy(.82,Z),Math.max(9,2.4*F/Z),'#fff4cc',night?1:.4);fe(X,Z,sd*.95,.52,.08,.05,S('#f0f0e0'))}
  rrp(X,Z,-.55,.58,.55,1.0,.05,S('#c9cfd3'));for(let i=0;i<6;i++)rrp(X,Z,-.5,.62+i*.065,.5,.645+i*.065,0,S('#6a7075'));fe(X,Z,0,.8,.1,.07,S('#aab2b8'));
  rrp(X,Z,-.3,.4,.3,.56,.02,S('#f6f6f0'));if(Z<30)ftext('51B-147.36',X,Z,.48,.09,S('#1a1a1a'),true);rrp(X,Z,-.35,.3,.35,.4,0,S('#17181a'));rrp(X,Z,-hw-.02,.26,hw+.02,.34,.05,S('#2c8f26'))}}
function officer(o,Z){officerNew(o,Z)}
function marshal(o,Z){const X=o.X,S=(c,k=1)=>shade(c,k,Z),t=tnow*2;fe(X,Z,0,.02,.3,.04,'rgba(0,0,0,.28)');rrp(X,Z,-.14,0,-.02,.9,.03,S('#2d3a55'));rrp(X,Z,.02,0,.14,.9,.03,S('#2d3a55'));rrp(X,Z,-.23,.86,.23,1.45,.06,S('#ff7a1a'));rrp(X,Z,-.23,1.08,.23,1.14,0,S('#e8f0f0'));rrp(X,Z,-.23,1.28,.23,1.33,0,S('#e8f0f0'));
 const ang=Math.sin(t)*.3;rrp(X,Z,.23,1.25,.6,1.35,.03,S('#ff7a1a'));rrp(X,Z,.6,1.28+ang*.3,1.0,1.34+ang*.3+.28,.01,S('#d92b1e'));rrp(X,Z,-.3,.9,-.23,1.35,.03,S('#ff7a1a'));
 fr(X,Z,-.05,1.44,.05,1.5,S('#c99772'));fe(X,Z,0,1.58,.11,.12,S('#c99772'));fe(X,Z,0,1.67,.15,.08,S('#e8c423'))}
function signal(o,Z){const X=o.X,S=(c,k=1)=>shade(c,k,Z);fr(X,Z,-.05,0,.05,4.4,S('#8a8f94'));rrp(X,Z,-.28,4.3,.28,5.5,.05,S('#15171a'));
 const l=[['#d22a22',5.2],['#e8b21a',4.9],['#2fcf5a',4.6]];l.forEach((q,i)=>{const on=o.st?((o.st.s==='r'&&i===0)||(o.st.s==='y'&&i===1)||(o.st.s==='g'&&i===2)):i===2;fe(X,Z,0,q[1]-.02,.1,.1,S(on?q[0]:'#2a2c2f',on?1.2:.6));if(on)glow(sx(X,Z),sy(q[1]-.02,Z),Math.max(5,1.1*F/Z),q[0],.8)});
 rrp(X,Z,-.3,5.55,.3,5.8,.03,S('#0a0a0a'));if(Z<40)ftext(String(o.st?Math.max(0,Math.ceil(o.st.tm)):10),X,Z,5.68,.18,S('#e83a2a'),true)}
function truckSide(o,Z,S){const sd=(o.X-camX)>0?-1:1,xs=o.X+sd*o.w/2,Z2=Z+o.len;sidePoly(xs,[[Z,.45],[Z2,.45],[Z2,2.9],[Z,2.9]],S(o.col,.74));for(let i=1;i<7;i++){const a=Z+i*o.len/7;sidePoly(xs,[[a,.5],[a+.06,.5],[a+.06,2.85],[a,2.85]],S(o.col,.55))}sidePoly(xs,[[Z,.45],[Z2,.45],[Z2,.6],[Z,.6]],S('#2a2b2e',1));wheelS(xs,Z+1.1,.5,S('#101113'));wheelS(xs,Z2-1.2,.5,S('#101113'))}
function truck(o,Z){const X=o.X,S=(c,k=1)=>shade(c,k,Z),night=LT.night||LT.wet;fe(X,Z,0,.02,1.3,.09,'rgba(0,0,0,.35)');truckSide(o,Z,S);
 rrp(X,Z,-1.0,0,-.62,.55,.07,S('#0f1012'));rrp(X,Z,.62,0,1.0,.55,.07,S('#0f1012'));
 rrp(X,Z,-1.17,.5,1.17,2.9,.1,vg(Z,.5,2.9,S(o.col,1.1),S(o.col,.8)));rrp(X,Z,-1.17,.38,1.17,.58,.03,S('#2b2c2f'));
 rrp(X,Z,-1.12,2.7,1.12,2.9,.05,S(o.col,1.2));rrp(X,Z,-1.1,.62,-1.04,2.7,0,S(o.col,.7));rrp(X,Z,1.04,.62,1.1,2.7,0,S(o.col,.7));rrp(X,Z,-.02,.62,.02,2.7,0,S(o.col,.6));
 for(let i=0;i<8;i++)rrp(X,Z,-1.1+i*.275,.62,-.96+i*.275,.74,0,S(i%2?'#f2f2ea':'#c4312a'));
 const on=night||o.brake;for(const sd of[-1,1]){rrp(X,Z,sd<0?-1.14:.88,.8,sd<0?-.88:1.14,1.0,.04,S(on?'#ff3a2a':'#a31b17'));if(on)glow(sx(X+sd,Z),sy(.9,Z),Math.max(8,1.6*F/Z),'#ff2a1a',.85)}
 rrp(X,Z,-.3,1.1,.3,1.3,.03,S('#f4f4ee'));rrp(X,Z,-.5,.28,-.1,.48,.03,S('#17181a'));rrp(X,Z,.1,.28,.5,.48,.03,S('#17181a'))}
function cone(o,Z){const X=o.X;poly([sx(X-.2,Z),sy(0,Z),sx(X+.2,Z),sy(0,Z),sx(X,Z),sy(.7,Z)],shade('#ff7a1f',1,Z));poly([sx(X-.13,Z),sy(.3,Z),sx(X+.13,Z),sy(.3,Z),sx(X+.1,Z),sy(.4,Z),sx(X-.1,Z),sy(.4,Z)],shade('#f2f2ea',1,Z));fr(X,Z,-.24,0,.24,.04,shade('#2a2a2a',1,Z))}
function pothole(o,Z){const rx=o.w/2;const ring=(k,col)=>{ctx.fillStyle=col;ctx.beginPath();for(let i=0;i<=14;i++){const a=i/14*6.283,zz=Math.max(.6,Z+o.len/2+Math.sin(a)*o.len/2*k),xx=o.X+Math.cos(a)*rx*k*(.8+.2*R(o.id,i));if(i)ctx.lineTo(sx(xx,zz),sy(0,zz));else ctx.moveTo(sx(xx,zz),sy(0,zz))}ctx.closePath();ctx.fill()};ring(1.25,shade('#6e7175',1,Z));ring(1,shade(LT.wet?'#222c36':'#17181a',1,Z));if(LT.wet){ctx.globalAlpha=.4;ring(.8,shade('#cfe0ee',1,Z));ctx.globalAlpha=1}}
function parkedMoto(o,Z){moto({X:o.X,v:0,col:o.col,shirt:'#000',helm:'#000',pants:'#000'},Z)}
function place(o,Z){const fd=o.fa!==undefined&&o.fa<1;if(fd){ctx.save();ctx.globalAlpha=Math.max(.04,o.fa)}if(o.lat)latVeh(o,Z);else{placeB(o,Z);if(LT.night)vfx(o,Z)}if(fd)ctx.restore()}
function placeB(o,Z){const k=o.k;if(k==='moto')moto(o,Z);else if(k==='car')car(o,Z);else if(k==='bus')bus(o,Z);else if(k==='truck')truck(o,Z);else if(k==='ped'||k==='gan'||k==='wlk')ped(o,Z);else if(k==='cone')cone(o,Z);else if(k==='officer')officer(o,Z);else if(k==='marshal')marshal(o,Z);else if(k==='pot')pothole(o,Z);else if(k==='stall')stall(o,Z);else if(k==='stool'){stool(o.X,Z,o.col)}else if(k==='pmoto'){moto({X:o.X,v:0,col:o.col,shirt:'#303030',helm:'#303030',pants:'#303030',pack:0},Z);}}
// ===== v4 additions: signs, junctions, roundabout, night FX, turns =====
const NEON=['#ff3fa4','#3fd0ff','#ffd23f','#ff6a2a','#7cff6a','#a56bff'];
const pool=(X,Z,r,col,a)=>{if(Z<.8)return;const cx=sx(X,Z),cy=sy(0,Z),rr=r*F/Z,k=Math.min(1,EYE/Z);if(rr<3||rr>900)return;ctx.save();ctx.globalCompositeOperation='lighter';ctx.translate(cx,cy);ctx.scale(1,Math.max(.06,k));const g=ctx.createRadialGradient(0,0,0,0,0,rr);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');ctx.globalAlpha=a;ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,rr,0,7);ctx.fill();ctx.restore()};
function garrow(x,z,ang,col){const P=[[-.1,0],[.1,0],[.1,1.5],[.28,1.5],[0,2.2],[-.28,1.5],[-.1,1.5]],ca=Math.cos(ang),sa=Math.sin(ang);ctx.fillStyle=col;ctx.beginPath();P.forEach((q,i)=>{const X=x+q[0]*ca+q[1]*sa,Z=Math.max(.6,z+(-q[0]*sa+q[1]*ca));i?ctx.lineTo(sx(X,Z),sy(0,Z)):ctx.moveTo(sx(X,Z),sy(0,Z))});ctx.closePath();ctx.fill()}
// ---- junction state (traffic light phase) and junction list
function JN(){const h=hoodNow();if(!h)return[];const k=dk(),play=state==='play'||state==='pause';if(JN.k===k&&JN.a&&JN.p===play)return JN.a;let i=0;const a=[];for(const s of h.streets){if(s[0]>0){a.push({z:s[0]*KM,n:s[1],rb:play&&(i%3===1),i});i++}}JN.k=k;JN.a=a;JN.p=play;return a}
const JSX={};
function JSt(q){const k=Math.round(q.z);let s=JSX[k];if(!s){const r=R(k,50);s=JSX[k]={s:r<.5?'r':'g',tm:r<.5?5+R(k,51)*7:9+R(k,52)*12,sp:0}}return s}
// ---- traffic signs (Vietnamese styles: red-ringed discs, blue squares, yellow triangles)
function sgn(o,Z){const X=o.X,S=(c,k=1)=>shade(c,k,Z),E=(c,k=1)=>em(c,Z,k),y=3.0,t=o.t;if(Z<.9)return;
 fr(X,Z,-.035,0,.035,y-.3,S('#8c9096'));
 const disc=(ring,fill,r=.36)=>{fe(X,Z,0,y,r,r,E(ring));fe(X,Z,0,y,r*.76,r*.76,E(fill))};
 const P=(pts,col)=>poly(pts.flatMap(q=>[sx(X+q[0],Z),sy(q[1],Z)]),col);
 const arr=(ang,col,s)=>{const B=[[-.2,-.04],[.08,-.04],[.08,-.12],[.24,0],[.08,.12],[.08,.04],[-.2,.04]],c=Math.cos(ang),n=Math.sin(ang);P(B.map(q=>[(q[0]*c-q[1]*n)*s,y+(q[0]*n+q[1]*c)*s]),col)};
 const fig=(cy,c)=>{fe(X,Z,0,cy+.12,.04,.04,c);rrp(X,Z,-.03,cy-.08,.03,cy+.08,.01,c);rrp(X,Z,-.07,cy-.17,-.02,cy-.07,.01,c);rrp(X,Z,.02,cy-.17,.07,cy-.07,.01,c)};
 if(t==='lim'){disc('#d3201a','#f4f4f0');if(Z<60)ftext(String(o.n),X,Z,y,.26,S('#111'),true)}
 else if(t==='noent'){disc('#d3201a','#d3201a',.37);rrp(X,Z,-.25,y-.05,.25,y+.05,.02,E('#f6f6f2'))}
 else if(t==='nopark'){disc('#d3201a','#1f5fb0');P([[-.22,y+.2],[-.14,y+.26],[.22,y-.2],[.14,y-.26]],E('#d3201a'))}
 else if(t==='nostop'){disc('#d3201a','#1f5fb0');P([[-.22,y+.2],[-.14,y+.26],[.22,y-.2],[.14,y-.26]],E('#d3201a'));P([[.22,y+.2],[.14,y+.26],[-.22,y-.2],[-.14,y-.26]],E('#d3201a'))}
 else if(t==='oneway'){rrp(X,Z,-.42,y-.2,.42,y+.2,.03,E('#1f5fb0'));arr(0,E('#f6f6f2'),1.5)}
 else if(t==='ped'){rrp(X,Z,-.36,y-.36,.36,y+.36,.04,E('#1f5fb0'));P([[-.28,y-.28],[.28,y-.28],[0,y+.28]],E('#f6f6f2'));fig(y-.04,S('#15171a'))}
 else if(t==='warnPed'){P([[-.46,y-.3],[.46,y-.3],[0,y+.46]],E('#d3201a'));P([[-.33,y-.23],[.33,y-.23],[0,y+.3]],E('#f5c518'));fig(y-.06,S('#15171a'))}
 else if(t==='warnRound'){P([[-.46,y-.3],[.46,y-.3],[0,y+.46]],E('#d3201a'));P([[-.33,y-.23],[.33,y-.23],[0,y+.3]],E('#f5c518'));if(Z<60){ctx.strokeStyle=S('#15171a');ctx.lineWidth=Math.max(1,.04*F/Z);ctx.beginPath();ctx.arc(sx(X,Z),sy(y-.04,Z),.12*F/Z,0.4,5.6);ctx.stroke()}}
 else if(t==='round'){disc('#1f5fb0','#1f5fb0');if(Z<60){ctx.strokeStyle=E('#f6f6f2');ctx.fillStyle=E('#f6f6f2');ctx.lineWidth=Math.max(1,.045*F/Z);for(let i=0;i<3;i++){const a0=i*2.094+.3,a1=a0+1.3,cx_=sx(X,Z),cy_=sy(y,Z),r_=.2*F/Z;ctx.beginPath();ctx.arc(cx_,cy_,r_,a0,a1);ctx.stroke();const ex=cx_+Math.cos(a1)*r_,ey=cy_+Math.sin(a1)*r_,tx=-Math.sin(a1),ty=Math.cos(a1),s_=.08*F/Z;ctx.beginPath();ctx.moveTo(ex+tx*s_*1.4,ey+ty*s_*1.4);ctx.lineTo(ex-ty*s_,ey+tx*s_);ctx.lineTo(ex+ty*s_,ey-tx*s_);ctx.fill()}}}
 else if(t==='keepR'){disc('#1f5fb0','#1f5fb0');arr(-.8,E('#f6f6f2'),1.5)}
 else if(t==='leftban'){disc('#d3201a','#f4f4f0');arr(3.14,S('#15171a'),1.4);P([[-.22,y+.2],[-.14,y+.26],[.22,y-.2],[.14,y-.26]],E('#d3201a'))}
 if(LT.night&&Z>2&&Z<70)glow(sx(X,Z),sy(y,Z),Math.max(8,Math.min(1.1*F/Z,120)),t==='warnPed'||t==='warnRound'?'#ffd84a':'#ffffff',.16)}
// blue overhead direction panel (white lettering, retro-reflective at night)
function dirSign(nm,Z){if(Z<.9)return;const S=(c,k=1)=>shade(c,k,Z),E=(c,k=1)=>em(c,Z,k),X0=RW+.95,x1=-1.9,cx=(X0+x1)/2+.2;
 fr(X0,Z,-.09,0,.09,6.1,S('#8d9298'));fr((X0+x1)/2,Z,-(X0-x1)/2,5.95,(X0-x1)/2,6.05,S('#8d9298'));
 rrp(cx,Z,-2.1,4.4,2.1,5.9,.08,E('#f2f2ee'));rrp(cx,Z,-2.03,4.47,2.03,5.83,.06,E('#1b5fa8'));
 if(Z<70){ftext(nm,cx,Z,5.32,.4,E('#ffffff'),true,3.8);ftext('◀    ▲    ▶',cx,Z,4.78,.3,E('#ffffff'),true)}
 if(LT.night&&Z>3)glow(sx(cx,Z),sy(5.1,Z),Math.max(14,Math.min(3*F/Z,240)),'#7fb4ff',.2)}
// overhead traffic-light mast arm with countdown (as seen on Saigon boulevards)
function gantry(st,Z){if(Z<.9)return;const S=(c,k=1)=>shade(c,k,Z),xp=RW+.9,xl=-RW-.4,cx=(xp+xl)/2,hw=(xp-xl)/2;
 fr(xp,Z,-.13,0,.13,6.2,S('#8d9298'));fr(cx,Z,-hw,5.8,hw,5.95,S('#8d9298'));
 const col=st.s==='r'?'#ff2a1a':st.s==='y'?'#ffc21a':'#27e06a',cd=Math.max(0,Math.ceil(st.tm));
 [-2.3,-.1,2.1].forEach((hx_,i)=>{const X=cx+(hx_+(xl-cx)*0+0),px0=hx_;rrp(0,Z,px0-.5,5.05,px0+.5,5.8,.06,S('#14161a'));rrp(0,Z,px0-.55,5.8,px0+.55,5.84,0,S('#14161a'));
  fe(0,Z,px0-.2,5.42,.19,.19,S('#262a2e'));fe(0,Z,px0-.2,5.42,.17,.17,em(col,Z,1.25));
  if(Z>1.5)glow(sx(px0-.2,Z),sy(5.42,Z),Math.max(8,Math.min(1.5*F/Z,180)),col,LT.night?.85:.45);
  if(Z<60)ftext(String(cd),px0+.22,Z,5.42,.3,em(col,Z,1.2),true)})}
// roundabout island: red-white kerb, planting, monument, chevron boards
function island(q){const zc=q.z-Dw,S=(c,k=1)=>shade(c,k,Math.max(1,zc)),Ri=RB_R+.35,N=44;
 const ring=(r,y)=>{const a=[];for(let i=0;i<N;i++){const t=i/N*6.2832,z=Math.max(.6,zc+Math.sin(t)*r);a.push(sx(Math.cos(t)*r,z),sy(y,z))}return a};
 poly(ring(Ri+.5,0),S('#cfc9b8',.9));
 for(let i=0;i<N;i++){const t0=i/N*6.2832,t1=(i+1)/N*6.2832,s0=Math.sin(t0),s1=Math.sin(t1);if(s0>.05&&s1>.05)continue;const z0=Math.max(.6,zc+s0*Ri),z1=Math.max(.6,zc+s1*Ri),x0=Math.cos(t0)*Ri,x1=Math.cos(t1)*Ri;poly([sx(x0,z0),sy(.28,z0),sx(x1,z1),sy(.28,z1),sx(x1,z1),sy(0,z1),sx(x0,z0),sy(0,z0)],S(i%4<2?'#e3dece':'#b8372f',.95))}
 poly(ring(Ri,.28),S('#3c7a38',.9));poly(ring(Ri*.78,.3),S('#2f6b30',.9));
 for(let i=0;i<22;i++){const t=R(i,3)*6.2832,r=Ri*(.45+R(i,4)*.4),zz=zc+Math.sin(t)*r;if(zz<1)continue;fe(Math.cos(t)*r,zz,0,.36,.17,.11,S(PK(['#e8527a','#f2c230','#f4f0e8','#e27a2c'],R(i,5)),1))}
 if(zc>1.2){tree({X:-3.0,id:41,big:1},Math.max(1,zc+1.6));tree({X:3.1,id:42,big:1},Math.max(1,zc+1.4))}
 if(zc>.9){rrp(0,zc,-1.4,.28,1.4,1.0,.05,S('#e6e1d0'));rrp(0,zc,-.62,1.0,.62,3.4,.04,S('#d9d3c0'));rrp(0,zc,-.8,3.4,.8,3.7,.03,S('#cfc8b2'));tpz(0,zc,[[-.55,3.7],[.55,3.7],[0,5.1]],S('#d4a72c',1.05));fr(0,zc,-.04,5.0,.04,5.7,S('#d4a72c'));
  if(LT.night){glow(sx(0,zc),sy(2.6,zc),Math.max(20,Math.min(5.5*F/zc,300)),'#ffd27a',.45)}}
 if(zc>3.5){tree({X:-3.6,id:43,big:0},Math.max(1,zc-1.6));tree({X:3.7,id:44,big:0},Math.max(1,zc-1.6))}
 for(let i=0;i<5;i++){const X=(i-2)*1.55,zb=zc-Math.sqrt(Math.max(0,Ri*Ri-X*X))-.12;if(zb<.9||zb>90)continue;rrp(X,zb,-.55,.5,.55,1.3,.04,S('#15171a'));const sh_=(u,w)=>poly([sx(X+u,zb),sy(.62,zb),sx(X+u+w,zb),sy(.9,zb),sx(X+u,zb),sy(1.18,zb),sx(X+u-.14,zb),sy(1.18,zb),sx(X+u+w-.14,zb),sy(.9,zb),sx(X+u-.14,zb),sy(.62,zb)],em('#f5c518',zb,1.1));sh_(-.28,.3);sh_(.08,.3)}}
// ---- night lighting helpers for vehicles
function vfx(o,Z){if(Z<1.2||Z>110||o.k==='ped'||o.k==='wlk'||o.k==='cone'||o.k==='pot'||o.k==='stall'||o.k==='marshal'||o.k==='officer'||o.k==='stool')return;const X=o.X,back=o.v>=0;let h=.8,sp=.4,n=1;const col=back?'#ff2a1a':'#fff2c8';
 if(o.k==='moto'){sp=.2;h=back?.74:.85}else if(o.k==='car'){sp=(o.w||1.8)*.36;n=2;h=back?.95:.75}else if(o.k==='bus'){sp=1.0;n=2;h=back?1.0:1.05}else if(o.k==='truck'){sp=.9;n=2;h=1.0}
 for(let i=0;i<n;i++){const x=n===1?X:X+(i?sp:-sp),px_=sx(x,Z),py=sy(h,Z),r=Math.max(6,(back?.9:1.5)*F/Z);glow(px_,py,Math.min(r,90),col,back?.55:.7);
  const y0=sy(0,Z),yl=y0+Math.min(60,16*F/Z),y1=sy(.3,Z);ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createLinearGradient(0,y1,0,yl);g.addColorStop(0,back?'rgba(255,40,20,0)':'rgba(255,240,200,0)');g.addColorStop(.35,back?'rgba(255,40,20,.26)':'rgba(255,240,200,.28)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;const w=Math.max(1.5,.18*F/Z);ctx.fillRect(px_-w,y1,w*2,Math.max(1,yl-y1));ctx.restore()}}
// ---- side-view vehicle for cross traffic
function latVeh(o,Z0){const Z=Z0+o.w/2;if(Z<.7)return;const X=o.X,d=o.vx>=0?1:-1,S=(c,k=1)=>shade(c,k,Z),night=LT.night||LT.wet;
 const Lq=(a,b,v0,v1,r,c)=>rrp(X,Z,Math.min(a*d,b*d),v0,Math.max(a*d,b*d),v1,r,c);
 fe(X,Z,0,.02,o.len*.55,.05,'rgba(0,0,0,.32)');
 if(o.k==='moto'){fe(X,Z,-.62*d,.3,.3,.3,S('#15171a'));fe(X,Z,.62*d,.3,.3,.3,S('#15171a'));fe(X,Z,-.62*d,.3,.13,.13,S('#9a9a96'));fe(X,Z,.62*d,.3,.13,.13,S('#9a9a96'));
  Lq(-.8,-.05,.38,.82,.12,S(o.col));Lq(-.1,.42,.28,.42,.03,S('#222'));Lq(.36,.55,.4,1.08,.06,S(o.col));Lq(.38,.64,1.02,1.1,.03,S('#222'));
  Lq(-.62,-.05,.78,.88,.05,S('#1b1b1d'));
  Lq(-.12,.3,.46,.92,.06,S(o.pants||'#202226'));Lq(-.5,.08,.88,1.58,.12,S(o.shirt||'#4a6fa5'));Lq(.0,.5,1.1,1.24,.04,S(o.shirt||'#4a6fa5'));fe(X,Z,.06*d,1.74,.13,.15,S(o.helm||'#d9d9d4'));
  fe(X,Z,.62*d,.98,.06,.06,em('#fff4d0',Z));fe(X,Z,-.8*d,.62,.05,.05,S(night?'#ff3a2a':'#b0271f'));
  if(night){glow(sx(X+.62*d,Z),sy(.98,Z),Math.max(5,.9*F/Z),'#fff2c8',.6);glow(sx(X-.8*d,Z),sy(.62,Z),Math.max(5,.7*F/Z),'#ff2a1a',.5)}}
 else{const L=o.len,suv=o.shape==='suv',col=o.col;
  Lq(-L/2,L/2,.32,.98,.14,S(col));
  tpz(X,Z,suv?[[-L*.36*d,.98],[-L*.32*d,1.62],[L*.3*d,1.62],[L*.4*d,.98]]:[[-L*.3*d,.98],[-L*.2*d,1.45],[L*.16*d,1.45],[L*.3*d,.98]],S(col,.92));
  tpz(X,Z,suv?[[-L*.33*d,1.03],[-L*.3*d,1.55],[L*.27*d,1.55],[L*.35*d,1.03]]:[[-L*.26*d,1.03],[-L*.18*d,1.38],[L*.13*d,1.38],[L*.25*d,1.03]],glassG(Z,1.0,1.6,night));
  Lq(-.02,.02,1.0,1.55,0,S(col,.8));
  [-1,1].forEach(s=>{fe(X,Z,s*L*.31,.34,.36,.36,S('#15171a'));fe(X,Z,s*L*.31,.34,.19,.19,S('#b8bcc0'))});
  Lq(L/2-.14,L/2,.62,.78,.03,em('#fff4d0',Z));Lq(-L/2,-L/2+.12,.66,.8,.03,S(night?'#ff3a2a':'#b0271f'));
  if(night){glow(sx(X+(L/2-.1)*d,Z),sy(.7,Z),Math.max(8,1.4*F/Z),'#fff2c8',.7);glow(sx(X-(L/2-.05)*d,Z),sy(.72,Z),Math.max(6,.9*F/Z),'#ff2a1a',.55)}}}
// ---- junction hints (drawn on the canvas, never block the view)
function chip(x,y,t,col,bg){ctx.save();ctx.font='700 13px "Segoe UI",Arial,sans-serif';const w=Math.max(70,ctx.measureText(t).width*1.22+26);ctx.fillStyle=bg||'rgba(10,22,44,.78)';ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x-w/2,y-14,w,28,14);else ctx.rect(x-w/2,y-14,w,28);ctx.fill();ctx.fillStyle=col||'#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y+1);ctx.restore()}
function hints(){jamHint();if(state!=='play'||TR||!NJ)return;const jz=NJ.z-Dw,st=JSt(NJ),BL='rgba(31,95,176,.9)';
 if(!NJ.rb){if(st.s==='r'&&jz>0&&jz<46){const w=st.wt||0;if(w>=3)chip(CX,H*.5,'Cross traffic clearing · get ready','#fff0c8','rgba(120,80,10,.88)');else{chip(CX,H*.5,w>.05?'Red light · hold still':'Red light · STOP and wait 3 s','#ffe0dc','rgba(130,18,14,.85)');chip(CX,H*.5+34,String(Math.max(1,Math.ceil(3-w))),'#ffd0cc','rgba(130,18,14,.85)')}}
  else if(jz>5&&jz<44)chip(CX,H*.5,'Junction ahead · steer ◀ or ▶ to turn');
  if(jz>-3.2&&jz<3.2){chip(CX-230,H*.5,'◀ Turn left','#fff',BL);chip(CX+230,H*.5,'Turn right ▶','#fff',BL)}}
 else{if(jz>6&&jz<46)chip(CX,H*.5,'Roundabout · keep right, go around the island');
  else if(jz>-3&&jz<=8)chip(CX+190,H*.5,'Hold ▶ to exit right','#fff',BL);
  else if(jz<=-4.6&&jz>-15)chip(CX-190,H*.5,'Hold ◀ to exit left','#fff',BL)}}
// ---- turning: pan between old street and new street (rider yaws through the corner)
let TR=null,NJ=null,trCool=0;
const cA=document.createElement('canvas'),cB=document.createElement('canvas');cA.width=cB.width=W;cA.height=cB.height=H;const xA=cA.getContext('2d'),xB=cB.getContext('2d');
function prepop(){for(let i=0;i<9;i++){const n0=objs.length;spawnOne(.3,true);for(let k=n0;k<objs.length;k++)objs[k].z=22+Math.random()*100}}
function trStart(dir){TR={dir,t:0,T:2.2,px0:px,s0:SALT,old:objs};objs=[];spawnT=2.5;prepop();K.l=K.r=0;tgt=null;addPopup(dir<0?'Turned left':'Turned right','#9dffb0');beep(520,.08)}
function trStep(dt){TR.t+=dt;sv=TR.dir*2.4*Math.sin(Math.PI*Math.min(1,TR.t/TR.T));speed=Math.min(speed,10);inv=Math.max(inv,.25);for(const o of TR.old){o.z+=(o.v-speed/3.6)*dt;o.X+=(o.vx||0)*dt}if(TR.t>=TR.T)finishTurn()}
function finishTurn(){if(!TR)return;SALT=TR.s0+1;TR=null;px=PX0;sv=0;tgt=null;trCool=3}
function drawTurn(dt){const u0=Math.min(1,TR.t/TR.T),u=u0*u0*(3-2*u0),dir=TR.dir,sob=objs,spx=px;
 SALT=TR.s0;objs=TR.old;px=TR.px0;drawScene(dt,false,true);xA.clearRect(0,0,W,H);xA.drawImage(c,0,0,W,H);
 SALT=TR.s0+1;objs=sob;px=PX0;drawScene(0,false,true);xB.clearRect(0,0,W,H);xB.drawImage(c,0,0,W,H);
 SALT=TR.s0;px=spx;
 const PAN=W+60,offA=-dir*PAN*u,offB=offA+dir*PAN;
 ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.translate(CX,H*.62);ctx.rotate(-dir*.07*Math.sin(Math.PI*u));ctx.scale(1.08,1.08);ctx.translate(-CX,-H*.62);
 const blur=Math.sin(Math.PI*u);
 ctx.drawImage(cA,offA,0);ctx.drawImage(cB,offB,0);
 if(blur>.2){ctx.globalAlpha=.28*blur;ctx.drawImage(cA,offA-dir*16,0);ctx.drawImage(cB,offB-dir*16,0);ctx.globalAlpha=1}
 const sx0=dir>0?offA+W:offA-60;const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,shade('#8e8470',.7,14));g.addColorStop(.5,shade('#b3a68a',.8,14));g.addColorStop(1,shade('#6e6a62',.7,10));ctx.fillStyle=g;ctx.fillRect(sx0,0,60,H);
 if(LT.night){ctx.fillStyle='rgba(255,210,120,.9)';for(let i=0;i<4;i++)ctx.fillRect(sx0+14+(i%2)*22,40+Math.floor(i/2)*60,10,18)}
 ctx.restore();overlay(dt)}
// ---- per-step junction logic: traffic lights, cross traffic, roundabout, island, turn trigger
function mkCar(X,z,vx){const su=Math.random()<.4;return{k:'car',lat:1,sub:'car',shape:su?'suv':'sedan',h:su?1.7:1.45,X,z,len:su?4.7:4.6,w:su?1.9:1.85,v:0,vx,solid:1,ph:0,col:PK(['#c9ccd0','#1d1f23','#f1f1ee','#b3262a','#27406b'],Math.random()),id:Math.random()*99}}
function spawnCross(q,jz){const d=Math.random()<.5?1:-1,z=jz-2.9+(d>0?0:2.5)+Math.random()*.5,vx=d*(5+Math.random()*3),car=Math.random()<.32;{const o=car?mkCar(-d*26,z,vx):mkMoto(-d*26,0,{lat:1,z,vx,w:.85});o.cr=1;o.jq=q.z;o.vx0=vx;objs.push(o)}}
// ---- v6: ring traffic that really circulates, car-following, vehicles that obey the lights
const RING_L=[{r:6.0},{r:7.4}],RING_W=.66,sstep=u=>u*u*(3-2*u);
function ringX(bx,dz){const Rt=9.5+Math.min(1,Math.abs(bx)/RW)*.4,u=Math.max(0,1-Math.abs(dz)/14);if(u<=0)return bx;const t=bx>=0?Rt:-Rt;return bx+(t-bx)*sstep(u)}
function spawnRing(q,half,lane){const L=RING_L[lane],t0=half?Math.PI:0,car=Math.random()<.34,o=car?mkCar(0,0,1):mkMoto(0,0,{lat:1,vx:1,w:.85});
 for(const q2 of objs)if(q2.ring){const ang=Math.abs(Math.atan2(Math.sin(q2.th-t0),Math.cos(q2.th-t0))),need=(q2.len+o.len)/2/((q2.r+L.r)/2)+.3;if(Math.abs(q2.r-L.r)<(q2.w+o.w)/2-.05&&ang<need)return}
 const wz0=q.z+L.r*Math.sin(t0),x0=L.r*Math.cos(t0);for(const v of objs)if(isV(v)&&Math.abs(v.z+v.len/2-(wz0-Dw))<(v.len+o.len)/2+1&&Math.abs(v.X-x0)<(v.w+o.w)/2+.8)return;
 Object.assign(o,{ring:1,rq:q.z,rl:lane,th:t0,t1:t0+Math.PI,om:RING_W,r:L.r,fa:0,z:99,X:0});objs.push(o)}
function ringStep(o,dt){o.th+=o.om*dt;o.ph+=dt;const jz=o.rq-Dw,c=Math.cos(o.th),s=Math.sin(o.th);o.vx=-s*o.om*o.r;o.v=c*o.om*o.r;o.lat=Math.abs(c)<.72;if(o.lat&&Math.abs(o.vx)<.01)o.vx=.01;o.X=o.r*c;o.z=jz+o.r*s-(o.lat?o.w:o.len)/2;o.fa=Math.min(1,o.fa+dt*1.8);if(o.th>=o.t1)o.dead=1}
function crossBusy(jz){return objs.some(o=>(o.cr&&Math.abs(o.z-jz)<8&&Math.abs(o.X)<8.4)||(o.zeb&&Math.abs(o.X)<RW+.6&&Math.abs(o.z-jz+6)<4))}
const isV=o=>!o.ring&&!o.lat&&(o.k==='moto'||o.k==='car'||o.k==='bus'||o.k==='truck')&&!o.hit;
function crossStep(dt){const C=objs.filter(o=>o.cr&&!o.hit);for(const a of C){const dir=a.vx0>0?1:-1,ax=Math.abs(a.X),st=JSt({z:a.jq});let tg=Math.abs(a.vx0);
  if(a.X*dir<0&&ax>7.4&&st.s!=='r')tg=Math.min(tg,Math.sqrt(2*3*Math.max(0,ax-7.4)));
  for(const b of C){if(b===a||(b.vx0>0?1:-1)!==dir||Math.abs(a.z-b.z)>(a.w+b.w)/2+.3)continue;const gap=dir>0?b.X-a.X-(a.len+b.len)/2:a.X-b.X-(a.len+b.len)/2;if(gap<-.5)continue;if(gap<1.6+Math.abs(a.vx)*.5)tg=Math.min(tg,Math.abs(b.vx)*(gap<.9?.5:.95))}
  const cur=Math.abs(a.vx),nv=cur+(tg-cur)*Math.min(1,dt*(tg<cur?4:1.3));a.vx=dir*Math.max(nv,.001)}}
function predX(a,pz){let X=a.bx===undefined?a.X:a.bx;for(const q of JN())if(q.rb)X=ringX(X,(q.z-Dw)-pz);return X}
function aiStep(dt,live){if(live)crossStep(dt);const PD=objs.filter(o=>o.ped&&!o.hit&&Math.abs(o.X)<RW+.5),V=objs.filter(isV),RG=live?objs.filter(o=>o.ring):[],JJ=live?JN().filter(q=>!q.rb):[];
 for(const a of V){if(a.v0===undefined)a.v0=a.v;const dir=a.v0>=0?1:-1;let tg=Math.abs(a.v0);const ac=a.z+a.len/2;
  for(const b of V){if(b===a||(b.v0>=0?1:-1)!==dir)continue;if(Math.abs(a.X-b.X)>(a.w+b.w)/2+.15)continue;
   const gap=dir>0?b.z-(a.z+a.len):a.z-(b.z+b.len);if(gap<-.3)continue;const safe=1.8+Math.abs(a.v)*.6;if(gap<safe)tg=Math.min(tg,Math.abs(b.v)*(gap<1.2?.5:.95))}
  for(const q of JJ){const st=JSt(q),zj=q.z-Dw;if(st.s==='g')continue;const gap=dir>0?(zj-9)-(a.z+a.len):a.z-(zj+9);if(gap<-.2||gap>40)continue;const sp=Math.abs(a.v);if(st.s==='y'&&gap<sp*sp/5)continue;tg=Math.min(tg,Math.sqrt(2*3*Math.max(0,gap-.4)))}
  for(const p of PD){if(Math.abs(a.X-(p.X+p.vx*1.4))>a.w/2+.9)continue;const gap=dir>0?p.z-(a.z+a.len):a.z-(p.z+.5);if(gap>-.3&&gap<8)tg=Math.min(tg,Math.sqrt(2*3*Math.max(0,gap-.9)))}
  for(const r of RG){if(Math.abs(ac-r.z)>16)continue;const rl=r.lat?r.w:r.len,rw=r.lat?r.len:r.w;for(const t of[0,.45,.9,1.5]){const pzc=ac+a.v*t,dx=Math.abs(predX(a,pzc)-(r.X+r.vx*t)),dz=Math.abs(pzc-(r.z+rl/2+r.v*t));if(dx<(a.w+rw)/2+.6&&dz<(a.len+rl)/2+.9){tg=0;break}}}
  if(a.hold)tg=0;const cur=Math.abs(a.v),nv=cur+(tg-cur)*Math.min(1,dt*(tg<cur?4:1.3));a.v=dir*Math.max(nv,.001)}}
// ---- v6 pedestrians: articulated walkers, varied outfits, real flow on both pavements
const SKIN=['#c99772','#d8a77f','#b98458','#e0b894','#a87650'],HAIRC=['#17130f','#241b14','#33261b','#17130f'],TOPC=['#d9d9d4','#3d6fb5','#c44a3a','#4a8a5a','#e5b63a','#8a5ab5','#2f2f33','#e8a4b8','#7fb3c8','#b5733a','#f0eadb'],BOTC=['#2d3a55','#202226','#4a4f58','#5a4a3a','#41567a','#6b6f78'],SUNC=['#e8a4b8','#a9c8ea','#cdb4e6','#f2d9a0','#9fd3b4','#d9d9d4'],BAGC=['#c8402e','#2f6fb5','#2a2d30','#e5b63a','#4a8a5a','#8a5ab5'];
const pk6=a=>a[Math.floor(Math.random()*a.length)];
const WK=[['office',.17],['casual',.24],['student',.14],['sun',.16],['dress',.06],['phone',.09],['gan',.05],['old',.05],['smoker',.04]];
function pickKind(){let r=Math.random(),a=0;for(const [k,w] of WK){a+=w;if(r<a)return k}return'casual'}
function mkWalker(kind,X,z,v,o2){
 const o={k:'wlk',kind,X,z,v,v0:v,vx:0,len:.5,w:.55,solid:0,ph:Math.random()*9,id:Math.random()*99,skin:pk6(SKIN),hair:pk6(HAIRC),top:pk6(TOPC),bot:pk6(BOTC),sc:1,fa:1,mask:Math.random()<.38};
 if(kind==='office'){o.top=pk6(['#f0eadb','#a9c8ea','#d9d9d4','#e8e0c8']);o.bot=pk6(['#202226','#2d3a55','#4a4f58']);if(Math.random()<.45)o.bag='#2a2d30';o.bagT='sh'}
 else if(kind==='student'){o.top='#f4f2ea';o.bot=pk6(['#2d3a55','#202226']);o.bag=pk6(BAGC);o.bagT='bp';o.sc=.93+Math.random()*.08}
 else if(kind==='sun'){o.top=pk6(SUNC);o.bot=pk6(['#202226','#2d3a55','#6b6f78']);o.mask=1;o.hat=Math.random()<.35?'cone':'cap';o.sleeve=o.top;o.glove=pk6(['#e8e0c8','#2a2d30','#f2f2f2']);if(Math.random()<.3)o.parasol=pk6(['#e8a4b8','#7fb3c8','#2f2f33','#d9534f'])}
 else if(kind==='dress'){o.dress=pk6(['#f0eadb','#d9534f','#4a8a5a','#7fb3c8','#e5b63a']);o.top=o.dress;o.bot='#f2f2f2';o.hair='#17130f';if(Math.random()<.25)o.hat='cone'}
 else if(kind==='phone'){o.phone=1}
 else if(kind==='gan'){o.top='#c8402e';o.bot='#a8946a';o.hat='cone';o.mask=1;o.gan=1;o.v=o.v0=v*.75;o.baskC=pk6(['#a8743a','#c8a45a'])}
 else if(kind==='old'){o.hair='#bdbdb8';o.top=pk6(['#8a8f7a','#b5a58a','#7fa3b0']);o.v=o.v0=v*.7;o.sc=.95;o.mask=0}
 else if(kind==='smoker'){o.top=pk6(TOPC);o.stand=1;o.v=o.v0=0}
 else{if(Math.random()<.22){o.short=1}if(Math.random()<.3)o.hat='cap'}
 if(Math.random()<.12&&!o.hat&&kind!=='gan')o.hoodie=1;
 return Object.assign(o,o2||{})}
// ---- drawing
const limb=(X,Z,x0,y0,x1,y1,w,col)=>{ctx.strokeStyle=col;ctx.lineWidth=Math.max(.9,w*F/Z);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sx(X+x0,Z),sy(y0,Z));ctx.lineTo(sx(X+x1,Z),sy(y1,Z));ctx.stroke()};
function pedFig(o,Z){if(o.cheer&&Z>.7){const cj=Math.abs(Math.sin(o.ph*5+o.id))*.15*(o.sc||1);ctx.save();ctx.translate(0,-cj*F/Z);pedFig0(o,Z);ctx.restore()}else pedFig0(o,Z)}
function pedFig0(o,Z){if(Z<.7)return;const X=o.X,sc=o.sc||1,S=(c,k=1)=>shade(c,k,Z),top=o.top||o.shirt||'#4c86c6',bot=o.bot||o.pants||'#2d3a55',skin=o.skin||'#c99772',hair=o.hair||'#1c1c1c';
 const hat=o.hat===true?'cone':o.hat,side=Math.abs(o.vx||0)>.35,ds=(o.vx||0)>=0?1:-1,mv=Math.abs(o.v||0)>.15||side,front=!side&&((o.v||0)<=0),ph=o.ph*(mv?(o.kind==='kid'?9:o.kind==='old'?5:6.4):0),sw=mv?Math.sin(ph):Math.sin(o.ph*.9)*.04;
 const hip=.92*sc,sho=1.4*sc,hy=1.58*sc,bob=mv?Math.abs(Math.cos(ph))*.025*sc:0;
 fe(X,Z,0,.02,.32*sc,.05,'rgba(0,0,0,.3)');
 if(Z>42){fr(X,Z,-.11*sc,0,.11*sc,.9*sc,S(bot));fr(X,Z,-.19*sc,.88*sc,.19*sc,1.46*sc+bob,S(o.dress&&!side?o.dress:top));fe(X,Z,0,hy+bob,.1*sc,.12*sc,S(skin));if(hat==='cone'||o.gan)tpz(X,Z,[[-.34,1.66*sc],[.34,1.66*sc],[0,1.95*sc]],S('#e6d9a8'));else fe(X,Z,0,hy+.06*sc+bob,.1*sc,.07*sc,S(hair));return}
 const dress=o.dress,legCol=o.short?skin:bot;
 // gánh pole behind figure when seen from the side is skipped; draw first in front/back view
 // legs
 if(!side){for(const i of[-1,1]){const lf=mv?Math.max(0,sw*i)*.11*sc:0,lx=i*.095*sc;limb(X,Z,lx,hip,lx*1.05,lf+.05,.125*sc,S(dress?o.skin:legCol));fe(X,Z,lx*1.05,lf+.03,.075*sc,.04*sc,S('#1c1c1c'))}}
 else{for(const i of[-1,1]){const a=mv?sw*i:0,fx=ds*a*.3*sc,lf=Math.max(0,-a*ds*i)*.05;limb(X,Z,0,hip,fx,lf+.05,.12*sc,S(dress?o.skin:legCol));fe(X,Z,fx+ds*.04*sc,lf+.03,.085*sc,.04*sc,S('#1c1c1c'))}}
 // skirt / ao dai
 if(dress){const hem=.3*sc;if(!side)tpz(X,Z,[[-.17*sc,hip+.1],[.17*sc,hip+.1],[.23*sc+Math.abs(sw)*.02,hem],[-.23*sc-Math.abs(sw)*.02,hem]],S(dress));else tpz(X,Z,[[-.1*sc,hip+.1],[.1*sc,hip+.1],[.15*sc,hem],[-.15*sc,hem]],S(dress));if(!side)for(const i of[-1,1])limb(X,Z,i*.08*sc,hem+.02,i*.09*sc,.07,.1*sc,S('#f2f2f2'))}
 // gánh: pole + baskets (street-ward view only)
 const gan=o.gan&&!side;
 if(gan){const bw=.88,by=.78*sc+Math.sin(ph*2)*.03*sc;ctx.strokeStyle=S('#6b4a2a');ctx.lineWidth=Math.max(1,.045*F/Z);ctx.beginPath();ctx.moveTo(sx(X-bw-.1,Z),sy(sho+.02-Math.sin(ph*2)*.015,Z));ctx.lineTo(sx(X+bw+.1,Z),sy(sho+.02+Math.sin(ph*2)*.015,Z));ctx.stroke();ctx.lineWidth=Math.max(.5,.014*F/Z);ctx.beginPath();for(const sg of[-1,1]){ctx.moveTo(sx(X+sg*bw,Z),sy(sho,Z));ctx.lineTo(sx(X+sg*(bw-.18),Z),sy(by+.17,Z));ctx.moveTo(sx(X+sg*bw,Z),sy(sho,Z));ctx.lineTo(sx(X+sg*(bw+.18),Z),sy(by+.17,Z))}ctx.stroke();for(const sg of[-1,1]){fe(X,Z,sg*bw,by,.26,.14,S(o.baskC||'#a8743a'));fe(X,Z,sg*bw,by+.12,.26,.06,S('#6b4a2a'));fe(X,Z,sg*bw,by+.15,.2,.04,S(sg>0?'#d85a2a':'#d9a02e'))}}
 // torso
 const tw=(o.kind==='sun'||dress?.17:.2)*sc;
 if(!side)rrp(X,Z,-tw,.9*sc,tw,1.46*sc+bob,.07*sc,S(dress?dress:top));else rrp(X,Z,-.11*sc,.9*sc,.11*sc,1.46*sc+bob,.05*sc,S(top));
 if(o.hoodie&&!side){rrp(X,Z,-.15*sc,1.38*sc,.15*sc,1.5*sc,.05,S(top,.8))}
 // bags on back/front
 if(o.bag&&o.bagT==='bp'){if(front){ctx.strokeStyle=S(o.bag);ctx.lineWidth=Math.max(.8,.04*F/Z);ctx.beginPath();for(const i of[-1,1]){ctx.moveTo(sx(X+i*.1*sc,Z),sy(1.43*sc,Z));ctx.lineTo(sx(X+i*.12*sc,Z),sy(1.0*sc,Z))}ctx.stroke()}else if(side)rrp(X,Z,-ds*.2*sc-.09*sc,.95*sc,-ds*.2*sc+.09*sc,1.4*sc,.04,S(o.bag));else rrp(X,Z,-.16*sc,.95*sc,.16*sc,1.4*sc,.05,S(o.bag))}
 if(o.bag&&o.bagT==='sh'){ctx.strokeStyle=S('#2a2d30');ctx.lineWidth=Math.max(.7,.025*F/Z);ctx.beginPath();ctx.moveTo(sx(X-.17*sc,Z),sy(1.42*sc,Z));ctx.lineTo(sx(X+.2*sc,Z),sy(.95*sc,Z));ctx.stroke();rrp(X,Z,.14*sc,.8*sc,.34*sc,1.02*sc,.03,S(o.bag))}
 if(o.bag&&o.bagT==='bp2'){rrp(X,Z,-.16*sc,.95*sc,.16*sc,1.4*sc,.05,S(o.bag))}
 if(o.kind==='xoi'&&o.bag){rrp(X,Z,-.17*sc,.95*sc,.17*sc,1.42*sc,.05,S(o.bag))}
 // arms
 const sl=o.sleeve||(o.short?top:top),hc=o.glove||skin;
 if(!side){for(const i of[-1,1]){let hx=i*.28*sc,hyy=.9*sc+(mv?sw*i*.05*sc:0);if(o.phone&&i>0){hx=.1*sc;hyy=1.42*sc}if(gan){hx=i*.5;hyy=sho-.02}if(o.cheer){hx=i*.33*sc;hyy=1.8*sc+Math.sin(o.ph*9+i*2)*.07}if(o.parasol&&i>0){hx=.26*sc;hyy=1.3*sc}if(o.kind==='smoker'&&i>0){hx=.09*sc;hyy=1.4*sc}limb(X,Z,i*tw,sho-.03,hx,hyy,.095*sc,S(sl));fe(X,Z,hx,hyy,.05*sc,.05*sc,S(hc))}
  if(o.phone)rrp(X,Z,.06*sc,1.4*sc,.15*sc,1.55*sc,.015,S('#15171a'))}
 else{for(const i of[-1,1]){const hx=ds*(mv?sw*i*.22*sc:0)+ds*.02,hyy=.92*sc;limb(X,Z,0,sho-.03,hx,hyy,.09*sc,S(sl));fe(X,Z,hx,hyy,.05*sc,.05*sc,S(hc))}}
 // head, hair, mask, hat
 const hxo=side?ds*.015:0;fe(X,Z,hxo,hy+bob,.105*sc,.125*sc,S(skin));
 if(!front&&!side)fe(X,Z,0,hy+.015*sc+bob,.108*sc,.122*sc,S(hair));else{fe(X,Z,hxo-(side?ds*.03*sc:0),hy+.05*sc+bob,.108*sc,.085*sc,S(hair));if(side)fe(X,Z,hxo-ds*.07*sc,hy-.01*sc+bob,.05*sc,.1*sc,S(hair))}
 if(o.mask&&(front||side)){const mx=side?ds*.06*sc:0;rrp(X,Z,mx-.075*sc,hy-.1*sc+bob,mx+.075*sc,hy-.015*sc+bob,.03,S('#f2f2ee'))}
 if(hat==='cone'||o.gan){const hb=hy+.06*sc+bob;tpz(X,Z,[[-.37*sc,hb],[.37*sc,hb],[0,hb+.3*sc]],S('#e6d9a8'));tpz(X,Z,[[-.37*sc,hb],[.37*sc,hb],[.3*sc,hb+.03*sc],[-.3*sc,hb+.03*sc]],S('#c9b97c'))}
 else if(hat==='cap'){fe(X,Z,hxo,hy+.07*sc+bob,.115*sc,.06*sc,S(o.top,.7));fr(X,Z,-.12*sc+(side?ds*.1*sc:0),hy+.05*sc+bob,.12*sc+(side?ds*.1*sc:0),hy+.075*sc+bob,S(o.top,.7))}
 // parasol
 if(o.parasol){const py=hy+.62*sc;limb(X,Z,.26*sc,1.3*sc,.26*sc,py,.018,S('#444'));fe(X,Z,.26*sc,py,.52*sc,.14*sc,S(o.parasol));fe(X,Z,.26*sc,py-.03,.5*sc,.09*sc,S(o.parasol,.78))}
 if(o.kind==='smoker'&&Z<14){ctx.fillStyle='rgba(235,235,235,.55)';const t=o.ph;for(let k=0;k<3;k++){const u=(t*.6+k*.33)%1;ctx.beginPath();ctx.arc(sx(X+.1*sc+Math.sin(u*5+k)*.05,Z),sy(1.5*sc+u*.5,Z),Math.max(.6,(.02+u*.04)*F/Z),0,7);ctx.fill()}}}
function walkSpawn(z,groupOK){const side=Math.random()<.5?-1:1,dir=Math.random()<.5?1:-1,kind=pickKind();
 const lane=side*(RW+(dir>0?.95:1.42)),sp=dir*(1.0+Math.random()*.55);
 for(const q of objs)if(q.k==='wlk'&&Math.sign(q.X)===side&&Math.abs(q.z-z)<1.6&&Math.abs(q.X-lane)<.6)return 0;
 const wz=Dw+z;for(const q of JN()){if(q.rb&&Math.abs(wz-q.z)<RB_G+2)return 0}
 const a=mkWalker(kind,lane,z,sp);a.grp=a.id;if(kind==='smoker')a.X=side*(RW+2.02);objs.push(a);
 if(groupOK&&kind!=='gan'&&kind!=='smoker'){const r=Math.random();
  if(r<.16){objs.push(mkWalker(pk6(['casual','student','sun','office']),lane,z+(dir>0?-1:1)*.95,sp,{lead:a,grp:a.id,v:a.v,v0:a.v}))}
  else if(r<.24){const k=mkWalker('casual',lane,z+(dir>0?-.8:.8),sp,{lead:a,grp:a.id,v:a.v,v0:a.v,sc:.62,top:pk6(['#e8a4b8','#7fb3c8','#e5b63a','#c44a3a']),bot:'#2d3a55',mask:0,kind:'kid',short:1,hat:null,hoodie:0,bag:pk6(BAGC),bagT:'bp'});objs.push(k)}}
 return 1}
const DENS={q1:1.25,cholon:1.3,q4:1.25,q10:1.1,q11:1.0,q3:.9,q6:1.1,q2:.8,q7:.7,q12:.75};
function walkStep(dt,live,ev){
 if(!walkStep.init){walkStep.init=1;for(let i=0;i<22;i++)walkSpawn(5+Math.random()*105,true)}
 walkStep.t=(walkStep.t||0)-dt;
 if(walkStep.t<=0){const d=(DENS[dk()]||1)*(LT.night?.8:1)*(LT.wet?.75:1);walkStep.t=(5.6/Math.max(2.4,ev+1.3))/d*(.6+Math.random()*.8);if(objs.filter(o=>o.k==='wlk').length<40)walkSpawn(112+Math.random()*8,true)}
 const W=objs.filter(o=>o.k==='wlk'),RB=JN().filter(q=>q.rb),ST=objs.filter(o=>o.k==='stall');
 for(const a of W){const dir=a.v0>0?1:a.v0<0?-1:0,sd=Math.sign(a.X);
  if(a.lead&&!a.lead.dead)a.v=a.lead.v;else if(dir){let tg=Math.abs(a.v0);for(const b of W){if(b===a||b.grp===a.grp||Math.sign(b.v0)!==dir||Math.sign(b.X)!==sd||Math.abs(a.X-b.X)>.4)continue;const gap=dir>0?b.z-a.z-.5:a.z-b.z-.5;if(gap>-.2&&gap<1.1)tg=Math.min(tg,Math.abs(b.v)*.92)}
   const cur=Math.abs(a.v);a.v=dir*Math.max(.001,cur+(tg-cur)*Math.min(1,dt*3))}
  const near=ST.some(s=>Math.sign(s.X)===sd&&Math.abs(s.z-a.z)<2.2);const base=sd*(RW+(dir>0?.95:1.42)),tx=base;
  if(a.bX===undefined)a.bX=a.X;if(dir)a.bX+=Math.max(-dt*.9,Math.min(dt*.9,tx-a.bX));let XX=a.bX;for(const q of RB){const dz=(q.z-Dw)-a.z,u=Math.max(0,1-Math.abs(dz)/16);if(u>0)XX+=(sd*(RB_O+(dir>0?1.7:2.3))-XX)*sstep(u)}a.X=XX}}

function pickCross(){let k;do{k=pickKind()}while(k==='gan'||k==='smoker');return k}
function spawnZebra(q,jz){const sd=Math.random()<.5?-1:1,zz=jz-6.4+Math.random()*1.3;
 if(objs.some(o=>o.ped&&Math.abs(o.z-zz)<.9&&Math.abs(o.X-sd*(RW+.9))<1.2))return;
 objs.push(Object.assign(mkWalker(pickCross(),sd*(RW+.9),zz,0),{k:'ped',ped:1,solid:1,v:0,v0:0,vx:-sd*(1.1+Math.random()*.35),id:1,zeb:1}))}
// ---- v6 arrival: the finish arch is built on the real district street, with a cheering crowd, confetti and fireworks
const ARRD={q1:{c:['#ffd23d','#d9453b','#2f6fb5','#ffffff'],deco:'flag',em:['🎭','🏪','☕']},q2:{c:['#7fd0c8','#f4a6b8','#ffe08a','#ffffff'],deco:'flag',em:['🌅','☕','🏙️']},q3:{c:['#6bbf59','#f4d35e','#ffffff','#e98fb0'],deco:'flower',em:['🐢','☕','🌳']},cholon:{c:['#d9302a','#f2c230','#d9302a','#f2c230'],deco:'lantern',em:['🏮','🛕','🥮']},q4:{c:['#ffcf6b','#ff8a3d','#ffe9a8','#ffffff'],deco:'bulb',em:['🦪','⛴️','🍲']},q6:{c:['#d9302a','#f2c230','#e67e22','#d9302a'],deco:'lantern',em:['🏬','🍜','🏮']},q7:{c:['#35b6c9','#ffffff','#ff7aa8','#ffd23d'],deco:'flag',em:['🌉','🏙️','🌳']},q10:{c:['#ff7aa8','#ffd23d','#ff9ac0','#ffffff'],deco:'flower',em:['💐','🍜','🌳']},q11:{c:['#d9302a','#f2c230','#3fb6a8','#ff7aa8'],deco:'lantern',em:['🎡','🏮','☕']},q12:{c:['#4aa35a','#f29a2e','#ffffff','#2f6fb5'],deco:'flag',em:['🥬','🌿','💻']}};
let ARR=null;
function arrInit(){const d=ARRD[dk()]||ARRD.q1;ARR={t:0,d,cf:[]};speed=0;objs=[];
 for(let i=0;i<24;i++){const sd=i%2?1:-1,o=mkWalker(pickCross(),sd*(RW+.85+Math.random()*1.1),5+Math.random()*40,0);o.cheer=1;o.v=o.v0=0;o.ph=Math.random()*9;objs.push(o)}
 for(let i=0;i<8;i++){const sd=i%2?1:-1,o=mkWalker(pickCross(),sd*(RW-.4-Math.random()*.5),6+Math.random()*12,0);o.cheer=1;o.v=o.v0=0;o.ph=Math.random()*9;objs.push(o)}
 for(let i=0;i<4;i++){const sd=i%2?1:-1,o=mkWalker('casual',sd*(RW+.8+Math.random()*.8),4+Math.random()*10,0,{sc:.62,top:pk6(['#e8a4b8','#7fb3c8','#e5b63a','#c44a3a']),bot:'#2d3a55',kind:'kid',short:1,mask:0});o.cheer=1;o.v=o.v0=0;o.ph=Math.random()*9;objs.push(o)}}
const quadG=(x0,x1,z0,z1,col)=>poly([sx(x0,z0),sy(0,z0),sx(x1,z0),sy(0,z0),sx(x1,z1),sy(0,z1),sx(x0,z1),sy(0,z1)],col);
function arrItems(L){const d=ARR.d,ZA=15;
 L.push({z:ZA+.3,d:()=>{const Z=ZA;for(let i=0;i<14;i++){const x0=-RW+i*RW*2/14,x1=x0+RW*2/14;quadG(x0,x1,Z,Z+.6,shade(i%2?'#f2f2f2':'#1b1b1b',1,Z));quadG(x0,x1,Z+.6,Z+1.2,shade(i%2?'#1b1b1b':'#f2f2f2',1,Z))}}});
 L.push({z:ZA,d:()=>arch(ZA)});
 for(const zb of[7,24,34])L.push({z:zb,d:()=>bunting(zb)});
 for(const sd of[-1,1])L.push({z:ZA-.4,d:()=>balloons(sd,ZA-.4)})}
function arch(Z){if(Z<1)return;const d=ARR.d,X0=RW+.55,E=(c,k=1)=>LT.night?em(c,Z,k):shade(c,k,Z);
 for(const sd of[-1,1]){const x=sd*X0;fr(x,Z,-.17,0,.17,5.15,shade('#d9d4c4',1,Z));for(let i=0;i<8;i++)fr(x,Z,-.17,i*.6,.17,i*.6+.3,shade(d.c[i%2],1,Z))}
 rrp(0,Z,-(X0+.55),3.75,X0+.55,5.35,.1,shade(d.c[0],.9,Z));rrp(0,Z,-(X0+.42),3.85,X0+.42,5.25,.08,E('#14202b'));
 ftext('FINISH',0,Z,4.89,.5,E('#ffe27a'),true,6.2);ftext(HOODS[dk()]?HOODS[dk()].name:'',0,Z,4.27,.34,E('#ffffff'),true,6.4);
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';const fs=Math.max(8,.7*F/Z);ctx.font=Math.round(fs)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';ctx.fillText(d.em[0],sx(-(X0-.05),Z),sy(4.65,Z));ctx.fillText(d.em[1],sx(X0-.05,Z),sy(4.65,Z));ctx.restore();
 if(LT.night){glow(sx(0,Z),sy(4.55,Z),Math.max(30,6*F/Z),'#ffd27a',.35)}}
function bunting(Z){if(Z<1)return;const d=ARR.d,N=16,xa=-(RW+2.3),xb=RW+2.3,y0=5.2,sg=.55,E=(c,k=1)=>LT.night?em(c,Z,k):shade(c,k,Z),t=tnow;
 const P=i=>{const u=i/N;return[xa+(xb-xa)*u,y0-Math.sin(u*Math.PI)*sg]};
 ctx.strokeStyle=shade('#2a2a2e',1,Z);ctx.lineWidth=Math.max(.8,.02*F/Z);ctx.beginPath();for(let i=0;i<=N;i++){const[p,q]=P(i);i?ctx.lineTo(sx(p,Z),sy(q,Z)):ctx.moveTo(sx(p,Z),sy(q,Z))}ctx.stroke();
 for(let i=0;i<N;i++){const[x1,y1]=P(i),[x2,y2]=P(i+1),x=(x1+x2)/2+Math.sin(t*2.4+i)*.04,y=(y1+y2)/2,col=d.c[i%d.c.length];
  if(d.deco==='flag')tpz(x,Z,[[-.2,y],[.2,y],[0,y-.45]],E(col));
  else if(d.deco==='lantern'){fr(x,Z,-.03,y-.04,.03,y,E('#6b4a2a'));fe(x,Z,0,y-.28,.17,.22,E(col));fr(x,Z,-.07,y-.5,.07,y-.46,E('#f2c230'));if(LT.night)glow(sx(x,Z),sy(y-.28,Z),Math.max(5,.5*F/Z),'#ff9a4a',.5)}
  else if(d.deco==='flower'){fe(x,Z,0,y-.14,.17,.17,E(col));fe(x,Z,0,y-.14,.06,.06,E('#ffd23d'));fe(x,Z,.12,y-.05,.1,.05,E('#4aa35a'))}
  else{fe(x,Z,0,y-.12,.07,.1,E('#fff3c0'));if(LT.night)glow(sx(x,Z),sy(y-.12,Z),Math.max(4,.35*F/Z),'#ffd27a',.6)}}}
function balloons(sd,Z){if(Z<1)return;const d=ARR.d,x0=sd*(RW+.55),t=tnow;ctx.strokeStyle=shade('#777',1,Z);ctx.lineWidth=Math.max(.6,.012*F/Z);
 for(let i=0;i<7;i++){const bx=x0+sd*(.1+(i%3)*.3)+Math.sin(t*1.3+i*1.7)*.07,by=5.75+(i%4)*.35+Math.sin(t*1.1+i)*.05,col=d.c[i%d.c.length];ctx.beginPath();ctx.moveTo(sx(x0,Z),sy(5.15,Z));ctx.lineTo(sx(bx,Z),sy(by-.3,Z));ctx.stroke();fe(bx,Z,0,by,.24,.3,shade(col,1,Z));fe(bx,Z,-.07,by+.08,.06,.09,'rgba(255,255,255,.5)')}}
function arrFx(dt){const d=ARR.d;
 // confetti
 if(ARR.t<10||Math.random()<.15){for(let i=0;i<3&&ARR.cf.length<170;i++)ARR.cf.push({x:Math.random()*W,y:-12,vx:(Math.random()-.5)*50,vy:70+Math.random()*110,r:Math.random()*6.28,vr:(Math.random()-.5)*9,c:pk6(d.c.concat(['#ffd23d','#ffffff'])),w:6+Math.random()*6,h:3+Math.random()*4,s:Math.random()*9})}
 ctx.save();for(const p of ARR.cf){p.y+=p.vy*dt;p.x+=p.vx*dt+Math.sin(ARR.t*3+p.s)*22*dt;p.r+=p.vr*dt;if(p.x>.23*W&&p.x<.71*W&&p.y>.14*H&&p.y<.32*H)continue;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r*.3);ctx.scale(Math.cos(p.r),1);ctx.fillStyle=p.c;ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);ctx.restore()}ctx.restore();
 ARR.cf=ARR.cf.filter(p=>p.y<H+14);
 updateFireworks(dt);
 // headline
 const pop=1+Math.sin(ARR.t*4)*.02,txt='🎉 WELCOME TO '+(HOODS[dk()]?HOODS[dk()].name:destination).toUpperCase()+' 🎉';ctx.save();ctx.translate(W/2,40);ctx.scale(pop,pop);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 23px Arial, "Segoe UI", sans-serif';ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle='rgba(23,37,34,.85)';ctx.strokeText(txt,0,0);ctx.fillStyle='#fff7c2';ctx.fillText(txt,0,0);ctx.restore()}
function drawArrive(dt){if(!ARR)arrInit();ARR.t+=dt;px+=(.9-px)*Math.min(1,dt*1.6);sv*=.9;speed=0;for(const o of objs)o.ph+=dt;drawScene(dt);arrFx(dt)}
// ---- v7: cars built from real 3D surfaces (deck, sloped glass, tapered cabin, side panel) so they read as cars, not boxes
function carBody3(o,Z,S,back,suv,H,bt,night,L,W2){
 const X=o.X,sd=(o.X-camX)>0?-1:1,col=o.col,hw0=W2*.97,hw=y=>y<=bt?hw0:hw0-(hw0-(suv?.66:.6))*(y-bt)/Math.max(.01,H-bt);
 const Pt=(x,y,u)=>{const z=Math.max(.55,Z+u);return[sx(X+x,z),sy(y,z)]};
 const Q=(pts,fill)=>{ctx.fillStyle=fill;ctx.beginPath();pts.forEach((p,i)=>{const q=Pt(p[0],p[1],p[2]);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.closePath();ctx.fill()};
 const prof=suv?(back?[[0,1.02],[.14,bt+.02],[.35,bt+.02],[1.0,H],[L-.9,H],[L-.5,bt],[L,.95]]:[[0,.92],[1.0,.98],[1.1,bt],[1.9,H],[L-.7,H],[L,bt]])
  :(back?[[0,.97],[.14,bt+.01],[1.05,bt+.01],[1.85,H],[3.05,H],[3.5,bt+.02],[L-.15,.9]]:[[0,.88],[1.1,.93],[1.2,bt],[1.9,H],[3.0,H],[3.55,bt+.02],[L-.1,.98]]);
 const gi=suv?[2,5]:[2,5];
 for(let i=prof.length-2;i>=0;i--){const A=prof[i],B=prof[i+1],sl=(B[1]-A[1])/Math.max(.05,B[0]-A[0]);if(B[1]<A[1]-.015)continue;
  const q=[[-hw(A[1]),A[1],A[0]],[hw(A[1]),A[1],A[0]],[hw(B[1]),B[1],B[0]],[-hw(B[1]),B[1],B[0]]];
  if(sl>.3){Q(q,glassG(Z+(A[0]+B[0])/2,A[1],B[1],night));
   // reflection
   Q([[-hw(A[1])*.8,A[1]+.04,A[0]+.02],[-hw(A[1])*.1,A[1]+.04,A[0]+.02],[-hw(B[1])*.1,B[1]-.03,B[0]-.02],[-hw(B[1])*.8,B[1]-.03,B[0]-.02]],'rgba(255,255,255,.10)')}
  else Q(q,S(col,B[1]>=H-.01?1.12:1.04))}
 // greenhouse side window on the camera side
 const g=prof.slice(gi[0],gi[1]+1),sw=[];g.forEach((p,i)=>{const y=(i===0||i===g.length-1)?bt+.04:p[1]-.05;sw.push([sd*hw(p[1])*.99,y,p[0]+(i===0?.1:i===g.length-1?-.1:0)])});
 Q(sw,S('#1b2a33'));
 const mid=(g[0][0]+g[g.length-1][0])/2;Q([[sd*hw(bt+.2),bt+.04,mid-.05],[sd*hw(H-.1),H-.06,mid-.05],[sd*hw(H-.1),H-.06,mid+.04],[sd*hw(bt+.2),bt+.04,mid+.04]],S(col,.85));
 // body side panel with rounded ends, sill and belt line
 const xs=sd*hw0;
 Q([[xs,.3,.1],[xs,.3,L-.1],[xs,.55,L-.02],[xs,bt,L-.05],[xs,bt+.01,.05],[xs,.55,.0]].map(p=>p),S(col,.8));
 Q([[xs,.3,.1],[xs,.3,L-.1],[xs,.42,L-.08],[xs,.42,.08]],S(col,.5));
 Q([[xs,bt-.12,.1],[xs,bt-.12,L-.1],[xs,bt-.08,L-.1],[xs,bt-.08,.1]],S(col,1.25));
 Q([[xs,.42,L*.42],[xs,bt-.14,L*.42],[xs,bt-.14,L*.42+.03],[xs,.42,L*.42+.03]],S(col,.55));
 // wheels
 for(const u of[.95,L-.85]){wheelS(X+xs-sd*.04,Z+u,.32,S('#111214'))}
 // mirrors (at the A-pillar base, beside the glass)
 const mu=back?prof[2][0]+.15:prof[2][0]-.05;for(const s2 of[-1,1]){const q=Pt(s2*(hw(bt)+.1),bt+.08,mu),r=Math.max(1,.11*F/(Z+mu));ctx.fillStyle=S(col,.8);ctx.beginPath();ctx.ellipse(q[0],q[1],r,r*.6,0,0,7);ctx.fill()}}
function carNew(o,Z){const X=o.X,S=(c,k=1)=>shade(c,k,Z),back=o.v>=0,col=o.col,taxi=o.sub==='taxi',night=LT.night||LT.wet,suv=o.shape==='suv',H=o.h||1.45,W2=suv?.95:.92,pc=taxi?'#f1c40f':'#f6f6f0',bt=suv?1.05:.98;
 fe(X,Z,0,.02,1.08,.08,'rgba(0,0,0,.35)');
 rrp(X,Z,-.82,0,-.56,.42,.07,S('#0f1012'));rrp(X,Z,.56,0,.82,.42,.07,S('#0f1012'));
 if(Z>70){rrp(X,Z,-W2,.2,W2,bt,.1,S(col));tpz(X,Z,[[-.7,bt],[-.58,H],[.58,H],[.7,bt]],S('#25323b'));return}
 carBody3(o,Z,S,back,suv,H,bt,night,o.len,W2);
 rrp(X,Z,-W2,.2,W2,bt,.15,vg(Z,.2,bt,S(col,1.12),S(col,.78)));
 rrp(X,Z,-W2+.04,bt-.07,W2-.04,bt,.04,S(col,1.25));
 if(back){
  rrp(X,Z,-W2+.02,.2,W2-.02,.42,.07,vg(Z,.2,.42,S(suv?'#8d9498':'#3a3b3f'),S('#18191b')));
  const on=night||o.brake;for(const sd of[-1,1]){if(suv){rrp(X,Z,sd<0?-W2:.72,.68,sd<0?-.72:W2,1.2,.05,S(on?'#e9302a':'#a31b17'));rrp(X,Z,sd<0?-W2+.05:.77,.74,sd<0?-.77:W2-.05,1.14,.03,S('#4a0d0b'))}
   else{tpz(X,Z,[[sd<0?-.93:.5,.66],[sd<0?-.5:.93,.66],[sd<0?-.5:.93,.9],[sd<0?-.93:.5,.94]],S(on?'#ff3a2a':'#a31b17',on?1.1:1));rrp(X,Z,sd<0?-.9:.55,.72,sd<0?-.58:.9,.82,.03,S('#4a0d0b'))}
   if(on)glow(sx(X+sd*.75,Z),sy(.8,Z),Math.max(6,1.5*F/Z),'#ff2a1a',.85)}
  if(!suv)rrp(X,Z,-.5,.8,.5,.85,0,S('#c3c8cc'));rrp(X,Z,-.3,.44,.3,.62,.02,S(pc));if(Z<24)ftext(plateTxt(o),X,Z,.53,.1,S('#1a1a1a'),true);
  for(const sd of[-1,1])rrp(X,Z,sd<0?-.86:.74,.26,sd<0?-.74:.86,.34,.02,S('#d9302a'))
 }else{
  tpz(X,Z,[[-.52,.46],[.52,.46],[.46,.82],[-.46,.82]],S('#15161a'));tpz(X,Z,[[-.1,.7],[0,.62],[.1,.7],[0,.78]],S('#c3c8cc'));rrp(X,Z,-.52,.64,.52,.68,0,S('#c3c8cc'));
  for(const sd of[-1,1]){tpz(X,Z,[[sd<0?-.9:.56,.68],[sd<0?-.56:.9,.68],[sd<0?-.6:.86,.86],[sd<0?-.9:.58,.84]],S('#ecf1f4',1.05));rrp(X,Z,sd<0?-.88:.6,.8,sd<0?-.6:.88,.84,0,S('#ffffff'));glow(sx(X+sd*.72,Z),sy(.76,Z),Math.max(8,2.2*F/Z),'#fff4cc',night?1:.4)}
  rrp(X,Z,-W2+.02,.2,W2-.02,.44,.07,vg(Z,.2,.44,S('#26272a'),S('#111213')));rrp(X,Z,-.3,.28,.3,.42,.02,S(pc));
  for(const sd of[-1,1])rrp(X,Z,sd<0?-.84:.62,.26,sd<0?-.62:.84,.36,.03,S('#0f1012'))}
 if(taxi){const zr=Z+2.3;rrp(X,zr,-.26,H+.03,.26,H+.16,.04,S('#f3e03a'));if(back)rrp(X,Z,-.9,.62,.9,.7,0,S('#1f8f4a'))}}
// ---- v8: street congestion levels + jam waves (queue forms ahead, rider must slow/stop, queue releases front to back)
const TLN=['calm','normal','busy','jammed'],TLV={};
function trLevels(){const k=dk(),h=hoodNow();if(!h)return[1];if(TLV[k])return TLV[k];let kh=0;for(const c of k)kh=(kh*31+c.charCodeAt(0))%997;
 const a=h.streets.map((r,i)=>{const x=R(i*13+kh,77);return x<.22?0:x<.55?1:x<.84?2:3});a[0]=Math.min(a[0],1);if(a.length>1&&!a.some(v=>v>=2))a[1+(kh%(a.length-1))]=2;if(a.length>2&&!a.some(v=>v===3))a[a.length-1]=Math.max(a[a.length-1],2);return TLV[k]=a}
function trIdx(){const h=hoodNow();if(!h)return 0;const d=(stats.dist||0);let ix=0;h.streets.forEach((r,i)=>{if(d>=r[0])ix=i});return ix}
function trLvl(){const a=trLevels();return a[Math.min(a.length-1,trIdx())]}
window.fpTraf={lvl:trLvl,names:TLN};
const jamSp=()=>[1.4,1,.72,.55][trLvl()];
const jamCap=()=>[8,11,14,17][trLvl()]+2;
const JM={cur:null,next:9,t:0,idx:-1,gap:0};
function jamCar(X,z,v){const taxi=Math.random()<.3,su=!taxi&&Math.random()<.4,o={k:'car',sub:taxi?'taxi':'car',X,z,len:su?4.7:4.5,w:su?1.9:1.85,v,solid:1,ph:Math.random()*9,col:taxi?'#f2f2ee':PK(['#c9ccd0','#1d1f23','#f1f1ee','#b3262a','#27406b','#7a8085'],Math.random()),id:Math.random()*99,shape:su?'suv':'sedan',h:su?1.7:1.45};return o}
function jamHits(o){return objs.filter(q=>q.solid&&!q.lat&&!q.ring&&!q.dead&&Math.abs(q.X-o.X)<(q.w+o.w)/2+.15&&q.z<o.z+o.len+1.2&&q.z+q.len>o.z-1.2)}
function jamOK(lvl){if(state!=='play'||TR||ARR||lvl<1)return false;const h=hoodNow();if(!h)return false;if(Dw+125>h.len*KM-30)return false;
 for(const q of JN()){const d=q.z-Dw;if(d>-12&&d<100)return false}return true}
function startJam(lvl){const rows=lvl>=3?6:lvl===2?5:4,list=[];let z=60+Math.random()*10;const cruise=2.6+Math.random()*1.6;
 for(let r=0;r<rows;r++){let x=.5,mx=1.8;const row=[];while(x<3.9){const car=Math.random()<.2&&x+1.85<=4.0,w=car?1.85:.72,o=car?jamCar(x+w/2,z,2.4):mkMoto(x+w/2+(Math.random()-.5)*.08,2.4+Math.random()*.6,{z});row.push(o);mx=Math.max(mx,car?4.6:1.8);x+=w+.1+Math.random()*.08}
  row.forEach(o=>{o.z=z;o.vx=0;o.weave=0;o.blink=0;o.jam=1;o.hold=true;o.v0=cruise+Math.random()*.8;o.brake=1;o.row=r;{const hs=jamHits(o);if(hs.every(q=>q.z>35&&!q.jam&&(q.k==='moto'||q.k==='car'||q.k==='bus'||q.k==='truck'))){hs.forEach(q=>q.dead=1);objs.push(o);list.push(o)}}});z+=mx+.9+Math.random()*.5}
 if(list.length<5)return false;
 JM.cur={age:0,stuck:0,wait:2.8+Math.random()*3.4,phase:'hold',veh:list,lvl,rel:0,horn:0};JM.gap=0;return true}
function endJam(){JM.cur=null;const l=trLvl();JM.next=l>=3?9+Math.random()*7:l===2?15+Math.random()*10:l===1?26+Math.random()*14:99}
function jamStep(dt){if(state!=='play'){return}JM.t+=dt;const ix=trIdx(),lvl=trLvl();
 if(ix!==JM.idx){JM.idx=ix;if(!JM.cur){const lo=lvl>=3?5:lvl===2?8:lvl===1?16:99;JM.next=Math.min(JM.next,lo+Math.random()*5)}
  if(lvl>=2&&(stats.dist||0)>8)showActionToast(lvl>=3?'Very busy street: expect traffic jams':'Busy street: traffic may stop')}
 if(!JM.cur){JM.next-=dt;if(JM.next<=0){if(!jamOK(lvl)||!startJam(lvl))JM.next=2.5}return}
 const J=JM.cur;J.age+=dt;J.veh=J.veh.filter(v=>objs.includes(v)&&!v.hit);
 if(!J.veh.length||J.age>60){endJam();return}
 const tail=Math.min(...J.veh.map(v=>v.z)),head=Math.max(...J.veh.map(v=>v.z+v.len));
 if(J.phase==='hold'){
  J.horn-=dt;if(J.horn<=0&&tail<45&&tail>0){J.horn=1.2+Math.random()*2.2;beep(340+Math.random()*120,.1)}
  if(tail<22&&tail>-1.5&&speed<8)J.stuck+=dt;
  const passed=tail<-1.5,tooLong=J.age>26;
  if(J.stuck>=J.wait||passed&&(J.stuck+=dt)>=2||tooLong){J.phase='go';const o=J.veh.slice().sort((a,b)=>b.z-a.z);let t0=JM.t+.3;o.forEach((v,i)=>{v.relAt=t0+i*.12+(v.row||0)*.28+Math.random()*.18});showActionToast('Traffic is moving. Go!')}}
 else{let alive=0;for(const v of J.veh){if(v.relAt!==undefined&&JM.t>=v.relAt&&v.hold){v.hold=false;v.brake=0}if(v.z+v.len>-4)alive++}
  if(!alive||J.age>45||(J.veh.every(v=>!v.hold)&&Math.max(...J.veh.map(v=>Math.abs(v.v)))>1.5&&tail<-6)){endJam()}}}
function jamHint(){const J=JM.cur;if(state!=='play'||TR||!J||J.phase!=='hold')return;const tail=Math.min(...J.veh.map(v=>v.z));
 if(tail>6&&tail<52&&speed>12)chip(CX,H*.5,'🚦 Traffic jam ahead · slow down','#fff0c8','rgba(150,70,10,.9)');
 else if(tail<=22&&tail>-1.5){const left=Math.max(1,Math.ceil(J.wait-J.stuck));chip(CX,H*.5,speed<8?'Waiting for traffic to move…':'Queue ahead · brake and wait','#ffe9c4','rgba(120,70,10,.88)');if(speed<8&&J.stuck>0)chip(CX,H*.5+34,String(left),'#ffe9c4','rgba(120,70,10,.88)')}}
// ---- v8: traffic police officer (Vietnamese CSGT khaki uniform, peaked cap with red band, white gloves, belt and cross strap, red baton)
function officerNew(o,Z){const X=o.X,S=(c,k=1)=>shade(c,k,Z),ph=o.ph||0,t=tnow+ph,stop=Math.floor(t/4)%2,sw=Math.sin(tnow*3.2+ph),uni='#c8a85a',uniD='#b0903f',pant='#8e7a45',skin='#c99772',vest=Math.sin(ph*7.3)>.15;
 fe(X,Z,0,.02,.36,.05,'rgba(0,0,0,.3)');
 if(Z>55){rrp(X,Z,-.2,0,.2,.9,.04,S(pant));rrp(X,Z,-.24,.88,.24,1.46,.06,S(vest?'#c8e04a':uni));fe(X,Z,0,1.6,.11,.12,S(skin));rrp(X,Z,-.17,1.7,.17,1.82,.02,S(uni));return}
 // legs + boots
 for(const sd of[-1,1]){const x0=sd<0?-.17:.03;tpz(X,Z,[[x0,.12],[x0+.14,.12],[x0+.13,.92],[x0+.01,.92]],S(pant));rrp(X,Z,x0-.01,0,x0+.16,.13,.03,S('#17171a'));rrp(X,Z,x0-.02,0,x0+.17,.04,.02,S('#0b0b0d'))}
 // trousers stripe + belt
 rrp(X,Z,-.19,.84,.19,.93,.02,S('#16161a'));rrp(X,Z,-.04,.85,.04,.92,.01,S('#d9b64a'));
 // tunic
 tpz(X,Z,[[-.25,.88],[.25,.88],[.27,1.43],[-.27,1.43]],S(uni));
 rrp(X,Z,-.27,1.37,.27,1.47,.05,S(uniD));
 // high-visibility vest for some officers
 if(vest){tpz(X,Z,[[-.22,.95],[-.1,.95],[-.07,1.43],[-.22,1.43]],S('#d4ec3c'));tpz(X,Z,[[.1,.95],[.22,.95],[.22,1.43],[.07,1.43]],S('#d4ec3c'));rrp(X,Z,-.23,1.08,.23,1.12,0,S('#f2f2ea'));rrp(X,Z,-.23,1.26,.23,1.3,0,S('#f2f2ea'))}
 else{ // pockets, buttons, cross strap
  rrp(X,Z,-.2,1.2,-.07,1.32,.01,S(uniD));rrp(X,Z,.07,1.2,.2,1.32,.01,S(uniD));for(let i=0;i<4;i++)fe(X,Z,0,1.0+i*.1,.014,.014,S('#d9b64a'));
  tpz(X,Z,[[-.25,1.42],[-.17,1.42],[.25,.9],[.17,.9]],S('#f4f1e6'))}
 // collar + neck
 tpz(X,Z,[[-.1,1.44],[.1,1.44],[.06,1.52],[-.06,1.52]],S(skin));tpz(X,Z,[[-.13,1.43],[-.04,1.43],[-.01,1.36]],S(uniD));tpz(X,Z,[[.13,1.43],[.04,1.43],[.01,1.36]],S(uniD));
 // shoulders + epaulettes
 for(const sd of[-1,1]){fe(X,Z,sd*.27,1.4,.07,.065,S(uni));rrp(X,Z,sd<0?-.34:.2,1.42,sd<0?-.2:.34,1.46,.01,S('#c8261f'))}
 // arms: stop pose = both arms out; wave pose = baton arm out and bent
 const arm=(sd,ang,len,baton)=>{const x0=sd*.27,y0=1.38,dx=Math.cos(ang)*len*sd,dy=Math.sin(ang)*len;limb(X,Z,x0,y0,x0+dx,y0+dy,.11,S(uni));fe(X,Z,x0+dx,y0+dy,.055,.055,S('#f6f6f2'));if(baton){const bx=x0+dx,by=y0+dy;limb(X,Z,bx,by,bx,by+.55,.035,S('#d63a2d'));limb(X,Z,bx,by+.18,bx,by+.26,.037,S('#fafafa'));limb(X,Z,bx,by+.36,bx,by+.44,.037,S('#fafafa'))}};
 if(stop){arm(-1,.05,.62,false);arm(1,.05,.62,true)}else{arm(-1,-1.3,.58,false);arm(1,.55+sw*.25,.6,true)}
 // head
 fe(X,Z,0,1.62,.098,.118,S(skin));fe(X,Z,-.1,1.62,.02,.04,S(skin,.9));fe(X,Z,.1,1.62,.02,.04,S(skin,.9));
 if(Z<24){for(const sd of[-1,1])fe(X,Z,sd*.04,1.64,.012,.012,S('#17130f'));rrp(X,Z,-.025,1.555,.025,1.565,.005,S('#7a4a3a'));rrp(X,Z,-.07,1.675,-.015,1.68,0,S('#17130f'));rrp(X,Z,.015,1.675,.07,1.68,0,S('#17130f'))}
 // mask (many officers wear one) on some
 if(Math.sin(ph*3.1)>.4)tpz(X,Z,[[-.095,1.57],[.095,1.57],[.07,1.51],[-.07,1.51]],S('#dfe6e8'));
 // peaked cap: crown, red band, black visor, gold badge
 tpz(X,Z,[[-.15,1.72],[.15,1.72],[.185,1.84],[-.185,1.82]],S(uni));rrp(X,Z,-.155,1.715,.155,1.765,.01,S('#c8261f'));fe(X,Z,0,1.71,.15,.028,S('#15151a'));fe(X,Z,0,1.74,.022,.022,S('#e6c24a'));
 // whistle cord
 if(Z<22)limb(X,Z,.06,1.44,.12,1.3,.012,S('#f2f2ea'))}
// ring offset for through traffic near a roundabout
function ringShift(dt){const RB=JN().filter(q=>q.rb);if(!RB.length)return;for(const o of objs){if(!isV(o))continue;if(o.bx===undefined)o.bx=o.X;else o.bx+=(o.vx||0)*dt;let X=o.bx;const c=o.z+o.len/2;for(const q of RB)X=ringX(X,(q.z-Dw)-c);o.X=X}}
// ---- red-light rule: stop 3 s, otherwise a police fine; 3 fines allowed, the 4th ends the ride
window.fpFines=0;window.fpWhy='';
function fineHud(){const el=$('fineCount');if(el)el.textContent='FINES '+Math.min(window.fpFines,3)+'/3';const pe=el&&el.parentElement;if(pe){pe.classList.remove('hitflash');void pe.offsetWidth;pe.classList.add('hitflash')}}
function finePlayer(q,why){window.fpFines++;fineHud();hitFx=1;hitLab='FINED!';hitCol='40,90,230';beep(880,.12);setTimeout(()=>beep(660,.12),130);setTimeout(()=>beep(880,.12),260);speed=Math.max(5,speed*.7);
 if(window.fpFines>3){window.fpWhy='fines';showActionToast('Too many fines! The police stop your ride')}else showActionToast(why==='pave'?'Pavement riding! Police fine '+window.fpFines+'/3':'Red light! Police fine '+window.fpFines+'/3');addPopup(why==='pave'?'Pavement riding – fined':'Ran the red light – fined','#9fc3ff')}
function junctionStep(dt){const J=JN();NJ=null;let best=1e9;trCool=Math.max(0,trCool-dt);
 for(const q of J){const jz=q.z-Dw;if(jz>-14&&jz<best&&jz<70){best=jz;NJ=q}if(jz>70||jz<-14)continue;const st=JSt(q),k=Math.round(q.z);
  if(!q.rb){const d=jz-9;
   if(state==='play'&&st.s==='r'&&d>-.5&&d<24&&speed<5){st.wt=(st.wt||0)+dt;if(st.wt>=3&&st.tm>.1)st.tm=.1}
   if(state==='play'&&d<-.6&&!st.chk){st.chk=1;if(st.s==='r'&&!(st.wt>=3))finePlayer(q)}
   st.tm-=dt;if(st.tm<=0){if(st.s==='r'){if(crossBusy(jz))st.tm=.25;else{st.s='g';st.tm=12+R(k,53)*10}}else if(st.s==='g'){if(jz>16){st.s='y';st.tm=2.6}else st.tm=3}else{st.s='r';st.tm=7+R(k,54)*5;st.wt=0}}
   if(st.s==='r'&&jz>22&&jz<70&&!(st.wt>0)){st.pz=(st.pz||0)-dt;if(st.pz<=0){st.pz=1.6+Math.random()*2.2;spawnZebra(q,jz)}}
   if(st.s==='r'&&jz>-5&&jz<60&&!(st.wt>.3)){st.sp-=dt;if(st.sp<=0){st.sp=.9+Math.random()*1.3;spawnCross(q,jz)}}}
  else{if(jz>-8&&jz<50){st.sp-=dt;if(st.sp<=0){st.sp=.35+Math.random()*.6;spawnRing(q,Math.random()<.5?0:1,Math.random()<.5?0:1)}}
   const R0=RB_R+.6;
   if(state==='play'&&!TR&&jz>-R0&&jz<R0+16){
    if(!st.side)st.side=Math.abs(px)<.3?1:(px>0?1:-1);
    const circ=Math.sqrt(Math.max(0,R0*R0-jz*jz)),cc=jz>0?Math.max(circ,R0*(1-jz/(R0+16))):circ,need=cc+.25;
    if(Math.abs(px)<need){px+=(st.side*need-px)*Math.min(1,dt*5);if(!st.tip&&jz<R0+10){st.tip=1;showActionToast('Roundabout: the bike curves around the island. Keep going, or steer right to exit')}}
    if(inv<=0&&Math.hypot(px,jz)<RB_R+.05){hitBy({k:'kerb'});hitLab='KERB!'}}
   else if(jz>=R0+16){st.side=0;st.tip=0}}}
 if(!TR&&trCool<=0&&NJ&&state==='play'){const jz=NJ.z-Dw;let dir=0;
  if(!NJ.rb){if(jz>-3.2&&jz<3.2){if(px<-1.6&&sv<-1.8)dir=-1;else if(px>1.6&&sv>1.8)dir=1}}
  else{if(jz>-3&&jz<6&&px>RB_R+1.5&&K.r&&sv>.6)dir=1;else if(jz<-5.2&&jz>-15&&px<-.6&&K.l&&sv<-.8)dir=-1}
  if(dir)trStart(dir)}}
// ---- road signs along the street
const SGK=['lim','nopark','noent','nostop','oneway','warnPed','lim','nopark','ped','leftban'];
function roadSigns(L){const s0=Math.floor(Dw/23)-1,s1=Math.floor((Dw+140)/23);
 for(let i=s0;i<=s1;i++){const wz=i*23+R(i,61)*9,z=wz-Dw;if(z<1.5||z>140||R(i,62)>.66||inGap(wz-3,wz+3))continue;const side=R(i,63)<.82?1:-1,t=SGK[Math.floor(R(i,64)*SGK.length)],o={X:side*(RW+.85),t,n:R(i,65)<.5?40:50};L.push({z,d:()=>sgn(o,Math.max(.9,wz-Dw))})}}
// ---- text: perspective-correct, fitted to the board, never overflowing; varied real sign fonts
const FONTS=['bold {s}px "Segoe UI",Tahoma,Arial,"Noto Sans",sans-serif','900 {s}px Tahoma,"Segoe UI",Arial,"Noto Sans",sans-serif','bold {s}px "Trebuchet MS",Tahoma,Arial,sans-serif','bold italic {s}px Georgia,"Times New Roman","Noto Serif",serif','bold {s}px "Segoe UI",Arial,"Noto Sans",sans-serif'];
const tbm=new Map,TT=t=>window.sgTr?window.sgTr(t):t;
function tbit(txt,col,fi){const key=(document.documentElement.lang||'')+'|'+fi+'|'+col+'|'+txt;let v=tbm.get(key);if(v)return v;if(tbm.size>500)tbm.clear();const S=64,T=TT(txt),cv=document.createElement('canvas'),g=cv.getContext('2d');g.font=FONTS[fi].replace('{s}',S);const w=Math.ceil(g.measureText(T).width)+8;cv.width=w;cv.height=Math.ceil(S*1.6);const g2=cv.getContext('2d');g2.font=FONTS[fi].replace('{s}',S);g2.fillStyle=col;g2.textBaseline='alphabetic';g2.textAlign='center';g2.fillText(T,w/2,S*1.17);v={cv,w:cv.width,h:cv.height};tbm.set(key,v);return v}
function wtext(X,za,zb,yc,hgt,txt,col,bold,fi){if(za>zb){const t=za;za=zb;zb=t}if(zb<1.2||za>46)return;fi=fi||0;const b=tbit(txt,col,fi);let wh=hgt*b.h/64,len=wh*b.w/b.h;const maxLen=(zb-za)*.9;if(len>maxLen){const f=maxLen/len;len*=f;wh*=f}
 const zs=(za+zb)/2-len/2,right=(X-camX)>0,xa0=sx(X,Math.max(.75,zs)),xb0=sx(X,zs+len);if(Math.abs(xb0-xa0)<14)return;const N=Math.max(4,Math.min(44,Math.ceil(Math.abs(xb0-xa0)/3))),sw=b.w/N;
 for(let j=0;j<N;j++){const u0=j/N,u1=(j+1)/N,z0=right?zs+len*(1-u0):zs+len*u0,z1=right?zs+len*(1-u1):zs+len*u1;if(Math.min(z0,z1)<.75)continue;const xa=sx(X,z0),xb=sx(X,z1),x0=Math.min(xa,xb),w=Math.abs(xb-xa)+.8;if(x0>W+40||x0+w<-40)continue;const zm=(z0+z1)/2,hp=wh*F/zm;ctx.drawImage(b.cv,j*sw,0,sw,b.h,x0,sy(yc,zm)-hp/2,w,hp)}}
function ftext(txt,X,Z,v,hm,col,bold,maxW){let px_=hm*F/Z;if(px_<5)return;const T=TT(txt);ctx.save();const fam='Arial,"Segoe UI",Tahoma,sans-serif';ctx.font=(bold?'bold ':'')+Math.round(px_)+'px '+fam;if(maxW){const w=ctx.measureText(T).width,mx=maxW*F/Z;if(w>mx){px_*=mx/w;if(px_<4){ctx.restore();return}ctx.font=(bold?'bold ':'')+Math.max(4,Math.round(px_*10)/10)+'px '+fam}}ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(T,sx(X,Z),sy(v,Z));ctx.restore()}

// ---- sign plates
function plate(X,Z,txt,sub){fr(X,Z,-.04,0,.04,2.7,shade('#8a8f94',1,Z));fr(X,Z,-.6,2.55,.6,3.0,shade('#1f5fa6',1,Z));fr(X,Z,-.57,2.58,.57,2.97,shade('#f2f2ea',.2,Z)+'');ctx.save();if(Z<36){ftext(txt,X,Z,2.84,.15,shade('#ffffff',1,Z),true,1.06);ftext(sub,X,Z,2.65,.09,shade('#cfe0f2',1,Z),false,1.0)}ctx.restore()}
function wayboard(X,Z,name,icon){fr(X,Z,-1.0,0,-.93,3.7,shade('#7b7f84',1,Z));fr(X,Z,.93,0,1.0,3.7,shade('#7b7f84',1,Z));fr(X,Z,-1.3,2.3,1.3,3.7,shade('#7a4b24',1,Z));fr(X,Z,-1.25,2.35,1.25,3.65,shade('#f2f2ea',.12,Z)+'');if(Z<60){const parts=wrap(TT(name),17);ftext(icon,X,Z,3.3,.38,shade('#ffffff',1,Z),false);parts.forEach((p,i)=>ftext(p,X,Z,2.9-i*.3,.24,shade('#fff7e0',1,Z),true,2.4))}}
function wrap(t,n){t=String(t).replace(/\s*\(.*\)\s*$/,'');const w=t.split(' '),L=[''];w.forEach(x=>{if((L[L.length-1]+' '+x).trim().length>n&&L.length<3)L.push(x);else L[L.length-1]=(L[L.length-1]+' '+x).trim()});return L.slice(0,2)}
// ---- scene
function drawScene(dt,live,cap){const p=pal;if(p!==LTp||dk()!==KEY0){LTp=p;KEY0=dk();shc.clear();bc.clear()}LT=LTS[p]||LTS[0];tnow+=dt;
 const rise=Math.sin(pph)*.012*Math.min(1,speed/12);jh=(state==='play'||state==='test')?jumpHeight():0;EYE=EYE0+rise+jh*.45;camX=px;hy=HY0+(shake>0?(Math.random()-.5)*shake*14:0);
 ctx.save();ctx.clearRect(0,0,W,H);
 const roll=cap?0:-sv*.008+Math.sin(pph*.5)*.004*Math.min(1,speed/12);ctx.translate(CX,H*.6);ctx.rotate(roll);ctx.translate(-CX,-H*.6);if(shake>0)ctx.translate((Math.random()-.5)*shake*10,0);
 // sky
 const g=ctx.createLinearGradient(0,0,0,hy+4);g.addColorStop(0,LT.sk[0]);g.addColorStop(1,LT.sk[1]);ctx.fillStyle=g;ctx.fillRect(-30,-30,W+60,hy+34);
 if(LT.night){glow(W*.5,hy+6,470,'#ff9a58',.32);glow(W*.2,hy-10,330,'#b84aa0',.24);glow(W*.84,hy-30,300,'#3a7bff',.16)}
 else{const sy_=p===1?hy-30:hy-120,sxp=p===1?W*.3:W*.74;glow(sxp,sy_,p===1?220:160,p===1?'#ffcf8a':'#fff7cf',p===1?.9:.7);ctx.fillStyle=p===1?'#ffe2a8':'#fffbe5';ctx.globalAlpha=p===2?0:1;ctx.beginPath();ctx.arc(sxp,sy_,p===1?34:20,0,7);ctx.fill();ctx.globalAlpha=1;
  ctx.fillStyle=p===2?'rgba(110,122,132,.55)':'rgba(255,255,255,.55)';for(let i=0;i<5;i++){const x0=((i*230+tnow*(6+i*2)-camX*4)%(W+300))-150;ctx.beginPath();ctx.ellipse(x0,40+i*26+(i%2)*14,90+i*14,18+i*3,0,0,7);ctx.fill()}}
 // skyline (far, hazy)
 const wallc=sty().wall||FALL_WALL;for(let l=0;l<2;l++){for(let i=-2;i<24;i++){const bx=i*52+l*26-((camX*(2+l*2))%52),bw=40+R(i,l)*30,bh=(l?28:50)+R(i,l+4)*(l?40:90);ctx.fillStyle=shade(wallc[(i+l*3+8)%wallc.length],.78,l?240:320);ctx.fillRect(bx,hy-bh,bw,bh+3);if(LT.night){ctx.fillStyle='rgba(255,214,140,.8)';const ny=(bh/7)|0,nx=((bw-8)/7)|0;for(let jy=0;jy<ny;jy++)for(let jx=0;jx<nx;jx++)if(R(i*17+jx,jy*3+l)<.38)ctx.fillRect(bx+4+jx*7,hy-bh+5+jy*7,2.4,3);const q=R(i,l+21),nc=PK(NEON,R(i,l+22));if(q<.17){ctx.fillStyle=nc;ctx.fillRect(bx+bw*.5-2,hy-bh+4,3,bh*.8);glow(bx+bw*.5,hy-bh*.5,bh*.75,nc,.3)}else if(q<.3){ctx.fillStyle=nc;ctx.fillRect(bx+3,hy-bh-13,bw-6,11);glow(bx+bw/2,hy-bh-8,bw*.9,nc,.35)}}}}
 // ground base
 ctx.fillStyle=shade(LT.gnd,1,40);ctx.fillRect(-30,hy,W+60,H-hy+30);
 // road
 const rg=ctx.createLinearGradient(0,hy,0,hy+230);rg.addColorStop(0,LT.haze);rg.addColorStop(1,LT.asph);
 const ZN=.55,ZF=180;
 const quadG=(x0,x1,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(sx(x0,ZN),sy(0,ZN));ctx.lineTo(sx(x1,ZN),sy(0,ZN));ctx.lineTo(sx(x1,ZF),sy(0,ZF));ctx.lineTo(sx(x0,ZF),sy(0,ZF));ctx.closePath();ctx.fill()};
 quadG(-RW,RW,rg);
 // sidewalks + kerb
 const wg=ctx.createLinearGradient(0,hy,0,hy+230);wg.addColorStop(0,LT.haze);wg.addColorStop(1,LT.walk);
 quadG(RW,RW+SW,wg);quadG(-RW-SW,-RW,wg);
 for(const sd of[-1,1]){ctx.fillStyle=shade('#c9c3b2',.95,12);ctx.beginPath();ctx.moveTo(sx(sd*RW,ZN),sy(0,ZN));ctx.lineTo(sx(sd*RW,ZF),sy(0,ZF));ctx.lineTo(sx(sd*RW,ZF),sy(.16,ZF));ctx.lineTo(sx(sd*RW,ZN),sy(.16,ZN));ctx.closePath();ctx.fill()}
 // intersections: asphalt across
const h=hoodNow();const IZ=JN();const nearJ=(z,m)=>IZ.some(q=>Math.abs(q.z-z)<(q.rb?RB_O+2:m));const lmk=LT.night?1.5:1;
 for(const q of IZ){const zj=q.z-Dw,hl=q.rb?RB_O:5,a=zj-hl,b=zj+hl;if(b<ZN||a>ZF)continue;const za=Math.max(a,ZN);ctx.fillStyle=rg;ctx.beginPath();ctx.moveTo(sx(-90,za),sy(0,za));ctx.lineTo(sx(90,za),sy(0,za));ctx.lineTo(sx(90,b),sy(0,b));ctx.lineTo(sx(-90,b),sy(0,b));ctx.closePath();ctx.fill();
  if(q.rb){ctx.save();ctx.strokeStyle=shade('#eceadf',lmk,Math.max(6,zj));ctx.lineWidth=Math.max(1,.14*F/Math.max(8,zj));ctx.setLineDash([7,9]);ctx.beginPath();for(let i=0;i<=48;i++){const t=i/48*6.2832,rr=RB_R+3.1,z=Math.max(.6,zj+Math.sin(t)*rr),X=Math.cos(t)*rr;i?ctx.lineTo(sx(X,z),sy(0,z)):ctx.moveTo(sx(X,z),sy(0,z))}ctx.stroke();ctx.restore();
   const zy=zj-RB_O+.6;if(zy>ZN&&zy<80)for(let i=-6;i<6;i++)gq(i*.6,i*.6+.3,zy,zy+.35,shade('#eceadf',lmk,zy))}
  else{const zl=zj-9;if(zl>ZN&&zl<80)gq(-RW+.15,RW-.15,zl,zl+.35,shade('#eceadf',lmk,zl));const zA=zj-16;if(zA>ZN&&zA<80){const c0=shade('#eceadf',lmk,zA);garrow(-1.8,zA,0,c0);garrow(-2.2,zA-.2,-.75,c0);garrow(1.8,zA,0,c0);garrow(2.2,zA-.2,.75,c0)}}
  const zz=zj-(q.rb?RB_O+2.6:7);if(zz>ZN&&zz<90){for(let i=-8;i<=8;i++){gq(i*.5-.18,i*.5+.18,zz,zz+2.6,shade('#eceadf',.95*(LT.night?1.4:1),zz))}}}
 // road wear + markings
 const z0w=Math.floor(Dw/3)*3;for(let z=z0w;z<Dw+80;z+=3){const rz=z-Dw;if(rz<.6)continue;const r=R(z,5);if(r>.97){const xx=(R(z,7)-.5)*2*RW*.7,rr=.32;ctx.fillStyle=shade('#5d6064',1,rz+.3);ctx.beginPath();ctx.ellipse(sx(xx,rz+.3),sy(0,rz+.3),rr*F/(rz+.3),rr*F/(rz+.3)*(EYE/ (rz+.3)),0,0,7);ctx.fill();ctx.strokeStyle=shade('#8a8d90',1,rz+.3);ctx.lineWidth=1;ctx.stroke()}
  if(r<.12){const xx=(R(z,8)-.5)*2*RW*.8;ctx.strokeStyle=shade('#35373b',1,rz);ctx.globalAlpha=.6;ctx.lineWidth=Math.max(1,.04*F/rz);ctx.beginPath();ctx.moveTo(sx(xx,rz),sy(0,rz));ctx.lineTo(sx(xx+(R(z,9)-.5)*1.2,rz+1.5),sy(0,rz+1.5));ctx.stroke();ctx.globalAlpha=1}}
 // wheel tracks (subtle) and kerb storm drains
 for(const tx of[-2.4,-1.2,1.2,2.4]){ctx.globalAlpha=.12;gq(tx-.25,tx+.25,.6,150,'#000');ctx.globalAlpha=1}
 for(let z=Math.floor(Dw/37)*37;z<Dw+110;z+=37){const rz=z+R(z,3)*10-Dw;if(rz<.8||nearJ(z,9))continue;for(const sd of[-1,1]){if(R(z,sd+20)>.55)continue;gq(sd*(RW-.75),sd*(RW-.02),rz,rz+.9,shade('#2a2d31',1,rz));for(let i=1;i<5;i++)gq(sd*(RW-.75),sd*(RW-.02),rz+i*.18,rz+i*.18+.04,shade('#6d7074',1,rz))}}
 if(LT.wet){ctx.globalAlpha=.22;const wgr=ctx.createLinearGradient(0,hy,0,hy+120);wgr.addColorStop(0,'#cfe0ee');wgr.addColorStop(1,'rgba(200,220,240,0)');ctx.fillStyle=wgr;ctx.beginPath();ctx.moveTo(sx(-RW,ZN),sy(0,ZN));ctx.lineTo(sx(RW,ZN),sy(0,ZN));ctx.lineTo(sx(RW,ZF),sy(0,ZF));ctx.lineTo(sx(-RW,ZF),sy(0,ZF));ctx.fill();ctx.globalAlpha=1}
 const zd=Math.floor(Dw/8)*8;for(let z=zd;z<Dw+120;z+=8){const a=z-Dw,b=a+3;if(b<.6)continue;if(nearJ(z,7))continue;gq(-.07,.07,Math.max(a,.6),b,shade('#e8e6da',.95*lmk,a))}
 for(const sd of[-1,1]){const x=sd*(RW-.35);gq(x-.05,x+.05,.6,160,shade('#e8e6da',.8*lmk,50)+'')}
 // sidewalk tile joints
 ctx.lineWidth=1;for(let z=Math.ceil(Dw);z<Dw+34;z++){const rz=z-Dw;if(rz<.7)continue;ctx.strokeStyle=shade('#6e6a5f',1,rz);ctx.globalAlpha=.5;ctx.beginPath();for(const sd of[-1,1]){ctx.moveTo(sx(sd*RW,rz),sy(0,rz));ctx.lineTo(sx(sd*(RW+SW),rz),sy(0,rz))}ctx.stroke();ctx.globalAlpha=1}
 // ---- collect scene items
 const L=[];
 const kb0=Math.floor((Dw-10)/(SL*2)),kb1=Math.floor((Dw+155)/(SL*2));
 for(const side of[-1,1])for(let kb=kb0;kb<=kb1;kb++){for(const b of blocks(side,kb)){if(inGap(b.wz0,b.wz0+b.len))continue;L.push({z:b.wz0-Dw+b.len,d:()=>drawB(b)})}}
 // landmarks (named places): brown wayfinding board near the real shop position
 if(h)h.shops.forEach((s,i)=>{if(s.generic)return;const wz=s.at*KM+16,z=wz-Dw;if(z<.8||z>110)return;L.push({z,d:()=>wayboard((i%2?-1:1)*(RW+SW*.55),Math.max(.9,wz-Dw),s.name,s.icon)})});
 // street-name plates at each junction (blue enamel plates on a pole, real size)
 if(h){h.streets.forEach((s,i)=>{const wz=(i===0?10:s[0]*KM-(JN().some(q=>q.rb&&Math.abs(q.z-s[0]*KM)<1)?19:7)),z=wz-Dw;if(z<.8||z>80)return;const nm=String(s[1]).replace(/^Đường\s+/i,'').toLocaleUpperCase('vi-VN');L.push({z,d:()=>plate(RW+SW*.9,Math.max(.9,wz-Dw),nm,'ĐƯỜNG')})})}
 for(const q of IZ){const k=Math.floor(q.z),zj=q.z-Dw;
  if(q.rb){if(zj>-RB_R-2&&zj<150)L.push({z:Math.max(.9,zj),d:()=>island(q)});
   [[RB_O+30,'warnRound',RW+.9],[RB_O+17,'round',RW+.9],[RB_O+17,'round',-(RW+.9)],[RB_O+17,'lim',-(RW+.9)]].forEach(sg=>{const z=zj-sg[0];if(z>.9&&z<120)L.push({z,d:()=>sgn({X:sg[2],t:sg[1],n:30},Math.max(.9,q.z-Dw-sg[0]))})});
   const zo=zj-RB_O-1.5;if(R(k,31)<.9&&zo>.9&&zo<110)L.push({z:zo,d:()=>officer({X:RW+.5,ph:R(k,5)*9},Math.max(.9,q.z-Dw-RB_O-1.5))});
   const zk=zj-RB_R-.4;if(zk>.9&&zk<110)L.push({z:zk+.01,d:()=>sgn({X:0,t:'keepR',n:0},Math.max(.9,q.z-Dw-RB_R-.4))})}
  else{const st=JSt(q),zg=zj-2.5,zd=zj-24,zo=zj-2.2,zp=zj-4.6,zn=zj-8.5,nm=String(q.n).replace(/^Đường\s+/i,'').toLocaleUpperCase('vi-VN');
   const zs=zj-3.2;if(zs>.9&&zs<120)L.push({z:zs,d:()=>signal({X:-(RW+.35),st},Math.max(.9,q.z-Dw-3.2))});
   if(zg>.9&&zg<120)L.push({z:zg,d:()=>gantry(st,Math.max(.9,q.z-Dw-2.5))});
   if(zd>.9&&zd<120)L.push({z:zd,d:()=>dirSign(nm,Math.max(.9,q.z-Dw-24))});
   if(zn>.9&&zn<110){L.push({z:zn,d:()=>sgn({X:RW+.85,t:'ped'},Math.max(.9,q.z-Dw-8.5))});L.push({z:zn+.01,d:()=>sgn({X:-(RW+.85),t:R(k,77)<.5?'leftban':'nopark'},Math.max(.9,q.z-Dw-8.5))})}
   if(R(k,31)<.9&&zo>.9&&zo<110)L.push({z:zo,d:()=>officer({X:RW+.28,ph:R(k,5)*9},Math.max(.9,q.z-Dw-2.2))});if(R(k,32)<.55&&zp>.9&&zp<110)L.push({z:zp,d:()=>moto({X:RW+1.15,v:0,col:'#f2f2ee',police:1,pass:'#d8b46a',helm2:'#e8c423',shirt:'#d8b46a',helm:'#e8c423',pants:'#cfa95e',glove:'#fafafa',id:R(k,7)},Math.max(.9,q.z-Dw-4.6))})}}
 roadSigns(L);
 // poles, trees, wires, lamps, lanterns, parked bikes
 const pz0=Math.floor(Dw/26)-1,pz1=Math.floor((Dw+150)/26);
 for(let i=pz0;i<=pz1;i++){const wz=i*26+R(i,2)*3,z=wz-Dw;for(const sd of[-1,1]){if(z>.8&&z<150){const o={X:sd*(RW+.45),tr:R(i,sd+3)<.3,lamp:R(i,sd+9)<.6};L.push({z,d:()=>pole(o,Math.max(.9,wz-Dw))});}
   L.push({z:wz+26-Dw+.01,d:()=>wires(wz,wz+26,sd*(RW+.45))})}
  if(R(i,11)<.35)L.push({z:wz-Dw+.02,d:()=>crossWire(wz,-(RW+.45),RW+.45)})}
 const cfg=dc(),tz0=Math.floor(Dw/10)-1,tz1=Math.floor((Dw+150)/10);
 for(let i=tz0;i<=tz1;i++){for(const sd of[-1,1]){const r=R(i,sd*3+1);if(r>cfg.tr*.62)continue;const wz=i*10+R(i,sd+5)*4,z=wz-Dw;if(z<1.2||z>150||inGap(wz-1,wz+1))continue;const o={X:sd*(RW+SW-.5),id:i*3+sd,big:dk()==='q3'||dk()==='q7'};L.push({z,d:()=>tree(o,Math.max(1,wz-Dw))})}}
 // sidewalk life: parked motorbikes, vendors, stools, pedestrians
 const lz0=Math.floor(Dw/7)-1,lz1=Math.floor((Dw+110)/7);
 for(let i=lz0;i<=lz1;i++){for(const sd of[-1,1]){const r=R(i,sd*2+40),wz=i*7+R(i,sd+3)*3,z=wz-Dw;if(z<1||z>110||inGap(wz-1,wz+1))continue;
  if(r<.38){for(let m=0;m<3;m++){const o={X:sd*(RW+1.95+m*.12+R(i,m)*.05),col:PK(['#c44a3a','#2f6fb5','#d9d9d4','#2a2d30','#e5b63a'],R(i,m+6)),v:0};const zz=z+m*.7;L.push({z:zz,d:()=>moto({X:o.X,v:0,col:o.col,noRider:1},Math.max(.9,zz))})}}
  else if(r<.47){const o={X:sd*(RW+1.95),type:'suaDa',shirt:'#e8e8e0',hat:1,got:1};L.push({z,d:()=>stool(o.X,Math.max(.9,z),'#d9534f')});L.push({z:z+.4,d:()=>stool(o.X-sd*.3,Math.max(.9,z+.4),'#3f6fb5')});L.push({z:z+.8,d:()=>stool(o.X+sd*.04,Math.max(.9,z+.8),'#d9534f')})}
  }}
 // objects (traffic, stalls, hazards)
 for(const o of objs){if(o.z<.45||o.z>165)continue;L.push({z:o.z,d:()=>place(o,Math.max(.5,o.z))})}
 // lantern strings (Chợ Lớn style districts) at intervals
 if(cfg.lan){const l0=Math.floor(Dw/47);for(let i=l0;i<l0+4;i++){if(R(i,77)>cfg.lan*.8)continue;const wz=i*47+11,z=wz-Dw;if(z<1.5||z>70||inGap(wz-2,wz+2))continue;L.push({z,d:()=>lstring(null,wz-Dw)})}}
 if(ARR&&state==='win')arrItems(L);
 L.sort((a,b)=>b.z-a.z);for(const it of L)it.d();
 // finish tape
 ctx.restore();
 if(!cap)overlay(dt);
}
function overlay(dt){
 // haze + vignette
 const hz=ctx.createLinearGradient(0,hy-60,0,hy+40);hz.addColorStop(0,'rgba(0,0,0,0)');ctx.globalAlpha=.0;ctx.globalAlpha=1;
 bars();
 const vg=ctx.createRadialGradient(CX,H*.5,H*.35,CX,H*.5,H*.95);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,LT.night?'rgba(0,0,10,.55)':'rgba(10,10,10,.28)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
 if(held.boost&&state==='play'&&stamina>0){ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1.2;ctx.beginPath();for(let i=0;i<22;i++){const a=R(i,Math.floor(tnow*20))*6.283,r0=300+R(i,3)*60,r1=r0+60+R(i,9)*80;ctx.moveTo(CX+Math.cos(a)*r0*1.5,H*.5+Math.sin(a)*r0*.9);ctx.lineTo(CX+Math.cos(a)*r1*1.5,H*.5+Math.sin(a)*r1*.9)}ctx.stroke()}
 if(hitFx>0){const k=hitFx;const vg_=ctx.createRadialGradient(CX,H*.5,H*.25,CX,H*.5,H*.8);vg_.addColorStop(0,'rgba('+hitCol+',0)');vg_.addColorStop(1,'rgba('+hitCol+','+(k*.6)+')');ctx.fillStyle=vg_;ctx.fillRect(0,0,W,H);ctx.save();ctx.globalAlpha=Math.min(1,k*1.6);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+Math.round(46+(1-k)*8)+'px Arial, "Segoe UI", sans-serif';ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle='rgba(110,10,10,.85)';ctx.strokeText(hitLab,CX,H*.55);ctx.fillStyle='#ffffff';ctx.fillText(hitLab,CX,H*.55);ctx.restore();hitFx=Math.max(0,hitFx-dt*1.1)}
 if(inv>0&&Math.floor(tnow*14)%2===0){ctx.fillStyle='rgba(255,255,255,.07)';ctx.fillRect(0,0,W,H)}
 if(!TR)hints();
}
// ---- handlebars and hands (first-person)
function bars(){const look=(typeof riderLooks!=='undefined'&&riderLooks[rider])||{skin:'#d7a07a',jersey:'#2f6fb5',trim:'#fff'};const hb=window.HB||'flat',st=Math.max(-1,Math.min(1,sv/3.4)),ox=st*26,bobY=Math.sin(pph)*1.6*Math.min(1,speed/12)+(shake>0?Math.random()*shake*6:0)-jh*18,skin=look.skin||'#d7a07a',sleeve=look.jersey||'#2f6fb5';
 ctx.save();ctx.translate(CX+ox,H+10+bobY);ctx.rotate(st*.2);
 const dim=LT.night?.55:LT.wet?.8:1,sh=(c,k=1)=>shade(c,k*dim,0);ctx.lineCap='round';ctx.lineJoin='round';
 const bar=(pts,col,w)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();pts(ctx);ctx.stroke()};
 const body=(pts,w,col)=>{bar(pts,sh(col||'#15171a'),w);bar(pts,'rgba(255,255,255,.16)',Math.max(2,w*.2))};
 // front wheel and stem
 ctx.fillStyle=sh('#16181a');ctx.beginPath();ctx.ellipse(0,18,104,66,0,Math.PI,0);ctx.fill();ctx.fillStyle=sh('#2a2e32');ctx.beginPath();ctx.ellipse(0,18,96,58,0,Math.PI,0);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.08)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,18,88,50,0,Math.PI*1.08,Math.PI*1.9);ctx.stroke();
 ctx.fillStyle=sh('#1c1e21');ctx.fillRect(-14,-70,28,86);ctx.fillStyle=sh('#3a3f44');ctx.fillRect(-14,-70,6,86);ctx.fillStyle=sh('#26292d');ctx.fillRect(-30,-90,60,24);
 const hand=(sd,gx,gy,rot,palm)=>{ // forearm + hand wrapped on a grip centred at (gx,gy)
  ctx.fillStyle=sh(sleeve);ctx.beginPath();ctx.moveTo(sd*(gx+40),gy+36);ctx.lineTo(sd*(gx-34),gy+12);ctx.lineTo(sd*(gx-72),gy+130);ctx.lineTo(sd*(gx+80),gy+150);ctx.closePath();ctx.fill();
  ctx.fillStyle=sh(skin,.9);ctx.beginPath();ctx.moveTo(sd*(gx+28),gy+16);ctx.lineTo(sd*(gx-16),gy+4);ctx.lineTo(sd*(gx-24),gy+46);ctx.lineTo(sd*(gx+30),gy+50);ctx.closePath();ctx.fill();
  ctx.fillStyle=sh(skin);ctx.beginPath();ctx.ellipse(sd*gx,gy+2,50,28,sd*-.08+rot,0,7);ctx.fill();
  ctx.fillStyle=sh(skin,1.05);for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(sd*(gx-36+i*21),gy-28+(i%2)*2,12,18,sd*.18,0,7);ctx.fill();ctx.strokeStyle='rgba(60,30,20,.35)';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(sd*(gx-46+i*21),gy-40);ctx.lineTo(sd*(gx-30+i*21),gy-16);ctx.stroke()}
  ctx.fillStyle=sh(skin,1.08);ctx.beginPath();ctx.ellipse(sd*(gx-48),gy-6,17,12,sd*.5,0,7);ctx.fill();ctx.fillStyle='rgba(0,0,0,.16)';ctx.beginPath();ctx.ellipse(sd*gx,gy+18,46,10,0,0,Math.PI);ctx.fill()};
 const lever=(sd,x0,y0,x1,y1)=>{ctx.strokeStyle=sh('#aab3b8');ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(sd*x0,y0);ctx.lineTo(sd*x1,y1);ctx.stroke()};
 const cable=(sd,x0,y0)=>{ctx.strokeStyle=sh('#111');ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(sd*x0,y0);ctx.quadraticCurveTo(sd*x0*.5,y0+50,sd*16,-56);ctx.stroke()};
 const grip=(sd,x0,y0,x1,y1,col,w)=>{ctx.strokeStyle=sh(col||'#0f1012');ctx.lineWidth=w||32;ctx.beginPath();ctx.moveTo(sd*x0,y0);ctx.lineTo(sd*x1,y1);ctx.stroke()};
 const bell=(x)=>{ctx.fillStyle=sh('#c8cfd3');ctx.beginPath();ctx.arc(x,-104,14,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.arc(x-4,-108,5,0,7);ctx.fill()};
 if(hb==='riser'){
  cable(-1,196,-104);cable(1,196,-104);
  body(c=>{c.moveTo(-318,-106);c.lineTo(-236,-102);c.lineTo(-150,-76);c.lineTo(150,-76);c.lineTo(236,-102);c.lineTo(318,-106)},14);
  ctx.fillStyle=sh('#2a2d31');ctx.fillRect(-26,-92,52,26);
  for(const sd of[-1,1]){grip(sd,236,-102,318,-104,'#c8571f',34);lever(sd,236,-124,176,-146)}
  hand(-1,278,-100,0);hand(1,278,-100,0);bell(-96)}
 else if(hb==='drop'){
  cable(-1,150,-110);cable(1,150,-110);
  body(c=>{c.moveTo(-140,-80);c.lineTo(140,-80)},22);
  for(const sd of[-1,1]){body(c=>{c.moveTo(sd*140,-80);c.bezierCurveTo(sd*190,-82,sd*214,-120,sd*204,-176);c.bezierCurveTo(sd*198,-214,sd*150,-224,sd*130,-190)},17);
   ctx.fillStyle=sh('#101113');ctx.beginPath();ctx.ellipse(sd*196,-112,30,46,sd*-.15,0,7);ctx.fill();lever(sd,184,-150,176,-205)}
  hand(-1,198,-96,0);hand(1,198,-96,0);bell(-44)}
 else if(hb==='swept'){
  cable(-1,268,-66);cable(1,268,-66);
  body(c=>{c.moveTo(-322,-26);c.bezierCurveTo(-340,-120,-190,-146,-70,-110);c.lineTo(70,-110);c.bezierCurveTo(190,-146,340,-120,322,-26)},13,'#b9bfc4');
  for(const sd of[-1,1]){grip(sd,300,-62,326,-26,'#7a4a2a',36);grip(sd,300,-62,312,-44,'#e8dcc0',10)}
  hand(-1,300,-40,-.3);hand(1,300,-40,-.3);ctx.fillStyle=sh('#c8cfd3');ctx.beginPath();ctx.arc(0,-134,20,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.arc(-6,-140,7,0,7);ctx.fill()}
 else if(hb==='butterfly'){
  cable(-1,250,-66);cable(1,250,-66);
  body(c=>{c.moveTo(-290,-52);c.bezierCurveTo(-340,-150,-250,-230,-120,-176);c.bezierCurveTo(-70,-152,-40,-104,0,-100);c.bezierCurveTo(40,-104,70,-152,120,-176);c.bezierCurveTo(250,-230,340,-150,290,-52)},14);
  body(c=>{c.moveTo(-250,-176);c.lineTo(250,-176)},11);
  for(const sd of[-1,1])grip(sd,262,-70,300,-48,'#2a2d31',34);
  hand(-1,282,-52,0);hand(1,282,-52,0);bell(-40)}
 else{ // flat bar (city hybrid)
  cable(-1,170,-92);cable(1,170,-92);
  body(c=>{c.moveTo(-292,-62);c.quadraticCurveTo(0,-112,292,-62)},15);
  for(const sd of[-1,1]){grip(sd,222,-62,306,-56);lever(sd,232,-84,168,-104)}
  hand(-1,262,-52,0);hand(1,262,-52,0);bell(-84)}
 ctx.restore()}
// ---- traffic and rules
const fixSun=m=>{if(m.sun)m.shirt=PK(['#e8a4b8','#a9c8ea','#cdb4e6'],Math.random());return m};
const mkMoto=(X,v,o)=>fixSun(Object.assign({k:'moto',X,z:118+Math.random()*14,len:1.8,w:.75,v,solid:1,vx:0,ph:Math.random()*9,col:PK(['#c44a3a','#2a2d30','#d9d9d4','#3d6fb5','#e5b63a','#7a7f84'],Math.random()),shirt:PK(RIDER,Math.random()),helm:PK(HELM,Math.random()),pants:PK(PANTS,Math.random()),pack:Math.random()<.3,packc:PK(['#c44a3a','#2a2d30','#3d6fb5'],Math.random()),pass:Math.random()<.22?PK(RIDER,Math.random()):0,mask:Math.random()<.5?PK(['#cfd8dc','#2a2d30','#6aa3c8'],Math.random()):0,id:Math.random()*999,sun:Math.random()<.35,top:Math.random()<.3,glove:Math.random()<.6?'#ece6d6':'#2a2d30'},o||{}));
function spawnOne(p,live){const r=Math.random(),dens=live?1:.55;let o=null;const same=Math.random()<.62,sp=2.3+Math.random()*3.2+p*1.3,onc=-(4+Math.random()*4);
 if(r<.44){o=same?mkMoto(.6+Math.random()*(RW-1.3),sp):mkMoto(-(.8+Math.random()*(RW-1.5)),onc);if(Math.random()<.17+p*.12){o.vx=(Math.random()<.5?-1:1)*.7;o.blink=1;o.weave=1.8}}
 else if(r<.6){const taxi=Math.random()<.35;o=Object.assign({k:'car',sub:taxi?'taxi':'car',X:same?1.3+Math.random()*(RW-2.4):-(1.3+Math.random()*(RW-2.4)),z:120,len:4.2,w:1.75,v:same?sp:onc,solid:1,ph:0,col:taxi?'#f2f2ee':PK(['#c9c9c9','#2f2f33','#d3322b','#2f6fb5','#e8e4d8'],Math.random()),id:Math.random()*99,brake:Math.random()<.3},{});const su=!taxi&&Math.random()<.4;o.shape=su?'suv':'sedan';o.h=su?1.7:1.45;o.w=su?1.9:1.85;o.len=su?4.7:4.6;if(!taxi)o.col=PK(['#c9ccd0','#1d1f23','#f1f1ee','#b3262a','#27406b'],Math.random())}
 else if(r<.69&&p>.05){o={k:'bus',X:same?RW*.55+Math.random()*.3:-RW*.58,z:125,len:8.5,w:2.3,v:same?2.5+Math.random()*1.8:onc*.8,solid:1,ph:0,id:Math.random()*99}}
 else if(r<.76&&p>.3){o={k:'truck',X:same?RW*.56+Math.random()*.3:-RW*.58,z:125,len:6,w:2.35,v:same?2.5+Math.random()*1.5:onc*.8,solid:1,ph:0,col:PK(['#3f7fbf','#c75b39','#4a8f6a','#d9d9d4'],Math.random()),id:Math.random()*99}}
 else if(r<.875){const sd=Math.random()<.5?-1:1;o=Object.assign(mkWalker(pickCross(),sd*(RW+.9),34+Math.random()*30,0),{k:'ped',ped:1,solid:1,v:0,v0:0,vx:-sd*(.9+Math.random()*.5),id:1})}
 else if(r<.945){o={k:'pot',X:(Math.random()-.5)*2*(RW-.8),z:118,len:1.3,w:1.1,v:0,solid:0,low:1,ph:0,id:Math.random()*99}}
 else{const x0=-(RW-1.2)+Math.random()*(RW*1.2),z0=118;for(let i=0;i<4;i++)objs.push({k:'cone',X:x0+i*.65,z:z0+i*1.4,len:.4,w:.4,v:0,solid:live?1:0,low:1,ph:0,id:i});objs.push({k:'marshal',X:x0-.9,z:z0+.8,len:.4,w:.5,v:0,solid:0,ph:0,id:9});return}
 if(!o)return;const clash=objs.some(q=>q.solid&&Math.abs(q.z-o.z)<14+Math.abs(q.v-o.v)*1.5&&Math.abs(q.X-o.X)<(q.w+o.w)/2+1.6);if(clash)return;objs.push(o)}
function spawnStall(){const types=['banhMi','suaDa','banhTet','nonLa','xoi'],t=types[Math.floor(Math.random()*5)],sd=Math.random()<.78?1:-1;objs.push({k:'stall',type:t,X:sd*(RW+2.2),z:125,len:1.2,w:1.4,v:0,solid:0,ph:0,got:0,shirt:PK(RIDER,Math.random()),hat:Math.random()<.5,id:Math.random()*99})}
let hitFx=0,hitLab='CRASH!',hitCol='220,30,20';
function hitBy(o){hitFx=1;hitLab='CRASH!';hitCol='220,30,20';const pe=$('crashCount')&&$('crashCount').parentElement;if(pe){pe.classList.remove('hitflash');void pe.offsetWidth;pe.classList.add('hitflash')}beep(90,.3);o.hit=1;crashes++;window.fpCrashN=(window.fpCrashN||0)+1;jumpStreak=0;heal=0;const el=$('crashCount');if(el)el.textContent='CRASHES '+crashes+'/'+MAXC;speed=Math.max(3,speed*.2);inv=2.2;shake=.7;flash=.28;beep(120,.18);sv=(px>=o.X?1:-1)*2.4;crashInfo(o)}
function stepWorld(dt,live){const ev=((state==='play'||state==='test')?speed/3.6:1.8),p=live?(window.sgProg||0):.25;
 if(state==='pause')return;
 pph+=dt*(3.5+speed*.1);shake=Math.max(0,shake-dt*2.4);inv=Math.max(0,inv-dt);
 if((state==='play'||state==='test')&&!TR){const mx=(pal===2?2.5:3.3);let want=(K.r-K.l)*mx;if(tgt!==null)want=Math.max(-mx,Math.min(mx,(tgt-px)*2.2));sv+=(want-sv)*(1-Math.exp(-dt*(pal===2?4.5:7)));px+=sv*dt*(.5+Math.min(1,speed/18)*.5);let lim=RW+1.35;for(const q of JN()){if(!q.rb)continue;const e=Math.max(0,Math.min(1,(RB_O+4-Math.abs(q.z-Dw))/4));lim=Math.max(lim,RW+1.35+(RB_O-RW-1.1)*e)}if(px>lim){px=lim;sv=Math.min(sv,0);speed=Math.max(4,speed-dt*10)}if(px<-lim){px=-lim;sv=Math.max(sv,0);speed=Math.max(4,speed-dt*10)}}
 else{sv*=.9;px+=(PX0-px)*dt*.4}
 if(state!=='play')Dw+=ev*dt;else Dw=(stats.dist||0)*KM;
 for(const o of objs){if(o.ring){ringStep(o,dt);continue}o.z+=(o.v-ev)*dt;o.X+=(o.vx||0)*dt;o.ph+=dt;if(o.weave){o.weave-=dt;if(o.weave<=0){o.vx=0;o.blink=0;o.weave=0}}if(o.ped&&o.X*Math.sign(o.vx)>RW+.8)o.dead=1;if(o.lat&&Math.abs(o.X)>30)o.dead=1}
 objs=objs.filter(o=>!o.dead&&o.z>-o.len-4&&o.z<170);
 if(live)jamStep(dt);aiStep(dt,live&&state==='play');ringShift(dt);walkStep(dt,live,ev);
 obstacles.length=0;
 if(state==='pause')return;
 spawnT-=dt;if(spawnT<=0){spawnT=(1.5-.55*p+Math.random()*.8)*(pal===2?1.12:1)*(live?jamSp():1.6);if(objs.filter(o=>o.solid&&o.z>4&&!o.lat&&!o.jam).length<(live?jamCap():7))spawnOne(p,live)}
 stallT-=dt;if(stallT<=0){stallT=live?(16+Math.random()*16):40;if(objs.filter(o=>o.k==='stall').length<2)spawnStall()}
 if(!live)return;
 pavStep(dt);if(TR){trStep(dt);return}
 junctionStep(dt);if(TR)return;propStep();
 heal+=dt*speed*.09;if(heal>=80&&crashes>0){heal=0;crashes--;const el=$('crashCount');if(el)el.textContent='CRASHES '+crashes+'/'+MAXC;addPopup('Recovered: 1 crash cleared','#9dffb0')}
 for(const o of objs){if(o.k==='stall'&&!pvSolid(o))continue;
  if(o.hit||o.done)continue;const dz=o.lat?o.w:o.len,ahead=o.z<1.05&&o.z+dz>.1;
  if(o.k==='pot'){if(ahead&&Math.abs(px-o.X)<o.w/2+.25){o.hit=1;if(jh<.3){speed=Math.max(5,speed*.6);shake=.8;hitFx=.7;hitLab='POTHOLE!';hitCol='230,150,20';beep(110,.22);showActionToast('Pothole! Slow down or hop (SPACE)')}else{stats.jump+=10;addPopup('Hop! +10','#9dffb0')}}continue}
  if(!o.solid&&!pvSolid(o))continue;
  const gap=Math.abs(o.X-px)-((o.lat?o.len:o.w)/2+.3);
  if(ahead&&gap<0){if(inv<=0&&!(o.low&&jh>.3))hitBy(o)}
  else if(o.z<1.05&&!o.cc&&gap<1.0&&(o.k==='moto'||o.k==='car'||o.k==='bus'||o.k==='truck')){o.cc=1;if(inv<=0){stats.collect+=15;addPopup('Close call! +15','#9dffb0');beep(660,.08)}}
  if(o.z+dz<0)o.done=1}
}
// ---- handlebar picker
const HBD={flat:'Flat bar: upright, relaxed and easy to steer in traffic. Popular on city bikes.',riser:'Riser bar: wide and slightly raised for confident control. Common on mountain bikes.',drop:'Drop bar: narrow and sporty, with hands on the brake hoods. Typical of road bikes.',swept:'Swept-back bar: relaxed, upright posture with a comfortable wrist angle. Classic city bike style.',butterfly:'Butterfly bar: a loop with several hand positions for long rides. Common on touring bikes.'};
function pickHB(k){if(!HBD[k])k='flat';window.HB=k;document.querySelectorAll('.hb-opt').forEach(x=>{const on=x.dataset.hb===k;x.classList.toggle('on',on);x.setAttribute('aria-checked',on?'true':'false')});const d=$('hbDesc');if(d)d.textContent=HBD[k];try{localStorage.setItem('saigonHB',k)}catch(e){}}
document.querySelectorAll('.hb-opt').forEach(b=>b.addEventListener('click',()=>pickHB(b.dataset.hb)));
{let v='flat';try{v=localStorage.getItem('saigonHB')||'flat'}catch(e){}pickHB(v)}
// ---- hooks
window.fpStep=function(dt){stepWorld(dt,true)};
const _addPopup=addPopup;addPopup=function(text,col){popups.push({x:W/2,y:H*.42,t:0,text,col:col||'#fff7c2'})};
spawnItems=function(){};
const _drawOld=draw;
draw=function(dt){hiRes();if(state!=='play'&&window.fpPav){window.fpPav=0;pavChip(false)}if(state==='win'){drawArrive(dt);return}if(ARR)ARR=null;if(TR&&state!=='play')finishTurn();if(state!=='play')stepWorld(dt,false);if(TR)drawTurn(dt);else drawScene(dt);drawPopups(dt);drawAnnounce(dt);if(flash>0){ctx.fillStyle='#ff573344';ctx.fillRect(0,0,W,H);flash-=dt}};
const _st=start;start=function(){ARR=null;TR=null;SALT=0;trCool=0;for(const k in JSX)delete JSX[k];px=PX0;sv=0;objs=[];spawnT=3;stallT=7;inv=0;heal=0;Dw=0;obstacles.length=0;K.l=K.r=0;_st();speed=17;walkStep.init=0;pavT=0;pavCool=0;window.fpPaveN=0;window.fpPav=0;pavChip(false);window.fpCrashN=0;window.fpFines=0;window.fpWhy='';fineHud();const el=$('crashCount');if(el)el.textContent='CRASHES 0/'+MAXC};

// ---- v9: pavement rule + one clear crash system
// The rider may now steer up onto the pavement (to the walkers' lanes). That is against the rules:
// slow rough ride, a warning chip, and a police fine after 1.6 s. Everything solid there is a crash:
// walkers, stalls, lamp posts and trees, just like cars, bikes, buses, trucks, crossers and cones.
const KERB=RW+.12;let pavT=0,pavCool=0;window.fpPav=0;window.fpPaveN=0;
function stageEl(id,cls){let e=$(id);if(!e){e=document.createElement('div');e.id=id;e.className=cls;e.hidden=true;const st=document.querySelector('.stage');if(st)st.appendChild(e)}return e}
function pavChip(on){const e=stageEl('pavChip','pav-chip');if(on){const t=window.sgTr?window.sgTr('⚠ PAVEMENT · steer back to the road'):'⚠ PAVEMENT · steer back to the road';if(e.textContent!==t)e.textContent=t}if(e.hidden===on)e.hidden=!on}
let crashTO=0;
function showCrash(title,sub,warn){const e=stageEl('crashBanner','crash-banner'),T=window.sgTr||(x=>x);e.innerHTML='';const b=document.createElement('b');b.textContent='💥 '+T(title);const m=document.createElement('span');m.textContent=T(sub);e.append(b,m);if(warn){const w=document.createElement('span');w.className='cb-warn';w.textContent=T(warn);e.appendChild(w)}e.hidden=false;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');clearTimeout(crashTO);crashTO=setTimeout(()=>{e.hidden=true},2600)}
function crashWhat(o){const k=o.k;
 if(o.ped)return'a pedestrian crossing the road';if(k==='wlk')return'a pedestrian on the pavement';if(k==='car')return o.sub==='taxi'?'a taxi':'a car';
 if(k==='bus')return'a bus';if(k==='truck')return'a truck';if(k==='moto')return'a motorbike';if(k==='cone')return'a traffic cone';if(k==='stall')return'a street stall';
 if(k==='pole')return'a lamp post';if(k==='tree')return'a tree';if(k==='kerb')return'the roundabout kerb';return'an obstacle'}
function crashInfo(o){const what=crashWhat(o),n=crashes;showCrash('CRASH '+n+'/'+MAXC,'You hit '+what,n>=MAXC?'Ride over':n===MAXC-1?'One more ends the ride':'')}
// anything solid counts, and so do pavement people and stalls once the rider is up there
function pvSolid(o){return(o.k==='wlk'||o.k==='stall')&&Math.abs(px)>RW-.05}
function onRoad(){if(TR)return true;if(inGap(Dw-1.2,Dw+1.2))return true;return Math.abs(px)<=KERB}
function pavStep(dt){
 if(state!=='play'){pavT=0;window.fpPav=0;pavChip(false);return}
 pavCool=Math.max(0,pavCool-dt);
 const on=!onRoad();window.fpPav=on?1:0;pavChip(on);
 if(!on){pavT=Math.max(0,pavT-dt*2);return}
 if(pavT<=0){hitFx=.55;hitLab='PAVEMENT!';hitCol='230,150,20';beep(150,.2);showActionToast('Pavement! Bikes belong on the road. Steer back now')}
 pavT+=dt;speed=Math.max(6,speed-dt*30);
 if(pavT>1.6&&pavCool<=0){pavCool=5;pavT=.4;window.fpPaveN++;finePlayer(null,'pave')}}
// lamp posts (every 26 m, kerb side) and trees use the same hash as the scenery, so what you see is what you hit
function propStep(){
 if(state!=='play'||TR||inv>0||Math.abs(px)<RW)return;
 for(let i=Math.floor((Dw-1)/26)-1;i<=Math.floor((Dw+2)/26)+1;i++){const wz=i*26+R(i,2)*3,z=wz-Dw;if(z<.1||z>1.05)continue;
  for(const sd of[-1,1])if(Math.sign(px)===sd&&Math.abs(px-sd*(RW+.45))<.33){hitBy({k:'pole'});return}}
 const cfg=dc();
 for(let i=Math.floor((Dw-1)/10)-1;i<=Math.floor((Dw+2)/10)+1;i++)for(const sd of[-1,1]){const r=R(i,sd*3+1);if(r>cfg.tr*.62)continue;const wz=i*10+R(i,sd+5)*4,z=wz-Dw;if(z<.1||z>1.05||inGap(wz-1,wz+1))continue;
  if(Math.sign(px)===sd&&Math.abs(px-sd*(RW+SW-.5))<.47){hitBy({k:'tree'});return}}}
// v10: draw at the screen's real pixel size (logical 820x540 stays, so all game maths is unchanged)
function hiRes(){const r=c.getBoundingClientRect();if(!r.width)return;let k=Math.min(2.25,Math.max(1,r.width*(window.devicePixelRatio||1)/W));k=Math.round(k*4)/4;const w=Math.round(W*k),h=Math.round(H*k);if(c.width!==w||c.height!==h){c.width=w;c.height=h}ctx.setTransform(k,0,0,k,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'}

window.FP={blocks,DC,get px(){return px},get TRs(){return TR},get NJs(){return NJ},get sv(){return sv},get cool(){return trCool},JSt,JN,mkWalker,JM,startJam,jamStep,trLvl,trLevels,get objs(){return objs},get Dw(){return Dw},set px(v){px=v}};
})();

window.sgBridge={get state(){return state},get crashes(){return crashes},get stats(){return stats},get pal(){return pal},get volume(){return volume},get muted(){return muted},getAudio};
})();

/* ===== Fit the whole page to the window (no page scrolling) + section tabs for narrow screens ===== */
(()=>{const shell=document.querySelector('.shell'),tabs=[...document.querySelectorAll('#tabbar button')],boxes=[...document.querySelectorAll('.side .box')];
function setTab(id){tabs.forEach(b=>b.classList.toggle('on',b.dataset.tab===id));boxes.forEach(b=>b.classList.toggle('active',b.dataset.tab===id))}
tabs.forEach(b=>b.addEventListener('click',()=>setTab(b.dataset.tab)));setTab('rider');
function fit(){const fs=document.fullscreenElement||document.webkitFullscreenElement,w=window.innerWidth,h=window.innerHeight,land=h<520&&w>h*1.15,stacked=land||w/h<1.15||w<700;document.body.dataset.layout=stacked?'stacked':'fit';if(land)document.body.dataset.land='1';else delete document.body.dataset.land;shell.style.zoom='1';if(fs||stacked)return;const sw=shell.offsetWidth,sh=shell.offsetHeight,k=Math.max(.4,Math.min(w/sw,h/sh,1.8));shell.style.zoom=String(k)}
window.addEventListener('resize',fit);window.addEventListener('orientationchange',fit);window.addEventListener('load',fit);document.addEventListener('fullscreenchange',fit);document.addEventListener('webkitfullscreenchange',fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);fit()})();
