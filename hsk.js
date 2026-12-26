/* Zhongwenfy: deck HSK siap pakai untuk kelas.
   Muat SETELAH classroom.js, upgrade.js dan file data (hsk1.js, hsk2.js, ...).
   Level baru otomatis muncul: cukup tambah file data berformat sama + satu <script>. */
(()=>{
Object.assign(I18N.id,{"HSK decks":"Deck HSK","HSK level":"Level HSK","Pick a level and the chapters (bab) to add to this class.":"Pilih level dan bab yang ingin ditambahkan ke kelas ini.","{0} words":"{0} kata","Add selected HSK decks":"Tambahkan deck HSK terpilih","Added {0} decks.":"{0} dek ditambahkan."});
Object.assign(I18N.zh,{"HSK decks":"HSK 词库","HSK level":"HSK 等级","Pick a level and the chapters (bab) to add to this class.":"选择等级和要加入本班的章节。","{0} words":"{0} 个词","Add selected HSK decks":"添加所选 HSK 词库","Added {0} decks.":"已添加 {0} 个词库。"});

const levels=()=>Object.keys(window.HSK||{}).sort((a,b)=>a.localeCompare(b));
const babs=l=>(window.HSK||{})[l]||[];
const name=(l,n)=>l+" - Bab "+n;

function card(){
  const ls=levels();if(!ls.length)return "";
  return `<section class="card cls wide" id="hsk"><h2>${t("HSK decks")}</h2><p class="hint" style="margin:0 0 6px">${t("Pick a level and the chapters (bab) to add to this class.")}</p>
  <div class="row" style="margin-top:0"><select id="hsl" aria-label="${t("HSK level")}">${ls.map(l=>`<option>${esc(l)}</option>`).join("")}</select><button class="ghost sm" id="hsa">${t("Select all")}</button><button class="ghost sm" id="hsn">${t("Clear")}</button></div>
  <div class="dlist" id="hsb"></div>
  <div class="row"><button id="hsg">${t("Add selected HSK decks")}</button></div><div id="hsm" class="hint" role="status" style="min-height:1.2em"></div></section>`;
}
function paint(){
  const l=$("#hsl").value;
  $("#hsb").innerHTML=babs(l).map(([n,w])=>`<label class="ls drow"><input type="checkbox" data-hs="${n}"><span class="dn">${esc(name(l,n))}</span><span class="hint dm">${t("{0} words",w.length)}</span></label>`).join("");
}
async function add(){
  const m=$("#hsm"),l=$("#hsl").value,ns=[...app.querySelectorAll("[data-hs]:checked")].map(c=>+c.dataset.hs);
  if(!ns.length){m.textContent=t("Select at least one deck.");return}
  const code=(($(".code2")||{}).textContent||"").trim();
  const{data:c,error:e1}=await SB.from("classrooms").select("id").eq("teacher_id",user.id).eq("code",code).maybeSingle();
  if(e1||!c){m.textContent=e1?e1.message:t("Class not found.");return}
  const now=new Date().toISOString();
  const recs=babs(l).filter(([n])=>ns.includes(n)).map(([n,w])=>({class_id:c.id,deck:name(l,n),words:w.map(([h,p,mm])=>({h,p,m:mm,l:name(l,n)})),sents:[],updated_at:now}));
  const b=$("#hsg");b.disabled=true;
  const{error}=await SB.from("class_decks").upsert(recs);
  b.disabled=false;
  if(error){m.textContent=error.message;return}
  m.textContent=t("Added {0} decks.",recs.length);
  if(window.clsReload)clsReload();
}
function bind(){
  if(!$("#hsl"))return;
  paint();$("#hsl").onchange=paint;
  $("#hsa").onclick=()=>app.querySelectorAll("[data-hs]").forEach(c=>c.checked=true);
  $("#hsn").onclick=()=>app.querySelectorAll("[data-hs]").forEach(c=>c.checked=false);
  $("#hsg").onclick=add;
}
const _v=window.clsView,_b=window.clsBind;
window.clsView=()=>{const h=_v();return h.includes('id="cad"')?h+card():h};
window.clsBind=()=>{_b();bind()};
if(typeof TAB!="undefined"&&TAB=="class")home();
})();
