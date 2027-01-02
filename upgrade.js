/* Zhongwenfy upgrade: 打字, ketik kalimat, urutan Flashcard, urut dek (abjad + angka).
   Letakkan di folder yang sama dengan index.html dan muat SETELAH script utama. */
(()=>{
const NAT={numeric:true,sensitivity:"base"},_lc=String.prototype.localeCompare;
/* urutan dek mengabaikan beda spasi dan kurung: "HSK1 (BAB 10)" sama gayanya dengan "HSK 1(bab 7)" */
const tidy=x=>String(x).replace(/(\d)[\s()（）\[\]_-]+(?=\d)/g,"$1.").replace(/[\s()（）\[\]]+/g,"");
String.prototype.localeCompare=function(b,l,o){return o?_lc.call(this,b,l,o):_lc.call(tidy(this),tidy(b),l,NAT)||_lc.call(this,b,l,NAT)};

Object.assign(I18N.id,{"Type the hanzi with pinyin":"Ketik hanzi dengan pinyin","Listen, then type the hanzi":"Dengarkan, lalu ketik hanzinya","See the meaning, then type the hanzi":"Lihat artinya, lalu ketik hanzinya","How do you want to practise typing?":"Mau berlatih mengetik dengan cara apa?","Type the sentence":"Ketik kalimat","Type instead of arranging":"Ketik, bukan menyusun","Card order":"Urutan kartu","In order":"Urut","Random":"Acak"});
Object.assign(I18N.zh,{"Type the hanzi with pinyin":"用拼音输入汉字","Listen, then type the hanzi":"听音后输入汉字","See the meaning, then type the hanzi":"看词义后输入汉字","How do you want to practise typing?":"你想怎样练习打字？","Type the sentence":"输入句子","Type instead of arranging":"用输入代替排列","Card order":"卡片顺序","In order":"按顺序","Random":"随机"});
MODE_LABEL.typ="Typing";
/* terjemahan tambahan (tidak menimpa kunci yang sudah ada di i18n.js) */
(()=>{const add=(l,o)=>{const d=I18N[l]||(I18N[l]={});Object.keys(o).forEach(k=>{if(!(k in d))d[k]=o[k]})};
const KEYS=["Typing","Type the hanzi with pinyin","Listen, then type the hanzi","See the meaning, then type the hanzi","How do you want to practise typing?","Type the sentence","Type instead of arranging","Card order","In order","Random","Previous word","To show meanings in the app language of each user, write four meanings after the pinyin in this order: Indonesian | English | Vietnamese | Russian. A missing language falls back to English or Indonesian."];
const T={
id:["Mengetik",,,,,,,,,,"Kata sebelumnya","Agar arti tampil sesuai bahasa aplikasi tiap pengguna, tulis empat arti setelah pinyin dengan urutan: Indonesia | Inggris | Vietnam | Rusia. Jika ada bahasa yang kosong, aplikasi memakai bahasa Inggris atau Indonesia."],
zh:["打字",,,,,,,,,,"上一个词","要让词义按每位用户的应用语言显示，请在拼音后依次写四种词义：印尼语 | 英语 | 越南语 | 俄语。缺少的语言会改用英语或印尼语。"],
vi:["Gõ chữ","Gõ chữ Hán bằng pinyin","Nghe rồi gõ chữ Hán","Xem nghĩa rồi gõ chữ Hán","Bạn muốn luyện gõ theo cách nào?","Gõ câu","Gõ thay vì sắp xếp","Thứ tự thẻ","Theo thứ tự","Ngẫu nhiên","Từ trước","Để nghĩa hiển thị theo ngôn ngữ ứng dụng của mỗi người dùng, hãy viết bốn nghĩa sau pinyin theo thứ tự: tiếng Indonesia | tiếng Anh | tiếng Việt | tiếng Nga. Ngôn ngữ nào thiếu sẽ dùng tiếng Anh hoặc tiếng Indonesia."],
ru:["Набор текста","Вводите иероглифы через пиньинь","Послушайте и введите иероглифы","Посмотрите значение и введите иероглифы","Как вы хотите тренировать набор?","Введите предложение","Набор вместо составления","Порядок карточек","По порядку","В случайном порядке","Предыдущее слово","Чтобы значения показывались на языке приложения у каждого пользователя, напишите после пиньиня четыре значения в таком порядке: индонезийский | английский | вьетнамский | русский. Если языка нет, используется английский или индонезийский."]};
Object.keys(T).forEach(l=>{const o={};KEYS.forEach((k,i)=>{if(T[l][i])o[k]=T[l][i]});add(l,o)});})();
MODE_LABEL.tys="Type the sentence";

const st=document.createElement("style");
st.textContent=".tile[data-m=typ]{--tc:#06b6d4}.tile[data-m=tys]{--tc:#84cc16}#app .tin{width:100%;max-width:420px;text-align:center;font:800 1.8rem var(--hz);min-height:56px}";
document.head.append(st);

/* dek diurutkan abjad + angka */
const _lr=lessonRows;
lessonRows=function(){return _lr().sort((a,b)=>a.l.localeCompare(b.l))};

/* tile baru di tab Learn */
const _home=home;
home=function(){
  _home();
  const g=document.querySelector(".c-prac .tiles");
  if(!g||g.querySelector("[data-m=typ]"))return;
  g.insertAdjacentHTML("beforeend",`<button class="tile" data-m="typ"><i>打</i><b>${t("Typing")}</b><span>${t("Type the hanzi with pinyin")}</span></button><button class="tile" data-m="tys"><i>句</i><b>${t("Type the sentence")}</b><span>${t("Type instead of arranging")}</span></button>`);
  g.querySelectorAll("[data-m=typ],[data-m=tys]").forEach(b=>b.onclick=()=>{
    const s=b.dataset.m=="tys";
    if(!(s?allSents():allWords()).length){alert(s?t("Select at least one lesson that has sentences."):t("Select at least one lesson that has words."));return}
    pickDecks(b.dataset.m)});
};

/* mode kalimat memakai pemilih dek untuk kalimat */
let _ts=false;
const _pd=pickDecks;
pickDecks=function(m){_ts=m=="tys";_pd(m=="tys"?"arr":m)};

pickCount=function(m,pool){
  if(_ts&&m=="arr")m="tys";_ts=false;
  const n=pool.length,half=Math.max(1,Math.round(n/2)),opts=[[n,t("All")+" ("+n+")"]];
  if(half<n)opts.push([half,t("Half")+" ("+half+")"]);
  [10,20,30].forEach(v=>{if(v<n&&v!=half)opts.push([v,String(v)])});
  app.innerHTML=`<section class="card q"><h2>${t("How many do you want to practise?")}</h2><p class="hint">${t("{0} available",n)}</p>
  <div class="chips">${opts.map(([v,l])=>`<button class="chip2" data-k="${v}">${esc(l)}</button>`).join("")}</div>
  <div class="row"><input type="number" id="ck" min="1" max="${n}" placeholder="${t("Custom number")}" style="width:160px"><button id="cgo">${t("Start")}</button></div>
  <div class="row"><button class="ghost" id="cb2">${t("Back")}</button></div></section>`;
  const go=k=>{k=Math.max(1,Math.min(n,Math.floor(+k)||n));const q=xPick(pool,k);
    m=="flash"?flashOrder(pool,k,q):m=="lis"?lisSetup(q):m=="typ"?typSetup(q):run(m,q)};
  app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>go(b.dataset.k));
  $("#cgo").onclick=()=>{const v=+$("#ck").value;if(v>=1)go(v)};
  $("#cb2").onclick=()=>pickDecks(m);
};

step=function(){if(R.i>=R.q.length)return done();R.t=Date.now();({dict,write,quiz,arr,lis,typ,tys})[R.mode](R.q[R.i])};

const nz=s=>String(s).replace(/[\s，。！？、；：“”‘’（）,.!?;:'"()]/g,"");
function typSetup(q){
  app.innerHTML=`<section class="card q"><h2>${t("How do you want to practise typing?")}</h2><div class="row"><button id="ty1">${t("Listen, then type the hanzi")}</button><button id="ty2">${t("See the meaning, then type the hanzi")}</button></div><div class="row"><button class="ghost" id="tyb">${t("Back")}</button></div></section>`;
  $("#ty1").onclick=()=>run("typ",q,"hear");$("#ty2").onclick=()=>run("typ",q,"mean");$("#tyb").onclick=home;
}
function flashOrder(pool,k,q){
  app.innerHTML=`<section class="card q"><h2>${t("Card order")}</h2><div class="row"><button id="fo1">${t("In order")}</button><button id="fo2">${t("Random")}</button></div><div class="row"><button class="ghost" id="fob">${t("Back")}</button></div></section>`;
  $("#fo1").onclick=()=>flash(pool.slice(0,k));$("#fo2").onclick=()=>flash(q);$("#fob").onclick=()=>pickCount("flash",pool);
}
function tys(w){typ(w,true)}
function typ(w,s){
  const hear=!s&&R.sub=="hear";
  frame(`<div class="mid"><div>${hear?`<button class="listenbig" id="lsn"><span>🔊</span><b>${t("Tap to listen")}</b></button>`:`<p class="mn">${esc(mn(w))}</p>${s?`<p class="py">${esc(w.p)}</p>`:""}`}</div></div><div class="row"><input id="ti" class="tin" lang="zh-CN" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${t("Type the hanzi with pinyin")}"></div><div class="row"><button id="cf" disabled>${t("Confirm answer")}</button></div>`);
  const ti=$("#ti"),cf=$("#cf");
  if(hear)$("#lsn").onclick=()=>{say(w.h);$("#lsn b").textContent=t("Listen again");ti.focus()};else ti.focus();
  ti.oninput=()=>{cf.disabled=!ti.value.trim()};
  ti.onkeydown=e=>{if(e.key=="Enter"&&!e.isComposing&&!cf.disabled)cf.click()};
  cf.onclick=()=>{const ok=nz(ti.value)==nz(w.h);ti.disabled=cf.disabled=true;const tok=R;feedback(ok,w,()=>{if(R===tok&&$("#cf"))rec(ok)})};
}
/* jika halaman sudah tergambar sebelum file ini selesai dimuat, gambar ulang agar fitur baru muncul */
if(document.querySelector(".view"))home();
})();

/* animasi geser saat pindah halaman (arahnya mengikuti urutan menu bawah) */
(()=>{
const ORDER=["home","learn","words","play","rank","me"],root=document.getElementById("app");
if(!root||!root.animate)return;
document.documentElement.style.overflowX="clip";
let last=null;
new MutationObserver(()=>{
  const v=root.querySelector(".view");
  if(!v||v.dataset.slid)return;
  v.dataset.slid="1";
  const from=last;last=TAB;
  if(from===null||from===TAB||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  const x=ORDER.indexOf(TAB)>ORDER.indexOf(from)?48:-48;
  v.animate([{transform:`translateX(${x}px)`,opacity:0},{transform:"none",opacity:1}],{duration:340,easing:"cubic-bezier(.22,1,.36,1)"});
}).observe(root,{childList:true});
})();

/* halaman login selalu dibuka dari atas (Safari/iPhone kadang memakai posisi gulir lama) */
(()=>{
const root=document.getElementById("app");if(!root)return;
try{history.scrollRestoration="manual"}catch(e){}
let shown=false;
const top=()=>{if(document.activeElement&&document.activeElement.matches("input,textarea"))return;window.scrollTo(0,0)};
const check=()=>{
  const now=!!root.querySelector(".gate");
  if(now&&!shown){top();requestAnimationFrame(top);setTimeout(top,400);setTimeout(()=>{if(root.querySelector(".gate"))top()},5300)}
  shown=now;
};
new MutationObserver(check).observe(root,{childList:true});
window.addEventListener("pageshow",()=>{if(root.querySelector(".gate"))top()});
check();
})();
