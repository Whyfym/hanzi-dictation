/* Zhongwenfy: game Tingxie (听写). Muat setelah dragon.js. */
(()=>{
const me=Math.random().toString(36).slice(2,8);
const myName=()=>(typeof user!="undefined"&&user&&uname())||"Pemain "+me.slice(0,3).toUpperCase();
const st=document.createElement("style");
st.textContent=`#txw{display:grid;place-items:center;margin:8px auto;border:2px solid var(--line);border-radius:16px;background:#fff;touch-action:none;width:min(320px,100%);aspect-ratio:1}
.txt{width:100%;border-collapse:collapse;font-size:13px}.txt td,.txt th{border:1px solid var(--line);padding:5px 6px;text-align:center}.txs{overflow-x:auto}`;
document.head.append(st);
let G=null;
function quit(){if(!G)return;clearInterval(G.iv);if(G.w&&G.w.cancelQuiz)G.w.cancelQuiz();if(G.ch)SB.removeChannel(G.ch);G=null}
const leave=()=>{quit();home()};
const head=title=>`<div class="bar"><button class="ghost" id="txq">Keluar</button><span id="txt">${title}</span></div>`;
const bindQuit=()=>{$("#txq").onclick=leave};

function setup(pool){
  const W=[...new Map(pool.filter(w=>w.h&&/\p{Script=Han}/u.test(w.h)).map(w=>[w.h,{h:w.h,m:mn(w)||""}])).values()];
  if(!W.length){alert("Dek ini tidak punya kata.");return}
  const host=G&&G.hosting;
  app.innerHTML=`<section class="card q"><h2>听写 Tingxie</h2><label>Jumlah kata <input type="number" id="txn" min="1" max="${W.length}" value="${Math.min(10,W.length)}"></label>
  <label>Waktu per kata <select id="txl">${[30,45,60,90].map(s=>`<option value="${s}"${s==45?" selected":""}>${s} detik</option>`).join("")}</select></label>
  <label>Kepekaan goresan <select id="txk"><option value="1.3">Ketat (seperti latihan tulis)</option><option value="1.9" selected>Mudah terbaca</option><option value="2.6">Sangat longgar</option></select></label>
  <label><input type="checkbox" id="txh"> Petunjuk goresan setelah 5 kali salah</label><div class="row"><button id="txgo">${host?"Buat room":"Mulai"}</button><button class="ghost" id="txq">Kembali</button></div></section>`;
  bindQuit();
  $("#txgo").onclick=()=>{
    const n=Math.max(1,Math.min(W.length,+$("#txn").value||10)),cfg={words:shuf(W.slice()).slice(0,n),limit:+$("#txl").value,hint:$("#txh").checked,len:+$("#txk").value};
    if(host)room(String(Math.floor(1e5+Math.random()*9e5)),cfg);
    else{G={cfg,total:0,log:[]};play(0)}
  };
}

/* ---- pemain: tulis di layar ---- */
function play(i){
  const g=G,cfg=g.cfg,word=cfg.words[i],chars=[...word.h].filter(c=>/\p{Script=Han}/u.test(c));
  clearInterval(g.iv);if(g.w&&g.w.cancelQuiz)g.w.cancelQuiz();
  Object.assign(g,{i,over:false,miss:0,ok:0,strokes:0,ci:0});
  app.innerHTML=head(`${i+1}/${cfg.words.length}`)+`<section class="card q" style="text-align:center"><p class="mn">${esc(word.m)}</p><div class="row" style="justify-content:center"><button class="ghost" id="txs">🔊 Putar suara</button></div>
  <p class="hint" id="txi"></p><div id="txw"></div><p><b id="txl2"></b> · salah goresan <b id="txm">0</b></p><div class="prog"><i id="txb" style="width:100%"></i></div><div id="txr"></div></section>`;
  bindQuit();$("#txs").onclick=()=>say(word.h);say(word.h);
  const alive=()=>G===g&&g.i===i&&!g.over&&$("#txw");
  Promise.all(chars.map(c=>HanziWriter.loadCharacterData(c))).then(data=>{
    if(!alive())return;
    g.strokes=data.reduce((a,d)=>a+d.strokes.length,0);g.t0=Date.now();
    const next=()=>{
      if(!alive())return;
      const box=$("#txw");box.innerHTML="";$("#txi").textContent=chars.length>1?`Karakter ${g.ci+1} dari ${chars.length}`:"";
      const size=Math.min(316,box.clientWidth||300);
      g.w=HanziWriter.create(box,chars[g.ci],{width:size,height:size,padding:12,showCharacter:false,showOutline:false,drawingWidth:24});
      g.w.quiz({leniency:cfg.len||1.9,showHintAfterMisses:cfg.hint?5:false,
        onMistake:()=>{if(!alive())return;g.miss++;$("#txm").textContent=g.miss;report()},
        onCorrectStroke:()=>{if(alive())g.ok++},
        onComplete:()=>{if(!alive())return;if(++g.ci<chars.length)setTimeout(next,500);else end(true)}});
    };
    next();report();
    g.iv=setInterval(()=>{
      if(!alive()){clearInterval(g.iv);return}
      const left=Math.max(0,cfg.limit-(Date.now()-g.t0)/1000);
      $("#txl2").textContent=Math.ceil(left)+" dtk";$("#txb").style.width=left/cfg.limit*100+"%";
      if(!left)end(false);
    },200);
  }).catch(()=>{if(alive()){$("#txr").innerHTML=`<p>Data goresan tidak tersedia.</p>`;end(false)}});
}
function report(extra){const g=G;if(g.ch)g.ch.send({type:"broadcast",event:"st",payload:{id:me,i:g.i,miss:g.miss,...extra}})}
function end(done){
  const g=G,cfg=g.cfg,word=cfg.words[g.i];g.over=true;clearInterval(g.iv);if(g.w&&g.w.cancelQuiz)g.w.cancelQuiz();
  const time=g.t0?Math.min(cfg.limit,(Date.now()-g.t0)/1000):cfg.limit,S=g.strokes||1;
  const acc=700*S/(S+g.miss)*(done?1:Math.min(1,g.ok/S)),pts=Math.round(acc+(done?300*(1-time/cfg.limit):0));
  g.total+=pts;g.log.push({h:word.h,miss:g.miss,pts});
  if(window.xRec)xRec(word,done&&g.miss<=1,"tx");
  report({done:true,ok:done,time:+time.toFixed(1),pts});
  $("#txr").innerHTML=`<h2 class="hz">${esc(word.h)}</h2><p><b>+${pts}</b> poin · total ${g.total}</p>${g.ch?`<p class="hint">Menunggu kata berikutnya.</p>`:`<div class="row" style="justify-content:center"><button id="txx">${g.i+1<cfg.words.length?"Kata berikutnya":"Lihat hasil"}</button></div>`}`;
  const x=$("#txx");if(x)x.onclick=()=>g.i+1<cfg.words.length?play(g.i+1):finishSolo();
}
function finishSolo(){
  const g=G,key="zw-tx-best-"+g.cfg.words.map(w=>w.h).sort().join(""),best=getJ(key)||0;if(g.total>best)setJ(key,g.total);
  app.innerHTML=head("Selesai")+`<section class="card"><p class="score">${g.total}</p><p class="hint">${g.total>best?"Rekor baru!":"Rekor: "+best}</p>${g.log.slice().sort((a,b)=>b.miss-a.miss).map(l=>`<p><b class="hz-s">${esc(l.h)}</b> salah ${l.miss} · ${l.pts} poin</p>`).join("")}</section>`;
  bindQuit();
}

/* ---- room: host jadi juri, pemain menulis ---- */
function room(code,cfg){
  if(!SB){alert("Gagal tersambung.");return}
  quit();
  const host=!!cfg,ch=SB.channel("zw-tx-"+code,{config:{broadcast:{self:false},presence:{key:me}}});
  const g=G={ch,host,cfg,players:{},on:false,i:-1,total:0,log:[]};
  app.innerHTML=head(code)+`<section class="card q" style="text-align:center"><h2>${code}</h2><div class="chips" id="txp"></div><div class="row" style="justify-content:center">${host?`<button id="txst">Mulai</button>`:`<p class="hint">Menunggu host memulai.</p>`}</div></section>`;
  bindQuit();
  if(host)$("#txst").onclick=()=>{if(!Object.keys(g.players).length){alert("Belum ada pemain.");return}g.on=true;ask(0)};
  ch.on("presence",{event:"sync"},()=>{
    if(G!==g)return;const all=Object.entries(ch.presenceState());g.hostHere=all.some(([,v])=>v[0].host);
    if(g.on)return;g.players={};all.filter(([,v])=>!v[0].host).slice(0,40).forEach(([k,v])=>g.players[k]={name:String(v[0].name).slice(0,20),w:[]});
    const b=$("#txp");if(b)b.innerHTML=Object.values(g.players).map(p=>`<span class="chip2">${esc(p.name)}</span>`).join(" ");
  });
  ch.on("broadcast",{event:"q"},({payload:p})=>{if(G!==g||host||g.i===p.i)return;if(g.i>=0&&!g.over)end(false);g.cfg=p.cfg;play(p.i)});
  ch.on("broadcast",{event:"end"},({payload:p})=>{if(G!==g||host)return;clearInterval(g.iv);app.innerHTML=head("Selesai")+`<section class="card">${p.rank.map((r,i)=>`<p><b>${["🥇","🥈","🥉"][i]||i+1} ${esc(r[0])}</b> ${r[1]} poin</p>`).join("")}</section>`;bindQuit()});
  ch.on("broadcast",{event:"st"},({payload:p})=>{
    const pl=G===g&&host&&g.players[p.id];if(!pl||p.i!==g.i||(pl.w[p.i]||{}).done)return;
    pl.w[p.i]={miss:+p.miss||0,done:!!p.done,ok:!!p.ok,time:+p.time||0,pts:Math.max(0,Math.min(1000,+p.pts||0))};board();
  });
  ch.subscribe(async s=>{
    if(s=="SUBSCRIBED"){await ch.track({name:myName(),host});if(!host)setTimeout(()=>{if(G===g&&!g.hostHere){alert("Room tidak ditemukan.");leave()}},4000)}
    else if(s=="CHANNEL_ERROR"){alert("Gagal tersambung.");leave()}
  });
}
const total=p=>p.w.reduce((a,x)=>a+(x&&x.pts||0),0);
const ranked=()=>Object.values(G.players).sort((a,b)=>total(b)-total(a));
function ask(i){
  const g=G;g.i=i;g.t0=Date.now();clearInterval(g.iv);board();
  const send=()=>g.ch.send({type:"broadcast",event:"q",payload:{i,cfg:g.cfg}});send();
  g.iv=setInterval(()=>{
    if(G!==g||!$("#txboard")){clearInterval(g.iv);if(G===g)quit();return}
    const s=(Date.now()-g.t0)/1000,all=Object.values(g.players).every(p=>(p.w[i]||{}).done);
    $("#txc").textContent=Math.max(0,Math.ceil(g.cfg.limit-s))+" dtk";
    if(all||s>g.cfg.limit+3){clearInterval(g.iv);$("#txc").textContent="Selesai";$("#txnx").disabled=false}
  },300);
}
function board(){
  const g=G,i=g.i,last=i+1>=g.cfg.words.length,was=$("#txnx")&&!$("#txnx").disabled,clock=$("#txc")?$("#txc").textContent:"";
  app.innerHTML=head(`${i+1}/${g.cfg.words.length}`)+`<section class="card" id="txboard"><h2 class="hz">${esc(g.cfg.words[i].h)}</h2><p><b id="txc">${clock}</b></p>
  <div class="txs"><table class="txt"><tr><th>Nama</th><th>Status</th><th>Salah</th><th>Waktu</th><th>Poin</th><th>Total</th></tr>${ranked().map(p=>{const x=p.w[i]||{};return `<tr><td>${esc(p.name)}</td><td>${x.done?(x.ok?"✅":"⌛"):"✍️"}</td><td>${x.miss??0}</td><td>${x.done?x.time:""}</td><td>${x.done?x.pts:""}</td><td><b>${total(p)}</b></td></tr>`}).join("")}</table></div>
  <div class="row"><button id="txnx"${was?"":" disabled"}>${last?"Akhiri":"Kata berikutnya"}</button></div></section>`;
  bindQuit();$("#txnx").onclick=()=>last?finishHost():ask(i+1);
}
function finishHost(){
  const g=G,rank=ranked().map(p=>[p.name,total(p)]);clearInterval(g.iv);
  g.ch.send({type:"broadcast",event:"end",payload:{rank}});
  app.innerHTML=head("Selesai")+`<section class="card">${rank.map((r,i)=>`<p><b>${i+1}. ${esc(r[0])}</b> ${r[1]} poin</p>`).join("")}<div class="row"><button id="txdl">Unduh nilai (Excel)</button></div></section>`;
  bindQuit();
  $("#txdl").onclick=()=>{
    const cell=v=>{let s=String(v??"");if(/^[=+\-@\t\r]/.test(s))s="'"+s;return `"${s.replace(/"/g,'""')}"`};
    const rows=[["Nama","Kata","Salah goresan","Waktu (dtk)","Poin"]];
    ranked().forEach(p=>g.cfg.words.forEach((w,i)=>{const x=p.w[i]||{};rows.push([p.name,w.h,x.miss??"",x.time??"",x.pts??0])}));
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+rows.map(r=>r.map(cell).join(",")).join("\r\n")],{type:"text/csv"}));a.download="tingxie.csv";a.click();
  };
}

const card=()=>`<section class="card"><h2>✍️ Tingxie 听写</h2><p class="hint" style="margin:0">Dengarkan, lalu tulis hanzinya di layar.</p><div class="row"><button id="txsolo">Main sendiri</button><button class="ghost" id="txhost">Buat room</button></div><div class="row"><input id="txcode" inputmode="numeric" maxlength="6" placeholder="Kode room" style="width:140px"><button class="ghost" id="txjoin">Gabung</button></div></section>`;
const _mc=window.mpCard,_mb=window.mpBind;
window.mpCard=()=>card()+(_mc?_mc():"");
window.mpBind=()=>{
  if(_mb)_mb();if(!$("#txsolo"))return;
  const pick=hosting=>{quit();if(!allWords().length){alert("Pilih dek yang berisi kata dulu.");return}G=hosting?{hosting:true}:null;pickDecks("tx")};
  $("#txsolo").onclick=()=>pick(false);$("#txhost").onclick=()=>pick(true);
  $("#txjoin").onclick=()=>{const c=$("#txcode").value.trim();if(/^\d{6}$/.test(c))room(c)};
};
MODE_LABEL.tx="Tingxie";
const _pc=pickCount;
pickCount=function(m,pool){if(m=="tx")return setup(pool);return _pc.apply(this,arguments)};
if(document.querySelector(".view")&&TAB=="play")home();
})();
