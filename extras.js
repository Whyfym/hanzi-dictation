(()=>{
const day=(o=0)=>{const d=new Date(Date.now()+o*864e5);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const ld=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const ic=(a,b)=>typeof zi=="function"?zi(a,b):"";
const DAILY=()=>({date:"",n:0,goal:10,streak:0,last:""});
let prog={},daily=DAILY(),mute=false,ts=0,pt,modes={},md={},lastAct=0;
window.xReload=()=>{clearTimeout(pt);prog=ld(K("zw-prog"),{});daily=ld(K("zw-daily"),DAILY());mute=ld(K("zw-mute"),false);ts=+ld(K("zw-ts"),0);modes=ld(K("zw-modes"),{});md=ld(K("zw-moded"),{});lastAct=+ld(K("zw-lastact"),0);shareSel=new Set();window._prof=0};
const sv=()=>{try{localStorage.setItem(K("zw-prog"),JSON.stringify(prog));localStorage.setItem(K("zw-daily"),JSON.stringify(daily));localStorage.setItem(K("zw-mute"),JSON.stringify(mute));localStorage.setItem(K("zw-modes"),JSON.stringify(modes));localStorage.setItem(K("zw-moded"),JSON.stringify(md));localStorage.setItem(K("zw-lastact"),String(lastAct));localStorage.setItem(K("zw-ts"),String(ts))}catch(e){}};
const st=document.createElement("style");
st.textContent=`.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0;text-align:center}.stats b{display:block;font:600 1.5rem var(--hz);font-variant-numeric:tabular-nums}.stats span{font-size:13px;color:var(--mut)}.c-today .stats>div:first-child b,.pfhead+.stats>div:first-child b,#ntcal .stats>div:first-child b{color:var(--red)}.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:var(--ink);color:var(--bg);padding:12px 20px;border-radius:12px;font-weight:600;animation:tin .3s;z-index:9}@keyframes tin{from{opacity:0;margin-bottom:-12px}}.qr{width:176px;margin:12px auto;background:#fff;padding:8px;border-radius:12px}.qr svg{width:100%;height:auto;display:block}`;
document.head.append(st);

const st2=document.createElement("style");
st2.textContent=`.s4{grid-template-columns:repeat(4,1fr)}.s4 b{font-size:1.35rem}
.flame.sm{vertical-align:middle;margin-right:4px}
.fire{position:fixed;inset:0;display:grid;place-items:center;background:rgba(0,0,0,.4);z-index:20;animation:fin .2s ease-out}
.fire-in{background:var(--card);color:var(--ink);border:1px solid var(--line);padding:32px 40px;border-radius:16px;text-align:center;animation:rise .25s var(--ease)}
.fire-seal{display:grid;place-items:center;width:72px;height:72px;margin:0 auto 16px;border-radius:12px;background:var(--red);color:var(--onacc)}
.fire-n{font:600 1.5rem var(--hz)}.fire-s{color:var(--mut);margin-top:4px}
@keyframes fin{from{opacity:0}}`;
document.head.append(st2);
let ac;
const beep=(f,d,o=0)=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const s=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+o;s.frequency.value=f;g.gain.setValueAtTime(.12,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);s.connect(g);g.connect(ac.destination);s.start(n);s.stop(n+d)}catch(e){}};
window.xSnd=ok=>{if(mute)return;ok?(beep(660,.12),beep(880,.18,.1)):beep(170,.3)};
const toast=m=>{const e=document.createElement("div");e.className="toast";e.textContent=m;document.body.append(e);setTimeout(()=>e.remove(),2600)};

const push=()=>{
  if(typeof user=="undefined"||!user||!SB)return;
  clearTimeout(pt);
  pt=setTimeout(async()=>{try{await SB.from("user_data").upsert({user_id:user.id,data:{deck,sents,sel:[...sel],prog,daily,arch,set:SET,modes,md,lastAct},updated_at:new Date(ts).toISOString()})}catch(e){}},1500);
};
window.xChanged=()=>{ts=Date.now();sv();push();clsSoon()};
window.xPull=async()=>{
  if(!user||!SB)return;
  applyIdentity();const uid=user.id;
  try{
    const{data}=await SB.from("user_data").select("data,updated_at").eq("user_id",uid).maybeSingle();
    if(!user||user.id!==uid)return;
    if(data&&Date.parse(data.updated_at)>ts+1000){
      const d=data.data||{};deck=d.deck||[];sents=d.sents||[];arch=d.arch||{deck:[],sents:[]};
      if(d.set){SET=Object.assign({size:"m",qpy:true,fpy:false,auto:false,speed:"normal"},d.set);try{localStorage.setItem(K("zw-set"),JSON.stringify(SET))}catch(x){}applySet()}
      sel=new Set(d.sel||[]);prog=d.prog||{};modes=d.modes||{};md=d.md||{};lastAct=d.lastAct||0;daily=d.daily||DAILY();ts=Date.parse(data.updated_at);sv();
      try{localStorage.setItem(K("hz-deck"),JSON.stringify({deck,sents,arch,sel:[...sel]}))}catch(x){}
      if(app.querySelector(".view"))home();
    }else if((deck.length||sents.length)&&(!data||ts>Date.parse(data.updated_at)+1000)){if(!ts)ts=Date.now();push()}
    else if(!data)adoptGuest();
  }catch(x){}
};
function adoptGuest(){
  try{
    const flag=K("zw-adopt");if(localStorage.getItem(flag))return;
    const g=JSON.parse(localStorage.getItem("guest:hz-deck")||"null"),a=g&&g.arch||{};
    if(!g||!((g.deck||[]).length||(g.sents||[]).length||(a.deck||[]).length||(a.sents||[]).length))return;
    localStorage.setItem(flag,"1");
    if(!confirm(t("Copy the words and progress from this device (guest) into your new account?")))return;
    const rd=(k,d)=>{try{const v=JSON.parse(localStorage.getItem("guest:"+k));return v==null?d:v}catch(x){return d}};
    deck=g.deck||[];sents=g.sents||[];arch=g.arch||{deck:[],sents:[]};sel=new Set(g.sel||[]);
    prog=rd("zw-prog",{});daily=rd("zw-daily",DAILY());modes=rd("zw-modes",{});
    try{localStorage.setItem(K("hz-deck"),JSON.stringify({deck,sents,arch,sel:[...sel]}))}catch(x){}
    ts=Date.now();sv();push();if(app.querySelector(".view"))home();
  }catch(x){}
}

window.xRec=(w,ok,mode)=>{
  xSnd(ok);
  const k=w.h,p=prog[k]||{b:0,d:0,r:0,x:0},now=Date.now();lastAct=now;if(mode)modes[mode]=(modes[mode]||0)+1;
  if(mode&&w.l){const dm=md[w.l]||(md[w.l]={}),cc=dm[mode]||(dm[mode]=[0,0]);cc[0]++;if(ok)cc[1]++}
  if(ok){if(!p.r){p.f=now;logWord(k,now)}p.b=Math.min(5,p.b+1);p.d=now+[0,1,2,4,8,16][p.b]*864e5;p.r++}else{p.b=0;p.d=now;p.x++}
  prog[k]=p;
  const td=day();if(daily.date!==td){daily.date=td;daily.n=0}
  if(daily.last!==td){daily.streak=(daily.last===day(-1)?daily.streak:0)+1;daily.last=td;setTimeout(()=>fire(daily.streak),700)}
  daily.n++;if(daily.n===daily.goal){toast(t("Daily goal reached!"));setTimeout(()=>xSnd(true),400)}
  xChanged();
};
window.xPick=(pool,n)=>{
  const now=Date.now(),wt=w=>{const p=prog[w.h];return !p?2:p.d<=now?3+(5-p.b):.3};
  return shuf(pool.map(w=>({w,k:Math.random()*wt(w)})).sort((a,b)=>b.k-a.k).slice(0,n).map(x=>x.w));
};
const due=()=>{const now=Date.now(),seen=new Set();return allWords().filter(w=>{if(seen.has(w.h))return false;const p=prog[w.h];if(p&&p.d<=now){seen.add(w.h);return true}return false})};
const newCounts=()=>{
  const d=new Date();d.setHours(0,0,0,0);const a0=d.getTime(),w=new Date(d);w.setDate(w.getDate()-((w.getDay()+6)%7));
  const w0=weekStart(),m0=new Date(d.getFullYear(),d.getMonth(),1).getTime();let all=0,dy=0,wk=0,mo=0;
  Object.values(prog).forEach(p=>{if(p.r>0)all++;if(p.f){if(p.f>=a0)dy++;if(p.f>=w0)wk++;if(p.f>=m0)mo++}});
  return{today:dy,week:wk,month:mo,all};
};
function fire(n){
  const o=document.createElement("div");o.className="fire";
  o.innerHTML=`<div class="fire-in"><div class="fire-seal">${ic("flame",36)}</div><div class="fire-n">${t("{0}-day streak!",n)}</div><div class="fire-s">${t("Keep it burning!")}</div></div>`;
  o.onclick=()=>o.remove();document.body.append(o);setTimeout(()=>o.remove(),3200);
}

window.xToday=()=>{
  const td=day(),n=daily.date===td?daily.n:0,g=daily.goal,du=due().length,sk=daily.last===td||daily.last===day(-1)?daily.streak:0;
  return `<section class="card c-today"><h2>${t("Today")}</h2>
  <div class="stats s4"><div><b>${sk?`<span class="flame sm">${ic("flame",16)}</span>`:""}${sk}</b><span>${t("Day streak")}</span></div><div><b>${newCounts().today}</b><span>${t("New words today")}</span></div><div><b>${n}/${g}</b><span>${t("Daily goal")}</span></div><div><b>${du}</b><span>${t("Due for review")}</span></div></div>
  <div class="prog"><i style="width:${Math.min(100,n/g*100)}%"></i></div>
  <div class="row"><button id="xr" ${du?"":"disabled"}>${t("Review due words")}</button>
  <label class="hint">${t("Goal")} <input type="number" id="xg" min="1" max="200" value="${g}" style="width:64px"></label>
  <label class="hint"><input type="checkbox" id="xm" ${mute?"":"checked"}> ${t("Sound")}</label></div></section>`;
};
let shareSel=new Set();
window.xShare=()=>`<section class="card c-share"><h2>${t("Share")}</h2><p class="hint" style="margin:0">${t("Choose decks")}</p><div class="dlist">${deckList("all",shareSel,"data-sh")}</div>
  <div class="row"><button class="ghost sm" id="shall">${t("Select all")}</button><button class="ghost sm" id="shnone">${t("Clear")}</button><button id="xs">${t("Share selected lessons")}</button></div>
  <div class="row"><input id="xi" maxlength="6" placeholder="${t("Share code")}" style="width:150px;text-transform:uppercase"><button class="ghost" id="xo">${t("Import")}</button></div><div id="xsm" class="hint" role="status"></div></section>`;
window.xStreak=()=>{const td=day();if(daily.last===td||daily.last!==day(-1)||!daily.streak)return "";return `<section class="card nudge"><span class="flame">${ic("flame",24)}</span><div>${t("Keep your {0}-day streak alive: study today!",daily.streak)}</div><button id="xgo">${t("Learn")}</button></section>`};
window.xMast=w=>{const p=prog[w.h];return !!p&&p.b>=3};
window.xExport=()=>({prog,daily,modes,studyByDeck:md,lastActive:lastAct});
window.xProfile=async()=>{if(typeof user=="undefined"||!user||!SB)return;try{await SB.from("profiles").upsert({user_id:user.id,name:(uname()||displayName()||"?").slice(0,30),avatar_v:(user.user_metadata&&user.user_metadata.avatar_v)||0})}catch(x){}};
function review(){
  const q=xPick(due(),due().length);if(!q.length)return;
  CUR={ds:[t("Review due words")]};
  app.innerHTML=`<section class="card q"><h2>${t("How do you want to review?")}</h2><p class="hint">${t("{0} available",q.length)}</p><div class="row"><button id="rw">${t("Write on screen")}</button><button id="rq">${t("Meaning quiz")}</button></div><div class="row"><button class="ghost" id="rb">${t("Back")}</button></div></section>`;
  $("#rw").onclick=()=>run("write",q);$("#rq").onclick=()=>run("quiz",q);$("#rb").onclick=home;
}
window.xBoard=()=>`<section class="card c-board"><h2>${t("Weekly leaderboard")}</h2><p class="hint" style="margin:0">${t("New words learned this week")}</p><p class="hint" id="lbr" style="margin:4px 0 0"></p><div id="lb"></div><div id="lbm" class="hint"></div></section>`;
window.xBind=()=>{
  backfill();
  if(user&&!window._prof){window._prof=1;xProfile()}
  const g=$("#xg");
  if(g){
    g.onchange=()=>{daily.goal=Math.max(1,+g.value||10);xChanged();home()};
    $("#xm").onchange=ev=>{mute=!ev.target.checked;sv()};
    $("#xr").onclick=review;
  }
  if($("#xgo"))$("#xgo").onclick=()=>{TAB="learn";window.scrollTo(0,0);home()};
  if($("#xs")){
    app.querySelectorAll("[data-sh]").forEach(c=>c.onchange=()=>{c.checked?shareSel.add(c.dataset.sh):shareSel.delete(c.dataset.sh)});
    $("#shall").onclick=()=>app.querySelectorAll("[data-sh]").forEach(c=>{c.checked=true;shareSel.add(c.dataset.sh)});
    $("#shnone").onclick=()=>app.querySelectorAll("[data-sh]").forEach(c=>{c.checked=false;shareSel.delete(c.dataset.sh)});
    $("#xs").onclick=share;$("#xo").onclick=imp;
  }
  if($("#lb"))lb();
};

async function share(){
  const m=$("#xsm"),ns=new Set([...app.querySelectorAll("[data-sh]:checked")].map(c=>c.dataset.sh));
  if(!SB)return;
  if(!ns.size){m.textContent=t("Select at least one deck.");return}
  const pick=a=>dedupe(a.filter(w=>ns.has(w.l))),ws=pick(allWords()),ss=pick(allSents());
  const code=Array.from({length:6},()=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.random()*32|0]).join("");
  const{error}=await SB.from("shared_decks").insert({code,data:{deck:ws,sents:ss}});
  m.textContent=error?error.message:t("Your share code: {0}",code);
}
async function imp(){
  const m=$("#xsm"),c=$("#xi").value.trim().toUpperCase();
  if(!SB||c.length!=6)return;
  const{data}=await SB.from("shared_decks").select("data").eq("code",c).maybeSingle();
  if(!data){m.textContent=t("Code not found.");return}
  const d=data.data||{},okw=w=>w&&typeof w.h=="string"&&typeof w.p=="string"&&typeof w.m=="string"&&typeof w.l=="string";
  const A=(a,b)=>{const k=new Set(a.map(w=>w.h+"|"+w.l));b.filter(okw).forEach(w=>{if(!k.has(w.h+"|"+w.l)){a.push(w);sel.add(w.l)}});return a};
  deck=A(deck,(d.deck||[]).filter(w=>CJK.test(w.h)));
  sents=A(sents,(d.sents||[]).filter(w=>Array.isArray(w.t)&&w.t.every(x=>typeof x=="string")));
  save();home();
}
const rowOf=(k,ts)=>({user_id:user.id,word_key:String(k).slice(0,60),name:(displayName()||"?").slice(0,30),learned_at:new Date(ts).toISOString()});
const logOpt={onConflict:"user_id,word_key",ignoreDuplicates:true};
async function logWord(k,ts){
  if(typeof user=="undefined"||!user||!SB)return;
  try{const{error}=await SB.from("learn_log").upsert(rowOf(k,ts),logOpt);if(error)console.warn("learn_log:",error.message)}catch(x){console.warn("learn_log:",x)}
}
async function backfill(){
  if(typeof user=="undefined"||!user||!SB)return;
  let flag="zw-bf-"+user.id;
  try{if(localStorage.getItem(flag))return}catch(x){}
  const rows=Object.entries(prog).filter(([k,p])=>p.f>0).map(([k,p])=>rowOf(k,p.f));
  if(!rows.length)return;
  try{
    for(let i=0;i<rows.length;i+=200){const{error}=await SB.from("learn_log").upsert(rows.slice(i,i+200),logOpt);if(error){console.warn("learn_log backfill:",error.message);return}}
    localStorage.setItem(flag,"1");
  }catch(x){}
}
async function lb(){
  const o=$("#lb"),m=$("#lbm");if(!o)return;
  const rr=$("#lbr");if(rr){const ms=weekStart()+7*864e5-Date.now(),dd=Math.floor(ms/864e5),hh=Math.floor(ms%864e5/36e5);rr.textContent=t("Resets every Sunday at midnight (00:00, WIB). Time left: {0}",dd+"d "+hh+"h")}
  if(!user){m.textContent=t("Sign in to join the leaderboard.");return}
  await backfill();
  const d=new Date(weekStart());
  try{
    const{data,error}=await SB.rpc("weekly_words",{since:d.toISOString()});
    if(error){m.textContent=error.message;return}
    const top=(data||[]).slice(0,10).map(r=>({name:r.name,score:Number(r.words),me:r.user_id===user.id,av:avUrl(r.user_id,r.avatar_v)}));
    o.innerHTML=top.length?xPodium(top):"";
    if(!top.length)m.textContent=t("No words learned yet this week.");
  }catch(x){}
}
const st3=document.createElement("style");
st3.textContent=`.podwrap{position:relative;overflow:hidden;padding-top:4px}
.podium{display:flex;align-items:flex-end;justify-content:center;gap:12px;min-height:250px;margin:12px 0 16px}
.pcol{flex:1;max-width:118px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-width:0}
.r1{--dl:.4s}.r2{--dl:.2s}.r3{--dl:0s}
.pname{font-weight:600;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center;opacity:0;animation:fup .3s ease-out forwards;animation-delay:calc(var(--dl) + .3s)}
.pscore{font:600 1.15rem var(--hz);margin:2px 0 8px;font-variant-numeric:tabular-nums;opacity:0;animation:fup .3s ease-out forwards;animation-delay:calc(var(--dl) + .35s)}
.crown{display:block;line-height:1;color:var(--red)}
.pbar{width:100%;height:var(--h);border-radius:12px 12px 4px 4px;display:flex;justify-content:center;padding-top:8px;font:600 1.5rem var(--hz);transform-origin:bottom;animation:rise2 .5s var(--ease) var(--dl) both}
.r1 .pbar{background:var(--red);color:var(--onacc)}.r2 .pbar{background:var(--line);color:var(--ink)}.r3 .pbar{background:var(--soft);color:var(--ink)}
.me .pbar{outline:2px solid var(--ink);outline-offset:2px}.me .pname{color:var(--red)}
.bars{display:grid;gap:8px}.prow{display:grid;grid-template-columns:28px minmax(60px,1fr) minmax(60px,1.4fr) auto;gap:12px;align-items:center;opacity:0;animation:fup .3s ease-out forwards;animation-delay:calc(var(--base,.1s) + var(--i)*.08s)}
.podwrap .prow{--base:.8s}.prow .rk{font-weight:600;color:var(--mut);text-align:center}.prow .pn{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:500}.prow b{font-variant-numeric:tabular-nums}
.pb2{height:8px;background:var(--soft);border-radius:4px;overflow:hidden}.pb2 i{display:block;height:100%;width:var(--w);border-radius:4px;background:var(--red);transform-origin:left;animation:grow .5s var(--ease) both;animation-delay:calc(var(--base,.1s) + var(--i)*.08s + .1s)}
.prow.me .pn{color:var(--red)}
.cd{display:flex;flex-direction:column;align-items:center;gap:2px;margin-top:16px}.cd b{font:600 3.4rem/1.1 var(--hz);color:var(--red);min-height:1.1em;font-variant-numeric:tabular-nums}.cd b.big{font-size:6rem}.cd b.tick{animation:tick .6s var(--ease)}
@keyframes rise2{from{transform:scaleY(0)}}@keyframes fup{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes grow{from{transform:scaleX(0)}}@keyframes tick{from{transform:scale(1.2);opacity:.4}}
@media(prefers-reduced-motion:reduce){.pbar,.pb2 i,.pname,.pscore,.prow{animation:none!important;opacity:1}}`;
document.head.append(st3);
window.xBars=(items,start=1,top)=>{
  top=top||Math.max(1,...items.map(x=>x.score));
  return `<div class="bars">${items.map((x,i)=>`<div class="prow${x.me?" me":""}" style="--i:${i}"><span class="rk">${start+i}</span><span class="pn">${avHTML(x.av,x.name,"sm")}${esc(x.name)}</span><div class="pb2"><i style="--w:${Math.max(4,x.score/top*100)}%"></i></div><b>${x.score}</b></div>`).join("")}</div>`;
};
window.xPodium=(items,conf)=>{
  if(!items.length)return "";
  const H=[150,115,85],order=[1,0,2].filter(i=>items[i]),top=Math.max(1,items[0].score);
  const col=i=>{const x=items[i];return `<div class="pcol r${i+1}${x.me?" me":""}"><div class="pav">${i==0?`<span class="crown">${ic("crown",20)}</span>`:""}${avHTML(x.av,x.name,"big")}</div><div class="pname">${esc(x.name)}</div><div class="pscore">${x.score}</div><div class="pbar" style="--h:${H[i]}px"><span>${i+1}</span></div></div>`};
  return `<div class="podwrap"><div class="podium">${order.map(col).join("")}</div>${items.length>3?xBars(items.slice(3),4,top):""}</div>`;
};
let cst;const clsSoon=()=>{clearTimeout(cst);cst=setTimeout(()=>{if(window.classSync)classSync()},5000)};
window.xProgStats=ws=>{const seen=new Set();let l=0,m=0;ws.forEach(w=>{if(seen.has(w.h))return;seen.add(w.h);const p=prog[w.h];if(p&&p.r>0)l++;if(p&&p.b>=3)m++});return{total:seen.size,learned:l,mastered:m}};
window.xSummary=()=>{const v=Object.values(prog),r=v.reduce((a,p)=>a+p.r,0),x=v.reduce((a,p)=>a+p.x,0),td=day();return{answers:r+x,correct:r,streak:daily.last===td||daily.last===day(-1)?daily.streak:0,newWeek:newCounts().week,modes:{...modes}}};
window.classSync=async()=>{
  if(typeof user=="undefined"||!user||!SB||!window.clsData)return;
  const cs=clsData();if(!cs.length)return;
  if(!lastAct&&!daily.last&&!Object.keys(prog).length)return;
  const sm=xSummary(),at=new Date(lastAct||(daily.last?Date.parse(daily.last+"T12:00:00"):Date.now())).toISOString(),rows=[];
  /* every row carries every column: a bulk upsert with different keys per row is rejected (NOT NULL) */
  const row=(cid,deckName,o)=>Object.assign({class_id:cid,student_id:user.id,deck:deckName,total:0,learned:0,mastered:0,answers:0,correct:0,streak:0,new_week:0,modes:{},updated_at:at},o);
  cs.forEach(c=>{
    rows.push(row(c.class_id,"",{answers:sm.answers,correct:sm.correct,streak:sm.streak,new_week:sm.newWeek,modes:sm.modes}));
    c.decks.forEach(r=>{const s=xProgStats(r.words||[]);rows.push(row(c.class_id,r.deck,{total:s.total,learned:s.learned,mastered:s.mastered,modes:md[r.deck]||{}}))});
  });
  try{const{error}=await SB.from("class_progress").upsert(rows);if(error)console.warn("class_progress:",error.message)}catch(x){console.warn("class_progress:",x)}
};
window.xScore=async p=>{if(!user||!SB||!p)return;try{await SB.from("scores").insert({name:displayName()||"?",points:p})}catch(e){}};
window.xStats=()=>{const v=Object.values(prog),r=v.reduce((a,p)=>a+p.r,0),x=v.reduce((a,p)=>a+p.x,0),td=day();return{streak:daily.last===td||daily.last===day(-1)?daily.streak:0,goal:daily.goal,today:daily.date===td?daily.n:0,nw:newCounts(),mastered:v.filter(p=>p.b>=5).length,acc:r+x?Math.round(r/(r+x)*100):0,total:r+x,due:due().length}};
window.xWeek=async()=>{if(!user||!SB)return 0;const d=new Date(weekStart());try{const{data}=await SB.from("scores").select("points").eq("user_id",user.id).gte("created_at",d.toISOString());return(data||[]).reduce((a,r)=>a+r.points,0)}catch(e){return 0}};
})();
