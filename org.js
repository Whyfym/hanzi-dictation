/* SIMULASI Lembaga. Hanya dipasang di branch "lembaga". Butuh org.sql. */
(()=>{
const IG="whyfy_";
const msg={bad:"Kode salah atau sudah tidak berlaku.",wait:"Terlalu banyak percobaan. Tunggu 15 menit.",has:"Akun ini sudah tergabung di lembaga."};
let info,who;
const logged=()=>typeof user!="undefined"&&!!user&&!!SB;
function paint(){
  const box=$("#orgb");if(!box)return;
  const o=info;
  if(o===undefined){box.innerHTML=`<p class="hint">Memuat...</p>`;return}
  if(o===false){box.innerHTML=`<p class="hint">Data lembaga gagal dimuat.</p>`;return}
  const field=(id,ph)=>`<input id="${id}" placeholder="${ph}" maxlength="40" style="width:100%;box-sizing:border-box">`;
  box.innerHTML=(o?`<h3 style="margin:0">${esc(o.name)}</h3><p class="hint">${o.active?"Aktif sampai":"Masa aktif habis sejak"} ${new Date(o.until).toLocaleDateString("id-ID")}</p>
  <p><b>${o.classes.length}</b> kelas${o.admin?`, <b>${o.teachers}</b> pengajar, <b>${o.classes.reduce((a,c)=>a+c.students,0)}</b> murid`:""}</p>
  ${o.classes.map(c=>`<p style="margin:4px 0">${esc(c.name)} <span class="hint">${esc(c.teacher||"?")}, ${c.students} murid</span></p>`).join("")}
  ${o.admin?`<p>Kode undangan laoshi: <b>${esc(o.invite)}</b></p>`:""}`
  :`<p><a href="https://instagram.com/${IG}" target="_blank" rel="noopener noreferrer">Daftarkan lembaga lewat Instagram @${IG}</a></p>
  ${field("orgn","Nama lembaga")}${field("orgc","Kode lembaga")}<div class="row"><button id="orgr">Aktifkan lembaga</button></div>
  ${field("orgi","Kode undangan laoshi")}<div class="row"><button class="ghost" id="orgj">Gabung sebagai laoshi</button></div>`)
  +(o&&o.admin?`${field("orgc","Kode perpanjangan")}<div class="row"><button class="ghost" id="orgr">Perpanjang</button></div>`:"")+`<p class="hint" id="orgm" role="status"></p>`;
  const send=async(code,name)=>{
    const out=$("#orgm");
    const{data,error}=await SB.rpc("org_enter",{p_code:code,p_name:name});
    if(error){out.textContent="Gagal. Periksa nama (2-40 huruf) lalu coba lagi.";return}
    if(data!="ok"){out.textContent=msg[data];return}
    await load();if(window.clsReload)clsReload();
  };
  const r=$("#orgr"),j=$("#orgj");
  if(r)r.onclick=()=>{const n=o?o.name:$("#orgn").value.trim();if(n.length<2){$("#orgm").textContent="Isi nama lembaga.";return}send($("#orgc").value,n)};
  if(j)j.onclick=()=>send($("#orgi").value,null);
}
async function load(){
  const{data,error}=await SB.rpc("org_me");
  info=error?false:data||null;paint();
}
const _h=home;home=function(){
  _h.apply(this,arguments);
  const v=document.querySelector(".view");
  if(TAB!="learn"||!v||!logged()||$("#org"))return;
  if(who!==user.id){who=user.id;info=undefined}
  v.insertAdjacentHTML("afterbegin",`<section class="card wide" id="org"><h2>Lembaga <small class="hint">simulasi</small></h2><div id="orgb"></div></section>`);
  paint();load();
};
if(document.querySelector(".view")&&TAB=="learn")home();
})();
