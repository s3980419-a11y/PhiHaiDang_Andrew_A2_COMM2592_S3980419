/* Route planner + Teacher / client dashboard.
   Data model: every finished ride is written to the browser (localStorage "saigonRides") by sgLog.record().
   The planner reads the same log, so a district you already completed shows a tick in the plan.
   Distances are ESTIMATES: straight-line between approximate district centres x 1.35 (road detour), at 12 km/h average.
   The centre points are approximate and should be verified before this is used for real navigation. */
(()=>{
const $=id=>document.getElementById(id),Lg=()=>(window.sgLang&&sgLang.get())||'en',tr=s=>window.sgLang?sgLang.tr(s):s;
const KEY='saigonRides',PKEY='saigonPlan',MAXR=500;
const ORDER=['q1','q2','q3','q4','cholon','q6','q7','q10','q11','q12'];
// approximate centre of each game district [lat,lng] and the real district label used in the plan
const GEO={q1:[10.7735,106.7010],q2:[10.7940,106.7300],q3:[10.7826,106.6959],q4:[10.7610,106.7060],cholon:[10.7540,106.6620],q6:[10.7480,106.6350],q7:[10.7290,106.7190],q10:[10.7740,106.6700],q11:[10.7640,106.6360],q12:[10.8630,106.6310]};
const DETOUR=1.35,KMH=12,LONG_LEG=15,SUNSET=17*60+30,LATE=21*60;
const T=o=>o&&(o[Lg()]||o.en);
const U={
 plan:{en:'🗺 Route planner',vi:'🗺 Lập lộ trình'},dash:{en:'📊 Dashboard',vi:'📊 Bảng theo dõi'},close:{en:'Close',vi:'Đóng'},
 ptitle:{en:'Plan a real bike day',vi:'Lập lộ trình đạp xe thật'},
 pintro:{en:'Choose where you start and which districts you want to see. The planner orders them, estimates the riding time and warns you about heat, dusk and very long legs. Each stop links back to the game so you can ride it first.',vi:'Chọn nơi xuất phát và những quận bạn muốn ghé. Công cụ sẽ sắp thứ tự, ước tính thời gian đạp và cảnh báo nắng gắt, trời tối hoặc chặng quá dài. Mỗi điểm dừng đều nối về game để bạn đạp thử trước.'},
 start:{en:'Start in',vi:'Xuất phát tại'},stops:{en:'Also visit',vi:'Cũng muốn ghé'},st:{en:'Start time',vi:'Giờ xuất phát'},dw:{en:'Time at each stop',vi:'Thời gian mỗi điểm'},
 auto:{en:'Shortest order (automatic)',vi:'Thứ tự ngắn nhất (tự động)'},mine:{en:'My order (as I tick them)',vi:'Theo thứ tự tôi chọn'},ret:{en:'Return to the start',vi:'Quay về điểm xuất phát'},
 min:{en:'min',vi:'phút'},h:{en:'h',vi:'giờ'},km:{en:'km',vi:'km'},
 empty:{en:'Tick at least one more district to build a route.',vi:'Hãy chọn thêm ít nhất một quận để tạo lộ trình.'},
 sum:{en:(n,km,r,tot,end)=>`${n} stops · about ${km} km · riding ${r} · whole day ${tot} · finish about ${end}`,vi:(n,km,r,tot,end)=>`${n} điểm dừng · khoảng ${km} km · thời gian đạp ${r} · cả ngày ${tot} · kết thúc khoảng ${end}`},
 leg:{en:(a,m)=>`about ${a} km · ${m}`,vi:(a,m)=>`khoảng ${a} km · ${m}`},under1:{en:'under 1 km',vi:'dưới 1 km'},
 arrive:{en:'Arrive',vi:'Đến'},leave:{en:'Leave',vi:'Rời'},
 done:{en:'Completed in the game',vi:'Đã hoàn thành trong game'},tried:{en:'Tried in the game',vi:'Đã thử trong game'},fresh:{en:'Not ridden yet',vi:'Chưa đạp trong game'},
 ride:{en:'Ride it in the game',vi:'Đạp thử trong game'},more:{en:n=>`+${n} more`,vi:n=>`+${n} nơi nữa`},
 progress:{en:(a,b)=>`${a} of ${b} stops completed in the game`,vi:(a,b)=>`Đã hoàn thành ${a}/${b} điểm trong game`},
 w:{long:{en:(a,b,k)=>`Long leg: ${a} → ${b} is about ${k} km. Consider a bus or taxi for this part, or plan breaks and water.`,vi:(a,b,k)=>`Chặng dài: ${a} → ${b} khoảng ${k} km. Cân nhắc đi xe buýt hoặc taxi đoạn này, hoặc dừng nghỉ và mang nước.`},
  dusk:{en:t=>`You would reach a stop around ${t}, near or after sunset (about 17:30). Carry lights and reflectors, or start earlier.`,vi:t=>`Bạn sẽ đến một điểm lúc khoảng ${t}, gần hoặc sau giờ mặt trời lặn (khoảng 17:30). Mang đèn và vật phản quang, hoặc xuất phát sớm hơn.`},
  heat:{en:'Part of the ride falls between 11:00 and 15:00, the hottest hours. Plan shade, water and a long lunch.',vi:'Một phần chuyến đi rơi vào 11:00–15:00, giờ nắng nóng nhất. Hãy tính chỗ có bóng râm, nước uống và nghỉ trưa dài.'},
  late:{en:t=>`The day would end around ${t}. That is late for a bike day. Remove a stop or start earlier.`,vi:t=>`Cả ngày sẽ kết thúc khoảng ${t}. Hơi muộn cho một ngày đạp xe. Hãy bớt một điểm hoặc xuất phát sớm hơn.`},
  ok:{en:'No warnings. Start with water, a helmet and lights, and check opening hours.',vi:'Không có cảnh báo. Hãy mang nước, đội mũ bảo hiểm, mang đèn và kiểm tra giờ mở cửa.'}},
 note:{en:'Estimates only: straight-line distance between approximate district centres × 1.35 for roads, at 12 km/h. Place names come from the project place list. Opening hours are not included, please verify. This is not turn-by-turn navigation.',vi:'Chỉ là ước tính: khoảng cách đường chim bay giữa các tâm quận gần đúng × 1,35 cho đường thực tế, tốc độ 12 km/h. Tên địa điểm lấy từ danh sách của dự án. Chưa có giờ mở cửa, hãy kiểm tra lại. Đây không phải chỉ đường từng bước.'},
 copy:{en:'📋 Copy plan',vi:'📋 Sao chép lộ trình'},save:{en:'⬇ Save as text',vi:'⬇ Lưu thành tệp văn bản'},copied:{en:'Copied!',vi:'Đã sao chép!'},
 // dashboard
 dtitle:{en:'Teacher / client dashboard',vi:'Bảng theo dõi cho giáo viên / khách hàng'},
 dintro:{en:'Shows what riders actually did in the game: which districts they completed, the traffic mistakes they made and the places they found. Data is stored in this browser only. To combine several students, each exports a JSON file and the teacher imports them here.',vi:'Hiển thị những gì người chơi thực sự đã làm trong game: quận đã hoàn thành, lỗi giao thông đã mắc và địa điểm đã gặp. Dữ liệu chỉ lưu trong trình duyệt này. Để gộp nhiều học viên, mỗi người xuất tệp JSON và giáo viên nhập vào đây.'},
 rider:{en:'Rider',vi:'Người chơi'},all:{en:'All riders',vi:'Tất cả người chơi'},
 k1:{en:'Districts completed',vi:'Quận đã hoàn thành'},k2:{en:'Rides finished',vi:'Chuyến đã về đích'},k3:{en:'Traffic mistakes',vi:'Lỗi giao thông'},k4:{en:'Places found',vi:'Địa điểm đã gặp'},
 k2s:{en:(f,s)=>`${f} of ${s} started`,vi:(f,s)=>`${f}/${s} chuyến đã bắt đầu`},k3s:{en:a=>`${a} per ride`,vi:a=>`${a} mỗi chuyến`},k4s:{en:'across all districts',vi:'trên tất cả các quận'},k1s:{en:'at least one ride to the finish',vi:'ít nhất một chuyến về đích'},
 noData:{en:'No rides recorded yet. Ride a district to the finish (or leave one midway) and it will appear here.',vi:'Chưa có chuyến nào được ghi lại. Hãy đạp một quận (về đích hoặc dừng giữa chừng) và dữ liệu sẽ hiện ở đây.'},
 hd:{en:'Districts',vi:'Các quận'},cols:{en:['District','Status','Rides','Best score','Crashes','Police fines','Places found'],vi:['Quận','Trạng thái','Số chuyến','Điểm cao nhất','Va chạm','Bị cảnh sát phạt','Địa điểm đã gặp']},
 sDone:{en:'Completed',vi:'Đã hoàn thành'},sTry:{en:'Attempted',vi:'Đã thử'},sNew:{en:'Not tried',vi:'Chưa thử'},
 hm:{en:'Traffic mistakes by district',vi:'Lỗi giao thông theo quận'},crash:{en:'Crashes',vi:'Va chạm'},fine:{en:'Police fines',vi:'Bị cảnh sát phạt'},
 mdef:{en:'A crash is counted every time the rider hits a vehicle, person or obstacle (the ride limit is 5 at once, but a clean stretch clears one, so this total can be higher than the 0/5 shown in the ride). A police fine is counted when the rider crosses the stop line on red without first stopping for 3 seconds, or keeps riding on the pavement for more than about 1.5 seconds. Close calls are not mistakes in the score, but a high number can show risky overtaking, so they are shown in the history.',vi:'Mỗi lần người chơi tông vào xe, người hoặc vật cản đều được tính là một va chạm (giới hạn của chuyến là 5 cùng lúc, nhưng một đoạn đi sạch sẽ xóa bớt một lần, nên tổng ở đây có thể cao hơn 0/5 hiển thị khi đạp). Một lần bị phạt được tính khi người chơi vượt vạch dừng lúc đèn đỏ mà chưa dừng đủ 3 giây, hoặc tiếp tục đi trên vỉa hè quá khoảng 1,5 giây. Suýt va chạm không bị trừ điểm, nhưng nếu nhiều có thể cho thấy vượt ẩu nên được ghi trong lịch sử.'},
 hp:{en:'Places found',vi:'Địa điểm đã gặp'},hh:{en:'Recent rides',vi:'Các chuyến gần đây'},
 hcols:{en:['When','Rider','District','Result','Progress','Crashes','Fines','Close calls','Time','Score'],vi:['Lúc','Người chơi','Quận','Kết quả','Tiến độ','Va chạm','Phạt','Suýt va chạm','Thời gian','Điểm']},
 rWin:{en:'Reached the finish',vi:'Về đích'},rCr:{en:'Ended: crashes',vi:'Dừng: va chạm'},rFi:{en:'Ended: fines',vi:'Dừng: bị phạt'},rQ:{en:'Left midway',vi:'Dừng giữa chừng'},
 ins:{en:'What stands out',vi:'Điều đáng chú ý'},
 i0:{en:(a,b)=>`${a} of ${b} districts completed.`,vi:(a,b)=>`Đã hoàn thành ${a}/${b} quận.`},
 iTop:{en:(t,n)=>`The most common mistake is ${t} (${n}).`,vi:(t,n)=>`Lỗi phổ biến nhất là ${t} (${n}).`},
 iWorst:{en:(d,v)=>`Most mistakes per ride: ${d} (${v}).`,vi:(d,v)=>`Nhiều lỗi nhất mỗi chuyến: ${d} (${v}).`},
 iClean:{en:'No traffic mistakes recorded. Safe riding.',vi:'Chưa ghi nhận lỗi giao thông nào. Đạp xe an toàn.'},
 iNext:{en:d=>`Not tried yet: ${d}.`,vi:d=>`Chưa thử: ${d}.`},
 exCsv:{en:'⬇ Export CSV',vi:'⬇ Xuất CSV'},exJson:{en:'⬇ Export JSON',vi:'⬇ Xuất JSON'},imp:{en:'⬆ Import JSON',vi:'⬆ Nhập JSON'},clr:{en:'Clear all data',vi:'Xóa toàn bộ dữ liệu'},
 clrQ:{en:'Delete every recorded ride on this browser? This cannot be undone.',vi:'Xóa mọi chuyến đã ghi trong trình duyệt này? Không thể hoàn tác.'},
 impOk:{en:n=>`Imported ${n} new rides.`,vi:n=>`Đã nhập ${n} chuyến mới.`},impBad:{en:'That file is not a Saigon MVP ride export.',vi:'Tệp này không phải tệp xuất chuyến đi của Saigon MVP.'},
 print:{en:'🖨 Print / save as PDF',vi:'🖨 In / lưu thành PDF'},
 dnote:{en:'Local data: it lives in this browser on this device. It is not a secured or shared database.',vi:'Dữ liệu cục bộ: lưu trong trình duyệt trên thiết bị này. Đây không phải cơ sở dữ liệu có bảo mật hoặc dùng chung.'}
};
/* ---------------- ride log ---------------- */
let mem=[];
function load(){try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(Array.isArray(v)){mem=v.filter(ok);return mem}}catch(e){}return mem}
function ok(r){return r&&typeof r==='object'&&typeof r.id==='string'&&ORDER.includes(r.k)&&['win','lose','quit'].includes(r.out)&&Number.isFinite(+r.t)}
function store(a){mem=a;try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
const num=v=>Math.max(0,Math.round(+v||0));
function riderName(){const n=(($('playerName')||{}).value||'').trim().slice(0,14);return n||(($('riderName')||{}).textContent||'Rider').trim()}
function snap(out,final){const k=($('destinationSelect')||{}).value||'q1',h=(window.HOODS||{})[k]||{len:1,shops:[]},B=window.sgBridge||{},st=B.stats||{},shown=(window.sgShown&&sgShown instanceof Set)?[...sgShown]:[];
 const ids=new Set((h.shops||[]).map(s=>s.id)),found=shown.filter(x=>ids.has(x)),dist=num(st.dist),pct=out==='win'?1:Math.min(1,dist/(h.len||1));
 return{id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:Date.now(),rider:riderName(),k,out,why:out==='lose'?((window.fpWhy==='fines'||num(window.fpFines)>3)?'fines':'crashes'):'',
  pct:Math.round(pct*100)/100,score:num(final),crashes:num(window.fpCrashN),fines:num(window.fpFines),pave:num(window.fpPaveN),close:num(Math.round((st.collect||0)/15)),hops:num(st.jumps),found,
  secs:open?Math.round((Date.now()-open.t0)/1000):0,pal:num(B.pal)}}
let open=null,prev='menu';
function push(r){const a=load().slice();a.push(r);a.sort((x,y)=>y.t-x.t);store(a.slice(0,MAXR))}
function record(win,final){if(!open)open={t0:Date.now()};push(snap(win?'win':'lose',final));open=null}
setInterval(()=>{const B=window.sgBridge;if(!B)return;const s=B.state;
 if(s==='play'&&prev!=='play'&&prev!=='pause')open={t0:Date.now(),k:($('destinationSelect')||{}).value};
 if(s==='menu'&&open&&(prev==='play'||prev==='pause')){const r=snap('quit',0);if(r.pct>=.05){r.score=0;push(r)}open=null}
 prev=s},250);
window.sgLog={record,all:()=>load().slice()};
/* ---------------- helpers ---------------- */
const hoods=()=>window.HOODS||{};
const dname=k=>{const h=hoods()[k];return h?tr(h.name):k};
const dshort=k=>dname(k).split(' · ')[0];
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function btn(txt,fn,cls){const b=el('button',cls||'secondary',txt);b.type='button';b.onclick=fn;return b}
function fmtDur(min){min=Math.round(min);const h=Math.floor(min/60),m=min%60;return h?(m?`${h} ${T(U.h)} ${m} ${T(U.min)}`:`${h} ${T(U.h)}`):`${m} ${T(U.min)}`}
function fmtClock(min){min=Math.round(min);const d=Math.floor(min/1440);min=((min%1440)+1440)%1440;const t=String(Math.floor(min/60)).padStart(2,'0')+':'+String(min%60).padStart(2,'0');return d>0?t+' (+1)':t}
function hav(a,b){const R=6371,r=x=>x*Math.PI/180,dLa=r(b[0]-a[0]),dLo=r(b[1]-a[1]),q=Math.sin(dLa/2)**2+Math.cos(r(a[0]))*Math.cos(r(b[0]))*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(q))}
const road=(a,b)=>hav(GEO[a],GEO[b])*DETOUR;
const rideMin=km=>Math.max(5,Math.round(km/KMH*60/5)*5);
function stats(rides){// per district roll-up used by both the dashboard and the planner
 const o={};ORDER.forEach(k=>{const h=hoods()[k],ids=new Set(((h&&h.shops)||[]).map(s=>s.id));o[k]={k,rides:0,fin:0,best:0,crashes:0,fines:0,close:0,found:new Set(),total:ids.size,ids,last:0}});
 rides.forEach(r=>{const d=o[r.k];if(!d)return;d.rides++;if(r.out==='win'){d.fin++;d.best=Math.max(d.best,r.score)}d.crashes+=num(r.crashes);d.fines+=num(r.fines);d.close+=num(r.close);(r.found||[]).forEach(x=>{if(d.ids.has(x))d.found.add(x)});d.last=Math.max(d.last,r.t)});
 return o}
const status=d=>d.fin?'done':d.rides?'try':'new';
/* ---------------- modal shell ---------------- */
let modal=null,mode='';
function shell(title,intro,cls){if(!modal){modal=el('div','mem-modal tool-modal');modal.id='toolModal';modal.hidden=true;modal.addEventListener('click',e=>{if(e.target===modal)closeM()});document.body.appendChild(modal);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)closeM()})}
 modal.hidden=false;modal.innerHTML='';const card=el('div','card tool-card '+(cls||''));card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');
 const top=el('div','tool-top');top.append(el('h1','',title));const x=btn('✕',closeM,'tool-x');x.setAttribute('aria-label',T(U.close));top.appendChild(x);card.append(top,el('p','tool-intro',intro));modal.appendChild(card);document.body.classList.add('tool-open');return card}
function closeM(){if(modal)modal.hidden=true;mode='';document.body.classList.remove('tool-open')}
/* ---------------- route planner ---------------- */
let P={start:'q1',sel:[],order:'auto',ret:false,time:'07:30',dwell:30};
try{const v=JSON.parse(localStorage.getItem(PKEY)||'null');if(v&&ORDER.includes(v.start)){P.start=v.start;P.sel=(v.sel||[]).filter(k=>ORDER.includes(k)&&k!==v.start);P.order=v.order==='mine'?'mine':'auto';P.ret=!!v.ret;if(/^\d\d:\d\d$/.test(v.time))P.time=v.time;if([20,30,45,60].includes(+v.dwell))P.dwell=+v.dwell}}catch(e){}
const savePlan=()=>{try{localStorage.setItem(PKEY,JSON.stringify(P))}catch(e){}};
function perms(a,f){const n=a.length,c=Array(n).fill(0);f(a.slice());let i=0;while(i<n){if(c[i]<i){const j=i%2?c[i]:0;[a[j],a[i]]=[a[i],a[j]];f(a.slice());c[i]++;i=0}else{c[i]=0;i++}}}
function bestOrder(start,stops,ret){if(stops.length<2)return stops.slice();let best=null,bc=1e9;perms(stops,p=>{let c=0,cur=start;p.forEach(k=>{c+=road(cur,k);cur=k});if(ret)c+=road(cur,start);if(c<bc-1e-9){bc=c;best=p}});return best}
function build(){const stops=P.sel.filter(k=>k!==P.start&&ORDER.includes(k));const seq=[P.start].concat(P.order==='auto'?bestOrder(P.start,stops,P.ret):stops);if(P.ret&&seq.length>1)seq.push(P.start);
 const m=/^(\d\d):(\d\d)$/.exec(P.time),t0=m?+m[1]*60+ +m[2]:450;let t=t0,km=0,ride=0,heat=0,legs=[],steps=[];
 seq.forEach((k,i)=>{let lk=0,lm=0;if(i>0){lk=road(seq[i-1],k);lm=rideMin(lk);const a=t,b=t+lm,ov=Math.max(0,Math.min(b,900)-Math.max(a,660));heat+=ov;t=b;km+=lk;ride+=lm}
  const last=P.ret&&i===seq.length-1&&i>0,arr=t,lv=last?t:t+P.dwell;if(!last)t=lv;steps.push({k,lk,lm,arr,lv,last,i})});
 const w=[];for(let i=1;i<steps.length;i++){const s=steps[i];if(s.lk>LONG_LEG)w.push(T(U.w.long)(dshort(steps[i-1].k),dshort(s.k),Math.round(s.lk)))}
 const dusk=steps.find(s=>s.arr>=SUNSET);if(dusk)w.push(T(U.w.dusk)(fmtClock(dusk.arr)));
 if(heat>=45)w.push(T(U.w.heat));if(t>LATE)w.push(T(U.w.late)(fmtClock(t)));
 return{seq,steps,km,ride,total:t-t0,end:t,w,count:new Set(seq).size}}
function planText(R){const L=Lg(),st=stats(load());let s=T(U.ptitle)+'\n';s+=T(U.sum)(R.count,Math.round(R.km),fmtDur(R.ride),fmtDur(R.total),fmtClock(R.end))+'\n\n';
 R.steps.forEach(x=>{if(x.i>0)s+=`   ↓ ${x.lk<1?T(U.under1):T(U.leg)(Math.round(x.lk*10)/10,fmtDur(x.lm))}\n`;s+=`${x.last?'⟲':x.i+1+'.'} ${dname(x.k)}  (${T(U.arrive)} ${fmtClock(x.arr)}${x.last?'':' · '+T(U.leave)+' '+fmtClock(x.lv)})\n`;
  if(!x.last)(hoods()[x.k].shops||[]).slice(0,4).forEach(p=>{s+=`      - ${tr(p.name)}${p.generic?(L==='vi'?' (đặc trưng khu phố)':' (typical of the area)'):''}\n`})});
 s+='\n'+(R.w.length?R.w.join('\n'):T(U.w.ok))+'\n\n'+T(U.note)+'\n';return s}
function copy(txt,b){const done=()=>{const o=b.textContent;b.textContent=T(U.copied);setTimeout(()=>b.textContent=o,1500)};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(done,()=>{fb(txt);done()});else{fb(txt);done()}}
function fb(t){const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove()}
function download(name,type,txt){const b=new Blob([txt],{type}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function rideDistrict(k){const s=$('destinationSelect');if(!s)return;s.value=k;s.dispatchEvent(new Event('change',{bubbles:true}));closeM();const g=$('game');if(g&&g.scrollIntoView)g.scrollIntoView({behavior:'smooth',block:'center'})}
function openPlan(){mode='plan';const card=shell(T(U.ptitle),T(U.pintro),'plan-card');const body=el('div','pl-body');card.appendChild(body);drawPlan(body)}
function drawPlan(body){body.innerHTML='';const log=stats(load()),form=el('div','pl-form');
 const f1=el('label','pl-f');f1.append(el('span','',T(U.start)));const sel=el('select');ORDER.forEach(k=>{const o=el('option','',dname(k));o.value=k;sel.appendChild(o)});sel.value=P.start;sel.onchange=()=>{P.start=sel.value;P.sel=P.sel.filter(x=>x!==P.start);savePlan();drawPlan(body)};f1.appendChild(sel);
 const f2=el('label','pl-f');f2.append(el('span','',T(U.st)));const ti=el('input');ti.type='time';ti.value=P.time;ti.onchange=()=>{if(/^\d\d:\d\d$/.test(ti.value)){P.time=ti.value;savePlan();drawPlan(body)}};f2.appendChild(ti);
 const f3=el('label','pl-f');f3.append(el('span','',T(U.dw)));const dw=el('select');[20,30,45,60].forEach(m=>{const o=el('option','',m+' '+T(U.min));o.value=m;dw.appendChild(o)});dw.value=P.dwell;dw.onchange=()=>{P.dwell=+dw.value;savePlan();drawPlan(body)};f3.appendChild(dw);
 form.append(f1,f2,f3);body.appendChild(form);
 body.appendChild(el('div','pl-h',T(U.stops)));const chips=el('div','pl-chips');
 ORDER.filter(k=>k!==P.start).forEach(k=>{const on=P.sel.includes(k),b=el('button','pl-chip'+(on?' on':''),(on&&P.order==='mine'?P.sel.indexOf(k)+1+'. ':on?'✓ ':'')+dshort(k));b.type='button';b.setAttribute('aria-pressed',on?'true':'false');
  b.onclick=()=>{P.sel=on?P.sel.filter(x=>x!==k):P.sel.concat(k);savePlan();drawPlan(body)};chips.appendChild(b)});body.appendChild(chips);
 const opt=el('div','pl-opt');[['auto',U.auto],['mine',U.mine]].forEach(([v,l])=>{const lb=el('label','pl-r');const r=el('input');r.type='radio';r.name='plOrd';r.checked=P.order===v;r.onchange=()=>{P.order=v;savePlan();drawPlan(body)};lb.append(r,document.createTextNode(' '+T(l)));opt.appendChild(lb)});
 const rl=el('label','pl-r');const rc=el('input');rc.type='checkbox';rc.checked=P.ret;rc.onchange=()=>{P.ret=rc.checked;savePlan();drawPlan(body)};rl.append(rc,document.createTextNode(' '+T(U.ret)));opt.appendChild(rl);body.appendChild(opt);
 const R=build();if(R.seq.length<2||R.count<2){body.appendChild(el('p','pl-empty',T(U.empty)))}
 if(R.count>=2)body.appendChild(el('div','pl-sum',T(U.sum)(R.count,Math.round(R.km),fmtDur(R.ride),fmtDur(R.total),fmtClock(R.end))));
 const uniq=[...new Set(R.seq)],dn=uniq.filter(k=>log[k].fin).length;body.appendChild(el('div','pl-prog',T(U.progress)(dn,uniq.length)));
 const wl=el('ul','pl-warn');(R.w.length?R.w:[T(U.w.ok)]).forEach(t=>{const li=el('li',R.w.length?'bad':'good',(R.w.length?'⚠️ ':'✅ ')+t);wl.appendChild(li)});body.appendChild(wl);
 const route=el('ol','pl-route');R.steps.forEach(s=>{if(s.i>0){const lg=el('li','pl-leg',`↓ ${s.lk<1?T(U.under1):T(U.leg)(Math.round(s.lk*10)/10,fmtDur(s.lm))}${s.lk>LONG_LEG?' ⚠️':''}`);route.appendChild(lg)}
  const h=hoods()[s.k],li=el('li','pl-stop'+(s.last?' back':'')),d=log[s.k],st=status(d);
  const hd=el('div','pl-sh');hd.append(el('span','pl-n',s.last?'⟲':String(s.i+1)),el('b','',dname(s.k)),el('span','pl-tag '+st,st==='done'?'✓ '+T(U.done):st==='try'?'◐ '+T(U.tried):'○ '+T(U.fresh)));li.appendChild(hd);
  li.appendChild(el('div','pl-time',`${T(U.arrive)} ${fmtClock(s.arr)}${s.last?'':' · '+T(U.leave)+' '+fmtClock(s.lv)}`));
  if(!s.last){const names=(h.shops||[]).map(p=>tr(p.name));li.appendChild(el('div','pl-places','📍 '+names.slice(0,3).join(' · ')+(names.length>3?' · '+T(U.more)(names.length-3):'')));
   const A=window.sgArrivalInfo&&sgArrivalInfo[s.k];if(A&&A.taste)li.appendChild(el('div','pl-taste','🍜 '+T(A.taste)));
   li.appendChild(btn(T(U.ride),()=>rideDistrict(s.k),'secondary pl-ride'))}
  route.appendChild(li)});body.appendChild(route);
 const act=el('div','tool-btns');const c=btn(T(U.copy),()=>copy(planText(R),c)),sv=btn(T(U.save),()=>download('saigon-bike-plan.txt','text/plain;charset=utf-8',planText(R))),pr=btn(T(U.print),()=>window.print());act.append(c,sv,pr);body.appendChild(act);
 body.appendChild(el('p','tool-note',T(U.note)))}
/* ---------------- dashboard ---------------- */
let DR='';// selected rider filter
function csvCell(v){v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
function toCsv(rides){const hd=['date','rider','district','result','why_ended','progress_pct','score','crashes','police_fines','close_calls','hops','places_found','places_total','seconds'];const rows=[hd.join(',')];
 rides.slice().sort((a,b)=>a.t-b.t).forEach(r=>{const h=hoods()[r.k];rows.push([new Date(r.t).toISOString(),r.rider,h?h.name:r.k,r.out,r.why||'',Math.round(r.pct*100),r.score,r.crashes,r.fines,r.close,r.hops,(r.found||[]).length,h?h.shops.length:'',r.secs].map(csvCell).join(','))});return '\ufeff'+rows.join('\n')}
function mergeImport(txt){let v;try{v=JSON.parse(txt)}catch(e){return -1}const arr=Array.isArray(v)?v:(v&&Array.isArray(v.rides)?v.rides:null);if(!arr)return -1;
 const have=new Set(load().map(r=>r.id)),add=[];arr.forEach(r=>{if(!ok(r)||have.has(r.id))return;have.add(r.id);add.push({id:String(r.id).slice(0,40),t:+r.t,rider:String(r.rider||'Rider').slice(0,14),k:r.k,out:r.out,why:['fines','crashes'].includes(r.why)?r.why:'',pct:Math.min(1,Math.max(0,+r.pct||0)),score:num(r.score),crashes:num(r.crashes),fines:num(r.fines),close:num(r.close),hops:num(r.hops),found:Array.isArray(r.found)?r.found.filter(x=>typeof x==='string').slice(0,20):[],secs:num(r.secs),pal:num(r.pal)})});
 if(add.length){const a=load().concat(add);a.sort((x,y)=>y.t-x.t);store(a.slice(0,MAXR))}return add.length}
function openDash(){mode='dash';const card=shell(T(U.dtitle),T(U.dintro),'dash-card');const body=el('div','db-body');card.appendChild(body);drawDash(body)}
function drawDash(body){body.innerHTML='';const all=load(),riders=[...new Set(all.map(r=>r.rider))].sort();if(DR&&!riders.includes(DR))DR='';const rides=all.filter(r=>!DR||r.rider===DR);
 const bar=el('div','db-bar');const lb=el('label','db-f');lb.append(el('span','',T(U.rider)));const rs=el('select');const o0=el('option','',T(U.all));o0.value='';rs.appendChild(o0);riders.forEach(n=>{const o=el('option','',n);o.value=n;rs.appendChild(o)});rs.value=DR;rs.onchange=()=>{DR=rs.value;drawDash(body)};lb.appendChild(rs);bar.appendChild(lb);
 const tools=el('div','tool-btns');tools.append(btn(T(U.exCsv),()=>download('saigon-rides.csv','text/csv;charset=utf-8',toCsv(rides))),btn(T(U.exJson),()=>download('saigon-rides.json','application/json',JSON.stringify({app:'saigon-mvp',v:1,rides:rides},null,1))),
  btn(T(U.imp),()=>{const f=el('input');f.type='file';f.accept='application/json,.json';f.onchange=()=>{const fl=f.files&&f.files[0];if(!fl)return;const rd=new FileReader();rd.onload=()=>{const n=mergeImport(String(rd.result));if(n<0)toast(T(U.impBad));else{toast(T(U.impOk)(n));drawDash(body)}};rd.readAsText(fl)};f.click()}),
  btn(T(U.print),()=>window.print()),btn(T(U.clr),()=>{if(all.length&&confirm(T(U.clrQ))){store([]);drawDash(body)}},'secondary danger'));bar.appendChild(tools);body.appendChild(bar);
 if(!rides.length){body.appendChild(el('p','pl-empty',T(U.noData)));body.appendChild(el('p','tool-note',T(U.dnote)));return}
 const S=stats(rides),ks=ORDER.filter(k=>hoods()[k]),doneN=ks.filter(k=>S[k].fin).length,fin=rides.filter(r=>r.out==='win').length,cr=ks.reduce((a,k)=>a+S[k].crashes,0),fn=ks.reduce((a,k)=>a+S[k].fines,0),mis=cr+fn,
  fnd=ks.reduce((a,k)=>a+S[k].found.size,0),tot=ks.reduce((a,k)=>a+S[k].total,0);
 const kp=el('div','db-kpi');const card=(l,v,s)=>{const c=el('div','db-k');c.append(el('small','',l),el('b','',v),el('span','',s));return c};
 kp.append(card(T(U.k1),`${doneN}/${ks.length}`,T(U.k1s)),card(T(U.k2),`${fin}`,T(U.k2s)(fin,rides.length)),card(T(U.k3),`${mis}`,`🚓 ${fn} · 💥 ${cr} · `+T(U.k3s)((Math.round(mis/rides.length*10)/10).toString())),card(T(U.k4),`${fnd}/${tot}`,T(U.k4s)));body.appendChild(kp);
 // insights
 const ins=[T(U.i0)(doneN,ks.length)];if(mis===0)ins.push(T(U.iClean));else{ins.push(T(U.iTop)(fn>cr?T(U.fine).toLowerCase():cr>fn?T(U.crash).toLowerCase():T(U.crash).toLowerCase()+' = '+T(U.fine).toLowerCase(),Math.max(cr,fn)));
  const w=ks.filter(k=>S[k].rides).map(k=>[k,(S[k].crashes+S[k].fines)/S[k].rides]).sort((a,b)=>b[1]-a[1])[0];if(w&&w[1]>0)ins.push(T(U.iWorst)(dshort(w[0]),(Math.round(w[1]*10)/10).toString()))}
 const nt=ks.filter(k=>!S[k].rides).map(dshort);if(nt.length)ins.push(T(U.iNext)(nt.join(', ')));
 const ib=el('div','db-ins');ib.appendChild(el('b','',T(U.ins)));const ul=el('ul');ins.forEach(t=>ul.appendChild(el('li','',t)));ib.appendChild(ul);body.appendChild(ib);
 // districts table
 body.appendChild(el('h3','db-h',T(U.hd)));const wrap=el('div','db-tw'),tb=el('table','db-t'),th=el('thead'),hr=el('tr');T(U.cols).forEach(c=>hr.appendChild(el('th','',c)));th.appendChild(hr);tb.appendChild(th);const tbd=el('tbody');
 ks.forEach(k=>{const d=S[k],st=status(d),tr_=el('tr');const td=(t,c)=>{const e=el('td',c||'',t);tr_.appendChild(e);return e};td(dname(k),'nm');td(st==='done'?'✓ '+T(U.sDone):st==='try'?'◐ '+T(U.sTry):'○ '+T(U.sNew),'st '+st);td(d.rides?`${d.fin}/${d.rides}`:'–');td(d.fin?d.best.toLocaleString():'–');td(d.rides?String(d.crashes):'–');td(d.rides?String(d.fines):'–');
  const pc=td('');if(d.rides){const m=el('div','db-m');const f=el('i');f.style.width=(d.total?Math.round(d.found.size/d.total*100):0)+'%';m.appendChild(f);pc.append(m,el('span','',`${d.found.size}/${d.total}`))}else pc.textContent='–';tbd.appendChild(tr_)});tb.appendChild(tbd);wrap.appendChild(tb);body.appendChild(wrap);
 // mistakes chart
 body.appendChild(el('h3','db-h',T(U.hm)));const ch=el('div','db-ch'),mx=Math.max(1,...ks.map(k=>S[k].crashes+S[k].fines));
 ks.filter(k=>S[k].rides).forEach(k=>{const d=S[k],row=el('div','db-r');row.append(el('span','db-rl',dshort(k)));const tr2=el('div','db-rt');const a=el('i','c');a.style.width=(d.crashes/mx*100)+'%';a.title=T(U.crash)+': '+d.crashes;const b=el('i','f');b.style.width=(d.fines/mx*100)+'%';b.title=T(U.fine)+': '+d.fines;tr2.append(a,b);row.append(tr2,el('span','db-rv',`💥 ${d.crashes} · 🚓 ${d.fines}`));ch.appendChild(row)});body.appendChild(ch);
 const lg=el('div','db-lg');lg.innerHTML='';const l1=el('span','','');const s1=el('i','c');l1.append(s1,document.createTextNode(' '+T(U.crash)));const l2=el('span','');const s2=el('i','f');l2.append(s2,document.createTextNode(' '+T(U.fine)));lg.append(l1,l2);body.appendChild(lg);body.appendChild(el('p','tool-note',T(U.mdef)));
 // places
 body.appendChild(el('h3','db-h',T(U.hp)));const pg=el('div','db-pl');
 ks.filter(k=>S[k].rides).forEach(k=>{const h=hoods()[k],d=S[k],box=el('div','db-pb');box.appendChild(el('b','',`${dshort(k)} · ${d.found.size}/${d.total}`));const ul2=el('ul');(h.shops||[]).forEach(s=>{const f=d.found.has(s.id);ul2.appendChild(el('li',f?'on':'',`${f?'✓':'○'} ${s.icon} ${tr(s.name)}`))});box.appendChild(ul2);pg.appendChild(box)});body.appendChild(pg);
 // history
 body.appendChild(el('h3','db-h',T(U.hh)));const w2=el('div','db-tw'),t2=el('table','db-t'),h2=el('thead'),r2=el('tr');T(U.hcols).forEach(c=>r2.appendChild(el('th','',c)));h2.appendChild(r2);t2.appendChild(h2);const b2=el('tbody');
 rides.slice(0,25).forEach(r=>{const tr_=el('tr'),dt=new Date(r.t),when=dt.toLocaleDateString(Lg()==='vi'?'vi-VN':'en-GB',{day:'2-digit',month:'2-digit'})+' '+dt.toLocaleTimeString(Lg()==='vi'?'vi-VN':'en-GB',{hour:'2-digit',minute:'2-digit'});
  const res=r.out==='win'?T(U.rWin):r.out==='quit'?T(U.rQ):r.why==='fines'?T(U.rFi):T(U.rCr);
  [when,r.rider,dshort(r.k),res,Math.round(r.pct*100)+'%',r.crashes,r.fines,r.close,r.secs?fmtDur(r.secs/60):'–',r.out==='quit'?'–':r.score.toLocaleString()].forEach((v,i)=>{const c=el('td',i===3?'res '+r.out:'',String(v));tr_.appendChild(c)});b2.appendChild(tr_)});t2.appendChild(b2);w2.appendChild(t2);body.appendChild(w2);
 body.appendChild(el('p','tool-note',T(U.dnote)))}
function toast(t){if(window.showActionToast)try{showActionToast(t);return}catch(e){}const d=el('div','tool-toast',t);document.body.appendChild(d);setTimeout(()=>d.remove(),2400)}
/* ---------------- entry buttons ---------------- */
function mount(){const top=document.querySelector('header.top');if(!top||$('toolBtns'))return;const w=el('div','tool-btns head-tools');w.id='toolBtns';
 const b1=el('button','tool-open');b1.type='button';b1.id='planBtn';b1.onclick=openPlan;const b2=el('button','tool-open');b2.type='button';b2.id='dashBtn';b2.onclick=openDash;w.append(b1,b2);const mb=$('mainBtn');if(mb&&!$('menuTools')){const m=el('div','tool-btns menu-tools');m.id='menuTools';const c1=el('button','tool-open');c1.type='button';c1.id='planBtn2';c1.onclick=openPlan;const c2=el('button','tool-open');c2.type='button';c2.id='dashBtn2';c2.onclick=openDash;m.append(c1,c2);const after=$('testRideBtn')||mb;after.parentNode.insertBefore(m,after.nextSibling)}const brand=top.querySelector('.brand');brand?brand.after(w):top.prepend(w);label()}
function label(){['planBtn','planBtn2'].forEach(i=>{const a=$(i);if(a)a.textContent=T(U.plan)});['dashBtn','dashBtn2'].forEach(i=>{const b=$(i);if(b)b.textContent=T(U.dash)});if(modal&&!modal.hidden){const body=modal.querySelector('.pl-body,.db-body');const ttl=modal.querySelector('h1'),intro=modal.querySelector('.tool-intro'),x=modal.querySelector('.tool-x');
  if(mode==='plan'){ttl.textContent=T(U.ptitle);intro.textContent=T(U.pintro);drawPlan(body)}else if(mode==='dash'){ttl.textContent=T(U.dtitle);intro.textContent=T(U.dintro);drawDash(body)}if(x)x.setAttribute('aria-label',T(U.close))}}
document.addEventListener('sglang',label);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
window.sgTools={openPlan,openDash,build:()=>build(),stats:r=>stats(r||load())};
})();
