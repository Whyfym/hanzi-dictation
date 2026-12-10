(()=>{
const st=document.createElement("style");
st.textContent=`.code{font:700 3.2rem var(--hz);letter-spacing:.18em;margin:4px 0}.pl{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0}.chip{border:1px solid var(--line);border-radius:20px;padding:4px 12px}input:not([type]),input[type=number]{font:inherit;padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink)}`;
document.head.append(st);

let G=null;
const rid=()=>{try{let i=sessionStorage.getItem("hz-id");if(!i){i=Math.random().toString(36).slice(2,10);sessionStorage.setItem("hz-id",i)}return i}catch(e){return Math.random().toString(36).slice(2,10)}};
const send=p=>G.ch.send({type:"broadcast",event:"m",payload:p});
const all=()=>Object.entries(G.ch.presenceState()).map(([id,v])=>({id,name:v[0].name,host:!!v[0].host,av:v[0].av||"",spec:!!v[0].spec,kind:v[0].kind||"",sec:v[0].sec||0}));
const players=()=>all().filter(p=>!p.spec);
const bd=b=>`<ol class="miss">${b.map((x,i)=>`<li>${i+1}. ${esc(x.name)} <span class="hint">${x.score}</span></li>`).join("")}</ol>`;
const speed=(ms,lim)=>Math.max(0,1-ms/(lim*1000));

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
  <p class="hint">Tick one type for a single-type game, or several to mix them.</p>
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
    if(!(s.tq||s.tw||s.ta||s.tl)){alert("None of the ticked question types can be used with these decks (quiz needs 4 or more words in total, arrange needs sentences).");return}
    const name=(displayName()||prompt("Your nickname","Host")||"Host").slice(0,14);
    connect(String(100000+Math.floor(Math.random()*900000)),name,true,s);
  };
}

function connect(code,name,host,s){
  if(typeof supabase=="undefined"){alert("The connection library did not load. Check your internet connection.");return}
  if(G)leave(true);
  G={code,name,host,s,id:rid(),miss:[],score:{},spec:!!(host&&s&&!s.hp)};
  G.sb=supabase.createClient(CONFIG.supabaseUrl,CONFIG.supabaseKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  G.ch=G.sb.channel("hz-"+code,{config:{broadcast:{self:true},presence:{key:G.id}}});
  G.ch.on("broadcast",{event:"m"},({payload})=>onMsg(payload)).on("presence",{event:"sync"},sync).on("presence",{event:"join"},onJoin)
    .subscribe(status=>{
      if(status==="SUBSCRIBED"){G.ch.track({name,host,spec:G.spec,av:window.myAvatar?myAvatar():"",kind:s&&s.kind||"",sec:s&&s.sec||0});lobby();
        if(!host)setTimeout(()=>{if(G&&!G.on&&!all().some(p=>p.host)){leave(true);home();alert("Room not found. Check the code and try again.")}},3000)}
      else if(status==="CHANNEL_ERROR"||status==="TIMED_OUT"){if(G){leave(true);home();alert("Could not connect to the game server. Try again.")}}
    });
}
function onJoin({key}){
  if(G&&G.host&&G.live&&key!==G.id){const rem=Math.max(3,Math.ceil(G.qmsg.lim-(Date.now()-G.qt)/1000));send({...G.qmsg,lim:rem})}
  else if(G&&G.host&&G.mxlive&&G.mxmsg&&key!==G.id){const rem=Math.min(G.mxmsg.sec,Math.ceil(G.mxmsg.sec-(Date.now()-G.mxt0)/1000));if(rem>=10)send({...G.mxmsg,sec:rem})}
}
function leave(quiet){
  if(window.mxStop)mxStop();
  if(G){try{G.ch.unsubscribe();G.sb.removeAllChannels()}catch(e){}clearTimeout(G.tm);clearTimeout(G.mxd);clearInterval(G.iv);clearInterval(G.cdi);G=null}
  if(!quiet)home();
}
function sync(){
  if(!G)return;
  if(G.on&&!G.ended&&!G.host&&!all().some(p=>p.host)){leave(true);home();alert("The host left the game.");return}
  lobby();
}
function lobby(){
  if(!G||G.on)return;
  const ps=players(),hpl=all().find(p=>p.host),isMx=!!(hpl&&hpl.kind=="match");
  app.innerHTML=`<section class="card q"><p class="hint">${t("Room code")}</p><div class="code">${G.code}</div>${isMx?`<p class="hint"><b>${t("Match game")}</b> · ${hpl.sec} ${t("seconds")}</p>`:""}${G.host?`<div id="qr" class="qr"></div>`:""}
  <p class="hint">${G.host?t("Share this code with your classmates, then start."):t("Waiting for the host to start.")}</p>
  <div class="pl">${ps.map(p=>`<span class="chip">${avHTML(p.av,p.name,"sm")}${esc(p.name)}</span>`).join("")}</div>
  <div class="row">${G.host?`<button id="gs" ${players().length?"":"disabled"}>${t("Start game")}</button>`:""}<button class="ghost" id="lv">${t("Leave")}</button></div></section>`;
  $("#lv").onclick=()=>leave();
  if(G.host){$("#gs").onclick=G.s&&G.s.kind=="match"?mxHostStart:hostRun;if(window.qrcode&&$("#qr")){try{const q=qrcode(0,"M");q.addData(location.origin+location.pathname+"?room="+G.code);q.make();$("#qr").innerHTML=q.createSvgTag({cellSize:5,margin:2,scalable:true})}catch(e){}}}
}

async function hostRun(){
  const s=G.s,types=[s.tq&&"quiz",s.tw&&"write",s.ta&&"arrange",s.tl&&"listen"].filter(Boolean),wp=shuf(s.ws),sp=shuf(s.ss),qs=[];
  for(let i=0;i<s.n;i++){
    const av=types.filter(t=>t=="arrange"?sp.length:wp.length);
    if(!av.length)break;
    const type=av[Math.random()*av.length|0];
    qs.push({type,w:type=="arrange"?sp.pop():wp.pop()});
  }
  send({t:"pre",wait:4});await new Promise(r=>setTimeout(r,4000));if(!G)return;
  for(let i=0;i<qs.length;i++){
    const{type,w}=qs[i],lim={quiz:s.lq,write:s.lw,arrange:s.la,listen:s.ll}[type];
    let opts,ci,toks,sub,optsMt=null;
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
    G.cur={i,ans:{}};
    G.qmsg={t:"q",i,n:qs.length,type,lim,w:{h:w.h,p:w.p,m:w.m,mt:w.mt||null},opts,optsMt,toks,sub};G.qt=Date.now();G.live=true;send(G.qmsg);
    await new Promise(r=>{G.done=r;G.tm=setTimeout(r,(lim+3)*1000)});
    if(!G)return;
    G.live=false;
    const ps=players();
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
    send({t:last?"end":"r",board,wait:6,rightMt:optsMt?optsMt[ci]:null,right:type=="quiz"||type=="listen"?opts[ci]:type=="arrange"?w.t.join(" "):w.h});
    if(last)return;
    await new Promise(r=>setTimeout(r,6000));
    if(!G)return;
  }
}

function onMsg(m){
  if(!G)return;
  if(m.t=="a"){
    if(G.host&&G.cur&&m.i===G.cur.i&&!G.cur.ans[m.id]){G.cur.ans[m.id]=m;if(G.spec)monTick();
      if(Object.keys(G.cur.ans).length>=players().length){clearTimeout(G.tm);G.done&&G.done()}}
  }else if(m.t=="mx"){mxStart(m)}else if(m.t=="ms"){mxScore(m)}else if(m.t=="pre"){G.on=true;pre(m)}else if(m.t=="q"){if(G.q&&G.q.i===m.i)return;clearInterval(G.cdi);G.on=true;G.q=m;G.sent=false;gq(m)}
  else if(m.t=="r"||m.t=="end"){
    clearInterval(G.iv);G.on=true;
    const me=m.board.find(b=>b.id==G.id);if(me&&!me.ok&&G.q)G.miss.push({...G.q.w,s:G.q.type=="arrange"});
    if(me&&G.q&&window.xRec)xRec(G.q.w,!!me.ok,"game");
    if(m.t=="end"){G.ended=true;fin(m)}else res(m);
  }
}

function submit(a){
  if(!G||G.sent)return;
  G.sent=true;clearInterval(G.iv);
  send({t:"a",id:G.id,i:G.q.i,...a});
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
  {const me0=m.board.find(b=>b.id==G.id);if(me0&&window.xScore)xScore(me0.score)}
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
    const name=(displayName()||prompt("Your nickname","Host")||"Host").slice(0,14);
    connect(String(100000+Math.floor(Math.random()*900000)),name,true,{kind:"match",sec:Math.max(30,Math.min(300,+$("#mxsec").value||90)),hp:$("#hp").checked,ws});
  };
}
window.mpMatchHost=mxHostSetup;

function mxHostStart(){
  if(!G||!G.host||!G.s||G.s.kind!="match")return;
  const s=G.s,rid=Math.random().toString(36).slice(2,8);
  const words=shuf(s.ws).slice(0,120).map(w=>({h:w.h,p:w.p,m:w.m,mt:w.mt||null,l:w.l||""}));
  G.mxmsg={t:"mx",rid,sec:s.sec,words};G.mxlive=false;
  send({t:"pre",wait:4});
  setTimeout(()=>{if(G&&G.mxmsg&&G.mxmsg.rid===rid){G.mxt0=Date.now();G.mxlive=true;send(G.mxmsg)}},4000);
}
function mxStart(m){
  if(!G||G.mxrid===m.rid)return;
  G.mxrid=m.rid;G.on=true;G.ms={};clearInterval(G.cdi);clearInterval(G.iv);clearTimeout(G.mxd);
  if(G.spec){mxMon(m.sec);return}
  const ok=window.mxRun&&mxRun(m.words,{sec:m.sec,mode:"game",versus:true,
    onChange:(n,x)=>mxSend(n,x,false),
    onEnd:r=>{mxSend(r.matches,r.miss,true);mxResult(r)},
    onQuit:()=>leave()});
  if(!ok){leave();alert(t("Choose decks with at least {0} words.",6))}
}
function mxSend(n,x,fin){
  if(!G||!G.mxrid)return;
  const now=Date.now();
  if(!fin&&now-(G.mxl||0)<350){clearTimeout(G.mxd);G.mxd=setTimeout(()=>mxSend(n,x,false),350);return}
  clearTimeout(G.mxd);G.mxl=now;
  send({t:"ms",rid:G.mxrid,id:G.id,name:G.name,av:window.myAvatar?myAvatar():"",n,x,fin:!!fin});
}
function mxScore(m){
  if(!G||m.rid!==G.mxrid||!G.ms)return;
  const o=G.ms[m.id];if(o&&o.fin&&!m.fin)return;
  G.ms[m.id]=m;mxRefresh();
}
function mxRank(){
  return players().map(p=>{const s=G.ms&&G.ms[p.id];return{id:p.id,name:p.name,av:p.av,score:s?s.n:0,x:s?s.x:0,fin:!!(s&&s.fin),me:p.id==G.id}})
    .sort((a,b)=>b.score-a.score||a.x-b.x);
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
    const w=$("#mxw");if(w)w.textContent=rk.length&&rk.every(r=>r.fin)?"":t("Waiting for the other players.");
  }
}
function mxResult(r){
  clearInterval(G.iv);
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
})();
