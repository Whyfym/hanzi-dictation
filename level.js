/* Zhongwenfy: level pemain, bingkai avatar, dan halaman Peringkat.
   Muat paling akhir. Butuh fungsi SQL user_levels() (lihat level.sql).
   Level 1-10 naik tiap 50 kata; level 11 mulai di 500 kata lalu naik tiap 75 kata. */
(()=>{
const ACTIVE=30*864e5,TIER=[0,200,500,800,1100,1500,2100,2800];
const level=n=>n<500?Math.floor(n/50)+1:11+Math.floor((n-500)/75);
const nextAt=n=>n<500?(Math.floor(n/50)+1)*50:500+(Math.floor((n-500)/75)+1)*75;
const tier=n=>TIER.filter(x=>n>=x).length;

(()=>{const KEYS=["Leaderboard","Level {0}","{0} more words to level {1}","Learners who studied a new word in the last 30 days.","Sign in to see the leaderboard.","Could not load the leaderboard.","No active learners yet.","Frame collection","Stone","Bamboo","Sapphire","Amethyst","Gold","Diamond","From {0} words","Your position","Unlocked","{0} more words to unlock","Close"];
const T={
id:["Peringkat","Level {0}","{0} kata lagi ke level {1}","Pelajar yang mempelajari kata baru dalam 30 hari terakhir.","Login untuk melihat peringkat.","Peringkat gagal dimuat.","Belum ada pelajar aktif.","Koleksi bingkai","Batu","Bambu","Safir","Ametis","Emas","Berlian","Mulai {0} kata","Posisimu","Sudah terbuka","{0} kata lagi untuk membuka","Tutup"],
zh:["排行榜","等级 {0}","再学 {0} 个词升到 {1} 级","最近 30 天学过新词的学习者。","请登录后查看排行榜。","排行榜加载失败。","暂时没有活跃的学习者。","头像框收藏","石","翠竹","蓝宝石","紫水晶","黄金","钻石","{0} 词起","你的名次","已解锁","再学 {0} 个词解锁","关闭"],
vi:["Xếp hạng","Cấp {0}","Còn {0} từ nữa để lên cấp {1}","Người học có học từ mới trong 30 ngày qua.","Đăng nhập để xem bảng xếp hạng.","Không tải được bảng xếp hạng.","Chưa có người học nào hoạt động.","Bộ sưu tập khung","Đá","Trúc","Lam ngọc","Thạch anh tím","Vàng","Kim cương","Từ {0} từ","Vị trí của bạn","Đã mở khóa","Còn {0} từ nữa để mở khóa","Đóng"],
ru:["Рейтинг","Уровень {0}","Ещё {0} слов до уровня {1}","Ученики, изучавшие новые слова за последние 30 дней.","Войдите, чтобы увидеть рейтинг.","Не удалось загрузить рейтинг.","Пока нет активных учеников.","Коллекция рамок","Камень","Бамбук","Сапфир","Аметист","Золото","Алмаз","От {0} слов","Ваше место","Открыта","Ещё {0} слов до открытия","Закрыть"]};
Object.keys(T).forEach(l=>{const d=I18N[l]||(I18N[l]={});KEYS.forEach((k,i)=>{if(!(k in d))d[k]=T[l][i]})});})();

const st=document.createElement("style");
st.textContent=`.v-rank .chip2.on{background:var(--red);color:#fff;border-color:var(--red)}.lvf{position:relative;display:inline-flex;flex:none;border-radius:50%;padding:3px;vertical-align:middle;isolation:isolate}
.lvf>.av2{margin:0;position:relative;z-index:1}
.lvf>svg{position:absolute;left:-18%;top:-18%;width:136%;height:136%;overflow:visible;pointer-events:none;z-index:2}
.lvf>b{position:absolute;left:50%;bottom:-6px;transform:translateX(-50%);min-width:18px;height:16px;padding:0 5px;box-sizing:border-box;border-radius:5px;background:var(--lvb,#6b7280);color:var(--lvt,#fff);border:1.5px solid var(--card);font:800 10px/13px var(--ui);text-align:center;z-index:3}
.lvf>b:empty{display:none}
.lvf.sm{padding:2px;margin-right:12px}.lvf.sm>b{bottom:-8px;font-size:9px;height:14px;line-height:11px;min-width:15px;padding:0 3px}
.top .lvf{padding:2px}.top .lvf>.av2{width:32px;height:32px}
.lvf.xl{padding:6px}.lvf.xl>b{bottom:-12px;min-width:34px;height:24px;border-radius:8px;font-size:14px;line-height:21px}
.lvf.t2{--lvb:#047857}.lvf.t3{--lvb:#1d4ed8}.lvf.t4{--lvb:#7e22ce}.lvf.t5{--lvb:#f59e0b;--lvt:#3b2a00}.lvf.t6{--lvb:#ecfeff;--lvt:#075985}
.lvf.t3{filter:drop-shadow(0 0 3px #3b82f688)}.lvf.t4{filter:drop-shadow(0 0 5px #a855f7aa)}.lvf.t5{filter:drop-shadow(0 0 6px #f59e0bbb)}.lvf.t6{filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 8px #22d3ee)}
.lvf.t7{--lvb:#ea580c;filter:drop-shadow(0 0 5px #fb923c) drop-shadow(0 0 12px #dc2626)}.lvf.t8{--lvb:#7f1d1d;--lvt:#fde047;filter:drop-shadow(0 0 4px #fde047) drop-shadow(0 0 14px #b91c1c)}
.lvf.xl.t7>b,.lvf.xl.t8>b{bottom:-40px}.lvp>.lvf.t7>b,.lvp>.lvf.t8>b{bottom:-20px}.lvbig .t7,.lvbig .t8{margin-bottom:20px}.lvp>.lvf.t7,.lvp>.lvf.t8{margin-bottom:18px}
.lvbig .t8{margin-top:30px}.lvp>.lvf.t8{margin-top:20px}
.drwhisk{transform-origin:43px 22px;animation:drw 2.6s ease-in-out infinite}@keyframes drw{50%{transform:rotate(-7deg)}}
.phw{transform-origin:16px 52px;animation:phflap 1.8s ease-in-out infinite}.phtail{transform-origin:50px 86px;animation:phsway 2.4s ease-in-out infinite}.phember{animation:phrise 2.4s linear infinite}
.drbody{transform-origin:50px 50px;animation:lvspin 7s linear infinite}.drpearl{transform-origin:50px 101px;animation:lvtw2 1.6s ease-in-out infinite}
@keyframes phflap{50%{transform:rotate(11deg)}}@keyframes phsway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}@keyframes phrise{from{opacity:1}to{opacity:0;transform:translateY(-34px)}}@keyframes lvtw2{50%{transform:scale(1.18)}}
.lvlist .lvf *,.stu .lvf *,.lvsets .lvf *{animation:none!important}.lvlist .phember,.stu .phember,.lvsets .phember{display:none}
/* kilau berputar hanya untuk bingkai yang dianimasikan */
.lvf::after{content:"";position:absolute;inset:-1px;border-radius:50%;z-index:2;pointer-events:none;opacity:0;background:conic-gradient(transparent 0 72%,#fff 84%,transparent 96%);-webkit-mask:radial-gradient(closest-side,transparent 80%,#000 82%);mask:radial-gradient(closest-side,transparent 80%,#000 82%)}
.lvf.t4::after,.lvf.t5::after,.lvf.t6::after{opacity:.9;animation:lvspin 2.8s linear infinite}
.lvf.t6::after{animation-duration:1.8s}
.lvlist .lvf::after,.lvsets .lvf::after,.stu .lvf::after{display:none}
.lvlist .lvf,.stu .lvf{filter:none}
.v-rank{grid-template-columns:minmax(0,1fr)}.v-rank>*,#lvbody,#lvbody>*{min-width:0;max-width:100%}
.lvpod{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:end;gap:8px;padding:34px 4px 0;margin-bottom:12px}
.lvp{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;background:none;border:0;box-shadow:none;padding:0;color:var(--ink);cursor:pointer}
.lvp .av2{width:58px;height:58px;font-size:1.4rem}.lvp.p1 .av2{width:76px;height:76px;font-size:1.9rem}
.lvp .nm{margin-top:10px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:800;font-size:13.5px}
/* podium rumah Cina */
.lvp{justify-content:flex-end}.lvp .nm{margin-top:8px}.lvp>.lvf{margin-bottom:2px}
.lvhouse{position:relative;width:100%;display:flex;flex-direction:column;align-items:center}
.lvroof{position:relative;z-index:2;width:112%;height:34px;display:block;filter:drop-shadow(0 3px 2px #0004)}
.p1 .lvroof.up{width:84%;height:26px;margin-bottom:-9px;z-index:3}
.lvhall{position:relative;width:86%;height:var(--h);margin-top:-6px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:color-mix(in srgb,var(--red) 9%,var(--card));transform-origin:bottom}
.lvhall:before,.lvhall:after{content:"";position:absolute;top:0;bottom:0;width:8px;background:linear-gradient(90deg,#7f1d1d,#dc2626,#7f1d1d)}.lvhall:before{left:0}.lvhall:after{right:0}
.lvplaque{padding:3px 8px;border:2px solid #d4a017;border-radius:3px;background:#7f1d1d;color:#fde68a;font:800 1.05rem/1.2 var(--hz);white-space:nowrap}
.lvhall small{font-size:11.5px;font-weight:700;color:var(--mut)}
.lvbase{width:100%;height:9px;border-radius:2px;background:linear-gradient(#cbd5e1,#64748b)}
.lvlamp{position:absolute;top:24px;z-index:4;width:14px;transform-origin:top center;animation:lvsway 2.6s ease-in-out infinite;pointer-events:none}.p2 .lvlamp{left:-4px}.p3 .lvlamp{right:-4px;animation-delay:-1.3s}
/* animasi pembuka */
.go .lvhall{animation:lvrise .45s ease-out both;animation-delay:var(--d)}
.go .lvbase{animation:lvfade .3s both}
.go .lvroof{animation:lvroofin .5s cubic-bezier(.3,1.4,.5,1) both;animation-delay:calc(var(--d) + .35s)}
.go .lvp>.lvf,.go .lvp .nm{animation:lvdrop .5s cubic-bezier(.3,1.5,.5,1) both;animation-delay:calc(var(--d) + .75s)}
.go .lvp>.lvf{animation-name:lvdrop,lvflash;animation-duration:.5s,.5s;animation-delay:calc(var(--d) + .75s),calc(var(--d) + 1.2s)}
.go .lvlamp{animation:lvdrop .5s 1.4s both,lvsway 2.6s 1.9s ease-in-out infinite}
.go .lvin{animation:lvslide .4s ease-out both}
@keyframes lvrise{from{transform:scaleY(0)}}
@keyframes lvfade{from{opacity:0}}
@keyframes lvroofin{from{opacity:0;transform:translateY(-60px)}}
@keyframes lvdrop{from{opacity:0;translate:0 -50px}}
@keyframes lvflash{50%{filter:brightness(2.2) drop-shadow(0 0 14px #fde68a)}}
@keyframes lvslide{from{opacity:0;transform:translateX(40px)}}
@keyframes lvsway{0%,100%{rotate:-8deg}50%{rotate:8deg}}
.lvrow{display:grid;grid-template-columns:24px auto minmax(0,1fr) auto;gap:14px;align-items:center;width:100%;padding:13px 6px;background:none;border:0;border-bottom:1px solid var(--soft);border-radius:0;box-shadow:none;color:var(--ink);text-align:left;cursor:pointer;transition:background .15s,transform .12s}
.lvrow:last-child{border-bottom:0}.lvrow:hover{background:var(--soft)}.lvrow:active,.lvp:active{transform:scale(.97)}
.lvrow .rk{font-weight:800;color:var(--mut);text-align:center}
.lvrow .md{display:block;min-width:0}
.lvrow .nm{display:block;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lvrow .wd{font-weight:800;white-space:nowrap}
.lvrow.me{background:color-mix(in srgb,var(--red) 10%,transparent);border-radius:12px}
.lvbar{display:block;height:5px;border-radius:3px;background:var(--soft);overflow:hidden;margin-top:5px}.lvbar>i{display:block;height:100%;background:linear-gradient(90deg,var(--red),var(--acc2))}
.lvsets{display:flex;gap:6px;overflow-x:auto;padding:16px 4px 6px;scroll-snap-type:x mandatory}
.lvset{flex:0 0 92px;scroll-snap-align:start;display:flex;flex-direction:column;align-items:center;gap:10px;background:none;border:0;box-shadow:none;padding:6px 0;color:var(--ink);cursor:pointer}
.lvset .av2,.lvbig .av2{background:var(--soft);color:var(--ink);font-family:var(--hz)}
.lvset .av2{width:50px;height:50px;font-size:1.4rem}.lvset small{font-size:11px;color:var(--mut);line-height:1.3}.lvset b{font-size:12.5px}
.lvset.lock .lvf{opacity:.45}
#lvsheet{position:fixed;inset:0;z-index:45;display:grid;place-items:center;padding:16px;background:rgba(8,10,20,.72)}
.lvbox{position:relative;width:min(340px,100%);max-height:calc(100dvh - 32px);overflow:auto;text-align:center;padding:26px 20px 22px;border-radius:22px;background:var(--card);color:var(--ink);border:1px solid var(--line);animation:lvin .25s ease-out}
.lvbox .x{position:absolute;right:10px;top:10px}
.lvbig{padding:34px 0 26px;perspective:600px;touch-action:none}
.lvbig>div{display:inline-block;transition:transform .15s ease-out}
.lvbig .av2{width:128px;height:128px;font-size:3.4rem}.lvbig img.av2,.lvbig span.av2[style]{color:#fff}
@keyframes lvspin{to{transform:rotate(360deg)}}
@keyframes lvin{from{opacity:0;transform:scale(.9)}}
@media(prefers-reduced-motion:reduce){.lvf::after,.lvf *,.lvbox,.lvlamp{animation:none!important}.lvbig>div{transition:none}}`;
document.head.append(st);

/* gambar bingkai (SVG) sekali saja, dipakai ulang oleh setiap avatar */
const NAMES=["Stone","Bamboo","Sapphire","Amethyst","Gold","Diamond","Phoenix","Dragon"],SEAL=["石","竹","蓝","紫","金","钻","凤","龙"];
const grad=(id,c)=>`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">${c.map((x,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${x}"/>`).join("")}</linearGradient>`;
const ring=(g,w)=>`<circle cx="50" cy="50" r="39" fill="none" stroke="url(#${g})" stroke-width="${w}"/>`;
const gem=(x,y,r,g)=>`<path d="M${x} ${y-r}L${x+r*.8} ${y}L${x} ${y+r}L${x-r*.8} ${y}Z" fill="url(#${g})" stroke="#fff" stroke-width=".8"/>`;
const both=d=>d+`<g transform="matrix(-1 0 0 1 100 0)">${d}</g>`;
const roof=g=>`<path d="M27 13L35 14L42 6H58L65 14L73 13L67 19H33Z" fill="url(#${g})" stroke="#fff" stroke-width=".7"/>`;
const ART=[
 ring("g1",6),
 ring("g2",7)+both(`<path d="M12 66q-9-4-10-14q10 1 13 11zM17 77q-11 0-15-7q10-4 17 3z" fill="url(#g2)"/>`),
 ring("g3",7)+`<circle cx="50" cy="50" r="44.5" fill="none" stroke="url(#g3)" stroke-width="1.5" stroke-dasharray="3 6"/>`+gem(50,10,9,"g3")+gem(11,50,5,"g3")+gem(89,50,5,"g3"),
 ring("g4",8)+roof("g4")+gem(50,5,7,"g4")+both(`<path d="M13 37L1 29L7 45L-3 50L7 55L1 71L13 63Z" fill="url(#g4)"/>`),
 ring("g5",8)+roof("g5")+gem(50,3,8,"g5")+both(`<path d="M14 34Q-2 30-8 12Q4 22 17 23ZM10 47Q-8 46-13 32Q-1 40 12 38ZM11 60Q-5 64-12 53Q0 55 11 51ZM22 82Q8 92-2 86Q10 84 15 74Z" fill="url(#g5)"/>`)+gem(50,92,8,"g5"),
 ring("g6",8)+both(`<path d="M15 33L-10 8L6 34L-14 38L9 47L-9 62L13 60L2 82L24 76Z" fill="url(#g6)" stroke="#38bdf8" stroke-width=".8"/><path d="M33 14L22-8L43 9Z" fill="url(#g6)" stroke="#38bdf8" stroke-width=".8"/>`)+gem(50,4,13,"g6")+gem(50,93,9,"g6")+`<path d="M88 4l2 6l6 2l-6 2l-2 6l-2-6l-6-2l6-2z" fill="#fff"/>`,
 /* Phoenix: sayap api mengepak, mahkota bulu, ekor panjang, bara naik */
 `<g class="phtail" fill="url(#g7)" stroke="#fde047" stroke-width=".7"><path d="M45 86Q34 104 14 116Q40 116 52 90Z"/><path d="M55 86Q66 104 86 116Q60 116 48 90Z"/><path d="M50 86Q40 108 50 118Q60 108 50 86Z"/></g><circle cx="50" cy="109" r="3" fill="#fde047"/>`+
 ["",' transform="matrix(-1 0 0 1 100 0)"'].map(m=>`<g${m}><g class="phw" fill="url(#g7)" stroke="#fde047" stroke-width=".8"><path d="M17 40Q-4 34-16 2Q2 20 22 24Z"/><path d="M13 49Q-10 50-18 22Q-4 39 16 37Z"/><path d="M12 59Q-10 66-17 45Q-4 57 13 49Z"/><path d="M15 68Q-4 82-13 66Q0 72 13 60Z"/></g></g>`).join("")+
 ring("g7",8)+`<circle cx="50" cy="50" r="44" fill="none" stroke="#fde047" stroke-width="1.2"/><path d="M50 15Q40 2 45-14Q52-4 52 4Q58-6 68-9Q62 2 57 8Q66 6 70 9Q60 12 50 15ZM48 14Q40 6 30 8Q36-1 46 6Z" fill="url(#g7)" stroke="#fde047" stroke-width=".8"/>`+gem(50,11,7,"g5")+
 [[8,86,0],[92,82,.6],[20,100,1.2],[84,100,1.8]].map(([x,y,d])=>`<circle class="phember" cx="${x}" cy="${y}" r="2.2" fill="#fbbf24" style="animation-delay:${d}s"/>`).join(""),
 /* Naga: badan bersisik berputar, kepala di puncak, awan, mutiara api */
 ["",' transform="matrix(-1 0 0 1 100 0)"'].map(m=>`<g${m}><path d="M8 78Q-6 82-12 74Q-20 72-14 64Q-14 54-3 58Q5 56 5 66Q14 68 8 78Z" fill="#fee2e2" stroke="#b91c1c" stroke-width="1.2"/><path d="M-10 68Q-4 62 0 70" fill="none" stroke="#b91c1c" stroke-width="1.2"/></g>`).join("")+
 `<circle cx="50" cy="50" r="39" fill="none" stroke="#7f1d1d" stroke-width="5"/><g class="drbody" fill="none"><circle cx="50" cy="50" r="46" pathLength="100" stroke="url(#g8)" stroke-width="10" stroke-dasharray="80 20" stroke-linecap="round"/><circle cx="50" cy="50" r="46" pathLength="100" stroke="#92400e" stroke-width="7" stroke-dasharray=".8 2.4" opacity=".7"/><circle cx="50" cy="50" r="52" pathLength="100" stroke="#fde047" stroke-width="3" stroke-dasharray="1 4"/></g>`+
 `<g transform="translate(0 -16)"><path d="M36 4L20-6L27 6L8 2L22 13L5 18L23 20L12 32L29 25L24 38L40 27Z" fill="url(#g7)" stroke="#7f1d1d" stroke-width=".8"/><path d="M40 1C38-8 30-10 24-13C20-15 17-19 17-23C21-18 24-17 27-17C24-21 24-25 26-28C28-21 32-18 36-14C36-18 37-20 39-22C39-14 42-9 46-3Z" fill="url(#g9)" stroke="#451a03" stroke-width=".9"/><path d="M50-5C43-8 36-3 34 4C28 4 26 11 31 14C30 18 34 21 38 20C36 25 40 28 44 27L50 29Z" fill="url(#g8)" stroke="#78350f" stroke-width="1"/><path d="M44-2q3 3 6 0M39 2q3 3 6 0M45 3q2.5 3 5 0" fill="none" stroke="#b45309" stroke-width=".9"/><path d="M30 7Q35-1 42 4Q46 6 48 11Q41 6 36 8Q33 9 30 7Z" fill="#7c2d12"/><path d="M34 10Q39 6 46 12Q39 15 34 10Z" fill="#fef08a" stroke="#450a0a" stroke-width=".9"/><ellipse cx="40.5" cy="10.8" rx=".9" ry="2.4" fill="#111"/><circle cx="39" cy="9.8" r=".7" fill="#fff"/><path d="M50 8Q45 9 45 16Q39 17 40 22Q43 27 50 25Z" fill="url(#g9)" stroke="#78350f" stroke-width=".8"/><ellipse cx="44.5" cy="21" rx="2.1" ry="1.4" fill="#450a0a" transform="rotate(25 44.5 21)"/><path d="M37 25Q43 29 50 28V39Q40 37 37 25Z" fill="#450a0a"/><path d="M50 33Q46 33 45 38Q48 37 50 38Z" fill="#ef4444"/><path d="M40 27L42.5 35L44.5 29ZM45.5 29L47 32L48.5 29ZM43 37L44.5 32L46.5 38Z" fill="#fffbeb"/><path d="M37 25Q36 38 50 43V37Q42 36 40 28Z" fill="url(#g8)" stroke="#78350f" stroke-width=".8"/><path d="M42 39L40 50L46 43L50 52V43Z" fill="url(#g7)"/><path class="drwhisk" d="M43 22C30 14 24 30 10 24C2 20-4 24-4 32C-4 37 2 37 2 33" fill="none" stroke="url(#g8)" stroke-width="2" stroke-linecap="round"/><g transform="matrix(-1 0 0 1 100 0)"><path d="M36 4L20-6L27 6L8 2L22 13L5 18L23 20L12 32L29 25L24 38L40 27Z" fill="url(#g7)" stroke="#7f1d1d" stroke-width=".8"/><path d="M40 1C38-8 30-10 24-13C20-15 17-19 17-23C21-18 24-17 27-17C24-21 24-25 26-28C28-21 32-18 36-14C36-18 37-20 39-22C39-14 42-9 46-3Z" fill="url(#g9)" stroke="#451a03" stroke-width=".9"/><path d="M50-5C43-8 36-3 34 4C28 4 26 11 31 14C30 18 34 21 38 20C36 25 40 28 44 27L50 29Z" fill="url(#g8)" stroke="#78350f" stroke-width="1"/><path d="M44-2q3 3 6 0M39 2q3 3 6 0M45 3q2.5 3 5 0" fill="none" stroke="#b45309" stroke-width=".9"/><path d="M30 7Q35-1 42 4Q46 6 48 11Q41 6 36 8Q33 9 30 7Z" fill="#7c2d12"/><path d="M34 10Q39 6 46 12Q39 15 34 10Z" fill="#fef08a" stroke="#450a0a" stroke-width=".9"/><ellipse cx="40.5" cy="10.8" rx=".9" ry="2.4" fill="#111"/><circle cx="39" cy="9.8" r=".7" fill="#fff"/><path d="M50 8Q45 9 45 16Q39 17 40 22Q43 27 50 25Z" fill="url(#g9)" stroke="#78350f" stroke-width=".8"/><ellipse cx="44.5" cy="21" rx="2.1" ry="1.4" fill="#450a0a" transform="rotate(25 44.5 21)"/><path d="M37 25Q43 29 50 28V39Q40 37 37 25Z" fill="#450a0a"/><path d="M50 33Q46 33 45 38Q48 37 50 38Z" fill="#ef4444"/><path d="M40 27L42.5 35L44.5 29ZM45.5 29L47 32L48.5 29ZM43 37L44.5 32L46.5 38Z" fill="#fffbeb"/><path d="M37 25Q36 38 50 43V37Q42 36 40 28Z" fill="url(#g8)" stroke="#78350f" stroke-width=".8"/><path d="M42 39L40 50L46 43L50 52V43Z" fill="url(#g7)"/><path class="drwhisk" d="M43 22C30 14 24 30 10 24C2 20-4 24-4 32C-4 37 2 37 2 33" fill="none" stroke="url(#g8)" stroke-width="2" stroke-linecap="round"/></g><path d="M50-12Q45-5 50 1Q55-5 50-12Z" fill="#ef4444" stroke="#fde047" stroke-width=".9"/></g>`+
 `<g class="drpearl"><path d="M50 82Q38 92 40 104Q44 99 45 100Q42 112 50 117Q58 112 55 100Q56 99 60 104Q62 92 50 82Z" fill="#ef4444"/><circle cx="50" cy="101" r="8" fill="url(#g6)" stroke="#fde047" stroke-width="1.5"/></g>`
];
const defs=document.createElement("div");
defs.innerHTML=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${grad("g1",["#e5e7eb","#6b7280","#d1d5db"])+grad("g2",["#a7f3d0","#059669","#065f46"])+grad("g3",["#e0f2fe","#3b82f6","#1e3a8a"])+grad("g4",["#f5d0fe","#a855f7","#581c87"])+grad("g5",["#fffbeb","#fbbf24","#b45309","#fde047"])+grad("g6",["#ffffff","#a5f3fc","#38bdf8","#ffffff"])+grad("g7",["#fef08a","#f97316","#dc2626","#9f1239"])+grad("g8",["#fef9c3","#facc15","#b45309","#fde047"])+grad("g9",["#fde68a","#d97706","#78350f"])}</defs></svg>`;
document.body.append(defs);
const art=k=>`<svg aria-hidden="true" viewBox="-18 -18 136 136">${ART[k-1]}</svg>`;
Object.assign(I18N.id,{Dragon:"Naga"});Object.assign(I18N.zh,{Phoenix:"凤凰",Dragon:"神龙"});

let league=false;
Object.assign(I18N.id,{"League {0}":"Liga {0}"});
window.lvDemo=n=>({tier:tier(n),level:level(n),name:t(NAMES[tier(n)-1]),need:TIER,seal:SEAL,html:`<span class="lvf xl t${tier(n)}"><img class="av2" src="icon.svg" alt="">${art(tier(n))}<b>${level(n)}</b></span>`});
let data=null,failed=false,at=0,busy=null,timer;
const logged=()=>typeof user!="undefined"&&!!user&&!!SB;
const mine=()=>data&&logged()?data.get(user.id):null;

/* avatar dengan bingkai: argumen ke-4 (uid) opsional, tanpa uid tampil seperti biasa */
const _av=avHTML;
avHTML=function(url,name,cls,uid){
  const h=_av(url,name,cls);
  if(!uid)return h;
  const n=data?((data.get(uid)||{}).n||0):null;
  return `<span class="lvf ${cls||""}${n==null?"":" t"+tier(n)}" data-lv="${esc(uid)}">${h}${art(n==null?1:tier(n))}<b>${n==null?"":level(n)}</b></span>`;
};
function paint(){
  document.querySelectorAll("[data-lv]").forEach(e=>{
    const n=(data.get(e.dataset.lv)||{}).n||0;
    e.classList.remove("t1","t2","t3","t4","t5","t6","t7","t8");e.classList.add("t"+tier(n));
    e.querySelector("b").textContent=level(n);
    e.querySelector(":scope>svg").outerHTML=art(tier(n));
  });
  const m=mine();if(m)document.querySelectorAll("[data-lvall]").forEach(e=>e.textContent=m.n);
}
/* "All time" di Profil memakai angka database supaya sama dengan yang dilihat orang lain */
window.lvAll=fallback=>`<i data-lvall style="font:inherit">${mine()?mine().n:fallback}</i>`;

/* pop-up naik level dan bingkai, muncul sekali di halaman utama (bukan saat latihan) */
Object.assign(I18N.id,{"Level up!":"Naik level!","New frame unlocked!":"Bingkai baru terbuka!","Continue":"Lanjut"});
Object.assign(I18N.zh,{"Level up!":"升级了！","New frame unlocked!":"解锁新头像框！","Continue":"继续"});
Object.assign(I18N.vi||{},{"Level up!":"Lên cấp!","New frame unlocked!":"Mở khóa khung mới!","Continue":"Tiếp tục"});
Object.assign(I18N.ru||{},{"Level up!":"Новый уровень!","New frame unlocked!":"Открыта новая рамка!","Continue":"Продолжить"});
const pop=document.createElement("style");
pop.textContent=`#lvup{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:16px;background:rgba(8,10,20,.78);overflow:hidden}
#lvup .box{position:relative;width:min(330px,100%);text-align:center;padding:28px 20px 22px;border-radius:24px;background:var(--card);color:var(--ink);border:2px solid #fbbf24;animation:lvpop .5s cubic-bezier(.3,1.6,.5,1)}
#lvup h2{margin:0;font:900 1.9rem var(--hz);color:#dc2626}#lvup .fr{padding:56px 0 44px}#lvup .fr .av2{width:124px;height:124px}
#lvup .fr>.lvf{animation:lvzoom .8s .2s cubic-bezier(.3,1.7,.5,1) both}
#lvup u{position:absolute;top:-14px;width:8px;height:14px;border-radius:2px;animation:lvfall 2.6s linear infinite}
@keyframes lvpop{from{transform:scale(.6);opacity:0}}@keyframes lvzoom{from{scale:.2;rotate:-25deg;opacity:0}}@keyframes lvfall{to{transform:translateY(105vh) rotate(540deg)}}
@media(prefers-reduced-motion:reduce){#lvup u{display:none}#lvup .box,#lvup .fr>.lvf{animation:none}}`;
document.head.append(pop);
function celebrate(){
  const m=mine();if(!m||$("#lvup")||!document.querySelector("#app .view"))return;
  const key="zw-lvseen-"+user.id,now={l:level(m.n),t:tier(m.n)};let old=null;
  try{old=JSON.parse(localStorage.getItem(key))}catch(e){}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(now))}catch(e){}};
  if(!old||now.l<=old.l){if(!old)save();return}
  save();
  const frame=now.t>old.t,o=document.createElement("div");o.id="lvup";
  o.innerHTML=Array.from({length:28},(_,i)=>`<u style="left:${i*3.6}%;background:${["#dc2626","#fbbf24","#fde68a","#f97316"][i%4]};animation-delay:${(i*7%20)/10}s"></u>`).join("")+
  `<div class="box" role="dialog" aria-modal="true"><h2>${t("Level up!")}</h2><div class="fr">${avHTML(myAv(),uname()||"","xl",user.id)}</div>
  <p style="font:900 1.4rem var(--hz);margin:0">${t("Level {0}",now.l)}</p>${frame?`<p style="margin:6px 0 0;font-weight:800;color:#d97706">${t("New frame unlocked!")} ${SEAL[now.t-1]} ${t(NAMES[now.t-1])}</p>`:""}<div class="row" style="justify-content:center"><button>${t("Continue")}</button></div></div>`;
  document.body.append(o);
  const shut=()=>o.remove();o.querySelector("button").onclick=shut;o.querySelector("button").focus();
  o.onclick=e=>{if(e.target===o)shut()};
  if(window.xSnd)xSnd(true);
}
function load(force){
  if(!logged())return Promise.resolve();
  if(busy)return force?busy.then(()=>load(true)):busy;
  if(!force&&Date.now()-at<60000)return Promise.resolve();
  busy=(async()=>{
    try{
      const{data:r,error}=await SB.rpc("user_levels");
      if(error)throw error;
      data=new Map((r||[]).map(x=>[x.user_id,{id:x.user_id,name:x.name,n:Number(x.words),last:Date.parse(x.last_at),av:x.avatar_v}]));
      failed=false;paint();celebrate();
    }catch(x){failed=true;console.warn("levels:",x&&x.message||x)}
    at=Date.now();busy=null;
    refresh();
  })();
  return busy;
}

const person=x=>avHTML(avUrl(x.id,x.av),x.name,"",x.id);
const progress=n=>{const nx=nextAt(n),base=n<500?nx-50:nx-75;return{left:nx-n,pct:(n-base)/(nx-base)*100}};
const bar=p=>`<span class="lvbar"><i style="width:${p}%"></i></span>`;
const row=(x,rank,top)=>`<button class="lvrow${x.id===user.id?" me":""}" data-who="${esc(x.id)}"><span class="rk">${rank}</span>${person(x)}<span class="md"><span class="nm">${esc(x.name||"?")}</span><span class="hint">${t("Level {0}",level(x.n))}</span>${bar(x.n/top*100)}</span><span class="wd">${t("{0} words",x.n)}</span></button>`;
/* atap melengkung ke atas (飞檐) dengan genteng: emas, giok, bata */
const TILE=[["#eab308","#a16207"],["#10b981","#065f46"],["#c2410c","#7c2d12"]],TITLE=["状元","榜眼","探花"];
const eave=(r,cls)=>{const[a,b]=TILE[r-1],id="lvtile"+r+(cls||"");return `<svg class="lvroof ${cls||""}" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="${id}" width="7" height="34" patternUnits="userSpaceOnUse"><rect width="7" height="34" fill="${a}"/><rect width="2.2" height="34" fill="${b}"/></pattern></defs><path d="M1 8Q14 24 26 9L32 5H68L74 9Q86 24 99 8Q97 24 88 29Q50 24 12 29Q3 24 1 8Z" fill="url(#${id})" stroke="${b}" stroke-width="1"/><path d="M29 6L27 1L34 3H66L73 1L71 6Z" fill="${b}"/><path d="M12 29Q50 24 88 29L86 33Q50 29 14 33Z" fill="#991b1b"/></svg>`};
const LAMP='<svg class="lvlamp" viewBox="0 0 14 32" aria-hidden="true"><path d="M7 0V6M7 22V31" stroke="#d4a017" stroke-width="1.5"/><ellipse cx="7" cy="14" rx="6.5" ry="8" fill="#dc2626"/><path d="M4 6H10M4 22H10" stroke="#d4a017" stroke-width="2.5"/><path d="M7 6V22" stroke="#fca5a5" stroke-width="1"/></svg>';
const spot=(x,r)=>x?`<button class="lvp p${r}" data-who="${esc(x.id)}" style="--d:${[.7,.35,0][r-1]}s">${person(x)}<span class="nm">${esc(x.name||"?")}</span><span class="lvhouse">${r==1?eave(1,"up"):""}${eave(r)}${r>1?LAMP:""}<span class="lvhall" style="--h:${[84,66,54][r-1]}px"><span class="lvplaque">${TITLE[r-1]}</span><small data-count="${x.n}">${t("{0} words",x.n)}</small></span><span class="lvbase"></span></span></button>`:"<span></span>";
const me=()=>mine()||{id:user.id,name:uname(),n:0,av:(user.user_metadata||{}).avatar_v};
function list(){
  if(!data)return `<p class="hint">${t(failed?"Could not load the leaderboard.":"Loading")}</p>`;
  const lg=tier(me().n);
  const all=[...data.values()].filter(x=>Date.now()-x.last<=ACTIVE&&(!league||tier(x.n)===lg)).sort((a,b)=>b.n-a.n);
  const m=me(),i=all.findIndex(x=>x.id===user.id),g=progress(m.n),top=Math.max(1,(all[0]||m).n);
  const sets=TIER.map((need,k)=>`<button class="lvset${m.n<need?" lock":""}" data-set="${k}"><span class="lvf t${k+1}"><span class="av2">${SEAL[k]}</span>${art(k+1)}</span><b>${t(NAMES[k])}</b><small>${t("From {0} words",need)}</small></button>`).join("");
  return `<div class="chips" style="justify-content:center">${[[1,t("League {0}",t(NAMES[lg-1]))],[0,"Global"]].map(([v,n])=>`<button class="chip2${!!v===league?" on":""}" data-lg="${v}" aria-pressed="${!!v===league}">${SEAL[lg-1]&&v?SEAL[lg-1]+" ":""}${n}</button>`).join("")}</div>${all.length?`<div class="lvpod">${spot(all[1],2)}${spot(all[0],1)}${spot(all[2],3)}</div>`:`<section class="card"><p class="hint">${t("No active learners yet.")}</p></section>`}
  <section class="card"><h3 style="margin:0 0 4px">${t("Your position")}</h3>${row(m,i<0?"-":i+1,top)}<p class="hint" style="margin:8px 0 0">${t("{0} more words to level {1}",g.left,level(m.n)+1)}</p>${bar(g.pct)}</section>
  ${all.length>3?`<section class="card lvlist">${all.slice(3).map((x,k)=>row(x,k+4,top)).join("")}</section>`:""}
  <section class="card"><h3 style="margin:0">${t("Frame collection")}</h3><div class="lvsets">${sets}</div></section>`;
}
function closeSheet(){const o=$("#lvsheet");if(o)o.remove();document.removeEventListener("keydown",onKey)}
const onKey=e=>{if(e.key=="Escape")closeSheet()};
function sheet(frame,title,lines){
  closeSheet();
  const o=document.createElement("div");o.id="lvsheet";
  o.innerHTML=`<div class="lvbox" role="dialog" aria-modal="true"><button class="ghost sm x" aria-label="${t("Close")}">✕</button><div class="lvbig"><div>${frame}</div></div><h2 style="margin:0">${title}</h2>${lines}</div>`;
  document.body.append(o);document.addEventListener("keydown",onKey);
  o.onclick=e=>{if(e.target===o)closeSheet()};o.querySelector(".x").onclick=closeSheet;o.querySelector(".x").focus();
  /* bingkai ikut miring mengikuti jari atau mouse */
  const area=o.querySelector(".lvbig"),card=area.firstElementChild;
  area.onpointermove=e=>{const r=area.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform=`rotateY(${x*36}deg) rotateX(${-y*36}deg)`};
  area.onpointerleave=area.onpointerup=area.onpointercancel=()=>{card.style.transform=""};
}
function showPlayer(id){
  const x=data.get(id)||me(),g=progress(x.n);
  sheet(avHTML(avUrl(x.id,x.av),x.name,"xl",x.id),esc(x.name||"?"),`<p style="margin:6px 0;font-weight:800">${t("Level {0}",level(x.n))}, ${t(NAMES[tier(x.n)-1])}</p><p class="hint" style="margin:0 0 10px">${t("{0} words",x.n)}</p>${bar(g.pct)}<p class="hint" style="margin:8px 0 0">${t("{0} more words to level {1}",g.left,level(x.n)+1)}</p>`);
}
function showSet(k){
  const n=me().n,need=TIER[k];
  sheet(`<span class="lvf xl t${k+1}"><span class="av2">${SEAL[k]}</span>${art(k+1)}</span>`,t(NAMES[k]),`<p class="hint" style="margin:8px 0">${t("From {0} words",need)}</p><p style="margin:0;font-weight:800">${n>=need?t("Unlocked"):t("{0} more words to unlock",need-n)}</p>`);
}
let intro=false,introEnd=0,introTimer;
function endIntro(){introEnd=0;clearTimeout(introTimer);const b=$("#lvbody");if(b){b.classList.remove("go");b.onpointerdown=null}}
function playIntro(b){
  intro=false;
  if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  const DUR=2600,start=performance.now();introEnd=Date.now()+DUR;
  b.classList.add("go");
  b.querySelectorAll(":scope>.card").forEach((e,i)=>{e.classList.add("lvin");e.style.animationDelay=1.5+i*.15+"s"});
  b.querySelectorAll(".lvlist>.lvrow").forEach((e,i)=>{e.classList.add("lvin");e.style.animationDelay=1.7+Math.min(i,8)*.08+"s"});
  const nums=b.querySelectorAll("[data-count]");
  const tick=now=>{
    const k=introEnd?Math.min(1,Math.max(0,(now-start-900)/1400)):1;
    nums.forEach(e=>{if(e.isConnected)e.textContent=t("{0} words",Math.round(e.dataset.count*k))});
    if(k<1)requestAnimationFrame(tick);
  };
  tick(start);
  b.onpointerdown=e=>{e.preventDefault();endIntro();b.addEventListener("click",c=>c.stopPropagation(),{capture:true,once:true})}; /* sentuh untuk melewati */
  clearTimeout(introTimer);introTimer=setTimeout(endIntro,DUR);
}
/* data baru yang datang saat animasi berjalan ditampilkan setelah selesai */
function refresh(){clearTimeout(refresh.id);const wait=introEnd-Date.now();if(wait>0){refresh.id=setTimeout(refresh,wait+50);return}if(TAB=="rank"&&$("#lvbody"))drawList()}
function drawList(){
  const b=$("#lvbody");b.innerHTML=list();
  b.querySelectorAll("[data-who]").forEach(e=>e.onclick=()=>showPlayer(e.dataset.who));
  b.querySelectorAll("[data-lg]").forEach(e=>e.onclick=()=>{league=e.dataset.lg=="1";intro=true;drawList()});
  b.querySelectorAll("[data-set]").forEach(e=>e.onclick=()=>showSet(+e.dataset.set));
  if(intro&&data)playIntro(b);
}
function rankPage(){
  const body=logged()?`<div id="lvbody"></div>`:`<section class="card"><p class="hint">${t("Sign in to see the leaderboard.")}</p><div class="row"><button id="lvin">${t("Sign in")}</button></div></section>`;
  app.innerHTML=`${topbar()}<div class="view v-rank"><section class="card"><h2>${t("Leaderboard")}</h2><p class="hint" style="margin:0">${t("Learners who studied a new word in the last 30 days.")}</p></section>${body}</div>${dock()}`;
  if(logged())drawList();
  bindDock();bindTop();if(window.guideBind)guideBind();
  const b=$("#lvin");if(b)b.onclick=()=>{setGuest(false);login()};
}

/* tab Profil di menu bawah diganti Peringkat; Profil tetap lewat foto di kanan atas */
TABS.splice(TABS.findIndex(x=>x[0]=="me"),1,["rank","榜","Leaderboard"]);
const _home=home;
home=function(){
  closeSheet();
  if(TAB!="rank"){_home.apply(this,arguments);celebrate();load();return}
  onLogin=false;applyIdentity();
  if(user&&!uname()){nameSetup();return}
  if(!document.querySelector(".v-rank"))intro=true;
  introEnd=0;rankPage();load();
};
/* setelah belajar, ambil ulang angka (beri waktu learn_log tersimpan) */
const _rec=window.xRec;
if(_rec)window.xRec=function(){const r=_rec.apply(this,arguments);clearTimeout(timer);timer=setTimeout(()=>load(true),5000);return r};

if(document.querySelector(".view"))home();
})();
