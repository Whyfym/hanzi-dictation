(()=>{
const st=document.createElement("style");
st.textContent=`.code{font:700 3.2rem var(--hz);letter-spacing:.18em;margin:4px 0}.pl{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0}.chip{border:1px solid var(--line);border-radius:20px;padding:4px 12px}input:not([type]),input[type=number]{font:inherit;padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink)}`;
document.head.append(st);

let G=null;
const rid=()=>{try{let i=sessionStorage.getItem("hz-id");if(!i){i=Math.random().toString(36).slice(2,10);sessionStorage.setItem("hz-id",i)}return i}catch(e){return Math.random().toString(36).slice(2,10)}};
const send=p=>G.ch.send({type:"broadcast",event:"m",payload:p});
const all=()=>Object.entries(G.ch.presenceState()).map(([id,v])=>({id,name:v[0].name,host:!!v[0].host,av:v[0].av||"",spec:!!v[0].spec,kind:v[0].kind||"",sec:v[0].sec||0,rounds:v[0].rounds||0}));
const players=()=>all().filter(p=>!p.spec);
const bd=b=>`<ol class="miss">${b.map((x,i)=>`<li>${i+1}. ${esc(x.name)} <span class="hint">${x.score}</span></li>`).join("")}</ol>`;
const speed=(ms,lim)=>Math.max(0,1-ms/(lim*1000));

/* ===== sambung ulang otomatis: refresh / koneksi putus tidak mengeluarkan dari room ===== */
(()=>{const add=(l,o)=>{const d=I18N[l]||(I18N[l]={});Object.keys(o).forEach(k=>{if(!(k in d))d[k]=o[k]})};
const KEYS=["Host disconnected. Waiting for the host to reconnect… ({0}s)","Reconnecting to your room…","Reconnected. Waiting for the next step…","The host left the game."];
const T={
id:["Host terputus. Menunggu host tersambung kembali… ({0} dtk)","Menyambungkan kembali ke room kamu…","Tersambung kembali. Menunggu langkah berikutnya…","Host meninggalkan game."],
zh:["主持人已断开连接，正在等待其重新连接…（{0} 秒）","正在重新连接你的房间…","已重新连接，请等待下一步…","主持人已离开游戏。"],
vi:["Chủ phòng bị mất kết nối. Đang chờ kết nối lại… ({0} giây)","Đang kết nối lại phòng của bạn…","Đã kết nối lại. Đang chờ bước tiếp theo…","Chủ phòng đã rời trò chơi."],
ru:["Ведущий отключился. Ждём его возвращения… ({0} с)","Повторное подключение к комнате…","Подключение восстановлено. Ждём следующего шага…","Ведущий покинул игру."]};
Object.keys(T).forEach(l=>{const o={};KEYS.forEach((k,i)=>{o[k]=T[l][i]});add(l,o)});})();
const SK="zw-mp-sess",SKS="zw-mp-s",TTL=30*60e3,GRACE=()=>(window.MP_GRACE||60)*1000;
const sjson=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const sset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const sdel=()=>{try{localStorage.removeItem(SK);localStorage.removeItem(SKS)}catch(e){}};
function snap(){
  const o={code:G.code,name:G.name,host:G.host,id:G.id,t:Date.now(),on:!!G.on,ended:!!G.ended,miss:G.miss,known:G.known||{},lastA:G.lastA||null,mxrid:G.mxrid||null,mxsave:G.mxsave||null};
  if(G.host)Object.assign(o,{score:G.score,qs:G.qs||null,qi:G.qi,qmsg:G.qmsg||null,qci:G.qci,qt:G.qt,qlim:G.qlim,live:!!G.live,lastRes:G.lastRes||null,mxmsg:G.mxmsg||null,mxt0:G.mxt0||0,dcs:G.dcs||null});
  return o;
}
const sessSave=()=>{if(G)sset(SK,snap())};
function ban(msg){
  let b=document.getElementById("mpban");
  if(!msg){if(b)b.remove();return}
  if(!b){b=document.createElement("div");b.id="mpban";b.setAttribute("role","status");b.style.cssText="position:fixed;left:0;right:0;top:0;z-index:60;padding:8px 12px;text-align:center;font-weight:700;background:var(--red);color:#fff";document.body.append(b)}
  b.textContent=msg;
}
/* host menghilang: beri waktu untuk kembali sebelum pemain dikeluarkan */
function hostWatch(){
  if(!G||G.host)return;
  if(all().some(p=>p.host)){G.seenHost=true;if(G.hgt){clearTimeout(G.hgt);clearInterval(G.hgi);G.hgt=G.hgi=null;ban(null)}return}
  if(G.hgt||!G.seenHost||G.ended)return;
  G.hg0=Date.now();
  const tick=()=>{if(G)ban(t("Host disconnected. Waiting for the host to reconnect… ({0}s)",Math.max(0,Math.ceil((GRACE()-(Date.now()-G.hg0))/1000))))};
  tick();G.hgi=setInterval(tick,1000);
  G.hgt=setTimeout(()=>{if(!G||G.host||all().some(p=>p.host))return;leave(true);home();alert(t("The host left the game."))},GRACE());
}
function waitScr(){if(G)app.innerHTML=`<section class="card q"><h2>${t("Reconnected. Waiting for the next step…")}</h2></section>`}
function ansWait(){app.innerHTML=`<section class="card q"><p class="py">${t("Answer sent")}</p><p class="hint">${t("Waiting for the other players.")}</p></section>`}

window.mpCard=()=>`<section class="card c-mp"><h2>${t("Play with classmates")}</h2>
<div class="row">${deck.length||sents.length?`<button id="mh">${t("Host a game")}</button>`:`<span class="hint">${t("Load a word list to host a game.")}</span>`}</div>
<div class="row"><input id="mc" inputmode="numeric" maxlength="6" placeholder="${t("Room code")}" value="${esc((new URLSearchParams(location.search).get("room")||"").replace(/\D/g,"").slice(0,6))}" style="width:120px"><input id="mn" maxlength="14" placeholder="${t("Nickname")}" value="${esc(displayName())}" style="width:150px"><button class="ghost" id="mj">${t("Join")}</button></div>
<div id="me" class="hint" aria-live="polite"></div></section>`;
window.mpBind=()=>{
  const h=$("#mh");if(h)h.onclick=hostSetup;
  $("#mj").onclick=()=>{const c=$("#mc").value.trim(),n=$("#mn").value.trim();
    if(!/^\d{6}$/.test(c)||!n){$("#me").textContent=t("Enter the 6-digit room code and a nickname.");return}
    connect(c,n,false)};
};

window.mpJoin=(c,n)=>connect(c,n,false);
const HS={names:null};
function hostSetup(){
  const chosen=new Set(HS.names||[...sel]);
  const row=(id,label,sec)=>`<label class="ls"><input type="checkbox" id="t${id}" checked> ${label}, ${t("seconds")} <input type="number" id="l${id}" value="${sec}" min="5" max="300" style="width:70px"></label>`;
  app.innerHTML=`<section class="card"><h2>${t("Game settings")}</h2>
  <label class="ls">${t("Questions")} <input type="number" id="gn" value="10" min="1" max="100" style="width:70px"></label>
  <label class="ls"><input type="checkbox" id="hp" checked> ${t("I will play too")}</label><p class="hint" style="margin:0 0 6px">${t("If off, you only monitor the scores.")}</p>
  <h3>${t("Choose decks")}</h3>${deckTools()}<div class="dlist">${deckList("all",chosen,"data-hd")}</div>
  <p class="hint">${t("Tick one type for a single-type game, or several to mix them.")}</p>
  ${row("q",t("Meaning quiz"),15)}${row("l",t("Listen & guess"),20)}${row("w",t("Write on screen"),45)}${row("a",t("Arrange sentence"),30)}
  <div class="row"><button id="go">${t("Create room")}</button><button class="ghost" id="bk">${t("Back")}</button></div></section>`;
  bindDeckTools();$("#bk").onclick=home;
  $("#go").onclick=()=>{
    const ns=new Set([...app.querySelectorAll("[data-hd]:checked")].map(x=>x.dataset.hd));
    if(!ns.size){alert(t("Select at least one deck."));return}
    HS.names=[...ns];
    const ws=dedupe(allWords().filter(w=>ns.has(w.l))),ss=dedupe(allSents().filter(w=>ns.has(w.l)));
    const on=id=>{const e=$("#t"+id);return !!e&&e.checked},enough=allWords().length>=4&&ws.length>0;
    const s={n:+$("#gn").value||10,hp:$("#hp").checked,tq:on("q")&&enough,tl:on("l")&&enough,tw:on("w")&&ws.length>0,ta:on("a")&&ss.length>0,ll:+$("#ll").value||20,lq:+$("#lq").value||15,lw:+$("#lw").value||45,la:+$("#la").value||30,ws,ss};
    if(!(s.tq||s.tw||s.ta||s.tl)){alert(t("None of the ticked question types can be used with these decks (quiz needs 4 or more words in total, arrange needs sentences)."));return}
    const name=(displayName()||prompt(t("Your nickname"),"Host")||"Host").slice(0,14);
    connect(String(100000+Math.floor(Math.random()*900000)),name,true,s);
  };
}

function connect(code,name,host,s,rs){
  if(typeof supabase=="undefined"){alert(t("The connection library did not load. Check your internet connection."));return}
  if(G)leave(true);
  if(rs){try{sessionStorage.setItem("hz-id",rs.id)}catch(e){}}
  G={code,name,host,s,id:rid(),miss:(rs&&rs.miss)||[],score:(rs&&rs.score)||{},spec:!!(host&&s&&!s.hp),known:(rs&&rs.known)||{},resumed:!!rs,seenHost:!!rs};
  if(host&&!rs)sset(SKS,s);
  G.sb=supabase.createClient(CONFIG.supabaseUrl,CONFIG.supabaseKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  G.ch=G.sb.channel("hz-"+code,{config:{broadcast:{self:true},presence:{key:G.id}}});
  G.ch.on("broadcast",{event:"m"},({payload})=>onMsg(payload)).on("presence",{event:"sync"},sync).on("presence",{event:"join"},onJoin)
    .subscribe(status=>{
      if(status==="SUBSCRIBED"){G.ch.track({name,host,spec:G.spec,av:window.myAvatar?myAvatar():"",kind:s&&s.kind||"",sec:s&&s.sec||0,rounds:s&&s.rounds||0});
        sessSave();G.hb=setInterval(sessSave,10000);
        if(rs){restore(rs);return}
        lobby();
        if(!host)setTimeout(()=>{if(G&&!G.on&&!G.seenHost&&!all().some(p=>p.host)){leave(true);home();alert(t("Room not found. Check the code and try again."))}},3000)}
      else if(status==="CHANNEL_ERROR"||status==="TIMED_OUT"){if(G){leave(true);home();alert(t("Could not connect to the game server. Try again."))}}
    });
}

function restore(rs){
  G.on=!!rs.on;G.ended=!!rs.ended;G.lastA=rs.lastA||null;G.mxrid=rs.mxrid||null;G.mxsave=rs.mxsave||null;G.ms=G.ms||{};
  setTimeout(()=>{if(G&&!G.hgt)ban(null)},1500);
  if(G.host){
    Object.assign(G,{qs:rs.qs||null,qi:rs.qi,qmsg:rs.qmsg||null,qci:rs.qci,qt:rs.qt,qlim:rs.qlim,lastRes:rs.lastRes||null,mxmsg:rs.mxmsg||null,mxt0:rs.mxt0||0});
    if(rs.dcs){G.lastRes=rs.lastRes||null;dcResume(rs);return}
    if(rs.mxmsg){hostResumeMx(rs);return}
    if(rs.on&&rs.qs&&G.s&&G.s.kind!="match"){
      if(rs.ended&&rs.lastRes){G.rep=true;onMsg(rs.lastRes);return}
      hostRun(rs);return;
    }
    lobby();return;
  }
  if(!rs.on){lobby();return}
  if(G.mxsave&&G.mxsave.fin){G.mxdone=true;mxResult(mxFromSave());return}
  waitScr();
  if(G.mxsave)setTimeout(()=>{if(G&&!G.mxrun&&!G.mxdone&&G.mxsave){G.mxdone=true;mxSend(G.mxsave.n,G.mxsave.x,true,G.mxsave.review);mxResult(mxFromSave())}},9000);
}
function hostResumeMx(rs){
  const m=rs.mxmsg,rem=Math.ceil(m.sec-(Date.now()-rs.mxt0)/1000);
  G.on=true;
  if(rem>=3){G.mxlive=true;send({...m,sec:rem});return}
  G.mxlive=false;
  if(G.spec)mxMon(0);
  else if(G.mxsave){G.mxdone=true;mxResult(mxFromSave())}
  else lobby();
}
window.mpResume=()=>{
  if(G)return;
  const ss=sjson(SK);
  if(!ss||!ss.code||Date.now()-ss.t>TTL||(ss.ended&&!ss.host)){sdel();return}
  let s=null;if(ss.host){s=sjson(SKS);if(!s){sdel();return}}
  ban(t("Reconnecting to your room…"));
  connect(ss.code,ss.name,ss.host,s,ss);
};
function onJoin({key}){
  if(!G||key===G.id)return;
  if(G.host&&G.live){const rem=Math.max(3,Math.ceil(G.qmsg.lim-(Date.now()-G.qt)/1000));send({...G.qmsg,lim:rem,resume:true})}
  else if(G.host&&G.mxlive&&G.mxmsg){const rem=Math.min(G.mxmsg.sec,Math.ceil(G.mxmsg.sec-(Date.now()-G.mxt0)/1000));if(rem>=3)send({...G.mxmsg,sec:rem})}
  else if(G.host&&G.dcs&&G.dclive&&G.dcqm){const rem=Math.max(2,Math.ceil(G.dcs.lim-(Date.now()-G.dcs.qt)/1000));send({...G.dcqm,lim:rem,resume:true})}
  else if(G.host&&G.dcs&&G.dcs.step=="break"&&G.dcs.sum){const rem=Math.ceil(dcBreak()-(Date.now()-G.dcs.b0)/1000);if(rem>0)send({...G.dcs.sum,wait:rem})}
  else if(G.host&&G.ended&&G.lastRes)send(G.lastRes);
  if(G.mxlast&&G.mxrid)send(G.mxlast);
}
function leave(quiet){
  if(window.mxStop)mxStop();
  if(window.dcUI)dcUI.unbind();
  sdel();ban(null);
  if(G){try{G.ch.unsubscribe();G.sb.removeAllChannels()}catch(e){}clearTimeout(G.tm);clearTimeout(G.mxd);clearTimeout(G.hgt);clearInterval(G.hgi);clearInterval(G.hb);clearInterval(G.iv);clearInterval(G.cdi);G=null}
  if(!quiet)home();
}
function sync(){
  if(!G)return;
  all().forEach(p=>{G.known[p.id]={name:p.name,av:p.av}});
  hostWatch();
  lobby();
}
function lobby(){
  if(!G||G.on)return;
  const ps=players(),hpl=all().find(p=>p.host),isMx=!!(hpl&&hpl.kind=="match"),isDc=!!(hpl&&hpl.kind=="dcr");
  app.innerHTML=`<section class="card q"><p class="hint">${t("Room code")}</p><div class="code">${G.code}</div>${isMx?`<p class="hint"><b>${t("Match game")}</b> · ${hpl.sec} ${t("seconds")}</p>`:""}${isDc?`<p class="hint"><b>${t("Duì Cuò Rush")}</b> · ${hpl.rounds} ${t("Rounds")}</p>`:""}${G.host?`<div id="qr" class="qr"></div>`:""}
  <p class="hint">${G.host?t("Share this code with your classmates, then start."):t("Waiting for the host to start.")}</p>
  <div class="pl">${ps.map(p=>`<span class="chip">${avHTML(p.av,p.name,"sm")}${esc(p.name)}</span>`).join("")}</div>
  <div class="row">${G.host?`<button id="gs" ${players().length?"":"disabled"}>${t("Start game")}</button>`:""}<button class="ghost" id="lv">${t("Leave")}</button></div></section>`;
  $("#lv").onclick=()=>leave();
  if(G.host){$("#gs").onclick=G.s&&G.s.kind=="match"?mxHostStart:G.s&&G.s.kind=="dcr"?dcHostStart:()=>hostRun();if(window.qrcode&&$("#qr")){try{const q=qrcode(0,"M");q.addData(location.origin+location.pathname+"?room="+G.code);q.make();$("#qr").innerHTML=q.createSvgTag({cellSize:5,margin:2,scalable:true})}catch(e){}}}
}

async function hostRun(rz){
  if(G.running)return;G.running=true;
  const s=G.s;let qs,start=0;
  if(rz){qs=rz.qs;G.qs=qs;G.score=rz.score||{};start=rz.live?rz.qi:rz.qi+1;
    if(!rz.live){await new Promise(r=>setTimeout(r,2500));if(!G)return}}
  else{
    const types=[s.tq&&"quiz",s.tw&&"write",s.ta&&"arrange",s.tl&&"listen"].filter(Boolean),wp=shuf(s.ws),sp=shuf(s.ss);qs=[];
    for(let i=0;i<s.n;i++){
      const av=types.filter(t=>t=="arrange"?sp.length:wp.length);
      if(!av.length)break;
      const type=av[Math.random()*av.length|0];
      qs.push({type,w:type=="arrange"?sp.pop():wp.pop()});
    }
    G.qs=qs;sessSave();
    send({t:"pre",wait:4});await new Promise(r=>setTimeout(r,4000));if(!G)return;
  }
  for(let i=start;i<qs.length;i++){
    const{type,w}=qs[i];
    let opts,ci,toks,sub,optsMt=null,lim,remain,again=false;
    if(rz&&rz.live&&i==rz.qi&&rz.qmsg){
      /* soal yang sedang berjalan saat host refresh: lanjutkan dengan sisa waktu */
      opts=rz.qmsg.opts;optsMt=rz.qmsg.optsMt||null;toks=rz.qmsg.toks;sub=rz.qmsg.sub;ci=rz.qci;lim=rz.qlim;
      remain=Math.max(3,Math.ceil(lim-(Date.now()-rz.qt)/1000));again=true;
    }else{
      lim={quiz:s.lq,write:s.lw,arrange:s.la,listen:s.ll}[type];remain=lim;
      if(type=="quiz"){const o=shuf([w,...shuf(allWords().filter(x=>x.m!==w.m)).slice(0,3)]);opts=o.map(x=>x.m);optsMt=o.map(x=>x.mt||null);ci=o.indexOf(w)}
      if(type=="listen"){
        sub=Math.random()<.5?"hanzi":"mean";
        const uq=(a,k,skip)=>{const z=new Set([skip]),o=[];a.forEach(x=>{if(!z.has(x[k])&&o.length<3){z.add(x[k]);o.push(x)}});return o};
        let o;
        if(sub=="hanzi"){const n=[...w.h].length,ds=uq(shuf(allWords().filter(x=>[...x.h].length==n)),"h",w.h);if(ds.length)o=shuf([w,...ds]);else sub="mean"}
        if(sub=="mean")o=shuf([w,...uq(shuf(allWords()),"m",w.m)]);
        opts=o.map(x=>sub=="hanzi"?x.h:x.m);optsMt=sub=="mean"?o.map(x=>x.mt||null):null;ci=o.indexOf(w);
      }
      if(type=="arrange")toks=shuf(w.t);
    }
    G.cur={i,ans:{}};G.qi=i;G.qci=ci;G.qlim=lim;
    G.qmsg={t:"q",i,n:qs.length,type,lim,w:{h:w.h,p:w.p,m:w.m,mt:w.mt||null},opts,optsMt,toks,sub};
    G.qt=Date.now()-(lim-remain)*1000;G.live=true;sessSave();
    send({...G.qmsg,lim:remain,resume:again});
    await new Promise(r=>{G.done=r;G.tm=setTimeout(r,(remain+3)*1000)});
    if(!G)return;
    G.live=false;
    const known=G.known||(G.known={}),present=players();
    present.forEach(p=>{known[p.id]={name:p.name,av:p.av}});
    /* pemain yang sedang terputus sebentar (refresh) tetap ada di papan skor */
    const ps=[...new Set([...present.map(p=>p.id),...Object.keys(G.score)])].map(id=>present.find(p=>p.id==id)||{id,name:(known[id]||{}).name||"?",av:(known[id]||{}).av||""});
    ps.forEach(p=>{
      const a=G.cur.ans[p.id];let pts=0,ok=false;
      if(a){
        if(type=="quiz"||type=="listen"){ok=a.pick===ci;if(ok)pts=Math.round(500+500*speed(a.ms,lim))}
        else if(type=="arrange"){ok=Array.isArray(a.ord)&&a.ord.length==toks.length&&a.ord.map(k=>toks[k]).join("")==w.t.join("");if(ok)pts=Math.round(500+500*speed(a.ms,lim))}
        else{ok=!!a.ok;const f=a.total>0?Math.min(1,a.done/a.total):0;
          pts=Math.max(0,Math.round(700*f)+(ok?Math.round(300*speed(a.ms,lim)):0)-15*(a.miss||0))}
      }
      G.score[p.id]=(G.score[p.id]||0)+pts;G.cur.ans[p.id]={ok,pts};
    });
    const board=ps.map(p=>({id:p.id,av:p.av,name:p.name,score:G.score[p.id]||0,pts:G.cur.ans[p.id].pts,ok:G.cur.ans[p.id].ok})).sort((a,b)=>b.score-a.score);
    const last=i==qs.length-1;
    G.lastRes={t:last?"end":"r",board,wait:6,rightMt:optsMt?optsMt[ci]:null,right:type=="quiz"||type=="listen"?opts[ci]:type=="arrange"?w.t.join(" "):w.h};
    G.ended=last;sessSave();
    send(G.lastRes);
    if(last){G.running=false;return}
    await new Promise(r=>setTimeout(r,6000));
    if(!G)return;
  }
  G.running=false;
}

function onMsg(m){
  if(!G)return;
  if(m.t=="a"){
    if(G.host&&G.cur&&m.i===G.cur.i&&!G.cur.ans[m.id]){G.cur.ans[m.id]=m;if(G.spec){G.dcs?dcMonTick():monTick()}
      if(Object.keys(G.cur.ans).length>=players().length){clearTimeout(G.tm);G.done&&G.done()}}
  }else if(m.t=="mx"){mxStart(m)}else if(m.t=="ms"){mxScore(m)}else if(m.t=="pre"){G.on=true;G.ended=false;G.finShown=false;G.dcRound=0;G.dq=null;G.dvI=-1;G.lastA=null;pre(m)}
  else if(m.t=="dq"){dcOnQ(m)}else if(m.t=="dv"){dcOnV(m)}else if(m.t=="dsum"){dcOnSum(m)}else if(m.t=="dend"){dcOnEnd(m)}else if(m.t=="q"){
    if(G.q&&G.q.i===m.i){if(m.resume&&G.lastA&&G.lastA.i===m.i)send(G.lastA);return}
    clearInterval(G.cdi);G.on=true;G.q=m;G.sent=false;sessSave();
    if(G.lastA&&G.lastA.i===m.i&&!G.spec){G.sent=true;ansWait();send(G.lastA);return}
    gq(m)}
  else if(m.t=="r"||m.t=="end"){
    clearInterval(G.iv);G.on=true;
    const me=m.board.find(b=>b.id==G.id);if(me&&!me.ok&&G.q)G.miss.push({...G.q.w,s:G.q.type=="arrange"});
    if(me&&G.q&&window.xRec)xRec(G.q.type=="arrange"?{...G.q.w,t:G.q.toks}:G.q.w,!!me.ok,"game");
    if(m.t=="end"){if(G.finShown)return;G.finShown=true;G.ended=true;sessSave();fin(m)}else{sessSave();res(m)}
  }
}

function submit(a){
  if(!G||G.sent)return;
  G.sent=true;clearInterval(G.iv);
  G.lastA={t:"a",id:G.id,i:G.q.i,...a};send(G.lastA);sessSave();
  const c=$(".q");if(c)c.innerHTML=`<p class="py">${t("Answer sent")}</p><p class="hint">${t("Waiting for the other players.")}</p>`;
}
function gframe(m,inner,onTimeout){
  app.innerHTML=`<div class="bar"><span>${m.i+1} / ${m.n}</span><div class="prog"><i id="tb" style="width:100%"></i></div><span id="tt">${m.lim}</span></div><section class="card q study">${inner}</section>`;
  const t0=Date.now();clearInterval(G.iv);
  G.iv=setInterval(()=>{
    const left=Math.max(0,m.lim-(Date.now()-t0)/1000),b=$("#tb");
    if(b){b.style.width=left/m.lim*100+"%";$("#tt").textContent=Math.ceil(left)}
    if(left<=0)onTimeout();
  },200);
  return t0;
}
function gq(m){
  if(G.spec)return mon(m);
  if(m.type=="quiz"){
    let pick=-1;
    const t0=gframe(m,`<div class="mid"><div><div class="hz">${esc(m.w.h)}</div><p class="py">${esc(m.w.p)}</p></div></div><div class="opts">${m.opts.map((x,i)=>`<button class="opt" data-i="${i}">${esc(mnx(m.optsMt&&m.optsMt[i],x))}</button>`).join("")}</div><div class="row"><button id="cf" disabled>${t("Confirm answer")}</button></div>`,
      ()=>submit({pick,ms:m.lim*1000}));
    const bs=[...app.querySelectorAll(".opt")];
    bs.forEach(b=>b.onclick=()=>{pick=+b.dataset.i;bs.forEach(x=>x.classList.toggle("on",x==b));$("#cf").disabled=false});
    $("#cf").onclick=()=>submit({pick,ms:Date.now()-t0});
    return;
  }
  if(m.type=="listen"){
    let pick=-1;const hz=m.sub=="hanzi";
    const t0=gframe(m,`<div class="mid"><button class="listenbig" id="lsn"><span>🔊</span><b>${t("Tap to listen")}</b></button></div><div id="lq" hidden><p class="mn">${t(hz?"Which hanzi did you hear?":"What does it mean?")}</p><div class="opts">${m.opts.map((x,i)=>`<button class="opt${hz?" hzopt":""}" data-i="${i}">${esc(hz?x:mnx(m.optsMt&&m.optsMt[i],x))}</button>`).join("")}</div><div class="row"><button id="cf" disabled>${t("Confirm answer")}</button></div></div>`,
      ()=>submit({pick,ms:m.lim*1000}));
    $("#lsn").onclick=()=>{say(m.w.h);$("#lq").hidden=false;$("#lsn b").textContent=t("Listen again")};
    const bs=[...app.querySelectorAll(".opt")];
    bs.forEach(b=>b.onclick=()=>{pick=+b.dataset.i;bs.forEach(x=>x.classList.toggle("on",x==b));$("#cf").disabled=false});
    $("#cf").onclick=()=>submit({pick,ms:Date.now()-t0});
    return;
  }
  if(m.type=="arrange"){
    const ord=[];
    const t0=gframe(m,`<p class="mn">${esc(mnx(m.w.mt,m.w.m))}</p><p class="py">${esc(m.w.p)}</p><div class="pl" id="ar" style="min-height:56px;border-bottom:2px solid var(--line)"></div><div class="pl" id="pool"></div><div class="row"><button id="cf" disabled>${t("Confirm answer")}</button></div>`,
      ()=>submit({ord,ms:m.lim*1000}));
    const draw=()=>{
      $("#ar").innerHTML=ord.map((k,j)=>`<button class="ghost hz-s" data-r="${j}">${esc(m.toks[k])}</button>`).join("");
      $("#pool").innerHTML=m.toks.map((x,k)=>ord.includes(k)?"":`<button class="ghost hz-s" data-k="${k}">${esc(x)}</button>`).join("");
      $("#cf").disabled=ord.length!=m.toks.length;
      app.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{ord.splice(+b.dataset.r,1);draw()});
      app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ord.push(+b.dataset.k);draw()});
    };
    draw();
    $("#cf").onclick=()=>submit({ord,ms:Date.now()-t0});
    return;
  }
  const P={done:0,total:0,miss:0};
  const t0=gframe(m,`<p class="py">${esc(m.w.p)}</p><p class="mn">${esc(mnx(m.w.mt,m.w.m))}</p><div class="mid"><div class="boxes" id="bx"></div></div><p id="st2" class="hint">${t("Loading characters")}</p>`,
    ()=>submit({ok:false,done:P.done,total:P.total,miss:P.miss,ms:m.lim*1000}));
  const chars=[...m.w.h].filter(c=>CJK.test(c));
  if(typeof HanziWriter=="undefined"||!chars.length)return submit({ok:false,done:0,total:0,miss:0,ms:0});
  Promise.all(chars.map(c=>HanziWriter.loadCharacterData(c))).then(ds=>{
    if(!G||G.sent||G.q!==m)return;
    P.total=ds.reduce((a,d)=>a+d.strokes.length,0);const max=2*P.total,W=[];
    const ink=getComputedStyle(document.documentElement).getPropertyValue("--ink").trim(),cols=Math.min(chars.length||1,chars.length>4?3:2),sz=Math.max(90,Math.min(innerWidth>=900?300:220,Math.floor((Math.min(innerWidth,innerWidth>=900?900:640)-(innerWidth>=900?120:72)-10*(cols-1))/cols)));
    const info=()=>{const e=$("#st2");if(e)e.textContent=t("Strokes done: {0} of {1}. Wrong strokes: {2} of {3} allowed",P.done,P.total,P.miss,max)};info();
    chars.forEach(c=>{const d=document.createElement("div");d.className="tzg";$("#bx").append(d);
      W.push(HanziWriter.create(d,c,{width:sz,height:sz,padding:12,showCharacter:false,showOutline:false,strokeColor:ink,drawingColor:ink,highlightColor:"#c0222f",leniency:1.3}))});
    const fail=()=>{W.forEach(x=>x.cancelQuiz());submit({ok:false,done:P.done,total:P.total,miss:P.miss,ms:Date.now()-t0})};
    const go=k=>W[k].quiz({
      onCorrectStroke:()=>{if(!G||G.sent)return;P.done++;info()},
      onMistake:()=>{if(!G||G.sent)return;P.miss++;info();if(P.miss>max)fail()},
      onComplete:()=>{if(!G||G.sent)return;if(k+1<W.length)return go(k+1);submit({ok:true,done:P.done,total:P.total,miss:P.miss,ms:Date.now()-t0})}});
    go(0);
  }).catch(()=>submit({ok:false,done:0,total:0,miss:0,ms:0}));
}

function pre(m){
  app.innerHTML=`<section class="card q"><h2>${t("Game starts in")}</h2><div class="cd"><b id="cdn" class="big">${m.wait||4}</b></div></section>`;
  startCd(m.wait||4);
}
function startCd(n){
  clearInterval(G.cdi);const e=$("#cdn");if(!e)return;e.textContent=n;
  G.cdi=setInterval(()=>{n--;const x=$("#cdn");if(!x||n<=0){clearInterval(G.cdi);if(x)x.textContent="";return}x.textContent=n;x.classList.remove("tick");void x.offsetWidth;x.classList.add("tick")},1000);
}
function mon(m){
  clearInterval(G.iv);const t0=Date.now();
  app.innerHTML=`<div class="bar"><span>${t("Question {0} of {1}",m.i+1,m.n)}</span><div class="prog"><i id="tb" style="width:100%"></i></div><span id="tt">${m.lim}</span></div>
  <section class="card q"><h2>${t("Monitoring")}</h2><p class="hint">${t(MODE_LABEL[m.type=="listen"?"lis":m.type=="arrange"?"arr":m.type]||"")}</p><div class="mid"><div><div class="hz" style="font-size:3.2rem" id="mca">0</div><p class="hint" id="mcl"></p></div></div><div id="mbd"></div></section>`;
  G.iv=setInterval(()=>{const left=Math.max(0,m.lim-(Date.now()-t0)/1000),b=$("#tb");if(b){b.style.width=left/m.lim*100+"%";$("#tt").textContent=Math.ceil(left)}if(left<=0)clearInterval(G.iv)},250);
  monTick();
}
function monTick(){
  const n=Object.keys(G.cur?G.cur.ans:{}).length,tot=players().length,a=$("#mca"),l=$("#mcl"),b=$("#mbd");
  if(a)a.textContent=n+" / "+tot;
  if(l)l.textContent=t("Answered {0} of {1}",n,tot);
  if(b&&window.xBars){const items=players().map(p=>({name:p.name,score:G.score[p.id]||0,av:p.av})).sort((x,y)=>y.score-x.score);b.innerHTML=`<h3>${t("Scores")}</h3>`+xBars(items)}
}
function res(m){
  const me=m.board.find(b=>b.id==G.id)||{};
  app.innerHTML=`<section class="card"><h2>${G.spec?t("Scores"):me.ok?t("Correct"):me.pts?t("Partly done"):t("Not this time")}${me.pts?" +"+me.pts:""}</h2><p class="hint">${t("Answer:")} <b>${esc(m.rightMt?mnx(m.rightMt,m.right):m.right)}</b></p>${window.xBars?xBars(m.board.slice(0,G.spec?20:5).map(b=>({name:b.name,score:b.score,me:b.id==G.id,av:b.av}))):bd(m.board.slice(0,G.spec?20:5))}<div class="cd"><span class="hint">${t("Next question in")}</span><b id="cdn">${m.wait||6}</b></div></section>`;
  startCd(m.wait||6);
}
function fin(m){
  {const me0=m.board.find(b=>b.id==G.id);if(!G.rep&&me0&&window.xScore)xScore(me0.score)}
  const ms=G.miss.filter(w=>!w.s).map(w=>({...w,l:"Missed"})),all=G.miss;
  app.innerHTML=`<section class="card"><h2>${t("Final scores")}</h2>${window.xPodium?xPodium(m.board.map(b=>({name:b.name,score:b.score,me:b.id==G.id,av:b.av})),true):bd(m.board)}
  ${all.length?`<h3>${t("Your missed words")}</h3><ul class="miss">${all.map(w=>`<li><span class="hz-s">${esc(w.h)}</span><span>${esc(w.p)}</span><span class="hint">${esc(mnx(w.mt,w.m))}</span></li>`).join("")}</ul>`:`${G.spec?"":`<p>${t("You answered everything correctly.")}</p>`}`}
  <div class="row">${ms.length?`<button id="pm">${t("Practise missed words")}</button>`:""}<button class="ghost" id="hm2">${t("Back to start")}</button></div></section>`;
  if(ms.length)$("#pm").onclick=()=>{leave(true);run("write",shuf(ms))};
  $("#hm2").onclick=()=>leave();
}

/* ===== Match game bersama teman =====
   Host membuat room dan memilih dek + durasi. Semua pemain mendapat daftar kata yang sama,
   lalu bermain di papan masing-masing; skor (jumlah set) disiarkan langsung dan peringkat
   tampil di atas papan serta di layar hasil. */
function mxHostSetup(){
  const chosen=new Set(HS.names||[...sel]);
  app.innerHTML=`<section class="card"><h2>${t("Match game")} · ${t("Game settings")}</h2>
  <label class="ls">${t("Match game")}, ${t("seconds")} <input type="number" id="mxsec" value="90" min="30" max="300" style="width:70px"></label>
  <label class="ls"><input type="checkbox" id="hp" checked> ${t("I will play too")}</label><p class="hint" style="margin:0 0 6px">${t("If off, you only monitor the scores.")}</p>
  <h3>${t("Choose decks")}</h3>${deckTools()}<div class="dlist">${deckList("all",chosen,"data-hd")}</div>
  <div class="row"><button id="go">${t("Create room")}</button><button class="ghost" id="bk">${t("Back")}</button></div></section>`;
  bindDeckTools();$("#bk").onclick=home;
  $("#go").onclick=()=>{
    const ns=new Set([...app.querySelectorAll("[data-hd]:checked")].map(x=>x.dataset.hd));
    if(!ns.size){alert(t("Select at least one deck."));return}
    HS.names=[...ns];
    const ws=dedupe(allWords().filter(w=>ns.has(w.l)));
    if(ws.length<6){alert(t("Choose decks with at least {0} words.",6));return}
    const name=(displayName()||prompt(t("Your nickname"),"Host")||"Host").slice(0,14);
    connect(String(100000+Math.floor(Math.random()*900000)),name,true,{kind:"match",sec:Math.max(30,Math.min(300,+$("#mxsec").value||90)),hp:$("#hp").checked,ws});
  };
}
window.mpMatchHost=mxHostSetup;

function mxHostStart(){
  if(!G||!G.host||!G.s||G.s.kind!="match")return;
  const s=G.s,rid=Math.random().toString(36).slice(2,8);
  const words=shuf(s.ws).slice(0,120).map(w=>({h:w.h,p:w.p,m:w.m,mt:w.mt||null,l:w.l||""}));
  G.mxmsg={t:"mx",rid,sec:s.sec,words};G.mxlive=false;G.mxt0=Date.now()+4000;sessSave();
  send({t:"pre",wait:4});
  setTimeout(()=>{if(G&&G.mxmsg&&G.mxmsg.rid===rid){G.mxt0=Date.now();G.mxlive=true;sessSave();send(G.mxmsg)}},4000);
}
function mxStart(m){
  if(!G)return;
  if(G.mxrid===m.rid&&(G.mxrun||G.mxdone))return;           /* sudah berjalan / sudah selesai di perangkat ini */
  const same=G.mxrid===m.rid,sv=same?G.mxsave:null;           /* sama = lanjutan setelah refresh */
  G.mxrid=m.rid;G.on=true;G.mxdone=false;G.mxrun=false;
  if(!same){G.ms={};G.mxsave=null;G.mxlast=null}else G.ms=G.ms||{};
  clearInterval(G.cdi);clearInterval(G.iv);clearTimeout(G.mxd);sessSave();
  if(G.spec){mxMon(m.sec);return}
  if(sv&&sv.fin){G.mxdone=true;mxResult(mxFromSave());return}
  G.mxrun=true;
  const ok=window.mxRun&&mxRun(m.words,{sec:m.sec,mode:"game",versus:true,
    resume:sv?{matches:sv.n,miss:sv.x,review:sv.review||[]}:null,
    onChange:(n,x,rv)=>mxSend(n,x,false,rv),
    onEnd:r=>{G.mxrun=false;G.mxdone=true;mxSend(r.matches,r.miss,true,r.review);mxResult(r)},
    onQuit:()=>leave()});
  if(!ok){G.mxrun=false;leave();alert(t("Choose decks with at least {0} words.",6))}
}
function mxFromSave(){
  const s=G.mxsave||{n:0,x:0,review:[]},tot=s.n+s.x;
  return{matches:s.n,miss:s.x,acc:tot?Math.round(s.n/tot*100):0,review:s.review||[]};
}
function mxSend(n,x,fin,rv){
  if(!G||!G.mxrid)return;
  G.mxsave={n,x,fin:!!fin,review:rv||(G.mxsave&&G.mxsave.review)||[]};
  const now=Date.now();
  if(!fin&&now-(G.mxl||0)<350){clearTimeout(G.mxd);G.mxd=setTimeout(()=>mxSend(n,x,false,rv),350);return}
  clearTimeout(G.mxd);G.mxl=now;
  G.mxlast={t:"ms",rid:G.mxrid,id:G.id,name:G.name,av:window.myAvatar?myAvatar():"",n,x,fin:!!fin};
  send(G.mxlast);sessSave();
}
function mxScore(m){
  if(!G||m.rid!==G.mxrid||!G.ms)return;
  const o=G.ms[m.id];if(o&&o.fin&&!m.fin)return;
  G.ms[m.id]=m;mxRefresh();
}
function mxRank(){
  const seen=new Set(),out=[],here=players();
  here.forEach(q=>{const s=G.ms&&G.ms[q.id];seen.add(q.id);out.push({id:q.id,name:q.name,av:q.av,score:s?s.n:0,x:s?s.x:0,fin:!!(s&&s.fin),off:false,me:q.id==G.id})});
  Object.values(G.ms||{}).forEach(s=>{if(!seen.has(s.id))out.push({id:s.id,name:s.name,av:s.av,score:s.n,x:s.x,fin:!!s.fin,off:true,me:s.id==G.id})});
  return out.sort((a,b)=>b.score-a.score||a.x-b.x);
}
function mxRefresh(){
  if(!G||!G.ms)return;
  const rk=mxRank();
  if($("#mxlive")&&window.mxLive){
    const me=rk.findIndex(r=>r.me)+1;
    mxLive(rk.slice(0,3).map((r,i)=>`${i+1}. ${esc(r.name)} <b>${r.score}</b>`).join(" · ")+(me>3?` · … ${me}. ${esc(rk[me-1].name)} <b>${rk[me-1].score}</b>`:""));
  }
  const box=$("#mxrk");
  if(box){
    box.innerHTML=window.xBars?xBars(rk.map(r=>({name:r.name,score:r.score,me:r.me,av:r.av}))):bd(rk);
    const w=$("#mxw");if(w)w.textContent=rk.length&&rk.every(r=>r.fin||r.off)?"":t("Waiting for the other players.");
  }
}
function mxResult(r){
  clearInterval(G.iv);G.mxrun=false;sessSave();
  app.innerHTML=`<section class="card"><h2>${t("Time's up!")}</h2><p class="score">${r.matches}</p><p class="hint">${t("Sets matched")} · ${t("Mistakes")}: ${r.miss} · ${t("Accuracy")}: ${r.acc}%</p>
  <h3>${t("Scores")}</h3><div id="mxrk"></div><p class="hint" id="mxw"></p>
  ${r.review.length?`<h3>${t("Words to review")}</h3><ul class="miss">${r.review.map(x=>`<li><span class="hz-s">${esc(x.h)}</span><span>${esc(x.p)}</span><span class="hint">${esc(x.m)}</span></li>`).join("")}</ul>`:""}
  ${G.host?"":`<p class="hint">${t("Waiting for the host to start.")}</p>`}
  <div class="row">${G.host?`<button id="mxag">${t("Play again")}</button>`:""}<button class="ghost" id="mxlv">${t("Leave")}</button></div></section>`;
  if(G.host)$("#mxag").onclick=mxHostStart;
  $("#mxlv").onclick=()=>leave();
  mxRefresh();
}
function mxMon(sec){
  const t0=Date.now();
  app.innerHTML=`<div class="bar"><span>${t("Monitoring")}</span><div class="prog"><i id="tb" style="width:100%"></i></div><span id="tt">${sec}</span></div>
  <section class="card q"><h2>${t("Scores")}</h2><div id="mxrk"></div><p class="hint" id="mxw"></p><div class="row" id="mxbt"></div></section>`;
  G.iv=setInterval(()=>{
    const left=Math.max(0,sec-(Date.now()-t0)/1000),b=$("#tb");
    if(b){b.style.width=left/sec*100+"%";$("#tt").textContent=Math.ceil(left)}
    if(left<=0){clearInterval(G.iv);const bt=$("#mxbt");if(bt){bt.innerHTML=`<button id="mxag">${t("Play again")}</button><button class="ghost" id="mxlv">${t("Leave")}</button>`;$("#mxag").onclick=mxHostStart;$("#mxlv").onclick=()=>leave()}}
  },250);
  mxRefresh();
}

/* ===== Duì Cuò Rush bersama teman =====
   Host memilih dek, jumlah ronde, dan waktu per soal. Tiap ronde = 5 soal benar/salah yang sama untuk semua
   pemain (host mengirim satu soal, semua menjawab, lalu jawaban benar ditampilkan). Antar ronde ada jeda
   10 detik berisi skor sementara. Host boleh ikut bermain atau hanya memantau (melihat soal + kunci jawaban,
   siapa yang sudah menjawab, dan skor sementara tiap ronde). */
(()=>{const add=(l,o)=>{const d=I18N[l]||(I18N[l]={});Object.keys(o).forEach(k=>{if(!(k in d))d[k]=o[k]})};
const KEYS=["Rounds","Round {0} of {1}","Round {0} complete","Next round in","Round points","Questions of this round","The statement is true","The statement is false","Seconds per question","Each round has 5 true/false questions, with a 10-second break between rounds."];
const T={
id:["Ronde","Ronde {0} dari {1}","Ronde {0} selesai","Ronde berikutnya dalam","Poin ronde","Soal di ronde ini","Pernyataan benar","Pernyataan salah","Detik per soal","Setiap ronde berisi 5 soal benar/salah, dengan jeda 10 detik antar ronde."],
zh:["回合数","第 {0} / {1} 回合","第 {0} 回合结束","下一回合倒计时","本回合得分","本回合题目","该说法正确","该说法错误","每题秒数","每回合 5 道判断题，回合之间休息 10 秒。"],
vi:["Số vòng","Vòng {0}/{1}","Hết vòng {0}","Vòng tiếp theo sau","Điểm vòng","Câu hỏi của vòng này","Phát biểu đúng","Phát biểu sai","Số giây mỗi câu","Mỗi vòng có 5 câu đúng/sai, nghỉ 10 giây giữa các vòng."],
ru:["Раунды","Раунд {0} из {1}","Раунд {0} завершён","Следующий раунд через","Очки раунда","Вопросы раунда","Утверждение верно","Утверждение неверно","Секунд на вопрос","В каждом раунде 5 вопросов «верно/неверно», между раундами перерыв 10 секунд."]};
Object.keys(T).forEach(l=>{const o={};KEYS.forEach((k,i)=>{o[k]=T[l][i]});add(l,o)});})();
const DC_N=5,dcBreak=()=>window.DC_BREAK||10,dcGap=()=>window.DC_GAP||1700,dcSleep=ms=>new Promise(r=>setTimeout(r,ms));

function dcHostSetup(){
  const chosen=new Set(HS.names||[...sel]);
  app.innerHTML=`<section class="card"><h2>${t("Duì Cuò Rush")} · ${t("Game settings")}</h2>
  <p class="hint" style="margin:0 0 6px">${t("Each round has 5 true/false questions, with a 10-second break between rounds.")}</p>
  <label class="ls">${t("Rounds")} <input type="number" id="dcr" value="3" min="1" max="20" style="width:70px"></label>
  <label class="ls">${t("Seconds per question")} <input type="number" id="dcl" value="5" min="3" max="10" style="width:70px"></label>
  <label class="ls"><input type="checkbox" id="hp" checked> ${t("I will play too")}</label><p class="hint" style="margin:0 0 6px">${t("If off, you only monitor the scores.")}</p>
  <h3>${t("Choose decks")}</h3>${deckTools()}<div class="dlist">${deckList("all",chosen,"data-hd")}</div>
  <div class="row"><button id="go">${t("Create room")}</button><button class="ghost" id="bk">${t("Back")}</button></div></section>`;
  bindDeckTools();$("#bk").onclick=home;
  $("#go").onclick=()=>{
    const ns=new Set([...app.querySelectorAll("[data-hd]:checked")].map(x=>x.dataset.hd));
    if(!ns.size){alert(t("Select at least one deck."));return}
    HS.names=[...ns];
    const ws=dedupe(allWords().filter(w=>ns.has(w.l)));
    if(ws.length<6){alert(t("Choose decks with at least {0} words.",6));return}
    const name=(displayName()||prompt(t("Your nickname"),"Host")||"Host").slice(0,14);
    connect(String(100000+Math.floor(Math.random()*900000)),name,true,{kind:"dcr",rounds:Math.max(1,Math.min(20,Math.floor(+$("#dcr").value)||3)),lim:Math.max(3,Math.min(10,Math.floor(+$("#dcl").value)||5)),hp:$("#hp").checked,ws});
  };
}
window.mpDcrHost=dcHostSetup;

function dcGen(s){
  const pool=shuf(s.ws.slice()).slice(0,120).map(w=>({h:w.h,p:w.p,m:w.m,mt:w.mt||null,l:w.l||""})),total=s.rounds*DC_N,qs=[];
  let order=shuf(pool.map((_,i)=>i)),cur=0;
  for(let k=0;k<total;k++){
    if(cur>=order.length){order=shuf(order);cur=0}
    const wi=order[cur++],w=pool[wi],type=Math.random()<.5?"p":"m";
    let truth=Math.random()<.5,oi=-1;
    if(!truth){
      const cand=pool.map((o,i)=>i).filter(i=>i!=wi&&pool[i].h!==w.h&&pool[i][type]!==w[type]);
      let pick=cand;
      if(type=="p"){const n=[...w.h].length,same=cand.filter(i=>[...pool[i].h].length==n);if(same.length)pick=same}
      if(pick.length)oi=pick[Math.random()*pick.length|0];else truth=true;
    }
    qs.push({wi,type,truth,oi});
  }
  return{pool,qs};
}
function dcHostStart(){
  if(!G||!G.host||!G.s||G.s.kind!="dcr")return;
  const s=G.s,g=dcGen(s);
  G.dcs={pool:g.pool,qs:g.qs,rounds:s.rounds,lim:s.lim,score:{},combo:{},rscore:{},stat:[],i:0,step:"q",qt:0,qlive:false,b0:0,sum:null,last:false};
  G.ended=false;G.finShown=false;G.dcRound=0;G.running=false;G.lastRes=null;G.dclive=false;
  sessSave();
  send({t:"pre",wait:4});
  setTimeout(()=>{if(G&&G.dcs&&!G.running&&G.dcs.i==0&&G.dcs.step=="q"&&!G.dcs.qlive)dcRun()},4000);
}
function dcResume(rs){
  const D=G.dcs=rs.dcs;G.on=true;G.running=false;
  if(rs.ended&&D.last&&D.sum){G.rep=true;G.lastRes=D.sum;G.ended=true;onMsg(D.sum);return}
  waitScr();
  if(D.step=="break"&&D.sum){const rem=Math.ceil(dcBreak()-(Date.now()-D.b0)/1000);if(rem>0)send({...D.sum,wait:rem})}
  dcRun();
}
async function dcRun(){
  if(!G||!G.dcs||G.running)return;
  G.running=true;
  const D=G.dcs,total=D.qs.length;
  try{
    while(G&&D.i<total){
      const i=D.i;
      if(D.step=="q"){await dcAsk(D,i);if(!G)return;D.step="gap";sessSave()}
      if(D.step=="gap"){await dcSleep(dcGap());if(!G)return;D.step=(i+1)%DC_N==0?"sum":"next";sessSave()}
      if(D.step=="sum"){
        const last=i==total-1;D.sum=dcSummary(D,i,last);D.last=last;
        if(last){G.lastRes=D.sum;G.ended=true;sessSave();send(D.sum);return}
        D.step="break";D.b0=Date.now();sessSave();send({...D.sum,wait:dcBreak()});
      }
      if(D.step=="break"){await dcSleep(Math.max(0,dcBreak()*1000-(Date.now()-D.b0)));if(!G)return;D.rscore={};D.step="next";sessSave()}
      if(D.step=="next"){D.i++;D.step="q";D.qlive=false;D.qt=0;sessSave()}
    }
  }finally{if(G)G.running=false}
}
async function dcAsk(D,i){
  const q=D.qs[i],w=D.pool[q.wi],sw=q.truth?w:D.pool[q.oi],lim=D.lim;
  let remain=lim,again=false;
  if(D.qlive&&D.qt){remain=Math.max(2,Math.ceil(lim-(Date.now()-D.qt)/1000));again=true}
  else{D.qt=Date.now();D.qlive=true}
  const qm={t:"dq",i,round:Math.floor(i/DC_N)+1,rounds:D.rounds,qn:i%DC_N+1,n:DC_N,lim,h:w.h,type:q.type,shown:sw[q.type],shownMt:q.type=="m"?(sw.mt||null):null};
  G.dcqm=qm;G.cur={i,ans:{}};G.dclive=true;sessSave();
  send({...qm,lim:remain,resume:again});
  await new Promise(r=>{G.done=r;G.tm=setTimeout(r,(remain+1.5)*1000)});
  if(!G)return;
  G.dclive=false;D.qlive=false;
  const present=players(),known=G.known;present.forEach(p=>{known[p.id]={name:p.name,av:p.av}});
  const ids=[...new Set([...present.map(p=>p.id),...Object.keys(D.score)])],res={};let c=0;
  ids.forEach(id=>{
    const a=G.cur.ans[id];let ok=false,pts=0;
    if(a&&a.val===q.truth){ok=true;D.combo[id]=(D.combo[id]||0)+1;pts=100+Math.round(100*speed(a.ms,lim))+Math.min(D.combo[id]-1,5)*20;c++}
    else D.combo[id]=0;
    D.score[id]=(D.score[id]||0)+pts;D.rscore[id]=(D.rscore[id]||0)+pts;
    res[id]={ok,pts,v:a?a.val:null};
  });
  D.stat[i]={c,n:ids.length};
  sessSave();
  send({t:"dv",i,truth:q.truth,type:q.type,w:{h:w.h,p:w.p,m:w.m,mt:w.mt||null,l:w.l||""},right:w[q.type],rightMt:q.type=="m"?(w.mt||null):null,res});
}
function dcSummary(D,i,last){
  const r=Math.floor(i/DC_N)+1,base=(r-1)*DC_N,known=G.known;
  const qs=D.qs.slice(base,base+DC_N).map((q,k)=>{
    const w=D.pool[q.wi],sw=q.truth?w:D.pool[q.oi],st=D.stat[base+k]||{c:0,n:0};
    return{h:w.h,type:q.type,shown:sw[q.type],shownMt:q.type=="m"?(sw.mt||null):null,truth:q.truth,right:w[q.type],rightMt:q.type=="m"?(w.mt||null):null,c:st.c,n:st.n};
  });
  const board=Object.keys(D.score).map(id=>({id,name:(known[id]||{}).name||"?",av:(known[id]||{}).av||"",score:D.score[id],rpts:D.rscore[id]||0})).sort((a,b)=>b.score-a.score);
  return{t:last?"dend":"dsum",round:r,rounds:D.rounds,board,qs};
}

/* ---- sisi pemain / layar ---- */
function dcOnQ(m){
  if(G.dq&&G.dq.i===m.i){if(m.resume&&G.lastA&&G.lastA.i===m.i&&!G.spec)send(G.lastA);return}
  clearInterval(G.cdi);clearInterval(G.iv);G.on=true;G.dq=m;G.sent=false;sessSave();
  if(G.spec){dcMonQ(m);return}
  if(G.lastA&&G.lastA.i===m.i){G.sent=true;app.innerHTML=window.dcUI.qScreen(m);dcUI.mark(G.lastA.val);dcTimer(m);send(G.lastA);return}
  app.innerHTML=window.dcUI.qScreen(m);
  const t0=Date.now();
  dcUI.bind(val=>{
    if(!G||G.sent)return;G.sent=true;
    G.lastA={t:"a",id:G.id,i:m.i,val,ms:Date.now()-t0};send(G.lastA);sessSave();dcUI.mark(val);
  });
  dcTimer(m);
}
function dcTimer(m){
  const t0=Date.now();
  G.iv=setInterval(()=>{const left=Math.max(0,m.lim-(Date.now()-t0)/1000),b=$("#tb"),n=$("#tt");if(b)b.style.width=left/m.lim*100+"%";if(n)n.textContent=Math.ceil(left);if(left<=0)clearInterval(G.iv)},100);
}
function dcOnV(m){
  if(G.dvI===m.i)return;G.dvI=m.i;clearInterval(G.iv);G.on=true;
  if(window.dcUI)dcUI.unbind();
  if(G.spec){dcMonV(m);return}
  const me=m.res[G.id];
  if(me&&window.xRec)xRec(m.w,!!me.ok,"game");
  const ok=!!(me&&me.ok);
  app.innerHTML=`<section class="card q"><div class="dcd ${ok?"ok":"no"}"><div class="hz">${esc(m.w.h)}</div><p class="dcst">${ok?"✓":"✗"} ${me?"+"+me.pts:""}</p><p class="dcx">${esc(m.w.h)} = ${esc(m.rightMt?mnx(m.rightMt,m.right):m.right)}</p></div>
  <p class="hint" style="text-align:center">${me&&me.v!=null?"":t("Time's up!")}</p></section>`;
}
function dcQList(qs){
  return `<ul class="miss">${qs.map(q=>`<li><span class="hz-s">${esc(q.h)}</span><span>${t(q.type=="p"?"Pinyin":"Meaning")}: ${esc(q.type=="p"?q.shown:mnx(q.shownMt,q.shown))}</span><span class="hint">${q.truth?"✓":"✗ → "+esc(q.type=="p"?q.right:mnx(q.rightMt,q.right))} · ${q.c}/${q.n}</span></li>`).join("")}</ul>`;
}
function dcBoardItems(m){return m.board.map(b=>({name:b.name,score:b.score,me:b.id==G.id,av:b.av}))}
function dcOnSum(m){
  if(G.dcRound===m.round)return;G.dcRound=m.round;clearInterval(G.iv);G.on=true;if(window.dcUI)dcUI.unbind();sessSave();
  const me=m.board.find(b=>b.id==G.id)||{};
  app.innerHTML=`<section class="card"><h2>${t("Round {0} complete",m.round)}</h2>
  <p class="hint">${t("Round {0} of {1}",m.round,m.rounds)}${G.spec?"":` · ${t("Round points")}: <b>+${me.rpts||0}</b>`}</p>
  <h3>${t("Scores")}</h3>${window.xBars?xBars(dcBoardItems(m)):bd(m.board)}
  ${G.spec?`<h3>${t("Questions of this round")}</h3>${dcQList(m.qs)}`:""}
  <div class="cd"><span class="hint">${t("Next round in")}</span><b id="cdn">${m.wait||dcBreak()}</b></div></section>`;
  startCd(m.wait||dcBreak());
}
function dcOnEnd(m){
  if(G.finShown)return;G.finShown=true;G.ended=true;G.on=true;
  clearInterval(G.iv);clearInterval(G.cdi);if(window.dcUI)dcUI.unbind();sessSave();
  app.innerHTML=`<section class="card"><h2>${t("Final scores")}</h2>${window.xBars?xBars(dcBoardItems(m)):bd(m.board)}
  ${G.spec?`<h3>${t("Questions of this round")}</h3>${dcQList(m.qs)}`:""}
  ${G.host?"":`<p class="hint">${t("Waiting for the host to start.")}</p>`}
  <div class="row">${G.host?`<button id="dcag">${t("Play again")}</button>`:""}<button class="ghost" id="dclv">${t("Leave")}</button></div></section>`;
  if(G.host)$("#dcag").onclick=dcHostStart;
  $("#dclv").onclick=()=>leave();
}
/* ---- layar pantau (host yang tidak ikut bermain) ---- */
function dcMonQ(m){
  const q=G.dcs&&G.dcs.qs[m.i];
  app.innerHTML=`<div class="bar"><span>${t("Round {0} of {1}",m.round,m.rounds)} · ${t("Question {0} of {1}",m.qn,m.n)}</span><div class="prog"><i id="tb" style="width:100%"></i></div><span id="tt">${m.lim}</span></div>
  <section class="card q"><h2>${t("Monitoring")}</h2><div class="dcd" id="dcd">${dcUI.card(m.h,m.type,dcUI.stmt(m))}<p class="dcx" id="dcx">${q?(q.truth?"✓ "+t("The statement is true"):"✗ "+t("The statement is false")):""}</p></div>
  <p class="hint" id="mcl" style="text-align:center"></p><div class="pl" id="mpl"></div></section>`;
  dcTimer(m);dcMonTick();
}
function dcMonTick(){
  const ps=players(),n=ps.filter(p=>G.cur&&G.cur.ans[p.id]).length,l=$("#mcl"),b=$("#mpl");
  if(l)l.textContent=t("Answered {0} of {1}",n,ps.length);
  if(b)b.innerHTML=ps.map(p=>`<span class="chip">${avHTML(p.av,p.name,"sm")}${esc(p.name)}${G.cur&&G.cur.ans[p.id]?" ✓":""}</span>`).join("");
}
function dcMonV(m){
  const rows=Object.entries(m.res).map(([id,r])=>({name:(G.known[id]||{}).name||"?",r})).sort((a,b)=>b.r.pts-a.r.pts);
  app.innerHTML=`<section class="card q"><h2>${t("Monitoring")}</h2><div class="dcd ${m.truth?"ok":"no"}"><div class="hz">${esc(m.w.h)}</div><p class="dcx">${esc(m.w.h)} = ${esc(m.rightMt?mnx(m.rightMt,m.right):m.right)}</p></div>
  <ul class="miss">${rows.map(x=>`<li><span>${esc(x.name)}</span><span>${x.r.ok?"✓":"✗"}</span><span class="hint">+${x.r.pts}</span></li>`).join("")}</ul></section>`;
}
})();
