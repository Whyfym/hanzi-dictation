/* Lembaga. Butuh org.sql, org2.sql, org_wajib.sql. */
(()=>{
const IG="whyfy_",msg={bad:"Kode salah atau sudah tidak berlaku.",wait:"Terlalu banyak percobaan. Tunggu 15 menit.",has:"Akun ini sudah tergabung di lembaga."};
let info,who,err="",busy=false,more={seats:{},pays:[],log:[]};
const st=document.createElement("style");
st.textContent=`.oh{position:relative;overflow:hidden;border-radius:18px;padding:18px 18px 16px;color:#fff;background:linear-gradient(135deg,#7f1d1d,#dc2626 70%,#ea580c)}
.oh:after{content:"院";position:absolute;right:-6px;bottom:-28px;font:800 7rem var(--hz);opacity:.14}
.oh:before{content:"";position:absolute;left:0;right:0;top:0;height:7px;background:repeating-linear-gradient(90deg,#fbbf24 0 14px,#b45309 14px 18px)}
.oh h3{margin:4px 0 8px;font-size:1.35rem;overflow-wrap:anywhere}
.ob{display:inline-block;border-radius:99px;padding:3px 11px;font-size:.78rem;font-weight:800;background:#dcfce7;color:#166534}.ob.w{background:#fef3c7;color:#92400e}.ob.x{background:#e2e8f0;color:#1e293b}
.os{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}.os div{text-align:center;padding:10px 4px;border-radius:14px;background:var(--soft)}.os b{display:block;font-size:1.5rem}.os span{font-size:.75rem;color:var(--mut)}
.om{height:8px;border-radius:8px;background:var(--soft);overflow:hidden;margin:4px 0}.om i{display:block;height:100%;background:linear-gradient(90deg,#dc2626,#fbbf24);transition:width .6s}
.orow{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--soft)}.orow:last-child{border:0}.orow>i{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;font:800 1.1rem var(--hz);background:#dc2626;color:#fff}#orgp .orow>button{flex:none;width:auto;margin:0;padding:6px 0}.orow>div{flex:1;min-width:0;overflow-wrap:anywhere}
#orgp h3{margin:0 0 6px}.omn summary{list-style:none;cursor:pointer;padding:4px 10px;font-weight:800}.omn summary::-webkit-details-marker{display:none}.omn[open]>div{display:grid;gap:6px;margin-top:4px}#orgp input,#orgp select{min-width:0}`;
document.head.append(st);
const logged=()=>typeof user!="undefined"&&!!user&&!!SB;
const rpc=async(n,a)=>{const{data,error}=await SB.rpc(n,a);if(error)throw error;return data};
const tgl=d=>new Date(d).toLocaleDateString("id-ID");
const inp=(id,ph)=>`<input id="${id}" placeholder="${ph}" maxlength="40" style="width:100%;box-sizing:border-box;margin:0 0 8px">`;
const status=o=>o.frozen?"Dibekukan":o.active?"Aktif sampai "+tgl(o.until):"Masa aktif habis "+tgl(o.until);
const left=o=>Math.ceil((new Date(o.until)-Date.now())/864e5);
const badge=o=>o.frozen?'<span class="ob x">Dibekukan</span>':left(o)<=0?`<span class="ob w">Masa aktif habis</span>`:left(o)<=7?`<span class="ob w">Habis dalam ${left(o)} hari</span>`:`<span class="ob">Aktif sampai ${tgl(o.until)}</span>`;
const hero=(o,sub)=>`<div class="oh"><small>${sub}</small><h3>${esc(o.name)}</h3>${o.until?badge(o):""}</div>`;
const tiles=a=>`<div class="os">${a.map(([n,l])=>`<div><b>${n}</b><span>${l}</span></div>`).join("")}</div>`;
const seats=s=>s?`<p class="hint" style="margin:8px 0 0">Kursi murid: ${s.used} dari ${s.max}</p><div class="om"><i style="width:${Math.min(100,s.used/s.max*100)}%"></i></div>`:"";
const item=(seal,a,b,c="")=>`<div class="orow"><i>${seal}</i><div><b>${a}</b><div class="hint">${b}</div></div>${c}</div>`;
const menu=(k,id)=>`<details class="omn"><summary aria-label="Pilihan">⋮</summary><div><button class="ghost sm" data-e="note" data-k="${k}" data-i="${id}">Tambah catatan</button><button class="ghost sm" data-e="delete" data-k="${k}" data-i="${id}">Hapus</button></div></details>`;
const history=a=>a.map(x=>item("记",esc(x.act),`${tgl(x.at)} ${esc(x.org_name||"")}${x.note?". "+esc(x.note):""}`,menu("log",x.id))).join("")||'<p class="hint">Belum ada.</p>';
async function extra(a){try{more={seats:{},pays:[],log:[],mine:null,...await rpc("org_more",a)}}catch(e){console.warn("org_more:",e.message)}}
/* peran hanya mengatur tampilan; hak akses tetap diperiksa di database */
const ROLES=[["murid","Murid"],["laoshi","Laoshi"],["lembaga","Lembaga"]];
const role=()=>(user&&user.user_metadata||{}).zw_role||"";
async function setRole(r){
  const{data,error}=await SB.auth.updateUser({data:{zw_role:r}});
  if(error){alert("Peran gagal disimpan: "+error.message);return false}
  user.user_metadata={...user.user_metadata,...(data&&data.user&&data.user.user_metadata),zw_role:r};return true;
}
const roleButtons=()=>`<div class="row">${ROLES.map(([v,n])=>`<button class="ghost" data-role="${v}">${n}</button>`).join("")}</div>`;
/* pilihan peran di layar pembuatan username */
function addRole(){
  const f=$("#nf");if(!f||$("#orgrole"))return;
  f.querySelector(".row").insertAdjacentHTML("beforebegin",`<fieldset id="orgrole" style="border:0;padding:0;margin:8px 0"><legend style="font-weight:700;font-size:14px">Daftar sebagai</legend>${ROLES.map(([v,n])=>`<label style="display:inline-flex;gap:6px;align-items:center;margin:6px 16px 0 0"><input type="radio" name="zwr" value="${v}">${n}</label>`).join("")}</fieldset>`);
  const save=f.onsubmit;
  f.onsubmit=async e=>{
    e.preventDefault();
    const c=f.querySelector("[name=zwr]:checked");
    if(!c){$("#ne").textContent="Pilih dulu: Murid, Laoshi, atau Lembaga.";return}
    if(await setRole(c.value))save.call(f,e);
  };
}
const _ns=nameSetup;nameSetup=function(){_ns.apply(this,arguments);addRole()};
async function load(){
  if(busy||!logged())return;busy=true;who=user.id;
  try{info=await rpc("org_me");err="";await extra()}catch(e){info=null;err=e.message}
  busy=false;draw(true);
}
function card(){
  const o=info;
  if(!o)return `<p class="hint">${err?"Data lembaga gagal dimuat: "+esc(err):"Memuat..."}</p>`;
  let h="";const mine=Object.values(more.seats)[0];
  if(o.role=="student"&&role()!="laoshi"&&role()!="lembaga")h=hero(o,o.frozen?"Sedang dibekukan":"Kamu belajar di");
  else if(o.role=="admin"||o.role=="teacher")h=hero(o,o.role=="admin"?"Kamu admin lembaga":"Kamu laoshi di")+tiles([[o.classes.length,"Kelas"],[o.classes.reduce((n,c)=>n+c.students,0),"Murid"],[o.until?Math.max(0,left(o)):0,"Hari tersisa"]])+(o.role=="admin"?`${seats(more.seats[more.mine])}<div class="row"><button id="orga">Buka panel admin</button></div>`:"");
  else if(role()=="lembaga")h=`<p class="hint">Untuk membuat kelas, bergabunglah dengan lembaga.</p><div class="row"><a href="https://instagram.com/${IG}" target="_blank" rel="noopener noreferrer" style="text-decoration:none"><button tabindex="-1">Daftar lembaga</button></a></div><p class="hint" style="margin:14px 0 4px">Sudah punya kode?</p>${inp("orgn","Nama lembaga")}${inp("orgc","Kode lembaga")}<div class="row"><button id="orgr">Aktifkan lembaga</button></div>`;
  else if(role()=="laoshi")h=`<p class="hint">Masukkan kode undangan dari admin lembagamu.</p>${inp("orgi","Kode undangan laoshi")}<div class="row"><button class="ghost" id="orgj">Gabung sebagai laoshi</button></div>`;
  else if(!role())h=`<p class="hint">Kamu memakai Zhongwenfy sebagai apa?</p>${roleButtons()}`;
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
  document.querySelectorAll("#org [data-role]").forEach(b=>b.onclick=async()=>{if(await setRole(b.dataset.role))draw(true)});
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
  const p=page("Panel admin",`${hero(o,"Lembaga")}${tiles([[o.classes.length,"Kelas"],[o.teachers.length,"Laoshi"],[o.classes.reduce((a,c)=>a+c.students,0),"Murid"]])}${seats(more.seats[more.mine])}
  <section class="card"><h3>Kelas</h3>${(more.classes||[]).map(c=>item("班",esc(c.name),`${esc(c.teacher||"?")}, ${c.students} murid`,o.frozen?"":`<button class="link" data-dc="${c.id}" data-name="${esc(c.name)}">Hapus</button>`)).join("")}${o.frozen?"":`${inp("orgk","Nama kelas baru")}<div class="row"><button id="orgkb">Buat kelas</button><button class="ghost" id="orgdl">Unduh laporan (Excel)</button></div>`}</section>
  <section class="card"><h3>Laoshi</h3>${o.teachers.map(x=>item("师",esc(x.name||"?"),"Pengajar",`<button class="link" data-kick="${esc(x.id)}">Keluarkan</button>`)).join("")}<p>Kode undangan: <b>${esc(o.invite)}</b></p><div class="row"><button class="ghost sm" id="orgiv">Ganti kode</button></div></section>
  <section class="card"><h3>Perpanjang</h3>${inp("orgp2","Kode perpanjangan")}<div class="row"><button class="ghost" id="orgpb">Perpanjang</button></div><p class="hint" id="orgm"></p></section>`);
  if($("#orgdl"))$("#orgdl").onclick=()=>act(async()=>{
    const r=await rpc("org_report");
    if(!r.length)throw new Error("Belum ada murid untuk dilaporkan.");
    const cell=v=>{let s=String(v??"");if(/^[=+\-@\t\r]/.test(s))s="'"+s;return `"${s.replace(/"/g,'""')}"`};
    const csv="\ufeff"+[Object.keys(r[0]),...r.map(Object.values)].map(x=>x.map(cell).join(",")).join("\r\n");
    const l=document.createElement("a");l.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));l.download="laporan-lembaga.csv";l.click();
  },async()=>{});
  const again=async()=>{await load();admin()};
  if($("#orgkb"))$("#orgkb").onclick=()=>{const n=$("#orgk").value.trim();if(n)act(async()=>{await rpc("create_class",{p_name:n});if(window.clsReload)clsReload()},again)};
  p.querySelectorAll("[data-dc]").forEach(b=>b.onclick=()=>{
    const n=b.dataset.name,v=prompt(`Hapus kelas "${n}"? Dek, anggota, dan progres kelas ini ikut terhapus permanen. Ketik nama kelas untuk konfirmasi.`);
    if(v===null)return;
    if(v.trim().toLowerCase()!==n.trim().toLowerCase()){alert("Nama tidak cocok, kelas tidak dihapus.");return}
    act(async()=>{await rpc("org_delete_class",{p_class:b.dataset.dc});if(window.clsReload)clsReload()},again);
  });
  $("#orgiv").onclick=()=>act(()=>rpc("org_admin",{p_act:"invite"}),again);
  p.querySelectorAll("[data-kick]").forEach(b=>b.onclick=()=>{if(confirm("Keluarkan laoshi ini?"))act(()=>rpc("org_admin",{p_act:"kick",p_id:b.dataset.kick}),again)});
  $("#orgpb").onclick=async()=>{if(await enter($("#orgp2").value,o.name))admin()};
}
async function owner(code){
  let list;try{list=await rpc("org_panel");await extra()}catch(e){alert(e.message);return}
  const p=page("Panel pemilik",`${tiles([[list.length,"Lembaga"],[list.reduce((a,o)=>a+o.students,0),"Murid"],[list.filter(o=>left(o)<=7).length,"Perlu perhatian"]])}<section class="card"><h3>Buat kode lembaga</h3><div class="row"><select id="orgmo">${[1,3,6,12].map(m=>`<option value="${m}"${m==6?" selected":""}>${m} bulan</option>`).join("")}</select><button id="orgcb">Buat kode</button></div>${code?`<p>Kode (sekali pakai, 7 hari): <b>${esc(code)}</b></p>`:""}</section>
  ${list.map(o=>`<section class="card">${hero(o,`${o.classes} kelas, ${o.teachers} pengajar`)}${seats(more.seats[o.id])}<div class="row"><button class="ghost sm" data-o="extend" data-id="${o.id}">Perpanjang</button><button class="${o.frozen?"":"ghost "}sm" data-o="${o.frozen?"unfreeze":"freeze"}" data-id="${o.id}">${o.frozen?"Aktifkan lagi":"Bekukan"}</button><button class="ghost sm" data-m="limit" data-id="${o.id}">Batas murid</button><button class="ghost sm" data-m="pay" data-id="${o.id}">Catat bayar</button><button class="link" data-del="${o.id}" data-name="${esc(o.name)}">Hapus</button></div></section>`).join("")}
  <section class="card"><h3>Pembayaran</h3>${more.pays.map(x=>item("￥",esc(x.org_name||"?"),`${tgl(x.at)} ${esc(x.note||"")}`,`<b>${Number(x.amount).toLocaleString("id-ID")}</b>${menu("pay",x.id)}`)).join("")||'<p class="hint">Belum ada.</p>'}</section>
  <section class="card"><h3>Riwayat</h3>${history(more.log)}</section>`);
  p.querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>{
    const del=b.dataset.e=="delete";
    if(del&&!confirm("Hapus baris ini secara permanen?"))return;
    const note=del?null:prompt("Catatan:");
    if(!del&&note===null)return;
    act(()=>rpc("org_edit",{p_kind:b.dataset.k,p_id:+b.dataset.i,p_act:b.dataset.e,p_note:note}),()=>owner(code));
  });
  p.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{
    const pay=b.dataset.m=="pay",v=prompt(pay?"Jumlah yang dibayar (angka saja):":"Batas jumlah murid:");
    if(v===null)return;
    const n=Number(v.replace(/[.\s]/g,""));
    if(!Number.isInteger(n)||n<1){$("#orgpm").textContent="Masukkan angka yang benar.";return}
    const note=pay?prompt("Catatan (boleh kosong):")||"":null;
    act(()=>rpc("org_more",{p_act:b.dataset.m,p_id:b.dataset.id,p_val:n,p_note:note}),()=>owner(code));
  });
  $("#orgcb").onclick=async()=>{try{owner(await rpc("org_panel",{p_act:"code",p_months:+$("#orgmo").value}))}catch(e){$("#orgpm").textContent=e.message}};
  p.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{
    const n=b.dataset.name,v=prompt(`Hapus lembaga "${n}" secara permanen? Kelas dan progres murid tetap ada. Ketik nama lembaga untuk konfirmasi.`);
    if(v===null)return;
    if(v.trim().toLowerCase()!==n.trim().toLowerCase()){alert("Nama tidak cocok, lembaga tidak dihapus.");return}
    rpc("org_panel",{p_act:"delete",p_id:b.dataset.del}).then(list=>{
      if((list||[]).some(o=>o.id===b.dataset.del))alert("Lembaga belum terhapus. Jalankan ulang org.sql versi terbaru di Supabase.");
      owner(code);
    }).catch(e=>alert("Gagal menghapus: "+e.message));
  });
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
  const old=brand&&brand.querySelector(".orgfor");
  if(old&&(!info||!info.name||info.frozen))old.remove();
  else if(brand&&!old&&info&&info.name&&!info.frozen){
    const el=[...brand.querySelectorAll("*")].find(e=>!e.childElementCount&&e.textContent.trim()=="Zhongwenfy")||brand;
    el.insertAdjacentHTML("beforeend",`<small class="orgfor" style="display:block;font-size:.75rem;line-height:1.2;color:var(--mut);font-weight:700">For ${esc(info.name)}</small>`);
  }
  if(TAB=="me"&&!$("#orgpr")){
    v.insertAdjacentHTML("beforeend",`<section class="card" id="orgpr"><h2>Peran</h2><select id="orgps">${role()?"":'<option value="">Pilih peran</option>'}${ROLES.map(([x,n])=>`<option value="${x}"${x==role()?" selected":""}>${n}</option>`).join("")}</select></section>`);
    $("#orgps").onchange=e=>{if(e.target.value)setRole(e.target.value)};
  }
  if(TAB!="learn")return;
  const cls=v.querySelector(".card.cls");let box=$("#org");
  if(!cls)return;
  /* murid tidak melihat kartu lembaga, hanya gabung kelas */
  const hide=info&&role()=="murid"&&!info.owner&&!info.role;
  if(hide){if(box)box.remove()}
  else if(!box){cls.insertAdjacentHTML("beforebegin",`<section class="card wide" id="org"><h2>Lembaga</h2><div></div></section>`);box=$("#org");fresh=true}
  if(!hide&&fresh){box.lastElementChild.innerHTML=card();bind()}
  /* membuat kelas hanya untuk anggota lembaga */
  if(!info||(info.role!="admin"&&info.role!="teacher")||info.frozen||info.active===false){const e=cls.querySelector("#ncb");if(e)e.closest(".row").style.display="none"}
  const tb=cls.querySelector("#tb");if(tb)tb.closest(".row").style.display="none"; /* sandi laoshi sudah dimatikan */
}
new MutationObserver(()=>{addRole();draw()}).observe(document.getElementById("app"),{childList:true});
addRole();draw();
})();
