/* Zhongwenfy: game Duì Cuò Rush (benar / salah kilat).
   Muat SETELAH match.js (urutan di index.html sudah benar).
   Satu hanzi tampil bersama satu pinyin atau satu arti. Putuskan benar atau salah:
   geser kanan / tombol Benar / panah kanan = benar, geser kiri / tombol Salah / panah kiri = salah.
   60 detik, kombo beruntun menambah poin, salah atau lewat 4 detik = kombo putus dan waktu -2 detik. */
(()=>{
const SECONDS=60,CARD_MS=4000,PEN=2,MINW=6,TITLE="Duì Cuò Rush";

(()=>{const add=(l,o)=>{const d=I18N[l]||(I18N[l]={});Object.keys(o).forEach(k=>{if(!(k in d))d[k]=o[k]})};
const KEYS=[TITLE,"Is the pinyin or meaning shown the right one for this hanzi? Swipe right for true, left for false. 60 seconds: build a combo for more points.","True","False","Pinyin","Meaning","Combo","Best combo","Right answers","Score","Choose decks with at least {0} words.","Time's up!","Accuracy","Best: {0}","New best!","Play again","Words to review","Back to start","Quit","Start"];
const T={
id:["Benar Salah Kilat","Apakah pinyin atau arti yang ditampilkan benar untuk hanzi ini? Geser ke kanan untuk benar, ke kiri untuk salah. 60 detik: raih kombo untuk poin lebih besar.","Benar","Salah","Pinyin","Arti","Kombo","Kombo terbaik","Jawaban benar","Skor"],
zh:["对错快答","显示的拼音或词义与这个汉字相符吗？向右滑表示对，向左滑表示错。60 秒内连续答对可获得更多分数。","对","错","拼音","词义","连击","最高连击","答对","得分"],
vi:["Đúng Sai Chớp Nhoáng","Pinyin hoặc nghĩa hiển thị có đúng với chữ Hán này không? Vuốt phải là đúng, vuốt trái là sai. 60 giây: đúng liên tiếp để được nhiều điểm hơn.","Đúng","Sai","Pinyin","Nghĩa","Chuỗi","Chuỗi dài nhất","Trả lời đúng","Điểm"],
ru:["Верно или нет?","Подходит ли показанный пиньинь или значение к этому иероглифу? Свайп вправо — верно, влево — неверно. 60 секунд: серия верных ответов даёт больше очков.","Верно","Неверно","Пиньинь","Значение","Комбо","Лучшая серия","Верных ответов","Очки"]};
Object.keys(T).forEach(l=>{const o={};T[l].forEach((v,i)=>{o[KEYS[i]]=v});add(l,o)});})();
MODE_LABEL.dcr=TITLE;

const st=document.createElement("style");
st.textContent=`.dcd{position:relative;text-align:center;padding:16px 10px 12px;border:2px solid var(--line);border-radius:18px;background:var(--card);min-height:215px;user-select:none;-webkit-user-select:none;touch-action:pan-y;transition:transform .15s,border-color .12s}
.dcd.ok{border-color:var(--ok)}
.dcd.no{border-color:var(--red)}
.dcd .hz{font-size:clamp(3.2rem,18vw,5rem);line-height:1.1}
.dcst{font-size:1.45rem;font-weight:800;margin:4px 0 0;overflow-wrap:anywhere}
.dcx{min-height:1.4em;margin:6px 0 0;font-weight:700}
.dcb2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.dcb2 button{min-height:58px;font-size:1.05rem;color:#fff}
#dcn{background:var(--red)}
#dcy{background:var(--ok)}
.dccb{height:5px;border-radius:5px;background:var(--soft);overflow:hidden;margin:2px 14px 0}
.dccb i{display:block;height:100%;width:100%;background:var(--ink);opacity:.35}`;
document.head.append(st);

let GM=null;
const wordsOf=pool=>{const seen=new Set(),out=[];pool.forEach(w=>{const h=w.h,p=w.p,m=mn(w);if(!h||!p||!m)return;const k=h+"|"+p+"|"+m;if(seen.has(k))return;seen.add(k);out.push({w,h,p,m})});return out};

function other(c,type){
  const cand=GM.W.filter(o=>o!==c&&o.h!==c.h&&o[type]!==c[type]);
  if(!cand.length)return null;
  if(type=="p"){const n=[...c.h].length,same=cand.filter(o=>[...o.h].length==n);if(same.length)return same[Math.random()*same.length|0]}
  return cand[Math.random()*cand.length|0];
}
function nextCard(){
  if(GM.cur&&GM.cur%GM.order.length==0)GM.order=shuf(GM.order);
  const c=GM.W[GM.order[GM.cur++%GM.order.length]];
  const type=Math.random()<.5?"p":"m";
  let truth=Math.random()<.5,shown=c[type];
  if(!truth){const o=other(c,type);if(o)shown=o[type];else truth=true}
  return{c,type,truth,shown};
}

function bindSwipe(d,onAns,locked){
  let sx=null;
  d.onpointerdown=e=>{if(locked&&locked())return;sx=e.clientX;d.style.transition="none";try{d.setPointerCapture(e.pointerId)}catch(x){}};
  d.onpointermove=e=>{if(sx==null)return;const dx=e.clientX-sx;d.style.transform=`translateX(${dx}px) rotate(${dx/25}deg)`};
  d.onpointerup=e=>{if(sx==null)return;const dx=e.clientX-sx;sx=null;d.style.transition="";d.style.transform="";if(Math.abs(dx)>70)onAns(dx>0)};
  d.onpointercancel=()=>{sx=null;d.style.transition="";d.style.transform=""};
}
function show(){
  if(!GM||GM.over)return;
  const k=GM.card=nextCard(),d=$("#dcd");if(!d)return;
  GM.shown=Date.now();GM.lock=false;
  d.className="dcd";d.style.transform="";
  d.innerHTML=`<div class="hz">${esc(k.c.h)}</div><p class="hint" style="margin:6px 0 0">${t(k.type=="p"?"Pinyin":"Meaning")}</p><p class="dcst">${esc(k.shown)}</p><p class="dcx" id="dcx">&nbsp;</p>`;
  const cb=$("#dccb i");if(cb)cb.style.width="100%";
  stat();
}
function stat(){
  const s=$("#dcs"),c=$("#dcc");
  if(s)s.textContent=t("Score")+" "+GM.score;
  if(c)c.textContent=GM.combo>1?t("Combo")+" ×"+GM.combo:"";
}
function answer(val){
  if(!GM||GM.lock||GM.over)return;
  GM.lock=true;
  const k=GM.card,ok=val===k.truth,ms=Date.now()-GM.shown,d=$("#dcd");
  if(window.xRec)xRec(k.c.w,ok,"dcr");
  if(ok){
    GM.combo++;GM.bestCombo=Math.max(GM.bestCombo,GM.combo);GM.right++;
    GM.score+=10+2*Math.min(GM.combo-1,10)+Math.round(5*Math.max(0,1-ms/CARD_MS));
  }else{
    GM.combo=0;GM.wrong++;GM.pen+=PEN;
    GM.review.set(k.c.h+"|"+k.c.p,k.c);
    const x=$("#dcx");if(x)x.textContent="✓ "+k.c.h+" = "+k.c[k.type];
  }
  if(d)d.classList.add(ok?"ok":"no");
  stat();
  setTimeout(show,ok?160:900);
}
function tick(){
  if(!GM||GM.over)return;
  if(!$("#dcd")){stop();return}                         /* layar sudah ditinggalkan */
  const left=Math.max(0,SECONDS-(Date.now()-GM.t0)/1000-GM.pen);
  const b=$("#dcb"),n=$("#dct");
  if(b)b.style.width=left/SECONDS*100+"%";
  if(n)n.textContent=Math.ceil(left);
  if(!GM.lock){
    const used=Date.now()-GM.shown,cb=$("#dccb i");
    if(cb)cb.style.width=Math.max(0,1-used/CARD_MS)*100+"%";
    if(used>CARD_MS)answer(null);                         /* kelamaan = salah */
  }
  if(left<=0)finish();
}
function stop(){if(GM){GM.over=true;clearInterval(GM.iv);document.removeEventListener("keydown",GM.kh)}}

function start(pool){
  const W=wordsOf(pool);
  if(W.length<MINW){alert(t("Choose decks with at least {0} words.",MINW));return}
  stop();
  GM={pool,W,order:shuf(W.map((_,i)=>i)),cur:0,score:0,combo:0,bestCombo:0,right:0,wrong:0,pen:0,review:new Map(),lock:false,over:false,t0:Date.now(),shown:Date.now()};
  app.innerHTML=`<div class="bar"><button class="ghost" id="dcq">${t("Quit")}</button><span id="dcs"></span><div class="prog"><i id="dcb" style="width:100%"></i></div><span id="dct">${SECONDS}</span></div>
  <section class="card q"><p class="hint" id="dcc" style="margin:0 0 6px;text-align:center;min-height:1.3em"></p>
  <div class="dcd" id="dcd"></div><div class="dccb" id="dccb"><i></i></div>
  <div class="dcb2"><button id="dcn">✗ ${t("False")}</button><button id="dcy">✓ ${t("True")}</button></div></section>`;
  $("#dcy").onclick=()=>answer(true);$("#dcn").onclick=()=>answer(false);
  $("#dcq").onclick=()=>{if(askQuit()){stop();home()}};
  GM.kh=e=>{if(e.key=="ArrowRight")answer(true);else if(e.key=="ArrowLeft")answer(false)};
  document.addEventListener("keydown",GM.kh);
  bindSwipe($("#dcd"),answer,()=>GM.lock);
  show();
  GM.iv=setInterval(tick,50);
}
function finish(){
  if(!GM||GM.over)return;
  const g=GM;stop();
  const total=g.right+g.wrong,acc=total?Math.round(g.right/total*100):0;
  const best=getJ("zw-dcrbest")||0,isBest=g.score>best;
  if(isBest)setJ("zw-dcrbest",g.score);
  const rv=[...g.review.values()];
  app.innerHTML=`<section class="card"><h2>${t("Time's up!")}</h2><p class="score">${g.score}</p><p class="hint">${t("Score")}</p>
  <p class="hint">${t("Right answers")}: ${g.right} · ${t("Accuracy")}: ${acc}% · ${t("Best combo")}: ${g.bestCombo}</p>
  <p class="hint"><b>${isBest&&g.score>0?t("New best!"):t("Best: {0}",Math.max(best,g.score))}</b></p>
  ${rv.length?`<h3>${t("Words to review")}</h3><ul class="miss">${rv.map(x=>`<li><span class="hz-s">${esc(x.h)}</span><span>${esc(x.p)}</span><span class="hint">${esc(x.m)}</span></li>`).join("")}</ul>`:""}
  <div class="row"><button id="dca">${t("Play again")}</button><button class="ghost" id="dch">${t("Back to start")}</button></div></section>`;
  $("#dca").onclick=()=>start(g.pool);$("#dch").onclick=home;
  if(g.right>0&&window.xSnd)xSnd(true);
}

/* ---- tampilan kartu untuk mode bersama teman (dipanggil dari multiplayer.js) ---- */
const stmt=m=>m.type=="p"?m.shown:mnx(m.shownMt,m.shown);
window.dcUI={
  stmt,
  card:(h,type,text)=>`<div class="hz">${esc(h)}</div><p class="hint" style="margin:6px 0 0">${t(type=="p"?"Pinyin":"Meaning")}</p><p class="dcst">${esc(text)}</p>`,
  qScreen(m){
    return `<div class="bar"><span>${t("Round {0} of {1}",m.round,m.rounds)} · ${t("Question {0} of {1}",m.qn,m.n)}</span><div class="prog"><i id="tb" style="width:100%"></i></div><span id="tt">${m.lim}</span></div>
    <section class="card q"><div class="dcd" id="dcd">${this.card(m.h,m.type,stmt(m))}<p class="dcx" id="dcx">&nbsp;</p></div>
    <div class="dcb2"><button id="dcn">✗ ${t("False")}</button><button id="dcy">✓ ${t("True")}</button></div><p class="hint" id="dcw" style="text-align:center;min-height:1.3em;margin:8px 0 0"></p></section>`;
  },
  bind(onAns){
    this.unbind();let done=false;
    const go=v=>{if(done)return;done=true;onAns(v)};
    bindSwipe($("#dcd"),go,()=>done);
    $("#dcy").onclick=()=>go(true);$("#dcn").onclick=()=>go(false);
    this.kh=e=>{if(e.key=="ArrowRight")go(true);else if(e.key=="ArrowLeft")go(false)};
    document.addEventListener("keydown",this.kh);
  },
  unbind(){if(this.kh){document.removeEventListener("keydown",this.kh);this.kh=null}},
  mark(val){
    const y=$("#dcy"),n=$("#dcn"),w=$("#dcw");
    if(y)y.disabled=true;if(n)n.disabled=true;
    const b=val?y:n;if(b)b.style.outline="3px solid var(--ink)";
    if(w)w.textContent=t("Answer sent")+" · "+t("Waiting for the other players.");
  }
};

/* ---- kartu di tab Play (setelah kartu Match) + alur pilih dek ---- */
const card=()=>`<section class="card c-dcr"><h2>${t(TITLE)}</h2><p class="hint" style="margin:0">${t("Is the pinyin or meaning shown the right one for this hanzi? Swipe right for true, left for false. 60 seconds: build a combo for more points.")}</p><div class="row"><button id="dcgo">${t("Start")}</button><button class="ghost" id="dcfr">${t("Play with friends")}</button></div><p class="hint" style="margin:8px 0 0">${t("Friends join with the room code in the card below.")}</p></section>`;
const _mc=window.mpCard,_mb=window.mpBind;
window.mpCard=()=>{const h=_mc?_mc():"",i=h.indexOf("</section>");return i<0?card()+h:h.slice(0,i+10)+card()+h.slice(i+10)};
window.mpBind=()=>{
  if(_mb)_mb();
  const b=$("#dcgo");if(!b)return;
  b.onclick=()=>{
    if(!allWords().length){alert(t("Select at least one lesson that has words."));return}
    pickDecks("dcr");
  };
  $("#dcfr").onclick=()=>{
    if(!allWords().length){alert(t("Select at least one lesson that has words."));return}
    if(window.mpDcrHost)mpDcrHost();
  };
};
const _pc=pickCount;
pickCount=function(m,pool){if(m=="dcr")return start(pool);return _pc.apply(this,arguments)};

if(document.querySelector(".view")&&typeof TAB!="undefined"&&TAB=="play")home();
})();
