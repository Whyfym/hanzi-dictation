/* Zhongwenfy: Balap Perahu Naga (赛龙舟). Muat setelah bank.js. */
(()=>{
const ID={"Dragon boat race":"Balap Perahu Naga","Type the hanzi to row your dragon boat to the finish.":"Ketik hanzinya untuk mendayung perahu nagamu sampai finis.","Race alone":"Balapan sendiri","Create room":"Buat room","Join":"Gabung","Room code":"Kode room","Easy":"Mudah","Medium":"Sedang","Hard":"Sulit","Waiting for players":"Menunggu pemain","Waiting for the host to start.":"Menunggu host memulai.","Start race":"Mulai balapan","Type the hanzi":"Ketik hanzinya","Skip":"Lewati","Play sound":"Putar suara","Your record":"Rekormu","Finish!":"Finis!","{0} s":"{0} dtk","Could not connect.":"Gagal tersambung.","Room not found.":"Room tidak ditemukan."};
const d=I18N.id;Object.keys(ID).forEach(k=>{if(!(k in d))d[k]=ID[k]});
MODE_LABEL.drg="Dragon boat race";
const st=document.createElement("style");
st.textContent=`.drw8{position:relative;height:42px;margin:6px 0;border-radius:10px;overflow:hidden;background:repeating-linear-gradient(100deg,#0e7490 0 18px,#0891b2 18px 36px);animation:drwave 1.2s linear infinite}
.drw8:after{content:"";position:absolute;right:8px;top:0;bottom:0;width:8px;background:repeating-linear-gradient(#fff 0 7px,#111 7px 14px)}
.drb{position:absolute;bottom:3px;left:calc((100% - 82px)*var(--x));width:66px;transition:left .5s cubic-bezier(.3,1.3,.5,1);animation:drbob 1s ease-in-out infinite}
.drb.fast{animation-duration:.35s;filter:drop-shadow(-8px 0 3px #fff)}
.drn{position:absolute;left:6px;top:2px;color:#fff;font-size:11px;font-weight:800;text-shadow:0 1px 2px #000;z-index:1}
.drq{text-align:center;min-height:92px}.drq .hz{font-size:3rem;line-height:1.2}
#app #dri{width:100%;box-sizing:border-box;text-align:center;font:800 1.7rem var(--hz)}
@keyframes drwave{to{background-position:37px 0}}@keyframes drbob{50%{translate:0 -3px;rotate:-2deg}}
@media(prefers-reduced-motion:reduce){.drw8,.drb{animation:none}}`;
document.head.append(st);
const COL=["#dc2626","#eab308","#16a34a","#7c3aed","#ea580c","#db2777","#2563eb","#475569"];
const boat=c=>`<svg viewBox="0 0 66 34" width="66" height="34"><path d="M6 22H54L46 32H16Z" fill="${c}" stroke="#fff"/><path d="M50 23Q62 20 56 8L66 11Q64 2 54 3Q48 6 50 14Z" fill="${c}" stroke="#fff"/><circle cx="57" cy="8" r="1.8" fill="#fff"/><path d="M6 22Q-1 18 3 11Q6 17 12 22Z" fill="${c}"/><path d="M20 22L14 33M31 22L25 33M42 22L36 33" stroke="#fde68a" stroke-width="2"/><circle cx="20" cy="17" r="4" fill="#fde68a"/><circle cx="31" cy="17" r="4" fill="#fde68a"/><circle cx="42" cy="17" r="4" fill="#fde68a"/></svg>`;
const me=Math.random().toString(36).slice(2,8);
const nz=s=>String(s).replace(/[\s，。！？、；：,.!?;:'"]/g,"");
const myName=()=>(typeof user!="undefined"&&user&&uname())||"Player "+me.slice(0,3).toUpperCase();
let G=null;
function quit(){if(G){clearInterval(G.iv);if(G.ch)SB.removeChannel(G.ch);G=null}}

const lanes=()=>Object.entries(G.players).map(([id,p],i)=>`<div class="drw8" data-p="${id}"><span class="drn">${esc(p.name)}</span><div class="drb" style="--x:0">${boat(COL[i%8])}</div></div>`).join("");
function move(id){const p=G.players[id],l=app.querySelector(`[data-p="${id}"] .drb`);if(!p||!l)return;l.style.setProperty("--x",p.n/G.words.length);l.classList.toggle("fast",!!p.fast)}

function setup(pool){
  const W=[...new Map(pool.filter(w=>w.h&&mn(w)).map(w=>[w.h,{h:w.h,p:w.p||"",m:mn(w)}])).values()];
  if(!W.length){alert(t("Select at least one lesson that has words."));return}
  const host=G&&G.hosting;
  app.innerHTML=`<section class="card q"><h2>${t("Dragon boat race")}</h2><div class="row">${["Easy","Medium","Hard"].map((m,i)=>`<button data-lv="${i}">${t(m)}</button>`).join("")}</div><div class="row"><button class="ghost" id="drx">${t("Back")}</button></div></section>`;
  $("#drx").onclick=()=>{quit();home()};
  app.querySelectorAll("[data-lv]").forEach(b=>b.onclick=()=>{
    const cfg={words:shuf(W.slice()).slice(0,15),mode:+b.dataset.lv};
    if(host){G.cfg=cfg;room(Math.floor(1e5+Math.random()*9e5).toString(),true)}
    else{G={players:{[me]:{name:myName(),n:0}}};race(cfg,pool)}
  });
}
function lobby(){
  const box=$("#drl");if(!box||!G)return;
  box.innerHTML=Object.values(G.players).map(p=>`<span class="chip2">${esc(p.name)}</span>`).join(" ");
}
function room(code,isHost){
  if(!SB){alert(t("Could not connect."));return}
  const cfg=G&&G.cfg;quit();
  const ch=SB.channel("zw-drg-"+code,{config:{broadcast:{self:true},presence:{key:me}}});
  G={ch,code,cfg,isHost,players:{},on:false};
  app.innerHTML=`<section class="card q"><h2>${code}</h2><p class="hint">${t("Waiting for players")}</p><div class="chips" id="drl"></div><div class="row">${isHost?`<button id="drgo">${t("Start race")}</button>`:`<p class="hint">${t("Waiting for the host to start.")}</p>`}<button class="ghost" id="drx">${t("Back")}</button></div></section>`;
  $("#drx").onclick=()=>{quit();home()};
  if(isHost)$("#drgo").onclick=()=>ch.send({type:"broadcast",event:"go",payload:{...cfg,players:G.players}});
  ch.on("presence",{event:"sync"},()=>{
    if(!G||G.ch!==ch||G.on)return;
    G.players={};Object.entries(ch.presenceState()).slice(0,8).forEach(([k,v])=>G.players[k]={name:String(v[0].name).slice(0,20),host:v[0].host,n:0});lobby();
  });
  ch.on("broadcast",{event:"go"},({payload:c})=>{if(G&&G.ch===ch&&!G.on&&c.players[me]){G.players=c.players;race(c)}});
  ch.on("broadcast",{event:"pos"},({payload:x})=>{if(G&&G.ch===ch&&x.id!==me&&G.players[x.id]&&G.words){Object.assign(G.players[x.id],{n:x.n,time:x.time,fast:x.fast});move(x.id);if(G.done)result()}});
  ch.subscribe(async s=>{
    if(s=="SUBSCRIBED"){await ch.track({name:myName(),host:isHost});
      if(!isHost)setTimeout(()=>{if(G&&G.ch===ch&&!G.on&&!Object.values(G.players).some(p=>p.host)){alert(t("Room not found."));quit();home()}},4000)}
    else if(s=="CHANNEL_ERROR"){alert(t("Could not connect."));quit();home()}
  });
}
function race(c,pool){
  Object.assign(G,{on:true,words:c.words,mode:c.mode,i:0,combo:0,lock:true,done:false,pool});
  const key="zw-drg-best-"+c.mode+"-"+c.words.map(w=>w.h).sort().join("");
  G.key=key;
  const best=!G.ch&&getJ(key);
  if(best)G.players.ghost={name:t("Your record")+" "+t("{0} s",best),n:0};
  app.innerHTML=`<div class="bar"><button class="ghost" id="drx">${t("Quit")}</button><span id="drt">3</span></div><section class="card q">${lanes()}<div class="drq" id="drq"></div><input id="dri" lang="zh-CN" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="${t("Type the hanzi")}" disabled><div class="row"><button class="ghost" id="drs" disabled>${t("Skip")}</button></div></section>`;
  $("#drx").onclick=()=>{quit();home()};
  const inp=$("#dri");
  inp.oninput=e=>{if(!e.isComposing)check(false)};
  inp.addEventListener("compositionend",()=>check(false));
  inp.onkeydown=e=>{if(e.key=="Enter"&&!e.isComposing)check(true)};
  $("#drs").onclick=skip;
  G.t0=Date.now()+3000;
  const g=G;
  g.iv=setInterval(()=>{
    if(G!==g||!$("#drt")){if(G===g)quit();return}
    const s=(Date.now()-g.t0)/1000;
    if(s<0){$("#drt").textContent=Math.ceil(-s);return}
    if(g.lock&&!g.started){g.started=true;ask()}
    $("#drt").textContent=t("{0} s",s.toFixed(1));
    if(best){g.players.ghost.n=Math.min(g.words.length,s/best*g.words.length);move("ghost")}
  },100);
}
function ask(){
  const w=G.words[G.i],m=G.mode,inp=$("#dri");
  $("#drq").innerHTML=m==0?`<div class="hz">${esc(w.h)}</div><p>${esc(w.m)}</p>`:m==1?`<p class="mn">${esc(w.m)}</p><p class="py">${esc(w.p)}</p>`:`<div class="row"><button id="drp">🔊 ${t("Play sound")}</button></div>`;
  if(m==2){say(w.h);$("#drp").onclick=()=>{say(w.h);inp.focus()}}
  G.lock=false;inp.disabled=false;$("#drs").disabled=false;inp.value="";inp.focus();
}
function send(){const p=G.players[me];move(me);if(G.ch)G.ch.send({type:"broadcast",event:"pos",payload:{id:me,n:p.n,time:p.time,fast:p.fast}})}
function advance(){
  const p=G.players[me];p.n=++G.i;
  if(G.i<G.words.length){send();ask();return}
  p.time=+((Date.now()-G.t0)/1000).toFixed(1);G.done=true;send();
  if(!G.ch){const b=getJ(G.key);if(!b||p.time<b)setJ(G.key,p.time)}
  result();
}
function check(enter){
  if(!G||G.lock||G.done)return;
  const w=G.words[G.i],v=nz($("#dri").value);
  if(v===nz(w.h)){
    G.combo++;G.players[me].fast=G.combo>=3;
    if(window.xRec)xRec(w,true,"drg");
    advance();
  }else if(enter&&v){
    G.combo=0;G.players[me].fast=false;G.lock=true;move(me);
    if(window.xRec)xRec(w,false,"drg");
    const g=G;$("#dri").disabled=true;setTimeout(()=>{if(G===g){g.lock=false;const i=$("#dri");i.disabled=false;i.value="";i.focus()}},1000);
  }
}
function skip(){
  if(!G||G.lock||G.done)return;
  const g=G,w=g.words[g.i];g.lock=true;g.combo=0;g.players[me].fast=false;
  if(window.xRec)xRec(w,false,"drg");
  $("#drq").innerHTML=`<div class="hz">${esc(w.h)}</div><p class="py">${esc(w.p)}</p>`;$("#dri").disabled=true;$("#drs").disabled=true;
  setTimeout(()=>{if(G===g)advance()},3000);
}
function result(){
  const q=$("#drq");if(!q)return;
  clearInterval(G.iv);$("#dri").style.display="none";$("#drs").style.display="none";
  const rank=Object.entries(G.players).filter(([id])=>id!="ghost").map(([,p])=>p).sort((a,b)=>(a.time||1e9)-(b.time||1e9)||b.n-a.n);
  if(G.players[me].time)$("#drt").textContent=t("{0} s",G.players[me].time);
  q.innerHTML=`<h2>${t("Finish!")}</h2>${rank.map((p,i)=>`<p><b>${["🥇","🥈","🥉"][i]||i+1} ${esc(p.name)}</b> ${p.time?t("{0} s",p.time):p.n+"/"+G.words.length}</p>`).join("")}<div class="row"><button id="drh">${t("Back to start")}</button></div>`;
  $("#drh").onclick=()=>{quit();home()};
}

const card=()=>`<section class="card"><h2>🐉 ${t("Dragon boat race")} 赛龙舟</h2><p class="hint" style="margin:0">${t("Type the hanzi to row your dragon boat to the finish.")}</p><div class="row"><button id="drsolo">${t("Race alone")}</button><button class="ghost" id="drhost">${t("Create room")}</button></div><div class="row"><input id="drc" inputmode="numeric" maxlength="6" placeholder="${t("Room code")}" style="width:140px"><button class="ghost" id="drjoin">${t("Join")}</button></div></section>`;
const _mc=window.mpCard,_mb=window.mpBind;
window.mpCard=()=>card()+(_mc?_mc():"");
window.mpBind=()=>{
  if(_mb)_mb();if(!$("#drsolo"))return;
  const pick=hosting=>{quit();if(!allWords().length){alert(t("Select at least one lesson that has words."));return}G=hosting?{hosting:true}:null;pickDecks("drg")};
  $("#drsolo").onclick=()=>pick(false);$("#drhost").onclick=()=>pick(true);
  $("#drjoin").onclick=()=>{const c=$("#drc").value.trim();if(/^\d{6}$/.test(c))room(c,false)};
};
const _pc=pickCount;
pickCount=function(m,pool){if(m=="drg")return setup(pool);return _pc.apply(this,arguments)};
if(document.querySelector(".view")&&TAB=="play")home();
})();
