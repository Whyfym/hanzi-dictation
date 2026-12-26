/* Zhongwenfy: level pemain, bingkai avatar, dan halaman Peringkat.
   Muat paling akhir. Butuh fungsi SQL user_levels() (lihat level.sql).
   Level 1-10 naik tiap 50 kata; level 11 mulai di 500 kata lalu naik tiap 75 kata. */
(()=>{
const ACTIVE=30*864e5,TIER=[0,200,500,800,1100,1500];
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
st.textContent=`.lvf{position:relative;display:inline-flex;flex:none;border-radius:50%;padding:3px;vertical-align:middle;isolation:isolate}
.lvf>.av2{margin:0;position:relative;z-index:1}
.lvf>svg{position:absolute;left:-18%;top:-18%;width:136%;height:136%;overflow:visible;pointer-events:none;z-index:2}
.lvf>b{position:absolute;left:50%;bottom:-6px;transform:translateX(-50%);min-width:18px;height:16px;padding:0 5px;box-sizing:border-box;border-radius:5px;background:var(--lvb,#6b7280);color:var(--lvt,#fff);border:1.5px solid var(--card);font:800 10px/13px var(--ui);text-align:center;z-index:3}
.lvf>b:empty{display:none}
.lvf.sm{padding:2px;margin-right:12px}.lvf.sm>b{bottom:-8px;font-size:9px;height:14px;line-height:11px;min-width:15px;padding:0 3px}
.top .lvf{padding:2px}.top .lvf>.av2{width:32px;height:32px}
.lvf.xl{padding:6px}.lvf.xl>b{bottom:-12px;min-width:34px;height:24px;border-radius:8px;font-size:14px;line-height:21px}
.lvf.t2{--lvb:#047857}.lvf.t3{--lvb:#1d4ed8}.lvf.t4{--lvb:#7e22ce}.lvf.t5{--lvb:#f59e0b;--lvt:#3b2a00}.lvf.t6{--lvb:#ecfeff;--lvt:#075985}
.lvf.t3{filter:drop-shadow(0 0 3px #3b82f688)}.lvf.t4{filter:drop-shadow(0 0 5px #a855f7aa)}.lvf.t5{filter:drop-shadow(0 0 6px #f59e0bbb)}.lvf.t6{filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 8px #22d3ee)}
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
/* alas berbentuk atap pagoda */
.lvroof{width:100%;display:flex;flex-direction:column;align-items:center}
.lvroof:before{content:"";width:100%;height:16px;background:var(--red);clip-path:polygon(0 0,12% 55%,22% 62%,28% 22%,72% 22%,78% 62%,88% 55%,100% 0,94% 100%,6% 100%)}
.lvroof>span{width:78%;height:var(--h);display:flex;flex-direction:column;align-items:center;justify-content:center;background:color-mix(in srgb,var(--red) 10%,var(--card));border:1px solid var(--line);border-top:0;border-radius:0 0 6px 6px}
.lvroof i{font:800 1.7rem/1 var(--hz);font-style:normal;color:var(--red)}.lvroof small{font-size:11.5px;font-weight:700;color:var(--mut)}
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
@media(prefers-reduced-motion:reduce){.lvf::after,.lvbox{animation:none!important}.lvbig>div{transition:none}}`;
document.head.append(st);

/* gambar bingkai (SVG) sekali saja, dipakai ulang oleh setiap avatar */
const NAMES=["Stone","Bamboo","Sapphire","Amethyst","Gold","Diamond"],SEAL=["石","竹","蓝","紫","金","钻"];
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
 ring("g6",8)+both(`<path d="M15 33L-10 8L6 34L-14 38L9 47L-9 62L13 60L2 82L24 76Z" fill="url(#g6)" stroke="#38bdf8" stroke-width=".8"/><path d="M33 14L22-8L43 9Z" fill="url(#g6)" stroke="#38bdf8" stroke-width=".8"/>`)+gem(50,4,13,"g6")+gem(50,93,9,"g6")+`<path d="M88 4l2 6l6 2l-6 2l-2 6l-2-6l-6-2l6-2z" fill="#fff"/>`
];
const defs=document.createElement("div");
defs.innerHTML=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${grad("g1",["#e5e7eb","#6b7280","#d1d5db"])+grad("g2",["#a7f3d0","#059669","#065f46"])+grad("g3",["#e0f2fe","#3b82f6","#1e3a8a"])+grad("g4",["#f5d0fe","#a855f7","#581c87"])+grad("g5",["#fffbeb","#fbbf24","#b45309","#fde047"])+grad("g6",["#ffffff","#a5f3fc","#38bdf8","#ffffff"])}</defs>${ART.map((a,i)=>`<symbol id="lvt${i+1}" viewBox="-18 -18 136 136" overflow="visible">${a}</symbol>`).join("")}</svg>`;
document.body.append(defs);
const art=k=>`<svg aria-hidden="true"><use href="#lvt${k}"/></svg>`;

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
    e.classList.remove("t1","t2","t3","t4","t5","t6");e.classList.add("t"+tier(n));
    e.querySelector("b").textContent=level(n);
    e.querySelector(":scope>svg use").setAttribute("href","#lvt"+tier(n));
  });
  const m=mine();if(m)document.querySelectorAll("[data-lvall]").forEach(e=>e.textContent=m.n);
}
/* "All time" di Profil memakai angka database supaya sama dengan yang dilihat orang lain */
window.lvAll=fallback=>`<i data-lvall style="font:inherit">${mine()?mine().n:fallback}</i>`;

function load(force){
  if(!logged())return Promise.resolve();
  if(busy)return force?busy.then(()=>load(true)):busy;
  if(!force&&Date.now()-at<60000)return Promise.resolve();
  busy=(async()=>{
    try{
      const{data:r,error}=await SB.rpc("user_levels");
      if(error)throw error;
      data=new Map((r||[]).map(x=>[x.user_id,{id:x.user_id,name:x.name,n:Number(x.words),last:Date.parse(x.last_at),av:x.avatar_v}]));
      failed=false;paint();
    }catch(x){failed=true;console.warn("levels:",x&&x.message||x)}
    at=Date.now();busy=null;
    if(TAB=="rank"&&$("#lvbody"))drawList();
  })();
  return busy;
}

const person=x=>avHTML(avUrl(x.id,x.av),x.name,"",x.id);
const progress=n=>{const nx=nextAt(n),base=n<500?nx-50:nx-75;return{left:nx-n,pct:(n-base)/(nx-base)*100}};
const bar=p=>`<span class="lvbar"><i style="width:${p}%"></i></span>`;
const row=(x,rank,top)=>`<button class="lvrow${x.id===user.id?" me":""}" data-who="${esc(x.id)}"><span class="rk">${rank}</span>${person(x)}<span class="md"><span class="nm">${esc(x.name||"?")}</span><span class="hint">${t("Level {0}",level(x.n))}</span>${bar(x.n/top*100)}</span><span class="wd">${t("{0} words",x.n)}</span></button>`;
const spot=(x,r)=>x?`<button class="lvp p${r}" data-who="${esc(x.id)}">${person(x)}<span class="nm">${esc(x.name||"?")}</span><span class="lvroof"><span style="--h:${[88,66,52][r-1]}px"><i>${r}</i><small>${t("{0} words",x.n)}</small></span></span></button>`:"<span></span>";
const me=()=>mine()||{id:user.id,name:uname(),n:0,av:(user.user_metadata||{}).avatar_v};
function list(){
  if(!data)return `<p class="hint">${t(failed?"Could not load the leaderboard.":"Loading")}</p>`;
  const all=[...data.values()].filter(x=>Date.now()-x.last<=ACTIVE).sort((a,b)=>b.n-a.n);
  const m=me(),i=all.findIndex(x=>x.id===user.id),g=progress(m.n),top=Math.max(1,(all[0]||m).n);
  const sets=TIER.map((need,k)=>`<button class="lvset${m.n<need?" lock":""}" data-set="${k}"><span class="lvf t${k+1}"><span class="av2">${SEAL[k]}</span>${art(k+1)}</span><b>${t(NAMES[k])}</b><small>${t("From {0} words",need)}</small></button>`).join("");
  return `${all.length?`<div class="lvpod">${spot(all[1],2)}${spot(all[0],1)}${spot(all[2],3)}</div>`:`<section class="card"><p class="hint">${t("No active learners yet.")}</p></section>`}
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
function drawList(){
  const b=$("#lvbody");b.innerHTML=list();
  b.querySelectorAll("[data-who]").forEach(e=>e.onclick=()=>showPlayer(e.dataset.who));
  b.querySelectorAll("[data-set]").forEach(e=>e.onclick=()=>showSet(+e.dataset.set));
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
  if(TAB!="rank"){_home.apply(this,arguments);load();return}
  onLogin=false;applyIdentity();
  if(user&&!uname()){nameSetup();return}
  rankPage();load();
};
/* setelah belajar, ambil ulang angka (beri waktu learn_log tersimpan) */
const _rec=window.xRec;
if(_rec)window.xRec=function(){const r=_rec.apply(this,arguments);clearTimeout(timer);timer=setTimeout(()=>load(true),5000);return r};

if(document.querySelector(".view"))home();
})();
