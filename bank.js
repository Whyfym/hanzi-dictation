/* Zhongwenfy: Bank Dek (folder berisi banyak dek, dibuka dengan kode). Butuh bank.sql. */
(()=>{
const ID={"Deck bank":"Bank Dek","Search folders or decks":"Cari folder atau dek","Share a folder":"Bagikan folder","Folder name":"Nama folder","Instagram username":"Username Instagram","Your Instagram username will be visible to other signed-in users.":"Username Instagram-mu akan terlihat oleh pengguna lain yang login.","Save folder":"Simpan folder","Enter code":"Masukkan kode","Open":"Buka","Edit":"Ubah","New code":"Kode baru","Remove":"Tarik dari bank","Report":"Laporkan","Reported":"Dilaporkan","Code: {0}":"Kode: {0}","Wrong code.":"Kode salah.","Too many tries. Wait 15 minutes.":"Terlalu banyak percobaan. Tunggu 15 menit.","Added {0} words.":"{0} kata ditambahkan.","No folders found.":"Folder tidak ditemukan.","Choose at least one deck.":"Pilih minimal satu dek.","Check the folder name and Instagram username.":"Periksa nama folder dan username Instagram.","Limit is 20 decks until you learn 1500 words.":"Batasnya 20 dek sampai kamu mencapai 1500 kata.","A deck can hold up to 500 words.":"Satu dek maksimal 500 kata.","The folder is too large.":"Folder terlalu besar.","Sign in to use the deck bank.":"Login untuk memakai Bank Dek.","The deck bank is unavailable. Try again.":"Bank Dek sedang tidak bisa diakses. Coba lagi.","Remove this folder from the bank?":"Tarik folder ini dari bank?"};
const d=I18N.id;Object.keys(ID).forEach(k=>{if(!(k in d))d[k]=ID[k]});
const SAMPLE=/^Lesson [12] - (Greetings|Campus)$/;
const logged=()=>typeof user!="undefined"&&!!user&&!!SB;
let rows=[],timer;
const own=()=>{const m=new Map();const put=(k,w)=>{if(w.c||SAMPLE.test(w.l))return;if(!m.has(w.l))m.set(w.l,{l:w.l,words:[],sents:[]});const{c,l,...rest}=w;m.get(w.l)[k].push(rest)};[...deck,...(arch.deck||[])].forEach(w=>put("words",w));[...sents,...(arch.sents||[])].forEach(w=>put("sents",w));m.forEach(d=>["words","sents"].forEach(k=>d[k]=[...new Map(d[k].map(w=>[w.h,w])).values()]));return m};
const rpc=async(n,a)=>{const{data,error}=await SB.rpc(n,a);if(error)throw error;return data};
const fail=e=>{const m=String(e&&e.message);return t(/quota/.test(m)?"Limit is 20 decks until you learn 1500 words.":/deck/.test(m)&&!/bank/.test(m)?"A deck can hold up to 500 words.":/size/.test(m)?"The folder is too large.":/check constraint/.test(m)?"Check the folder name and Instagram username.":"The deck bank is unavailable. Try again.")};

function item(f){
  return `<details class="ls" data-f="${esc(f.id)}"><summary><b>${esc(f.name)}</b> <span class="hint">${esc(f.owner_name)}, ${t("{0} words",f.words)}</span></summary>
  <p class="hint">${f.deck_names.map(esc).join(", ")}</p>
  ${f.mine?`<p><b>${t("Code: {0}",esc(f.code))}</b></p><div class="row"><button class="sm" data-a="edit">${t("Edit")}</button><button class="ghost sm" data-a="code">${t("New code")}</button><button class="ghost sm" data-a="delete">${t("Remove")}</button></div>`
  :`<div class="row"><a href="https://instagram.com/${encodeURIComponent(f.instagram)}" target="_blank" rel="noopener noreferrer"><button class="ghost sm" tabindex="-1">Instagram @${esc(f.instagram)}</button></a></div>
  <div class="row"><input maxlength="8" autocapitalize="characters" autocomplete="off" placeholder="${t("Enter code")}" style="width:150px"><button class="sm" data-a="open">${t("Open")}</button><button class="link" data-a="report">${t("Report")}</button></div>`}
  <p class="hint" role="status"></p></details>`;
}
function add(list){
  const str=x=>typeof x=="string"?x.slice(0,200):"";
  let n=0;
  list.forEach(dk=>{const l=str(dk.l);
    [["words",deck],["sents",sents]].forEach(([k,to])=>{const have=new Set(to.filter(w=>w.l===l).map(w=>w.h));
      (dk[k]||[]).forEach(w=>{const h=str(w.h);if(!h||have.has(h))return;const o={h,l};
        if(w.p!=null)o.p=str(w.p);if(w.m!=null)o.m=str(w.m);if(Array.isArray(w.t))o.t=w.t.map(str);
        if(w.mt&&typeof w.mt=="object")o.mt=Array.isArray(w.mt)?w.mt.map(str):Object.fromEntries(Object.entries(w.mt).map(([a,b])=>[a,str(b)]));
        to.push(o);sel.add(l);have.add(h);n++})})});
  if(n)save();
  return n;
}
async function search(){
  const box=$("#bkl");if(!box)return;
  try{rows=await rpc("bank_search",{q:$("#bkq").value.trim()})||[]}catch(e){box.innerHTML=`<p class="hint">${fail(e)}</p>`;return}
  box.innerHTML=rows.length?rows.map(item).join(""):`<p class="hint">${t("No folders found.")}</p>`;
  box.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>act(b));
}
async function act(b){
  const el=b.closest("[data-f]"),f=rows.find(x=>x.id===el.dataset.f),a=b.dataset.a,out=el.querySelector("[role=status]");
  if(a=="edit"){form(f);return}
  if(a=="delete"&&!confirm(t("Remove this folder from the bank?")))return;
  b.disabled=true;
  try{
    if(a=="open"){
      const r=await rpc("bank_open",{p_id:f.id,p_code:el.querySelector("input").value});
      if(!r.decks)out.textContent=t(r.wait?"Too many tries. Wait 15 minutes.":"Wrong code.");
      else{const n=add(r.decks);home();alert(t("Added {0} words.",n))}
    }else{await rpc("bank_act",{p_id:f.id,p_act:a});if(a=="report")out.textContent=t("Reported");else search()}
  }catch(e){out.textContent=fail(e)}
  b.disabled=false;
}
function form(f){
  const m=own(),had=new Set(f?f.deck_names:[]),names=[...new Set([...m.keys(),...had])].sort((a,b)=>a.localeCompare(b));
  const box=$("#bkf");
  box.innerHTML=`<input id="bkn" maxlength="40" placeholder="${t("Folder name")}" value="${esc(f?f.name:"")}">
  <input id="bki" maxlength="31" placeholder="${t("Instagram username")}" value="${esc(f?f.instagram:"")}">
  <input id="bkd" type="search" placeholder="${t("Search decks")}"><div class="row"><button class="ghost sm" id="bkall">${t("Select all")}</button></div>
  <div class="dlist">${names.map(n=>`<label class="ls"><input type="checkbox" value="${esc(n)}"${had.has(n)?" checked":""}${m.has(n)?"":" disabled"}> ${esc(n)}</label>`).join("")}</div>
  <p class="hint">${t("Your Instagram username will be visible to other signed-in users.")}</p><div class="row"><button id="bks">${t("Save folder")}</button></div><p class="hint" id="bkm" role="status"></p>`;
  box.scrollIntoView({block:"nearest"});
  $("#bkd").oninput=e=>box.querySelectorAll(".dlist label").forEach(l=>l.style.display=l.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase())?"":"none");
  $("#bkall").onclick=()=>box.querySelectorAll(".dlist label").forEach(l=>{const c=l.querySelector("input");if(l.style.display!="none"&&!c.disabled)c.checked=true});
  $("#bks").onclick=async()=>{
    const out=$("#bkm"),name=$("#bkn").value.trim(),ig=$("#bki").value.trim().replace(/^@/,"");
    const decks=[...box.querySelectorAll("input:checked")].map(c=>m.get(c.value)).filter(Boolean);
    if(!decks.length){out.textContent=t("Choose at least one deck.");return}
    if(name.length<2||!/^[A-Za-z0-9._]{1,30}$/.test(ig)){out.textContent=t("Check the folder name and Instagram username.");return}
    $("#bks").disabled=true;
    try{await rpc("bank_save",{p_id:f?f.id:null,p_name:name,p_ig:ig,p_owner:uname()||"",p_decks:decks});box.innerHTML="";search()}
    catch(e){out.textContent=fail(e);$("#bks").disabled=false}
  };
}
function mount(){
  const v=document.querySelector(".view");if(TAB!="words"||!v||$("#bank"))return;
  v.insertAdjacentHTML("afterbegin",`<section class="card wide" id="bank"><h2>${t("Deck bank")}</h2>${logged()?`<input id="bkq" type="search" placeholder="${t("Search folders or decks")}" style="width:100%;box-sizing:border-box"><div id="bkl"></div><div class="row"><button class="ghost" id="bkn0">${t("Share a folder")}</button></div><div id="bkf" style="display:grid;gap:8px"></div>`:`<p class="hint">${t("Sign in to use the deck bank.")}</p>`}</section>`);
  if(!logged())return;
  $("#bkq").oninput=()=>{clearTimeout(timer);timer=setTimeout(search,350)};
  $("#bkn0").onclick=()=>form();
  search();
}
const _h=home;home=function(){_h.apply(this,arguments);mount()};
if(document.querySelector(".view")&&TAB=="words")home();
})();
