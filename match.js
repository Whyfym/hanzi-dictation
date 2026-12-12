/* Zhongwenfy: game Match (cocokkan hanzi + pinyin + arti).
   Muat SETELAH script utama, upgrade.js dan multiplayer.js (urutan di index.html sudah benar).
   Papan 3 kolom x 6 baris. Pilih satu hanzi, satu pinyin dan satu arti yang cocok:
   ketiganya hilang, lalu 3 kotak baru muncul di tempat yang sama. Tiga kotak baru
   SELALU berasal dari 3 kata berbeda, jadi hanzi + pinyin + arti satu kata tidak pernah
   muncul bersamaan; ketiganya baru lengkap setelah 3 giliran isi ulang. */
(()=>{
const COLS=3,ROWS=6,CELLS=COLS*ROWS,SECONDS=90,MINW=6,TYPES=["h","p","m"];

/* ---- terjemahan (tidak menimpa kunci yang sudah ada) ---- */
(()=>{const add=(l,o)=>{const d=I18N[l]||(I18N[l]={});Object.keys(o).forEach(k=>{if(!(k in d))d[k]=o[k]})};
const KEYS=["Match game","Match the hanzi, the pinyin and the meaning of each word. 90 seconds: how many sets can you clear?","Pick one hanzi, one pinyin and one meaning that belong together.","Choose decks with at least {0} words.","Time's up!","Sets matched","Mistakes","Accuracy","Best: {0}","New best!","Play again","Play with friends","Friends join with the room code in the card below."];
const T={
id:["Game mencocokkan","Cocokkan hanzi, pinyin, dan arti dari setiap kata. 90 detik: berapa set yang bisa kamu selesaikan?","Pilih satu hanzi, satu pinyin, dan satu arti yang saling cocok.","Pilih dek dengan minimal {0} kata.","Waktu habis!","Set cocok","Kesalahan","Akurasi","Terbaik: {0}","Rekor baru!","Main lagi","Main bersama teman","Teman bergabung dengan kode room di kartu di bawah."],
zh:["配对游戏","为每个词配对汉字、拼音和词义。90 秒内你能完成多少组？","选出一个汉字、一个拼音和一个词义，让它们互相匹配。","请选择至少含 {0} 个词的词库。","时间到！","配对成功","错误","正确率","最高纪录：{0}","新纪录！","再玩一次","和朋友一起玩","朋友可在下方卡片输入房间号加入。"],
vi:["Trò chơi ghép","Ghép chữ Hán, pinyin và nghĩa của mỗi từ. 90 giây: bạn hoàn thành được bao nhiêu bộ?","Chọn một chữ Hán, một pinyin và một nghĩa khớp với nhau.","Hãy chọn bộ từ có ít nhất {0} từ.","Hết giờ!","Số bộ đã ghép","Lỗi sai","Độ chính xác","Kỷ lục: {0}","Kỷ lục mới!","Chơi lại","Chơi cùng bạn bè","Bạn bè tham gia bằng mã phòng ở thẻ bên dưới."],
ru:["Игра на сопоставление","Сопоставьте иероглиф, пиньинь и значение каждого слова. 90 секунд: сколько наборов вы соберёте?","Выберите иероглиф, пиньинь и значение, которые подходят друг другу.","Выберите колоды, в которых не меньше {0} слов.","Время вышло!","Собрано наборов","Ошибки","Точность","Рекорд: {0}","Новый рекорд!","Играть снова","Играть с друзьями","Друзья заходят по коду комнаты в карточке ниже."]};
Object.keys(T).forEach(l=>{const o={};KEYS.forEach((k,i)=>{o[k]=T[l][i]});add(l,o)});})();
MODE_LABEL.match="Match game";

const st=document.createElement("style");
st.textContent=`.mxg{display:grid;grid-template-columns:repeat(${COLS},1fr);gap:8px;margin-top:4px}
.opt.mxt{display:flex;align-items:center;justify-content:center;text-align:center;min-height:clamp(56px,10.2vh,86px);padding:6px;font-size:.82rem;line-height:1.2;overflow:hidden;transition:transform .18s,opacity .22s,border-color .12s}
.opt.mxt .mxs{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;overflow-wrap:anywhere}
.opt.mxt.h .mxs{font:800 clamp(1.35rem,6.8vw,2rem) var(--hz);-webkit-line-clamp:2}
.opt.mxt.p .mxs{font-size:1rem;font-weight:700}
.opt.mxt.gone{opacity:0;transform:scale(.7);pointer-events:none}
.opt.mxt.pop{animation:mxpop .25s ease-out}
.opt.mxt.shk{animation:mxshk .3s}
.opt.mxt.empty{visibility:hidden}
@keyframes mxpop{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:scale(1)}}
@keyframes mxshk{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}`;
document.head.append(st);

let GM=null;
const wordsOf=pool=>{const seen=new Set(),out=[];pool.forEach(w=>{const h=w.h,p=w.p,m=mn(w);if(!h||!p||!m)return;const k=h+"|"+p+"|"+m;if(seen.has(k))return;seen.add(k);out.push({w,h,p,m})});return out};

/* ---- penentuan kata untuk papan ---- */
function pickWords(n,avoid){
  const out=[],len=GM.order.length;
  for(let k=0;k<len*2&&out.length<n;k++){
    const wi=GM.order[GM.cur%len];GM.cur++;
    if(out.includes(wi)||avoid.has(wi))continue;out.push(wi);
  }
  for(let k=0;out.length<n&&k<len;k++){const wi=GM.order[k];if(!out.includes(wi))out.push(wi)}
  return out;
}
const activeWords=()=>{const s=new Set();GM.board.forEach(x=>x&&s.add(x.wi));GM.q.forEach(x=>s.add(x.wi));return s};
/* satu "batch" = 3 kata berbeda, 9 kepingan, disajikan 3 demi 3 sehingga tiap isi ulang
   berisi tiga kata berbeda (hanzi kata A, pinyin kata B, arti kata C, dst.) */
function makeBatch(){
  const ws=pickWords(3,activeWords()),out=[];
  for(let r=0;r<3;r++)for(let j=0;j<3;j++)out.push({wi:ws[j],type:TYPES[(j+r)%3]});
  return out;
}
const tile=p=>({id:++GM.serial,wi:p.wi,type:p.type,txt:GM.W[p.wi][p.type]});

function newBoard(){
  const ws=pickWords(CELLS/3,new Set()),pieces=[];
  ws.forEach(wi=>TYPES.forEach(type=>pieces.push({wi,type})));
  shuf(pieces).forEach((p,i)=>{GM.board[i]=tile(p)});
}

/* ---- tampilan ---- */
function cellHTML(x,i,cls){
  if(!x)return `<button class="opt mxt empty" data-c="${i}" tabindex="-1" aria-hidden="true"></button>`;
  return `<button class="opt mxt ${x.type}${GM.sel[x.type]===i?" on":""}${cls||""}" data-c="${i}" data-id="${x.id}" data-t="${x.type}"><span class="mxs">${esc(x.txt)}</span></button>`;
}
function paint(newIds){
  const g=$("#mxg");if(!g)return;
  g.innerHTML=GM.board.map((x,i)=>cellHTML(x,i,x&&newIds&&newIds.has(x.id)?" pop":"")).join("");
  g.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>tap(+b.dataset.c));
}
function stat(){const e=$("#mxs");if(e)e.textContent="✓ "+GM.matches+"  ·  ✗ "+GM.miss;if(GM.o.onChange)GM.o.onChange(GM.matches,GM.miss,[...GM.review.values()].map(x=>({h:x.h,p:x.p,m:x.m})))}

/* ---- jalannya game ---- */
function tap(i){
  if(!GM||GM.lock||GM.over)return;
  const x=GM.board[i];if(!x)return;
  if(GM.sel[x.type]===i)GM.sel[x.type]=-1;else GM.sel[x.type]=i;
  paint();
  if(TYPES.every(k=>GM.sel[k]>=0))judge();
}
function judge(){
  const [h,p,m]=TYPES.map(k=>GM.board[GM.sel[k]]);
  const idx=TYPES.map(k=>GM.sel[k]);
  const hit=GM.W.find(w=>w.h==h.txt&&w.p==p.txt&&w.m==m.txt);
  GM.lock=true;
  const els=idx.map(i=>$("#mxg").querySelector(`[data-c="${i}"]`));
  if(hit){
    GM.matches++;stat();
    if(window.xRec)xRec(hit.w,true,GM.o.mode||"match");
    els.forEach(e=>e&&e.classList.add("right"));
    setTimeout(()=>{
      if(!GM||GM.over)return;
      els.forEach(e=>e&&e.classList.add("gone"));
      setTimeout(()=>{
        if(!GM||GM.over)return;
        idx.forEach(i=>{GM.board[i]=null});
        if(GM.q.length<3)GM.q.push(...makeBatch());
        const pull=GM.q.splice(0,3),slots=shuf(idx.slice()),ids=new Set();
        pull.forEach((pc,k)=>{const t=tile(pc);GM.board[slots[k]]=t;ids.add(t.id)});
        GM.sel={h:-1,p:-1,m:-1};GM.lock=false;paint(ids);
      },200);
    },150);
  }else{
    GM.miss++;stat();
    const hw=GM.W[h.wi];
    if(window.xRec)xRec(hw.w,false,GM.o.mode||"match");
    GM.review.set(hw.h+"|"+hw.p,hw);
    els.forEach(e=>e&&e.classList.add("wrong","shk"));
    setTimeout(()=>{if(!GM||GM.over)return;GM.sel={h:-1,p:-1,m:-1};GM.lock=false;paint()},380);
  }
}
function tick(){
  if(!GM||GM.over)return;
  GM.left=Math.max(0,GM.sec-(Date.now()-GM.t0)/1000);
  const b=$("#mxb"),n=$("#mxt");
  if(b)b.style.width=GM.left/GM.sec*100+"%";
  if(n)n.textContent=Math.ceil(GM.left);
  if(GM.left<=0)finish();
}
function stop(){if(GM){GM.over=true;clearInterval(GM.iv)}}

function start(pool){
  const W=wordsOf(pool);
  if(W.length<MINW){alert(t("Choose decks with at least {0} words.",MINW));return}
  begin(W,{},pool);
}
function begin(W,o,pool){
  stop();
  GM={pool,W,o,sec:o.sec||SECONDS,order:shuf(W.map((_,i)=>i)),cur:0,board:Array(CELLS).fill(null),q:[],sel:{h:-1,p:-1,m:-1},serial:0,
      matches:(o.resume&&o.resume.matches)||0,miss:(o.resume&&o.resume.miss)||0,review:new Map(((o.resume&&o.resume.review)||[]).map(x=>[x.h+"|"+x.p,x])),lock:false,over:false,t0:Date.now()};
  newBoard();
  app.innerHTML=`<div class="bar"><button class="ghost" id="mxq">${t("Quit")}</button><span id="mxs"></span><div class="prog"><i id="mxb" style="width:100%"></i></div><span id="mxt">${GM.sec}</span></div>
  <section class="card q"><div class="hint" id="mxlive" style="margin:0 0 6px;text-align:center;min-height:1.3em">${o.versus?"":t("Pick one hanzi, one pinyin and one meaning that belong together.")}</div><div class="mxg" id="mxg"></div></section>`;
  $("#mxq").onclick=()=>{if(askQuit()){stop();if(o.versus&&o.onQuit)o.onQuit();else home()}};
  stat();paint();
  GM.iv=setInterval(tick,200);
}
function finish(){
  if(!GM||GM.over)return;
  const g=GM;stop();
  const total=g.matches+g.miss,acc=total?Math.round(g.matches/total*100):0;
  if(g.o.versus){if(g.matches>0&&window.xSnd)xSnd(true);g.o.onEnd&&g.o.onEnd({matches:g.matches,miss:g.miss,acc,review:[...g.review.values()].map(x=>({h:x.h,p:x.p,m:x.m}))});return}
  const best=getJ("zw-matchbest")||0,isBest=g.matches>best;
  if(isBest)setJ("zw-matchbest",g.matches);
  const rv=[...g.review.values()];
  app.innerHTML=`<section class="card"><h2>${t("Time's up!")}</h2><p class="score">${g.matches}</p><p class="hint">${t("Sets matched")}</p>
  <p class="hint">${t("Mistakes")}: ${g.miss} · ${t("Accuracy")}: ${acc}%</p>
  <p class="hint"><b>${isBest&&g.matches>0?t("New best!"):t("Best: {0}",Math.max(best,g.matches))}</b></p>
  ${rv.length?`<h3>${t("Words to review")}</h3><ul class="miss">${rv.map(x=>`<li><span class="hz-s">${esc(x.h)}</span><span>${esc(x.p)}</span><span class="hint">${esc(x.m)}</span></li>`).join("")}</ul>`:""}
  <div class="row"><button id="mxa">${t("Play again")}</button><button class="ghost" id="mxh">${t("Back to start")}</button></div></section>`;
  $("#mxa").onclick=()=>start(g.pool);$("#mxh").onclick=home;
  if(g.matches>0&&window.xSnd)xSnd(true);
}

/* ---- kartu di tab Play + alur pilih dek ---- */
window.mxRun=(words,o)=>{const W=wordsOf(words);if(W.length<MINW)return false;begin(W,o||{},words);return true};
window.mxStop=stop;
window.mxLive=html=>{const e=$("#mxlive");if(e)e.innerHTML=html};
const card=()=>`<section class="card c-match"><h2>${t("Match game")}</h2><p class="hint" style="margin:0">${t("Match the hanzi, the pinyin and the meaning of each word. 90 seconds: how many sets can you clear?")}</p><div class="row"><button id="mxgo">${t("Start")}</button><button class="ghost" id="mxhost">${t("Play with friends")}</button></div><p class="hint" style="margin:8px 0 0">${t("Friends join with the room code in the card below.")}</p></section>`;
const _mc=window.mpCard,_mb=window.mpBind;
window.mpCard=()=>card()+(_mc?_mc():"");
window.mpBind=()=>{
  if(_mb)_mb();
  const b=$("#mxgo");if(!b)return;
  b.onclick=()=>{
    if(!allWords().length){alert(t("Select at least one lesson that has words."));return}
    pickDecks("mat");
  };
  $("#mxhost").onclick=()=>{
    if(!allWords().length){alert(t("Select at least one lesson that has words."));return}
    if(window.mpMatchHost)mpMatchHost();
  };
};
const _pc=pickCount;
pickCount=function(m,pool){if(m=="mat")return start(pool);return _pc.apply(this,arguments)};

if(document.querySelector(".view")&&typeof TAB!="undefined"&&TAB=="play")home();
})();
