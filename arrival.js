/* Arrival card: district-specific headline, the places you found, a copyable pocket guide and a memory shortcut.
   Place names, streets and one-line descriptions come from the project's own place list (HOODS).
   The "taste" lines and visit tips are general guidance and should be verified before any real trip. */
(()=>{
const $=id=>document.getElementById(id),Lg=()=>(window.sgLang&&sgLang.get())||'en',T=o=>o&&(o[Lg()]||o.en),tr=s=>window.sgLang?sgLang.tr(s):s;
const A={
q1:{c:['#ffd23d','#d9453b'],head:{en:'You reached the heart of Saigon!',vi:'Bạn đã đến trái tim Sài Gòn!'},vibe:{en:'Colonial landmarks, markets and the river.',vi:'Công trình thuộc địa, chợ và dòng sông.'},taste:{en:'Cà phê sữa đá (iced milk coffee) and a bánh mì, then a stroll down to the river.',vi:'Cà phê sữa đá và một ổ bánh mì, rồi dạo bộ ra bờ sông.'}},
q2:{c:['#7fd0c8','#f4a6b8'],head:{en:'Welcome to Thảo Điền!',vi:'Chào mừng đến Thảo Điền!'},vibe:{en:'Cafés, villas and the Thủ Thiêm riverside.',vi:'Quán cà phê, biệt thự và bờ sông Thủ Thiêm.'},taste:{en:'Brunch or specialty coffee in Thảo Điền, then the Thủ Thiêm riverside at sunset.',vi:'Brunch hoặc cà phê specialty ở Thảo Điền, rồi ra bờ sông Thủ Thiêm ngắm hoàng hôn.'}},
q3:{c:['#6bbf59','#f4d35e'],head:{en:'Welcome to old Saigon!',vi:'Chào mừng đến Sài Gòn xưa!'},vibe:{en:'Shady streets, old villas and slow coffee.',vi:'Phố rợp bóng cây, biệt thự cũ và cà phê chậm.'},taste:{en:'A slow iced coffee in an old-style café under the trees.',vi:'Một ly cà phê đá thong thả trong quán xưa dưới tán cây.'}},
cholon:{c:['#d9302a','#f2c230'],head:{en:'Welcome to Chợ Lớn!',vi:'Chào mừng đến Chợ Lớn!'},vibe:{en:'Lanterns, temples and busy trading streets.',vi:'Đèn lồng, chùa và những con phố buôn bán nhộn nhịp.'},taste:{en:'Hủ tiếu, dim sum or roast duck, then a bánh bao or moon cake from a traditional bakery.',vi:'Hủ tiếu, dimsum hoặc vịt quay, rồi mua bánh bao hay bánh trung thu ở tiệm bánh truyền thống.'}},
q4:{c:['#ff8a3d','#ffcf6b'],head:{en:'Welcome to Vĩnh Khánh!',vi:'Chào mừng đến Vĩnh Khánh!'},vibe:{en:'The street-food side of the city.',vi:'Khu ăn vặt đường phố của thành phố.'},taste:{en:'Shellfish (ốc) at a pavement stall on Vĩnh Khánh. It is lively in the evening.',vi:'Ốc ở quán vỉa hè trên đường Vĩnh Khánh. Buổi tối rất nhộn nhịp.'}},
q6:{c:['#d9302a','#e67e22'],head:{en:'Welcome to west Chợ Lớn!',vi:'Chào mừng đến Chợ Lớn phía Tây!'},vibe:{en:'Big markets and noodle shops.',vi:'Chợ lớn và quán hủ tiếu.'},taste:{en:'Hủ tiếu and bánh bao near the temples and assembly halls.',vi:'Hủ tiếu và bánh bao gần các chùa và hội quán.'}},
q7:{c:['#35b6c9','#ff7aa8'],head:{en:'Welcome to Phú Mỹ Hưng!',vi:'Chào mừng đến Phú Mỹ Hưng!'},vibe:{en:'Lakes, malls and green boulevards.',vi:'Hồ nước, trung tâm thương mại và đại lộ xanh.'},taste:{en:'A Korean or Japanese dinner off Hoàng Văn Thái, then a walk by Hồ Bán Nguyệt.',vi:'Bữa tối món Hàn hoặc Nhật ở Hoàng Văn Thái, rồi đi dạo quanh Hồ Bán Nguyệt.'}},
q10:{c:['#ff7aa8','#ffd23d'],head:{en:'Welcome to Hòa Hưng!',vi:'Chào mừng đến Hòa Hưng!'},vibe:{en:'Flowers, snacks and neighbourhood life.',vi:'Hoa, đồ ăn vặt và nhịp sống xóm phố.'},taste:{en:'Street snacks in the Hòa Hưng alley, then flowers at the Hồ Thị Kỷ market.',vi:'Đồ ăn vặt trong hẻm Hòa Hưng, rồi ghé chợ hoa Hồ Thị Kỷ.'}},
q11:{c:['#d9302a','#3fb6a8'],head:{en:'Welcome to Đầm Sen!',vi:'Chào mừng đến Đầm Sen!'},vibe:{en:'Parks, markets and pavement coffee.',vi:'Công viên, chợ và cà phê vỉa hè.'},taste:{en:'Pavement cà phê on Lý Thường Kiệt after a visit to the park.',vi:'Cà phê vỉa hè trên đường Lý Thường Kiệt sau khi đi công viên.'}},
q12:{c:['#4aa35a','#f29a2e'],head:{en:'Welcome to Tân Chánh Hiệp!',vi:'Chào mừng đến Tân Chánh Hiệp!'},vibe:{en:'Everyday Saigon: canteens and garden cafés.',vi:'Sài Gòn đời thường: cơm bình dân và cà phê sân vườn.'},taste:{en:'Cơm bình dân for lunch, then a garden café with a hammock.',vi:'Cơm bình dân buổi trưa, rồi một quán cà phê sân vườn có võng.'}}};
window.sgArrivalInfo=A;
const UI={found:{en:(a,b)=>`${a} of ${b} places found on the way`,vi:(a,b)=>`Đã gặp ${a}/${b} địa điểm trên đường`},
 none:{en:'No place cards came up this time. Ride again and slow down near shops.',vi:'Lần này chưa có thẻ địa điểm nào hiện ra. Hãy đạp lại và chậm lại gần các cửa hàng.'},
 guide:{en:'📍 Pocket guide',vi:'📍 Cẩm nang bỏ túi'},mem:{en:'📝 Add a memory',vi:'📝 Thêm kỷ niệm'},
 gtitle:{en:'Your pocket guide',vi:'Cẩm nang bỏ túi của bạn'},route:{en:'Your route, in riding order',vi:'Lộ trình của bạn, theo thứ tự đã đạp'},taste:{en:'Taste of the district',vi:'Hương vị của khu phố'},
 tips:{en:'For a real visit',vi:'Khi đi thật'},
 tip:[{en:'Go early morning or late afternoon. Midday sun is strong.',vi:'Nên đi buổi sáng sớm hoặc cuối chiều. Nắng trưa rất gắt.'},{en:'Small places keep their own hours, so check before you go.',vi:'Quán nhỏ có giờ mở cửa riêng, hãy kiểm tra trước khi đi.'},{en:'In real traffic, wear a helmet and follow every red light.',vi:'Khi đi giữa giao thông thật, hãy đội mũ bảo hiểm và dừng đèn đỏ.'}],
 note:{en:'Place descriptions come from the project’s place list (documented, please verify). The taste line and tips are general guidance, not field-checked.',vi:'Mô tả địa điểm lấy từ danh sách địa điểm của dự án (có tài liệu, cần kiểm chứng). Gợi ý ăn uống và lời khuyên chỉ là hướng dẫn chung, chưa kiểm chứng thực địa.'},
 copy:{en:'📋 Copy as text',vi:'📋 Sao chép thành văn bản'},copied:{en:'Copied!',vi:'Đã sao chép!'},close:{en:'Close',vi:'Đóng'},
 got:{en:'Found',vi:'Đã gặp'},miss:{en:'Not found this time',vi:'Chưa gặp lần này'},report:{en:(f,c)=>`🚓 Fines ${f}/3 · 💥 Crashes ${c}/5`,vi:(f,c)=>`🚓 Phạt ${f}/3 · 💥 Va chạm ${c}/5`}};
let last=null,modal=null;
function data(){const k=($('destinationSelect')||{}).value||'q1',h=(window.HOODS||{})[k],sh=(window.sgShown&&sgShown instanceof Set)?sgShown:new Set;return{k,h,a:A[k]||A.q1,sh}}
function place(s,f){return {icon:s.icon,name:tr(s.name),street:tr(s.street),blurb:tr(s.blurb),f,s}}
function fill(){const{k,h,a,sh}=data();if(!h)return;const ov=$('overlay');ov.style.setProperty('--arr1',a.c[0]);ov.style.setProperty('--arr2',a.c[1]);
 const list=h.shops.map(s=>place(s,sh.has(s.id))),n=list.filter(x=>x.f).length;
 $('ovTitle').textContent=T(a.head);
 const nm=(($('playerName')||{}).value||'').trim()||($('riderName')?$('riderName').textContent:'');
 $('ovCopy').textContent=(Lg()==='vi'?`Giỏi lắm, ${nm}! `:`Well done, ${nm}! `)+T(a.vibe);
 let box=$('arrBox');if(!box){box=document.createElement('div');box.id='arrBox';box.className='arr-box';const rp=$('resultPanel');rp.parentNode.insertBefore(box,rp)}
 box.innerHTML='';const cap=document.createElement('div');cap.className='arr-cap';cap.textContent=n?UI.found[Lg()](n,list.length):T(UI.none);box.appendChild(cap);const row=document.createElement('div');row.className='arr-found';row.setAttribute('role','list');
 list.forEach(x=>{const b=document.createElement('span');b.className='arr-ico'+(x.f?' on':'');b.setAttribute('role','listitem');b.textContent=x.icon;b.title=x.name+' · '+(x.f?T(UI.got):T(UI.miss));b.setAttribute('aria-label',b.title);row.appendChild(b)});box.appendChild(row);
 const rep=document.createElement('div');rep.className='arr-rep';const B=window.sgBridge||{};rep.textContent=UI.report[Lg()](Math.min(3,window.fpFines||0),B.crashes||0);box.appendChild(rep);
 let btns=$('arrBtns');if(btns)btns.remove();btns=document.createElement('div');btns.id='arrBtns';btns.className='arr-btns';
 const g=document.createElement('button');g.type='button';g.className='secondary';g.textContent=T(UI.guide);g.onclick=()=>openGuide();
 const m=document.createElement('button');m.type='button';m.className='secondary';m.textContent=T(UI.mem);m.onclick=()=>{const t=list.find(x=>x.f&&!x.s.generic)||list.find(x=>x.f)||list[0];if(window.sgOpenShop)sgOpenShop(t.s)};
 btns.append(g,m);(($('winMenuBtn')||{}).after?$('winMenuBtn').after(btns):box.appendChild(btns));last=list}
function guideText(){const{h,a}=data();const L=Lg();let t=T(UI.gtitle)+' · '+tr(h.name)+'\n\n'+T(UI.route)+':\n';last.forEach((x,i)=>{t+=`${i+1}. ${x.icon} ${x.name} · ${x.street}\n   ${x.blurb}\n`});t+='\n'+T(UI.taste)+': '+T(a.taste)+'\n\n'+T(UI.tips)+':\n';UI.tip.forEach(x=>{t+='- '+T(x)+'\n'});return t+'\n'+T(UI.note)}
function openGuide(){const{h,a}=data();if(!last)return;if(!modal){modal=document.createElement('div');modal.id='arrModal';modal.className='mem-modal';modal.hidden=true;$('overlay').parentNode.appendChild(modal);modal.addEventListener('click',e=>{if(e.target===modal)modal.hidden=true})}
 modal.hidden=false;modal.innerHTML='';const card=document.createElement('div');card.className='card arr-card';card.style.setProperty('--arr1',a.c[0]);
 const ey=document.createElement('div');ey.className='eyebrow';ey.textContent=tr(h.name).toUpperCase();const h1=document.createElement('h1');h1.textContent=T(UI.gtitle);card.append(ey,h1);
 const hd=(t)=>{const e=document.createElement('h3');e.textContent=t;e.className='arr-h';return e};
 card.appendChild(hd(T(UI.route)));const ol=document.createElement('ol');ol.className='arr-route';
 last.forEach(x=>{const li=document.createElement('li');li.className=x.f?'on':'';const b=document.createElement('b');b.textContent=x.icon+' '+x.name;const sm=document.createElement('small');sm.textContent=x.street+(x.s.generic?(Lg()==='vi'?' · đặc trưng của khu':' · typical of this area'):'')+' · '+(x.f?'✔ '+T(UI.got):'○ '+T(UI.miss));const p=document.createElement('span');p.textContent=x.blurb;li.append(b,sm,p);ol.appendChild(li)});card.appendChild(ol);
 card.appendChild(hd(T(UI.taste)));const tp=document.createElement('p');tp.textContent=T(a.taste);card.appendChild(tp);
 card.appendChild(hd(T(UI.tips)));const ul=document.createElement('ul');ul.className='arr-tips';UI.tip.forEach(x=>{const li=document.createElement('li');li.textContent=T(x);ul.appendChild(li)});card.appendChild(ul);
 const nt=document.createElement('p');nt.className='arr-note';nt.textContent=T(UI.note);card.appendChild(nt);
 const bt=document.createElement('div');bt.className='arr-btns';const cp=document.createElement('button');cp.type='button';cp.className='secondary';cp.textContent=T(UI.copy);
 cp.onclick=()=>{const txt=guideText();const ok=()=>{cp.textContent=T(UI.copied);setTimeout(()=>cp.textContent=T(UI.copy),1600)};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok,()=>{fallback(txt);ok()});else{fallback(txt);ok()}};
 const cl=document.createElement('button');cl.type='button';cl.className='primary';cl.textContent=T(UI.close);cl.onclick=()=>modal.hidden=true;bt.append(cp,cl);card.appendChild(bt);modal.appendChild(card);cl.focus({preventScroll:true});card.scrollTop=0}
function fallback(txt){const ta=document.createElement('textarea');ta.value=txt;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove()}
window.sgArrive=function(win){if(!win)return;setTimeout(()=>{try{fill()}catch(e){console.warn(e)}},0)};
document.addEventListener('sglang',()=>{if(window.sgBridge&&sgBridge.state==='win'){try{fill();if(modal&&!modal.hidden)openGuide()}catch(e){}}});
// hide the box and guide when a new ride starts
setInterval(()=>{const b=$('arrBox');if(b&&window.sgBridge&&sgBridge.state!=='win'){b.remove();const bb=$('arrBtns');if(bb)bb.remove();if(modal)modal.hidden=true;const ov=$('overlay');if(ov){ov.style.removeProperty('--arr1');ov.style.removeProperty('--arr2')}}},500);
})();
