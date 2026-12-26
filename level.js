/* Zhongwenfy: level pemain, bingkai avatar, dan halaman Peringkat.
   Muat paling akhir. Butuh fungsi SQL user_levels() (lihat level.sql).
   Level 1-10 naik tiap 50 kata; level 11 mulai di 500 kata lalu naik tiap 75 kata. */
(()=>{
const ACTIVE=30*864e5,TIER=[0,200,500,800,1100,1500];
const level=n=>n<500?Math.floor(n/50)+1:11+Math.floor((n-500)/75);
const nextAt=n=>n<500?(Math.floor(n/50)+1)*50:500+(Math.floor((n-500)/75)+1)*75;
const tier=n=>TIER.filter(x=>n>=x).length;

(()=>{const KEYS=["Leaderboard","Level {0}","{0} more words to level {1}","Learners who studied a new word in the last 30 days.","Sign in to see the leaderboard.","Could not load the leaderboard.","No active learners yet."];
const T={
id:["Peringkat","Level {0}","{0} kata lagi ke level {1}","Pelajar yang mempelajari kata baru dalam 30 hari terakhir.","Login untuk melihat peringkat.","Peringkat gagal dimuat.","Belum ada pelajar aktif."],
zh:["排行榜","等级 {0}","再学 {0} 个词升到 {1} 级","最近 30 天学过新词的学习者。","请登录后查看排行榜。","排行榜加载失败。","暂时没有活跃的学习者。"],
vi:["Xếp hạng","Cấp {0}","Còn {0} từ nữa để lên cấp {1}","Người học có học từ mới trong 30 ngày qua.","Đăng nhập để xem bảng xếp hạng.","Không tải được bảng xếp hạng.","Chưa có người học nào hoạt động."],
ru:["Рейтинг","Уровень {0}","Ещё {0} слов до уровня {1}","Ученики, изучавшие новые слова за последние 30 дней.","Войдите, чтобы увидеть рейтинг.","Не удалось загрузить рейтинг.","Пока нет активных учеников."]};
Object.keys(T).forEach(l=>{const d=I18N[l]||(I18N[l]={});KEYS.forEach((k,i)=>{if(!(k in d))d[k]=T[l][i]})});})();

const st=document.createElement("style");
st.textContent=`.lvf{position:relative;display:inline-flex;flex:none;border-radius:50%;padding:3px;vertical-align:middle;isolation:isolate}
.lvf::before{content:"";position:absolute;inset:0;border-radius:50%;background:var(--lv,transparent);z-index:-1}
.lvf>.av2{margin:0;border:1px solid var(--card)}
.lvf>b{position:absolute;right:-5px;bottom:-4px;min-width:17px;height:17px;padding:0 4px;box-sizing:border-box;border-radius:9px;background:var(--lvb,#6b7280);color:var(--lvt,#fff);border:1.5px solid var(--card);font:800 10px/14px var(--ui);text-align:center;z-index:2}
.lvf>b:empty{display:none}
.lvf.sm{padding:2px;margin-right:8px}
.top .lvf{padding:2px}.top .lvf>.av2{width:32px;height:32px}
.lvf.xl{padding:5px}.lvf.xl>b{min-width:30px;height:30px;border-radius:15px;font-size:15px;line-height:27px}
.lvf.t1{--lv:#9ca3af}
.lvf.t2{--lv:linear-gradient(135deg,#34d399,#047857);--lvb:#047857}
.lvf.t3{--lv:linear-gradient(135deg,#7dd3fc,#2563eb);--lvb:#2563eb;box-shadow:0 0 8px #3b82f699}
.lvf.t4{--lv:linear-gradient(135deg,#e9d5ff,#9333ea);--lvb:#9333ea;animation:lvglow 2s ease-in-out infinite}
.lvf.t5{--lv:conic-gradient(#b45309,#fde047,#fffbeb,#f59e0b,#b45309);--lvb:#f59e0b;--lvt:#3b2a00;box-shadow:0 0 12px #f59e0bcc}
.lvf.t6{--lv:conic-gradient(#fff,#a5f3fc,#38bdf8,#fff,#e0f2fe,#67e8f9,#fff);--lvb:#ecfeff;--lvt:#075985;box-shadow:0 0 6px 1px #fff,0 0 16px 4px #67e8f9}
.lvf.t5::before,.lvf.t6::before{animation:lvspin 3s linear infinite}
.lvf.t6::after{content:"✦";position:absolute;top:-8px;left:-5px;color:#fff;font-size:14px;line-height:1;text-shadow:0 0 4px #0ea5e9,0 0 8px #22d3ee;animation:lvtw 1.4s ease-in-out infinite;z-index:2}
.lvlist .lvf,.lvlist .lvf::before{animation:none}
.lvrow{display:grid;grid-template-columns:30px auto minmax(0,1fr) auto;gap:12px;align-items:center;padding:10px 4px;border-bottom:1px solid var(--soft)}
.lvrow:last-child{border-bottom:0}
.lvrow .rk{font-weight:800;color:var(--mut);text-align:center}
.lvrow .nm{font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lvrow .wd{font-weight:800;text-align:right;white-space:nowrap}
.lvrow.me{background:color-mix(in srgb,var(--red) 10%,transparent);border-radius:12px}
@keyframes lvspin{to{transform:rotate(360deg)}}
@keyframes lvglow{0%,100%{box-shadow:0 0 5px #a855f788}50%{box-shadow:0 0 15px 2px #a855f7}}
@keyframes lvtw{0%,100%{opacity:.3;transform:scale(.7)}50%{opacity:1;transform:scale(1.2)}}
@media(prefers-reduced-motion:reduce){.lvf,.lvf::before,.lvf::after{animation:none!important}}`;
document.head.append(st);

let data=null,failed=false,at=0,busy=null,timer;
const logged=()=>typeof user!="undefined"&&!!user&&!!SB;
const mine=()=>data&&logged()?data.get(user.id):null;

/* avatar dengan bingkai: argumen ke-4 (uid) opsional, tanpa uid tampil seperti biasa */
const _av=avHTML;
avHTML=function(url,name,cls,uid){
  const h=_av(url,name,cls);
  if(!uid)return h;
  const n=data?((data.get(uid)||{}).n||0):null;
  return `<span class="lvf ${cls||""}${n==null?"":" t"+tier(n)}" data-lv="${esc(uid)}">${h}<b>${n==null?"":level(n)}</b></span>`;
};
function paint(){
  document.querySelectorAll("[data-lv]").forEach(e=>{
    const n=(data.get(e.dataset.lv)||{}).n||0;
    e.classList.remove("t1","t2","t3","t4","t5","t6");e.classList.add("t"+tier(n));
    e.querySelector("b").textContent=level(n);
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
    if(TAB=="rank"&&$("#lvbody"))$("#lvbody").innerHTML=list();
  })();
  return busy;
}

const row=(x,rank)=>`<div class="lvrow${x.id===user.id?" me":""}"><span class="rk">${rank}</span>${avHTML(avUrl(x.id,x.av),x.name,"",x.id)}<div style="min-width:0"><div class="nm">${esc(x.name||"?")}</div><div class="hint">${t("Level {0}",level(x.n))}</div></div><span class="wd">${t("{0} words",x.n)}</span></div>`;
function list(){
  if(!data)return `<p class="hint">${t(failed?"Could not load the leaderboard.":"Loading")}</p>`;
  const all=[...data.values()].filter(x=>Date.now()-x.last<=ACTIVE).sort((a,b)=>b.n-a.n);
  const me=mine()||{id:user.id,name:uname(),n:0,av:(user.user_metadata||{}).avatar_v};
  const i=all.findIndex(x=>x.id===user.id),nx=nextAt(me.n),base=me.n<500?nx-50:nx-75;
  return `<section class="card">${row(me,i<0?"-":i+1)}<div class="prog" style="margin:8px 0"><i style="width:${(me.n-base)/(nx-base)*100}%"></i></div><p class="hint" style="margin:0">${t("{0} more words to level {1}",nx-me.n,level(me.n)+1)}</p></section>
  <section class="card">${all.length?`<div class="lvlist">${all.map((x,k)=>row(x,k+1)).join("")}</div>`:`<p class="hint">${t("No active learners yet.")}</p>`}</section>`;
}
function rankPage(){
  const body=logged()?`<div id="lvbody">${list()}</div>`:`<section class="card"><p class="hint">${t("Sign in to see the leaderboard.")}</p><div class="row"><button id="lvin">${t("Sign in")}</button></div></section>`;
  app.innerHTML=`${topbar()}<div class="view v-rank"><section class="card"><h2>${t("Leaderboard")}</h2><p class="hint" style="margin:0">${t("Learners who studied a new word in the last 30 days.")}</p></section>${body}</div>${dock()}`;
  bindDock();bindTop();if(window.guideBind)guideBind();
  const b=$("#lvin");if(b)b.onclick=()=>{setGuest(false);login()};
}

/* tab Profil di menu bawah diganti Peringkat; Profil tetap lewat foto di kanan atas */
TABS.splice(TABS.findIndex(x=>x[0]=="me"),1,["rank","榜","Leaderboard"]);
const _home=home;
home=function(){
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
