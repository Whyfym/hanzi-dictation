/* Zhongwenfy: ajakan memasang aplikasi (PWA).
   1) Popup muncul sekali untuk akun yang baru mendaftar (setelah masuk ke beranda).
   2) Kartu "Install the app" di halaman Profil, hilang otomatis kalau aplikasi sudah terpasang.
   Muat SETELAH script utama (urutan di index.html sudah benar). Event `beforeinstallprompt`
   ditangkap lebih awal oleh potongan kecil di <head> index.html dan disimpan di window.__zwInstall. */
(()=>{
(()=>{const add=(l,o)=>{const d=I18N[l]||(I18N[l]={});Object.keys(o).forEach(k=>{if(!(k in d))d[k]=o[k]})};
const KEYS=["Install the app","Install Zhongwenfy on your phone","Open it from your home screen like an app, get study reminders, and start faster.","Install","Tap the Share button","Choose Add to Home Screen","Tap Add","Open the browser menu (⋮), then choose Install app or Add to Home screen.","Open this page in Chrome (Android) or Safari (iPhone) first, then install.","Copy link","Link copied","App installed!","Welcome to Zhongwenfy!","Close","Not now"];
const T={
id:["Pasang aplikasi","Pasang Zhongwenfy di HP-mu","Buka dari layar utama seperti aplikasi biasa, terima pengingat belajar, dan mulai lebih cepat.","Pasang","Ketuk tombol Bagikan (Share)","Pilih Tambah ke Layar Utama (Add to Home Screen)","Ketuk Tambah (Add)","Buka menu browser (⋮), lalu pilih Instal aplikasi atau Tambahkan ke layar utama.","Buka halaman ini di Chrome (Android) atau Safari (iPhone) dulu, lalu pasang.","Salin tautan","Tautan disalin","Aplikasi terpasang!","Selamat datang di Zhongwenfy!","Tutup","Nanti saja"],
zh:["安装应用","把 Zhongwenfy 装到手机上","像应用一样从主屏幕打开，接收学习提醒，启动更快。","安装","点按“分享”按钮","选择“添加到主屏幕”","点按“添加”","打开浏览器菜单（⋮），选择“安装应用”或“添加到主屏幕”。","请先在 Chrome（安卓）或 Safari（iPhone）中打开本页，再安装。","复制链接","链接已复制","应用已安装！","欢迎来到 Zhongwenfy！","关闭","以后再说"],
vi:["Cài đặt ứng dụng","Cài Zhongwenfy lên điện thoại","Mở từ màn hình chính như một ứng dụng, nhận nhắc nhở học và khởi động nhanh hơn.","Cài đặt","Chạm nút Chia sẻ (Share)","Chọn Thêm vào Màn hình chính","Chạm Thêm","Mở menu trình duyệt (⋮), rồi chọn Cài đặt ứng dụng hoặc Thêm vào màn hình chính.","Hãy mở trang này bằng Chrome (Android) hoặc Safari (iPhone) trước, rồi cài đặt.","Sao chép liên kết","Đã sao chép liên kết","Đã cài đặt ứng dụng!","Chào mừng đến với Zhongwenfy!","Đóng","Để sau"],
ru:["Установить приложение","Установите Zhongwenfy на телефон","Открывайте с главного экрана как обычное приложение, получайте напоминания об учёбе и запускайте быстрее.","Установить","Нажмите кнопку «Поделиться»","Выберите «На экран “Домой”»","Нажмите «Добавить»","Откройте меню браузера (⋮) и выберите «Установить приложение» или «Добавить на главный экран».","Сначала откройте эту страницу в Chrome (Android) или Safari (iPhone), затем установите.","Копировать ссылку","Ссылка скопирована","Приложение установлено!","Добро пожаловать в Zhongwenfy!","Закрыть","Не сейчас"]};
Object.keys(T).forEach(l=>{const o={};KEYS.forEach((k,i)=>{o[k]=T[l][i]});add(l,o)});})();

const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const UA=navigator.userAgent||"";
const IOS=/iPhone|iPad|iPod/i.test(UA)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const INAPP=/; wv\)|FBAN|FBAV|Instagram|Line\/|MicroMessenger|TikTok|Snapchat|Twitter/i.test(UA);
const installed=()=>{
  try{if(matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches||matchMedia("(display-mode: minimal-ui)").matches)return true}catch(e){}
  return navigator.standalone===true||ls.get("zw-installed")=="1";
};

const st=document.createElement("style");
st.textContent=`#zwip{position:fixed;inset:0;z-index:80;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45);padding:12px}
#zwip .ipc{position:relative;width:100%;max-width:440px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:22px;padding:22px 20px calc(18px + env(safe-area-inset-bottom,0px));box-shadow:0 18px 50px rgba(0,0,0,.28);animation:zwipin .25s ease-out}
@media(min-width:600px){#zwip{align-items:center}#zwip .ipc{padding-bottom:20px}}
#zwip .iph{display:flex;align-items:center;gap:12px;margin-bottom:8px}
#zwip .iph h2{margin:0;font-size:1.15rem;line-height:1.25}
#zwip .ipx{position:absolute;top:8px;right:8px;width:36px;height:36px;padding:0;border-radius:50%;background:transparent;color:var(--mut);border:0;font-size:1.3rem;line-height:1}
#zwip .ipsteps{list-style:none;margin:12px 0 4px;padding:0}
#zwip .ipsteps li{display:flex;align-items:center;gap:10px;margin:9px 0}
#zwip .ipn{flex:none;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:var(--soft);font-weight:800;font-size:.85rem}
#zwip svg{width:20px;height:20px;vertical-align:-4px;margin:0 2px}
#zwip .ipb{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
@keyframes zwipin{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}`;
document.head.append(st);

const shareIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';
const toast=m=>{const d=document.createElement("div");d.textContent=m;d.setAttribute("role","status");d.style.cssText="position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:90;background:var(--ink);color:var(--card);padding:10px 16px;border-radius:12px;font-weight:700;max-width:90%;text-align:center";document.body.append(d);setTimeout(()=>d.remove(),2600)};

function body(){
  if(INAPP)return `<p class="hint" style="margin:0">${t("Open this page in Chrome (Android) or Safari (iPhone) first, then install.")}</p><div class="ipb"><button id="ipcp">${t("Copy link")}</button></div>`;
  if(window.__zwInstall)return `<p class="hint" style="margin:0">${t("Open it from your home screen like an app, get study reminders, and start faster.")}</p><div class="ipb"><button id="ipgo">${t("Install")}</button></div>`;
  if(IOS)return `<p class="hint" style="margin:0">${t("Open it from your home screen like an app, get study reminders, and start faster.")}</p><ol class="ipsteps"><li><span class="ipn">1</span><span>${t("Tap the Share button")} ${shareIcon}</span></li><li><span class="ipn">2</span><span>${t("Choose Add to Home Screen")}</span></li><li><span class="ipn">3</span><span>${t("Tap Add")}</span></li></ol>`;
  return `<p class="hint" style="margin:0">${t("Open it from your home screen like an app, get study reminders, and start faster.")}</p><p style="margin:10px 0 0">${t("Open the browser menu (⋮), then choose Install app or Add to Home screen.")}</p>`;
}
function close(){const p=document.getElementById("zwip");if(p)p.remove();document.removeEventListener("keydown",onKey)}
const onKey=e=>{if(e.key=="Escape")close()};
function open(welcome){
  if(document.getElementById("zwip"))return;
  const p=document.createElement("div");p.id="zwip";p.setAttribute("role","dialog");p.setAttribute("aria-modal","true");p.setAttribute("aria-labelledby","ipt");
  p.innerHTML=`<div class="ipc"><button class="ipx" id="ipx" aria-label="${t("Close")}">×</button>
  <div class="iph"><span class="seal">中</span><h2 id="ipt">${t(welcome?"Welcome to Zhongwenfy!":"Install Zhongwenfy on your phone")}</h2></div>
  ${welcome?`<p style="margin:0 0 8px;font-weight:700">${t("Install Zhongwenfy on your phone")}</p>`:""}
  ${body()}
  <div class="ipb"><button class="ghost" id="ipno">${t(welcome?"Not now":"Close")}</button></div></div>`;
  document.body.append(p);
  p.addEventListener("click",e=>{if(e.target===p)close()});
  $("#ipx").onclick=$("#ipno").onclick=close;
  const g=$("#ipgo");if(g){g.onclick=()=>install();g.focus()}
  const c=$("#ipcp");if(c)c.onclick=async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname);toast(t("Link copied"))}catch(e){prompt("URL",location.href)}};
  document.addEventListener("keydown",onKey);
}
async function install(){
  const e=window.__zwInstall;
  if(!e){open(false);return}
  window.__zwInstall=null;
  close();
  try{
    e.prompt();
    const r=await e.userChoice;
    if(r&&r.outcome=="accepted"){ls.set("zw-installed","1");toast(t("App installed!"));refreshCard()}
  }catch(x){open(false)}
}
window.addEventListener("appinstalled",()=>{ls.set("zw-installed","1");window.__zwInstall=null;close();refreshCard();toast(t("App installed!"))});

/* ---- kartu di Profil ---- */
const card=()=>installed()?"":`<section class="card" id="ipcard"><h2>${t("Install the app")}</h2><p class="hint" style="margin:0">${t("Open it from your home screen like an app, get study reminders, and start faster.")}</p><div class="row"><button id="ipbtn">${t("Install")}</button></div></section>`;
function refreshCard(){const c=document.getElementById("ipcard");if(c&&installed())c.remove()}
const _sc=settingsCard;settingsCard=function(){return _sc.apply(this,arguments)+card()};
const _bs=bindSettings;bindSettings=function(){_bs.apply(this,arguments);const b=$("#ipbtn");if(b)b.onclick=()=>install()};

/* ---- popup otomatis untuk akun yang baru mendaftar ---- */
function eligible(){
  if(typeof user=="undefined"||!user)return false;                      /* tamu tidak ditawari */
  if(installed()||ls.get("zw-ip-seen-"+user.id))return false;
  const la=Date.parse(user.last_sign_in_at||""),ca=Date.parse(user.created_at||"");
  const firstSession=la&&ca&&Date.now()-la<10*60e3&&la-ca<48*3600e3;
  return ls.get("zw-newreg")=="1"||!!firstSession;
}
let pending=false;
function maybeAuto(){
  if(pending||!eligible())return;
  pending=true;
  setTimeout(()=>{
    pending=false;
    if(!eligible()||!document.querySelector(".view")||document.getElementById("zwip"))return;   /* hanya di beranda, bukan saat game */
    ls.set("zw-ip-seen-"+user.id,"1");ls.del("zw-newreg");
    open(true);
  },window.ZW_IP_DELAY||1500);
}
const _h=home;home=function(){_h.apply(this,arguments);maybeAuto()};
if(document.querySelector(".view"))maybeAuto();
})();
