(()=>{
const CL={classes:[],owned:[],isT:false,decks:{},last:0,panel:null,uid:null};
let busy=false,CID=null;
const FB={r:{},msg:"",anon:false,ok:false};
const RATES=[["teacher","r_teacher","Laoshi / teacher"],["material","r_material","Explanation of the material"],["method","r_method","Teaching method"],["course","r_course","The course"]];
const st=document.createElement("style");
st.textContent=`.cls .clshead{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap}.cls h2{margin:0}
.role{display:inline-block;font-size:11px;font-weight:800;border-radius:6px;padding:2px 8px;margin-left:8px;background:var(--soft);color:var(--mut);vertical-align:middle}.role.t{background:color-mix(in srgb,var(--red) 18%,transparent);color:var(--red)}
.cbar{height:7px;background:var(--soft);border-radius:4px;overflow:hidden;position:relative}.cbar i{position:absolute;left:0;top:0;bottom:0;border-radius:4px}.cbar .l{background:color-mix(in srgb,var(--red) 38%,transparent)}.cbar .m{background:linear-gradient(90deg,var(--red),var(--acc2))}
.code2{font:800 2.3rem var(--hz);letter-spacing:.2em;color:var(--red);margin:4px 0}
.stu{padding:12px 0;border-bottom:1px solid var(--soft)}.stu:last-child{border-bottom:0}.stu .sh{display:flex;gap:10px;align-items:center}.stu .sn{flex:1;min-width:0;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.stu summary{list-style:none;cursor:pointer}.stu summary::-webkit-details-marker{display:none}.stu summary .sh:after{content:"▾";color:var(--mut)}.stu[open] summary .sh:after{content:"▴"}.sdb{padding:6px 0 2px}.sdb h4{margin:12px 0 4px;font-size:.9rem}
.stu .ss{display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;color:var(--mut);margin:6px 0}.drw{margin:6px 0}.drw .dt{display:flex;justify-content:space-between;font-size:12.5px;gap:8px;margin-bottom:3px}
.dsec{margin:10px 0 4px;padding:8px 10px;border:1px solid var(--soft);border-radius:12px}.dsec .mm{margin-top:6px}
.mrow{display:grid;grid-template-columns:110px 1fr auto;gap:8px;align-items:center;font-size:12.5px;margin:4px 0}
@media(min-width:900px){.v-class{grid-template-columns:1fr 1fr;align-items:start}.v-class>.wide{grid-column:1/-1}}
.stars{display:flex;gap:2px}.stars button{background:transparent;border:0;box-shadow:none;color:var(--line);font-size:28px;line-height:1;padding:2px 4px;min-height:40px;min-width:36px}.stars button.on{color:var(--acc2)}
.rrow{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0}.rrow>span{font-weight:700;font-size:14px}
.favg{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;text-align:center;margin:10px 0}.favg b{display:block;font:800 1.5rem var(--hz);color:var(--red)}.favg span{font-size:12px;color:var(--mut)}
.fbi{padding:12px 0;border-bottom:1px solid var(--soft)}.fbi:last-child{border-bottom:0}.fbi .fh{display:flex;justify-content:space-between;gap:8px;font-weight:700}.fbi .fm{white-space:pre-wrap;margin:6px 0 0;overflow-wrap:anywhere}
.fbi .fr{display:flex;align-items:center;gap:4px}.fbdel{background:transparent;color:var(--mut);border:0;box-shadow:none;min-height:0;padding:2px 8px;font-size:15px;line-height:1.2}.fbdel:hover{color:var(--bad)}`;
document.head.append(st);

const ok=()=>typeof user!="undefined"&&user&&SB;
const ago=ts=>{if(!ts)return t("Never");const m=Math.floor((Date.now()-new Date(ts))/6e4);return m<1?t("just now"):m<60?t("{0} min ago",m):m<1440?t("{0} h ago",Math.floor(m/60)):t("{0} d ago",Math.floor(m/1440))};
const key=w=>w.h+"|"+w.l;
const strip=w=>({h:w.h,p:w.p,m:w.m,l:w.l,...(w.t?{t:w.t}:{})});
const owns=id=>CL.owned.some(c=>c.id===id);
const pct=(a,b)=>b?Math.round(a/b*100):0;

function reconcile(){
  let changed=false;
  const cids=new Set(CL.classes.map(c=>c.class_id));
  let nd=deck.filter(w=>!w.c||cids.has(w.c)),ns=sents.filter(w=>!w.c||cids.has(w.c));
  CL.classes.forEach(c=>{
    const rows=CL.decks[c.class_id]||[],want=[],wantS=[];
    rows.forEach(r=>{(r.words||[]).forEach(w=>want.push({...w,l:r.deck,c:c.class_id}));(r.sents||[]).forEach(w=>wantS.push({...w,l:r.deck,c:c.class_id}))});
    nd=nd.filter(w=>w.c!==c.class_id);ns=ns.filter(w=>w.c!==c.class_id);
    const own=new Set([...nd,...ns].map(key));
    nd=[...nd,...dedupe(want).filter(w=>!own.has(key(w)))];ns=[...ns,...dedupe(wantS).filter(w=>!own.has(key(w)))];
    const bd=arch.deck.length,bs=arch.sents.length;
    arch.deck=arch.deck.filter(w=>w.c!==c.class_id);arch.sents=arch.sents.filter(w=>w.c!==c.class_id);
    if(arch.deck.length!==bd||arch.sents.length!==bs)changed=true;
  });
  if(JSON.stringify(nd)!==JSON.stringify(deck)||JSON.stringify(ns)!==JSON.stringify(sents)){deck=nd;sents=ns;changed=true}
  if(changed){window.xQuiet?xQuiet(save):save()}
  return changed;
}
async function load(force){
  if(!ok())return false;
  while(busy){if(!force)return false;await busy} /* muat ulang paksa menunggu giliran, tidak dilewati */
  if(CL.uid!==user.id)Object.assign(CL,{classes:[],owned:[],isT:false,decks:{},last:0,panel:null,uid:user.id});
  if(!force&&Date.now()-CL.last<60000)return false;
  let done;busy=new Promise(r=>done=r);const sig=()=>JSON.stringify([CL.owned,CL.classes,CL.decks,CL.isT]),before=sig();let changed=false;
  try{
    const[a,b,c]=await Promise.all([SB.rpc("my_classes"),SB.from("classrooms").select("id,name,code,created_at").eq("teacher_id",user.id).order("created_at"),SB.from("teachers").select("user_id").eq("user_id",user.id).maybeSingle()]);
    if(a.error||b.error)throw(a.error||b.error);
    CL.classes=a.data||[];CL.owned=b.data||[];CL.isT=!!(c&&c.data)||CL.owned.length>0;CL.decks={};
    const ids=[...CL.classes.map(x=>x.class_id),...CL.owned.map(x=>x.id)];
    if(ids.length){const{data,error}=await SB.from("class_decks").select("class_id,deck,words,sents").in("class_id",ids);if(error)throw error;
      (data||[]).forEach(d=>{(CL.decks[d.class_id]=CL.decks[d.class_id]||[]).push(d)});Object.values(CL.decks).forEach(x=>x.sort((p,q)=>p.deck.localeCompare(q.deck)))}
    CL.last=Date.now();
    changed=reconcile()||sig()!==before;
  }catch(x){console.warn("classroom:",x&&x.message||x)}
  busy=false;done();return changed;
}

const badge=tc=>`<span class="role${tc?" t":""}">${LANG=="zh"?(tc?"老师":"学生"):t(tc?"Teacher":"Student")+" "+(tc?"老师":"学生")}</span>`;
const card=(id,name,tc,sub)=>`<section class="card cls"><div class="clshead"><div><h2 style="display:inline">${esc(name)}</h2>${badge(tc)}<p class="hint" style="margin:4px 0 0">${sub}</p></div><button data-cls="${id}">${t("Open")}</button></div></section>`;
const rows=()=>CL.owned.map(c=>card(c.id,c.name,true,t("{0} decks",(CL.decks[c.id]||[]).length))).join("")+CL.classes.map(c=>card(c.class_id,c.name,false,`${t("Teacher")}: ${esc(c.teacher_name)} · ${t("{0} decks",(CL.decks[c.class_id]||[]).length)}`)).join("");
window.clsHome=()=>ok()?rows():"";
window.clsLearn=()=>{
  if(typeof user=="undefined"||!user)return `<section class="card cls"><h2>${t("Classroom")}</h2><p class="hint">${t("Sign in to use the classroom.")}</p></section>`;
  return `${rows()}<section class="card cls"><div class="clshead"><h2>${t("Classroom")}</h2><button class="ghost sm" data-guide="c">${t("How the classroom works")}</button></div><div class="row" style="margin-top:6px"><input id="jc" maxlength="6" placeholder="${t("Class code")}" style="width:150px;text-transform:uppercase"><button id="jb">${t("Join a class")}</button></div>${CL.isT?`<div class="row"><input id="ncn" maxlength="60" placeholder="${t("Class name")}" style="flex:1;min-width:150px"><button class="ghost" id="ncb">${t("Create class")}</button></div>`:`<div class="row"><input id="tp" type="password" placeholder="${t("Teacher password")}" style="width:190px" autocomplete="off"><button class="ghost" id="tb">${t("Become a laoshi")}</button></div>`}<div id="clm" class="hint" role="status" style="min-height:1.2em"></div></section>`;
};
// "words" di sini sengaja berisi kata + kalimat, supaya progres kalimat ikut dihitung oleh classSync (extras.js)
window.clsData=()=>CL.classes.map(c=>({class_id:c.class_id,decks:(CL.decks[c.class_id]||[]).map(r=>({...r,words:[...(r.words||[]),...(r.sents||[])]}))}));

async function join(){
  const m=$("#clm"),c=($("#jc").value||"").trim().toUpperCase();if(c.length!=6)return;
  const{error}=await SB.rpc("join_class",{p_code:c});
  if(error){m.textContent=/not found/i.test(error.message)?t("Class code not found."):error.message;return}
  await load(true);home();
}
async function becomeTeacher(){
  const m=$("#clm"),pw=$("#tp").value;
  const{error}=await SB.rpc("become_teacher",{pw});
  if(error){m.textContent=/wrong/i.test(error.message)?t("Wrong teacher password."):error.message;return}
  await load(true);if(CL.owned[0])openClass(CL.owned[0].id);else home();
}
async function createClass(){
  const m=$("#clm"),n=($("#ncn").value||"").trim();if(!n)return;
  const{error}=await SB.rpc("create_class",{p_name:n});
  if(error){m.textContent=error.message;return}
  await load(true);home();
}
function openClass(id){CID=id;TAB="class";FB.ok=false;window.scrollTo(0,0);CL.panel=null;home();loadPanel()}
async function loadPanel(){
  if(!CID||!ok())return;
  await load(true);
  if(owns(CID)){
    try{
      const[m,p,f]=await Promise.all([SB.from("class_members").select("student_id,joined_at").eq("class_id",CID),SB.from("class_progress").select("*").eq("class_id",CID),SB.from("class_feedback").select("*").eq("class_id",String(CID)).order("created_at",{ascending:false}).limit(100)]);
      const ids=(m.data||[]).map(x=>x.student_id),prof={};
      if(ids.length){const{data}=await SB.from("profiles").select("user_id,name,avatar_v").in("user_id",ids);(data||[]).forEach(r=>{prof[r.user_id]=r})}
      CL.panel={members:m.data||[],progress:p.data||[],prof,fb:f.data||[]};
    }catch(x){console.warn("classroom:",x&&x.message||x)}
  }
  if(TAB=="class")home();
}

let dq="",df="";
(()=>{const d=I18N.id,N={"Search decks":"Cari dek","All marks":"Semua tanda","Not yet":"Belum","Done":"Sudah","Repeat":"Ulangi","Done {0}/{1}":"Dikerjakan {0}/{1}","Score {0}%":"Nilai {0}%"};Object.keys(N).forEach(k=>{if(!(k in d))d[k]=N[k]})})();
const MARKS=["Not yet","Done","Repeat"],sentOnly=r=>!!r&&!(r.words||[]).length&&(r.sents||[]).length>0;
/* dek yang ada saat pertama kali dilihat tidak dianggap baru */
function seenList(cid){
  SET.seen=SET.seen||{};
  if(!SET.seen[cid]){SET.seen[cid]=(CL.decks[cid]||[]).map(r=>r.deck);window.xQuiet?xQuiet(saveSet):saveSet()}
  return SET.seen[cid];
}
function markSeen(cid,name){const l=seenList(cid);if(!l.includes(name)){l.push(name);saveSet()}}
function filterDecks(){app.querySelectorAll("[data-dk]").forEach(e=>e.style.display=e.dataset.dk.toLowerCase().includes(dq.toLowerCase())&&(df===""||e.dataset.mk===df)?"":"none")}
function bindDecks(cid){
  const q=$("#dkq"),f=$("#dkf");if(!q)return;
  q.oninput=()=>{dq=q.value.trim();filterDecks()};
  f.onchange=()=>{df=f.value;filterDecks()};
  app.querySelectorAll("[data-mark]").forEach(s=>s.onchange=()=>{const r=CL.decks[cid][+s.dataset.mark];(SET.mk=SET.mk||{})[cid+"|"+r.deck]=+s.value;s.closest("[data-dk]").dataset.mk=s.value;saveSet();filterDecks()});
  filterDecks();
}
const opts=v=>MARKS.map((m,i)=>`<option value="${i}"${i==v?" selected":""}>${t(m)}</option>`).join("");
function deckRows(cid,manage){
  const rs=CL.decks[cid]||[];
  if(!rs.length)return `<p class="hint">${t("No decks yet.")}</p>`;
  const head=manage?"":`<div class="row" style="margin:0 0 6px"><input id="dkq" type="search" placeholder="${t("Search decks")}" value="${esc(dq)}" style="flex:1;min-width:0"><select id="dkf"><option value="">${t("All marks")}</option>${opts(df===""?-1:+df)}</select></div>`;
  const seen=manage?null:seenList(cid);
  return head+rs.map((r,i)=>{
    const mk=(SET.mk||{})[cid+"|"+r.deck]||0;
    const ws=r.words||[],all=[...ws,...(r.sents||[])],s=window.xProgStats?xProgStats(all):{total:all.length,learned:0,mastered:0};
    return `<div class="stu" data-dk="${esc(r.deck)}" data-mk="${mk}"><div class="sh"><span class="sn">${esc(r.deck)}${seen&&!seen.includes(r.deck)?` <b style="background:var(--red);color:#fff;border-radius:6px;padding:1px 6px;font-size:.75rem">新 xīn</b>`:""}</span><span class="hint">${t("{0} words, {1} sentences",ws.length,(r.sents||[]).length)}</span></div>
    ${s.sent?`<div class="drw"><div class="dt"><span>${t("Done {0}/{1}",s.learned,s.total)}</span><span>${t("Score {0}%",pct(s.mastered,s.total))}</span></div>${bar(pct(s.learned,s.total),pct(s.mastered,s.total))}</div>`:`<div class="drw"><div class="dt"><span>${t("{0} of {1} learned",s.learned,s.total)}</span><span>${t("{0}% memorized",pct(s.mastered,s.total))}</span></div><div class="cbar"><i class="l" style="width:${pct(s.learned,s.total)}%"></i><i class="m" style="width:${pct(s.mastered,s.total)}%"></i></div></div>`}
    <div class="row"><button class="sm" data-study="${i}">${t("Study")}</button>${manage?"":`<select data-mark="${i}">${opts(mk)}</select>`}${manage?`<button class="ghost sm" data-rmd="${i}">${t("Remove")}</button>`:""}</div></div>`}).join("");
}
const bar=(l,m)=>`<div class="cbar"><i class="l" style="width:${l}%"></i><i class="m" style="width:${m}%"></i></div>`;
function mrows(md){
  const e=Object.entries(md||{}).map(([k,v])=>[k,Array.isArray(v)?v[0]:+v,Array.isArray(v)?v[1]:null]).filter(x=>x[1]>0);
  const tot=e.reduce((a,x)=>a+x[1],0);
  if(!tot)return `<p class="hint" style="margin:2px 0">-</p>`;
  return e.sort((a,b)=>b[1]-a[1]).map(([k,n,c2])=>`<div class="mrow"><span>${t(k=="game"?"Play":(MODE_LABEL[k]||k))}</span>${bar(pct(n,tot),pct(n,tot))}<b>${pct(n,tot)}%${c2==null?"":" · "+pct(c2,n)+"%"}</b></div>`).join("");
}
/* rincian per dek dibuka dengan ketukan, supaya daftar tidak panjang */
(()=>{const d=I18N.id,N={"Search decks":"Cari dek","Share of answers · accuracy":"Porsi jawaban · akurasi"};Object.keys(N).forEach(k=>{if(!(k in d))d[k]=N[k]});
const st=document.createElement("style");
st.textContent=`#app details.dsec>summary,#app details.dmet>summary{display:block;cursor:pointer;list-style:none;padding:0;margin:0}
#app details.dsec>summary::-webkit-details-marker,#app details.dmet>summary::-webkit-details-marker{display:none}
#app details.dsec>summary::after,#app details.dmet>summary::after{content:none}
.dsec .dh{display:flex;justify-content:space-between;align-items:center;gap:10px}
.dsec .dh b{min-width:0;overflow-wrap:anywhere}
.dsec .dh:after,.dmet>summary:before{content:"▸";color:var(--mut);transition:transform .15s}
.dmet>summary:before{display:inline-block;margin-right:6px}
.dsec[open] .dh:after,.dmet[open]>summary:before{transform:rotate(90deg)}
.dsec .dv{display:block;margin:2px 0 6px;color:var(--mut)}
.dcol{text-align:right;margin:8px 0 2px;font-size:11.5px}`;
document.head.append(st);
document.addEventListener("input",e=>{if(!e.target.matches("[data-dsq]"))return;const q=e.target.value.trim().toLowerCase();e.target.closest(".sdb").querySelectorAll(".dsec").forEach(s=>s.style.display=s.dataset.name.toLowerCase().includes(q)?"":"none")});
})();
const colHint=()=>`<p class="hint dcol">${t("Share of answers · accuracy")}</p>`;
function studentsHTML(){
  const P=CL.panel;
  if(!P)return `<p class="hint">${t("Loading")}</p>`;
  if(!P.members.length)return `<p class="hint">${t("No students yet.")}</p>`;
  return P.members.map(m=>{
    const pr=P.prof[m.student_id]||{},rp=P.progress.filter(x=>x.student_id===m.student_id),sum=rp.find(x=>x.deck==="")||{};
    const last=rp.reduce((a,x)=>!a||x.updated_at>a?x.updated_at:a,null),dk=rp.filter(x=>x.deck!=="").sort((a,b)=>a.deck.localeCompare(b.deck));
    const tl=dk.reduce((a,x)=>a+x.total,0),ln=dk.reduce((a,x)=>a+x.learned,0),ms=dk.reduce((a,x)=>a+x.mastered,0);
    return `<details class="stu"><summary><div class="sh">${avHTML(avUrl(m.student_id,pr.avatar_v),pr.name||"?","",m.student_id)}<span class="sn">${esc(pr.name||"?")}</span></div>
    ${rp.length?`<div class="ss"><span>${t("Last active")}: ${ago(last)}</span><span>🔥 ${sum.streak||0}</span><span>${t("This week")}: ${sum.new_week||0}</span><span>${t("Accuracy")}: ${pct(sum.correct||0,sum.answers||0)}%</span></div>`:`<div class="ss"><span>${t("No activity yet.")}</span></div>`}</summary>
    <div class="sdb"><div class="drw"><div class="dt"><b>${t("Class decks")}</b><span>${t("{0} of {1} learned",ln,tl)} · ${pct(ln,tl)}%</span></div>${bar(pct(ln,tl),pct(ms,tl))}</div>
    ${dk.length>3?`<input type="search" data-dsq placeholder="${t("Search decks")}" style="width:100%;box-sizing:border-box;margin:8px 0">`:""}
    ${dk.map(x=>`<details class="dsec" data-name="${esc(x.deck)}"><summary><div class="dh"><b>${esc(x.deck)}</b></div><span class="dv">${sentOnly((CL.decks[CID]||[]).find(r=>r.deck===x.deck))?t("Done {0}/{1}",x.learned,x.total)+" · "+t("Score {0}%",pct(x.mastered,x.total)):t("{0} of {1} learned",x.learned,x.total)+" · "+pct(x.mastered,x.total)+"% "+t("Mastered").toLowerCase()}</span>${bar(pct(x.learned,x.total),pct(x.mastered,x.total))}</summary>${colHint()}<div class="mm">${mrows(x.modes)}</div></details>`).join("")}
    <details class="dmet"><summary><b>${t("Study methods")}</b></summary>${colHint()}${mrows(sum.modes)}</details>
    <div class="row"><button class="ghost sm" data-rms="${m.student_id}">${t("Remove")}</button></div></div></details>`}).join("");
}
function alertCard(){
  const P=CL.panel;
  if(!P)return "";
  if(!P.members.length)return `<section class="card cls"><h2>${t("Send alert")}</h2><p class="hint">${t("No students yet.")}</p></section>`;
  return `<section class="card cls"><h2>${t("Send alert")}</h2><div class="dlist">${P.members.map(m=>`<label class="ls"><input type="checkbox" data-al="${m.student_id}" checked> ${esc((P.prof[m.student_id]||{}).name||"?")}</label>`).join("")}</div>
  <div class="row" style="margin-top:6px"><button class="ghost sm" id="alall">${t("Select all")}</button><button class="ghost sm" id="alno">${t("Clear")}</button></div>
  <input id="alt" maxlength="80" placeholder="${t("Title (optional)")}" style="width:100%;margin-top:10px"><textarea id="alb" rows="3" maxlength="500" placeholder="${t("Message")}"></textarea>
  <div class="row"><button id="als">${t("Send")}</button></div><div id="alm" class="hint" role="status" style="min-height:1.2em"></div></section>`;
}
function fbCard(){
  const P=CL.panel;if(!P)return "";
  const fb=P.fb||[];
  const avg=f=>{const v=fb.map(x=>x[f]).filter(Boolean);return v.length?(v.reduce((a,b)=>a+b,0)/v.length).toFixed(1):"-"};
  return `<section class="card cls"><div class="clshead"><h2>${t("Feedback and suggestions")}</h2><span class="hint">${fb.length}</span></div>
  ${fb.length?`<div class="favg">${RATES.map(([k,f,l])=>`<div><b>${avg(f)}</b><span>${t(l)}</span></div>`).join("")}</div>
  ${fb.map(x=>`<div class="fbi"><div class="fh"><span>${esc(x.student_name||t("Anonymous"))}</span><span class="fr hint">${ago(x.created_at)}<button class="fbdel" data-fbd="${x.id}" aria-label="${t("Delete")}">✕</button></span></div>
  <div class="hint">${RATES.filter(r=>x[r[1]]).map(([k,f,l])=>`${t(l)}: ★${x[f]}`).join(" · ")}</div>
  ${x.message?`<p class="fm">${esc(x.message)}</p>`:""}</div>`).join("")}`:`<p class="hint">${t("No feedback yet.")}</p>`}</section>`;
}
function fbForm(){
  return `<section class="card cls wide"><h2>${t("Feedback and suggestions")}</h2>
  <p class="hint" style="margin:0 0 8px">${t("Share how the class is going. Only your laoshi can read this.")}</p>
  ${RATES.map(([k,f,l])=>`<div class="rrow"><span>${t(l)}</span><div class="stars" role="group" aria-label="${t(l)}">${[1,2,3,4,5].map(v=>`<button type="button" class="${(FB.r[k]||0)>=v?"on":""}" data-rt="${k}" data-v="${v}" aria-label="${v}">★</button>`).join("")}</div></div>`).join("")}
  <textarea id="fbm" rows="4" maxlength="1000" placeholder="${t("Write your feedback or suggestions (optional)")}">${esc(FB.msg)}</textarea>
  <label class="ls"><input type="checkbox" id="fba" ${FB.anon?"checked":""}> ${t("Send anonymously")}</label>
  <p class="hint" id="fbn" style="margin:2px 0 0">${t(FB.anon?"Anonymous: your laoshi will not see your name.":"Your laoshi will see your name with this message.")}</p>
  <div class="row"><button id="fbs">${t("Send")}</button></div>
  <div id="fbe" class="hint" role="status" style="min-height:1.2em">${FB.ok?esc(t("Thank you! Your feedback was sent.")):""}</div></section>`;
}
function bindFeedback(id){
  const clr=()=>{FB.ok=false;const e=$("#fbe");if(e)e.textContent=""};
  const paint=()=>app.querySelectorAll("[data-rt]").forEach(b=>b.classList.toggle("on",(FB.r[b.dataset.rt]||0)>=+b.dataset.v));
  app.querySelectorAll("[data-rt]").forEach(b=>b.onclick=()=>{const k=b.dataset.rt,v=+b.dataset.v;if(FB.r[k]===v)delete FB.r[k];else FB.r[k]=v;clr();paint()});
  const m=$("#fbm");if(m)m.oninput=()=>{FB.msg=m.value;clr()};
  const a=$("#fba");if(a)a.onchange=()=>{FB.anon=a.checked;$("#fbn").textContent=t(FB.anon?"Anonymous: your laoshi will not see your name.":"Your laoshi will see your name with this message.")};
  const s=$("#fbs");if(!s)return;
  s.onclick=async()=>{
    const e=$("#fbe"),msg=FB.msg.trim();
    if(!msg&&!Object.keys(FB.r).length){e.textContent=t("Add a rating or a message.");return}
    s.disabled=true;
    const{error}=await SB.rpc("send_class_feedback",{p_class_id:String(id),p_teacher:FB.r.teacher||null,p_material:FB.r.material||null,p_method:FB.r.method||null,p_course:FB.r.course||null,p_message:msg,p_anon:FB.anon});
    s.disabled=false;
    if(error){e.textContent=/too soon/i.test(error.message)?t("You can send feedback once per hour. Please try again later."):error.message;return}
    FB.r={};FB.msg="";FB.ok=true;home();
  };
}
window.clsView=()=>{
  const id=CID,tc=owns(id),c=tc?CL.owned.find(x=>x.id===id):CL.classes.find(x=>x.class_id===id);
  const back=`<div class="wide"><button class="ghost sm" id="clb">${t("Back")}</button></div>`+(c?`<div class="wide" data-wb="${esc(id)}" data-tc="${tc?1:""}"></div>`:"");
  if(!c)return `${back}<section class="card"><p class="hint">${t("Loading")}</p></section>`;
  if(!tc)return `${back}<section class="card cls wide"><div class="clshead"><div><h2 style="display:inline">${esc(c.name)}</h2>${badge(false)}<p class="hint" style="margin:6px 0 0;display:flex;align-items:center;gap:6px">${t("Teacher")}: ${avHTML(avUrl(c.teacher_id,c.teacher_av),c.teacher_name,"sm",c.teacher_id)}${esc(c.teacher_name)}</p></div><button class="ghost sm" id="clv">${t("Leave class")}</button></div></section>
    <section class="card cls wide"><h2>${t("Class decks")}</h2>${deckRows(id,false)}</section>
    ${fbForm()}`;
  return `${back}<section class="card cls"><div class="clshead"><div><h2 style="display:inline">${esc(c.name)}</h2>${badge(true)}</div><button class="ghost sm danger" id="cdl">${t("Delete class")}</button></div><h3>${t("Your class code")}</h3><div class="code2">${esc(c.code)}</div><p class="hint" style="margin:0">${t("Only you can see this code. Share it with your students.")}</p>
    <div class="row"><button class="ghost sm" id="ccp">${t("Copy")}</button><button class="ghost sm" id="cnw">${t("New code")}</button></div>
    <div class="row"><input id="cnm" value="${esc(c.name)}" maxlength="60" aria-label="${t("Class name")}" style="flex:1;min-width:160px"><button class="sm" id="csv">${t("Save")}</button></div></section>
    <section class="card cls"><div class="clshead"><h2>${t("Students")}</h2><button class="ghost sm" id="cre">${t("Refresh")}</button></div>${studentsHTML()}</section>
    ${alertCard()}
    ${fbCard()}
    <section class="card cls"><h2>${t("Class decks")}</h2>${deckRows(id,true)}</section>
    <section class="card cls"><h2>${t("Choose decks")}</h2>${deckTools()}<div class="dlist">${deckList("all",new Set(),"data-cd")}</div><div class="row"><button id="cad">${t("Add selected decks")}</button></div><div id="cadm" class="hint" role="status"></div></section>`;
};
function bindClass(){
  const id=CID,tc=owns(id);
  if($("#clb"))$("#clb").onclick=()=>{TAB="learn";home()};
  app.querySelectorAll("[data-study]").forEach(b=>b.onclick=()=>{if(!tc)markSeen(id,CL.decks[id][+b.dataset.study].deck);studyDeck(id,+b.dataset.study)});
  if(!tc)bindDecks(id);
  if(!tc){
    if($("#clv"))$("#clv").onclick=async()=>{
      if(!confirm(t("Leave this class?")))return;
      await SB.from("class_progress").delete().eq("class_id",id).eq("student_id",user.id);
      await SB.from("class_members").delete().eq("class_id",id).eq("student_id",user.id);
      await load(true);TAB="learn";home()};
    bindFeedback(id);
    return;
  }
  if(!$("#ccp"))return;
  const cur=CL.owned.find(x=>x.id===id);
  $("#ccp").onclick=()=>{try{navigator.clipboard.writeText(cur.code)}catch(x){}};
  $("#cnw").onclick=async()=>{if(!confirm(t("Generate a new code? The old code stops working.")))return;const{data,error}=await SB.rpc("regen_class_code",{cid:id});if(!error&&data){cur.code=data;home()}};
  $("#csv").onclick=async()=>{const n=$("#cnm").value.trim().slice(0,60);if(!n)return;const{error}=await SB.from("classrooms").update({name:n}).eq("id",id);if(!error){cur.name=n;home()}};
  $("#cdl").onclick=async()=>{
    if(!confirm(t("Delete this class? Students and their progress in it will be removed.")))return;
    const{error}=await SB.from("classrooms").delete().eq("id",id);
    if(error){alert(error.message);return}
    await load(true);TAB="learn";home()};
  $("#cre").onclick=()=>loadPanel();
  app.querySelectorAll("[data-fbd]").forEach(b=>b.onclick=async()=>{
    if(!confirm(t("Delete this feedback?")))return;
    const fid=b.dataset.fbd;
    const{data,error}=await SB.from("class_feedback").delete().eq("id",fid).select("id");
    if(error||!data||!data.length){alert(error?error.message:t("Could not delete this feedback."));return}
    if(CL.panel)CL.panel.fb=(CL.panel.fb||[]).filter(x=>x.id!==fid);
    home()});
  if($("#als")){
    $("#alall").onclick=()=>app.querySelectorAll("[data-al]").forEach(c=>c.checked=true);
    $("#alno").onclick=()=>app.querySelectorAll("[data-al]").forEach(c=>c.checked=false);
    $("#als").onclick=async()=>{
      const ids=[...app.querySelectorAll("[data-al]:checked")].map(c=>c.dataset.al),m=$("#alm"),body=$("#alb").value.trim(),title=$("#alt").value.trim();
      if(!ids.length||!body){m.textContent=t("Choose students and write a message.");return}
      const b=$("#als");b.disabled=true;
      const{data,error}=await SB.rpc("send_class_alert",{p_class_id:String(id),p_student_ids:ids,p_title:title,p_body:body});
      b.disabled=false;
      if(error){m.textContent=error.message;return}
      m.textContent=t("Sent to {0} students",data);$("#alb").value="";$("#alt").value="";
    };
  }
  app.querySelectorAll("[data-rmd]").forEach(b=>b.onclick=async()=>{const r=(CL.decks[id]||[])[+b.dataset.rmd];if(!r)return;await SB.from("class_decks").delete().eq("class_id",id).eq("deck",r.deck);await load(true);home()});
  app.querySelectorAll("[data-rms]").forEach(b=>b.onclick=async()=>{
    if(!confirm(t("Remove")+"?"))return;const sid=b.dataset.rms;
    await SB.from("class_progress").delete().eq("class_id",id).eq("student_id",sid);
    await SB.from("class_members").delete().eq("class_id",id).eq("student_id",sid);loadPanel()});
  bindDeckTools();
  $("#cad").onclick=async()=>{
    const ns=new Set([...app.querySelectorAll("[data-cd]:checked")].map(x=>x.dataset.cd)),m=$("#cadm");
    if(!ns.size){m.textContent=t("Select at least one deck.");return}
    const recs=[...ns].map(name=>({class_id:id,deck:name,words:dedupe(allWords().filter(w=>w.l===name)).map(strip),sents:dedupe(allSents().filter(w=>w.l===name)).map(strip),updated_at:new Date().toISOString()}));
    const{error}=await SB.from("class_decks").upsert(recs);
    if(error){m.textContent=error.message;return}
    await load(true);home()};
}
const TILES=[["dict","听","Dictation","Hear it, write on paper"],["write","写","Write on screen","Draw each stroke"],["quiz","选","Meaning quiz","Pick, then confirm"],["flash","忆","Flashcards","Swipe right if you know it, left if not"],["lis","猜","Listen & guess","Hear it, then pick the answer"],["arr","排","Arrange sentence","Put words in order"],["typ","打","Typing","Type the hanzi with pinyin"],["tys","句","Type the sentence","Type instead of arranging"]];
function studyDeck(cid,idx){
  const r=(CL.decks[cid]||[])[idx];if(!r)return;
  const mk=l=>dedupe((l||[]).map(w=>({...w,l:r.deck})));
  app.innerHTML=`<section class="card"><h2>${esc(r.deck)}</h2><div class="tiles">${TILES.map(([m,g,a,b])=>`<button class="tile" data-cm="${m}"><i>${g}</i><b>${t(a)}</b><span>${t(b)}</span></button>`).join("")}</div><div class="row"><button class="ghost" id="csb">${t("Back")}</button></div></section>${dock()}`;
  $("#csb").onclick=home;bindDock();
  app.querySelectorAll("[data-cm]").forEach(b=>b.onclick=()=>{
    const m=b.dataset.cm,sm=m=="arr"||m=="tys",pool=mk(sm?r.sents:r.words);
    if(!pool.length){alert(sm?t("Select at least one lesson that has sentences."):t("Select at least one lesson that has words."));return}
    CUR={ds:[r.deck]};pickCount(m,pool)});
}
window.clsOpen=openClass;
const _rec=window.xRec;
if(_rec)window.xRec=function(w){if(w&&w.l)CL.classes.forEach(c=>{if((CL.decks[c.class_id]||[]).some(r=>r.deck===w.l))markSeen(c.class_id,w.l)});return _rec.apply(this,arguments)};
window.clsReload=()=>load(true).then(c=>{if(c&&(TAB=="home"||TAB=="learn"||TAB=="class"))home()});
window.clsBind=()=>{
  if(!ok())return;
  app.querySelectorAll("[data-cls]").forEach(b=>b.onclick=()=>openClass(b.dataset.cls));
  const jb=$("#jb");if(jb)jb.onclick=join;
  const tb=$("#tb");if(tb)tb.onclick=becomeTeacher;
  const nb=$("#ncb");if(nb)nb.onclick=createClass;
  if(TAB=="class")bindClass();
  load(false).then(c=>{if(c&&(TAB=="home"||TAB=="learn"||TAB=="class"))home();if(window.classSync)classSync()});
};
})();
