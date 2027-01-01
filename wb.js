/* Zhongwenfy: tombol Workbook di kelas. Butuh wb.sql. */
(()=>{
const SITE={hsk1:["HSK 1","https://zhongwenfy-wb-hsk1.vercel.app/"],hsk2:["HSK 2","https://zhongwenfy-wb-hsk-2.vercel.app/"]};
async function fill(box){
  box.dataset.done="1";
  const cid=box.dataset.wb,teacher=!!box.dataset.tc;
  const{data,error}=await SB.from("class_wb").select("hsk1,hsk2").eq("class_id",cid).maybeSingle();
  if(!box.isConnected||error)return;
  const c=data||{hsk1:"",hsk2:""};
  const links=Object.entries(SITE).filter(([k])=>c[k]).map(([k,[n,u]])=>`<a href="${u}?kelas=${encodeURIComponent(c[k])}" target="_blank" rel="noopener" style="text-decoration:none;flex:1;min-width:150px"><button tabindex="-1" style="width:100%">📝 Workbook ${n}</button></a>`).join("");
  if(!teacher&&!links){box.innerHTML="";return}
  box.innerHTML=`<section class="card"><h2>Workbook</h2>${links?`<div class="row">${links}</div>`:""}${teacher?`<details style="margin-top:10px"><summary>Tautkan Workbook</summary><p class="hint">Isi kode kelas yang Anda buat di situs workbook. Kosongkan untuk melepas.</p>${Object.entries(SITE).map(([k,[n]])=>`<label style="display:block;margin:6px 0">Kode ${n} <input data-k="${k}" maxlength="12" value="${esc(c[k])}"></label>`).join("")}<div class="row"><button data-save>Simpan</button></div><p class="hint" role="status"></p></details>`:""}</section>`;
  const save=box.querySelector("[data-save]");
  if(save)save.onclick=async()=>{
    const row={class_id:cid};
    box.querySelectorAll("[data-k]").forEach(i=>row[i.dataset.k]=i.value.toUpperCase().replace(/[^A-Z0-9]/g,""));
    const{error}=await SB.from("class_wb").upsert(row);
    if(error){box.querySelector("[role=status]").textContent="Gagal menyimpan: "+error.message;return}
    fill(box);
  };
}
const scan=()=>document.querySelectorAll("#app [data-wb]:not([data-done])").forEach(fill);
new MutationObserver(scan).observe(document.getElementById("app"),{childList:true});
scan();
})();
