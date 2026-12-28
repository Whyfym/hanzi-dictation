/* SIMULASI Lembaga (branch "lembaga"). Butuh org.sql. */
(()=>{
const IG="whyfy_",msg={bad:"Kode salah atau sudah tidak berlaku.",wait:"Terlalu banyak percobaan. Tunggu 15 menit.",has:"Akun ini sudah tergabung di lembaga."};
let info,who,err="",busy=false;
const logged=()=>typeof user!="undefined"&&!!user&&!!SB;
const rpc=async(n,a)=>{const{data,error}=await SB.rpc(n,a);if(error)throw error;return data};
const tgl=d=>new Date(d).toLocaleDateString("id-ID");
const inp=(id,ph)=>`<input id="${id}" placeholder="${ph}" maxlength="40" style="width:100%;box-sizing:border-box">`;
const status=o=>o.frozen?"Dibekukan":o.active?"Aktif sampai "+tgl(o.until):"Masa aktif habis "+tgl(o.until);
async function load(){
  if(busy||!logged())return;busy=true;who=user.id;
  try{info=await rpc("org_me");err=""}catch(e){info=null;err=e.message}
  busy=false;draw(true);
}
function card(){
  const o=info;
  if(!o)return `<p class="hint">${err?"Data lembaga gagal dimuat: "+esc(err):"Memuat..."}</p>`;
  let h="";
  if(o.role=="student")h=`<p><b>${esc(o.name)}</b>${o.frozen?" sedang dibekukan.":""}</p>`;
  else if(o.role)h=`<h3 style="margin:0">${esc(o.name)}</h3><p class="hint">${status(o)}</p>${o.role=="admin"?`<div class="row"><button id="orga">Panel admin lembaga</button></div>`:""}`;
  else h=`<p class="hint">Untuk membuat kelas, bergabunglah dengan lembaga. <a href="https://instagram.com/${IG}" target="_blank" rel="noopener noreferrer">Daftar lewat @${IG}</a></p>${inp("orgn","Nama lembaga")}${inp("orgc","Kode lembaga")}<div class="row"><button id="orgr">Aktifkan lembaga</button></div>${inp("orgi","Kode undangan laoshi")}<div class="row"><button class="ghost" id="orgj">Gabung sebagai laoshi</button></div>`;
  return h+(o.owner?`<div class="row"><button class="ghost" id="orgo">Panel pemilik Zhongwenfy</button></div>`:"")+`<p class="hint" id="orgm" role="status"></p>`;
}
async function enter(code,name){
  try{const r=await rpc("org_enter",{p_code:code,p_name:name});if(r!="ok"){$("#orgm").textContent=msg[r];return false}await load();if(window.clsReload)clsReload();return true}
  catch(e){$("#orgm").textContent=e.message;return false}
}
function bind(){
  const on=(id,f)=>{const e=$(id);if(e)e.onclick=f};
  on("#orgr",()=>{const n=$("#orgn").value.trim();if(n.length<2){$("#orgm").textContent="Isi nama lembaga.";return}enter($("#orgc").value,n)});
  on("#orgj",()=>enter($("#orgi").value,null));
  on("#orga",admin);on("#orgo",()=>owner());
}
function page(title,body){
  let p=$("#orgp");
  if(!p){p=document.createElement("div");p.id="orgp";p.style.cssText="position:fixed;inset:0;z-index:40;overflow:auto;background:var(--bg,var(--card));color:var(--ink);padding:16px";document.body.append(p)}
  p.innerHTML=`<div style="max-width:620px;margin:auto;display:grid;gap:12px"><div><button class="ghost sm" id="orgx">Kembali</button></div><h2 style="margin:0">${title}</h2>${body}<p class="hint" id="orgpm" role="status"></p></div>`;
  $("#orgx").onclick=()=>{p.remove();load()};
  return p;
}
const act=async(f,then)=>{try{await f();await then()}catch(e){$("#orgpm").textContent=e.message}};
function admin(){
  const o=info;
  const p=page("Admin "+esc(o.name),`<section class="card"><p>${status(o)}</p><p><b>${o.classes.length}</b> kelas, <b>${o.teachers.length}</b> laoshi, <b>${o.classes.reduce((a,c)=>a+c.students,0)}</b> murid</p></section>
  <section class="card"><h3>Kelas</h3>${o.classes.map(c=>`<p>${esc(c.name)} <span class="hint">${esc(c.teacher||"?")}, ${c.students} murid</span></p>`).join("")}${o.frozen?"":`${inp("orgk","Nama kelas baru")}<div class="row"><button id="orgkb">Buat kelas</button></div>`}</section>
  <section class="card"><h3>Laoshi</h3><p>Kode undangan: <b>${esc(o.invite)}</b></p><div class="row"><button class="ghost sm" id="orgiv">Ganti kode</button></div>${o.teachers.map(x=>`<p>${esc(x.name||"?")} <button class="link" data-kick="${esc(x.id)}">Keluarkan</button></p>`).join("")}</section>
  <section class="card"><h3>Perpanjang</h3>${inp("orgp2","Kode perpanjangan")}<div class="row"><button class="ghost" id="orgpb">Perpanjang</button></div><p class="hint" id="orgm"></p></section>`);
  const again=async()=>{await load();admin()};
  if($("#orgkb"))$("#orgkb").onclick=()=>{const n=$("#orgk").value.trim();if(n)act(async()=>{await rpc("create_class",{p_name:n});if(window.clsReload)clsReload()},again)};
  $("#orgiv").onclick=()=>act(()=>rpc("org_admin",{p_act:"invite"}),again);
  p.querySelectorAll("[data-kick]").forEach(b=>b.onclick=()=>{if(confirm("Keluarkan laoshi ini?"))act(()=>rpc("org_admin",{p_act:"kick",p_id:b.dataset.kick}),again)});
  $("#orgpb").onclick=async()=>{if(await enter($("#orgp2").value,o.name))admin()};
}
async function owner(code){
  let list;try{list=await rpc("org_panel")}catch(e){alert(e.message);return}
  const p=page("Panel pemilik",`<section class="card"><h3>Buat kode lembaga</h3><div class="row"><select id="orgmo">${[1,3,6,12].map(m=>`<option value="${m}"${m==6?" selected":""}>${m} bulan</option>`).join("")}</select><button id="orgcb">Buat kode</button></div>${code?`<p>Kode (sekali pakai, 7 hari): <b>${esc(code)}</b></p>`:""}</section>
  ${list.map(o=>`<section class="card"><h3 style="margin:0">${esc(o.name)}</h3><p class="hint">${status(o)}. ${o.classes} kelas, ${o.teachers} pengajar, ${o.students} murid</p><div class="row"><button class="ghost sm" data-o="extend" data-id="${o.id}">Perpanjang</button><button class="${o.frozen?"":"ghost "}sm" data-o="${o.frozen?"unfreeze":"freeze"}" data-id="${o.id}">${o.frozen?"Aktifkan lagi":"Bekukan"}</button></div></section>`).join("")}`);
  $("#orgcb").onclick=async()=>{try{owner(await rpc("org_panel",{p_act:"code",p_months:+$("#orgmo").value}))}catch(e){$("#orgpm").textContent=e.message}};
  p.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{
    const a=b.dataset.o,m=+$("#orgmo").value;
    if(confirm(a=="freeze"?"Bekukan semua fitur kelas lembaga ini?":a=="extend"?`Perpanjang ${m} bulan?`:"Aktifkan lagi lembaga ini?"))act(()=>rpc("org_panel",{p_act:a,p_id:b.dataset.id,p_months:m}),()=>owner(code));
  });
}
function draw(fresh){
  const v=document.querySelector("#app .view");if(!v)return;
  if(!logged())return;
  if(who!==user.id){info=undefined;load();return}
  const brand=v.parentNode.querySelector(".top .brand");
  if(brand&&info&&info.name&&!brand.querySelector(".orgfor")){
    const el=[...brand.querySelectorAll("*")].find(e=>!e.childElementCount&&e.textContent.trim()=="Zhongwenfy")||brand;
    el.insertAdjacentHTML("beforeend",`<small class="orgfor" style="display:block;font-size:.75rem;line-height:1.2;color:var(--mut);font-weight:700">For ${esc(info.name)}</small>`);
  }
  if(TAB!="learn")return;
  const cls=v.querySelector(".card.cls");let box=$("#org");
  if(!cls)return;
  if(!box){cls.insertAdjacentHTML("beforebegin",`<section class="card wide" id="org"><h2>Lembaga <small class="hint">simulasi</small></h2><div></div></section>`);box=$("#org");fresh=true}
  if(fresh){box.lastElementChild.innerHTML=card();bind()}
  /* membuat kelas hanya untuk anggota lembaga */
  if(!info||(info.role!="admin"&&info.role!="teacher")||info.frozen)["#ncb","#tb"].forEach(s=>{const e=cls.querySelector(s);if(e)e.closest(".row").style.display="none"});
}
new MutationObserver(()=>draw()).observe(document.getElementById("app"),{childList:true});
draw();
})();
