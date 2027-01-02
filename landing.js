/* Zhongwenfy: halaman depan untuk pengunjung yang belum login. Muat paling akhir. */
(()=>{
const L=["id","en","zh","vi","ru"],NAMES=["Indonesia","English","中文","Tiếng Việt","Русский"];
/* urutan: id | en | zh | vi | ru */
const T={
in:"Masuk|Sign in|登录|Đăng nhập|Войти",start:"Mulai gratis|Start free|免费开始|Bắt đầu miễn phí|Начать бесплатно",guest:"Coba sebagai tamu|Try as a guest|游客试用|Dùng thử|Войти как гость",
sub:"Belajar Mandarin sedikit demi sedikit, setiap hari.|Learn Chinese a little every day.|每天学一点中文。|Học tiếng Trung mỗi ngày một chút.|Учите китайский понемногу каждый день.",
what:"Apa itu Zhongwenfy?|What is Zhongwenfy?|什么是 Zhongwenfy？|Zhongwenfy là gì?|Что такое Zhongwenfy?",
whatd:"Aplikasi web untuk belajar bahasa Mandarin: hafalkan kosakata, latih menulis hanzi, bermain bersama teman, dan ikuti kelas. Dibuka lewat browser, tanpa perlu toko aplikasi.|A web app for learning Chinese: memorise vocabulary, practise writing hanzi, play with friends and join classes. It runs in your browser, no app store needed.|一个学习中文的网页应用：记词汇、练汉字、和朋友一起玩、加入班级。浏览器即可打开，无需应用商店。|Ứng dụng web học tiếng Trung: nhớ từ vựng, luyện viết chữ Hán, chơi cùng bạn và tham gia lớp. Chạy trên trình duyệt, không cần kho ứng dụng.|Веб-приложение для изучения китайского: слова, письмо иероглифов, игры с друзьями и занятия в классах. Работает в браузере без магазина приложений.",
feat:"Fitur|Features|功能|Tính năng|Возможности",tap:"Ketuk untuk melihat penjelasannya.|Tap one to see what it does.|点击查看说明。|Chạm để xem giải thích.|Нажмите, чтобы узнать подробнее.",
g1:"Latihan|Practice|练习|Luyện tập|Практика",g2:"Game|Games|游戏|Trò chơi|Игры",g3:"Kelas|Classes|班级|Lớp học|Классы",
card:"Ketuk kartu untuk membaliknya|Tap the card to flip it|点击卡片翻面|Chạm thẻ để lật|Нажмите на карточку",
lv:"Naik level, naik bingkai|Level up, upgrade your frame|升级换头像框|Lên cấp, đổi khung|Уровни и рамки",
lvd:"Setiap kata baru yang dipelajari dihitung. Geser untuk melihat bingkaimu berubah.|Every new word counts. Slide to watch your frame change.|每个新词都算数。拖动看看头像框的变化。|Mỗi từ mới đều được tính. Kéo để xem khung thay đổi.|Каждое новое слово считается. Двигайте ползунок и смотрите, как меняется рамка.",
words:"kata|words|词|từ|слов",org:"Untuk lembaga dan laoshi|For schools and teachers|机构与老师|Cho trung tâm và giáo viên|Для школ и преподавателей",
orgd:"Satu lembaga bisa mengelola banyak laoshi dan kelas, membagikan dek, dan memantau progres murid.|One school can manage many teachers and classes, share decks and follow progress.|一个机构可以管理多位老师和班级，分享词库并查看进度。|Một trung tâm quản lý nhiều giáo viên và lớp, chia sẻ bộ từ và theo dõi tiến độ.|Школа управляет преподавателями и классами, делится колодами и следит за прогрессом.",
reg:"Daftar lembaga|Register your school|机构注册|Đăng ký trung tâm|Зарегистрировать школу"};
const F=[
[["听写","Dikte|Dictation|听写|Chính tả|Диктант","Dengarkan kata, tulis di kertas, lalu periksa.|Hear a word, write it on paper, then check.|听词语，写在纸上，再核对。|Nghe, viết ra giấy rồi kiểm tra.|Послушайте, напишите на бумаге и проверьте."],["写","Tulis di layar|Write on screen|屏幕书写|Viết trên màn hình|Письмо на экране","Tulis hanzi dengan jari, urutan goresan diperiksa.|Write hanzi by finger with stroke order checked.|用手指写字，检查笔顺。|Viết bằng ngón tay, kiểm tra thứ tự nét.|Пишите пальцем, порядок черт проверяется."],["选","Kuis dan mendengar|Quiz and listening|测验与听力|Trắc nghiệm và nghe|Тесты и аудирование","Pilih arti atau jawaban dari suara.|Pick the meaning, or answer what you hear.|选择词义，或听音选答案。|Chọn nghĩa hoặc đáp án theo âm thanh.|Выбирайте значение или ответ на слух."],["排","Susun kalimat|Sentence building|连词成句|Ghép câu|Составление предложений","Urutkan kata menjadi kalimat yang benar.|Put the words in the right order.|把词语排成正确的句子。|Sắp xếp từ thành câu đúng.|Расставьте слова по порядку."]],
[["龙","Balap Perahu Naga|Dragon boat race|赛龙舟|Đua thuyền rồng|Гонки драконьих лодок","Ketik hanzi untuk mendayung sampai finis.|Type hanzi to row to the finish.|打字划船冲向终点。|Gõ chữ Hán để chèo về đích.|Печатайте иероглифы и гребите к финишу."],["听","Tingxie langsung|Live Tingxie|在线听写|Tingxie trực tiếp|Тинсе вживую","Host melihat goresan salah dan poin tiap pemain.|The host sees each player's mistakes and points.|房主查看每人的错误笔画和得分。|Chủ phòng xem lỗi và điểm từng người.|Ведущий видит ошибки и очки игроков."],["对","Match dan Duì Cuò|Match and Duì Cuò|配对与对错|Ghép cặp và đúng sai|Пары и верно-неверно","Permainan cepat mencocokkan dan benar-salah.|Fast matching and true-or-false games.|快速配对与判断游戏。|Trò ghép nhanh và đúng sai.|Быстрые игры на сопоставление."]],
[["班","Kelas|Classes|班级|Lớp học|Классы","Gabung dengan kode, dek dari laoshi langsung tersedia.|Join with a code and get your teacher's decks.|用代码加入，即可使用老师的词库。|Vào lớp bằng mã và nhận bộ từ.|Вступите по коду и получите колоды."],["卷","Workbook HSK|HSK workbook|HSK 练习册|Sách bài tập HSK|Рабочая тетрадь HSK","Latihan soal HSK 1 dan 2 dari kelasmu.|HSK 1 and 2 exercises linked to your class.|班级关联的 HSK 1、2 练习。|Bài tập HSK 1 và 2 của lớp.|Задания HSK 1 и 2 вашего класса."],["库","Bank Dek|Deck bank|词库中心|Kho bộ từ|Банк колод","Ambil folder dek dengan kode dari pembuatnya.|Get deck folders with the maker's code.|用作者的代码获取词库。|Lấy bộ từ bằng mã của người tạo.|Получайте колоды по коду автора."]]];
let lang=L.indexOf(typeof LANG=="string"?LANG:"id");if(lang<0)lang=0;
const pick=s=>s.split("|")[lang],x=k=>pick(T[k]);
const st=document.createElement("style");
st.textContent=`#lp{position:fixed;inset:0;z-index:45;overflow:hidden auto;background:var(--bg,var(--card));color:var(--ink);overscroll-behavior:contain}#lp *{box-sizing:border-box}
#lp>*{max-width:720px;margin:0 auto;padding:22px 18px}
#lp .top2{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:8px;max-width:none;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 10px;background:var(--card)}
#lp .top2 b{flex:1;min-width:0;overflow:hidden;font:900 1.1rem var(--hz)}#lp .top2 img{width:32px;height:32px}#lp .top2 select{width:auto;max-width:92px;margin:0}#lp .top2 button{white-space:nowrap}
#lp h1,#lp h2{font-family:var(--hz);margin:0 0 8px}#lp h1{font-size:2.4rem}#lp .c{text-align:center}
.lplogo{width:150px;height:150px;border-radius:34px;box-shadow:0 14px 40px #c4283a66;animation:lpdrop .9s cubic-bezier(.3,1.5,.5,1) both,lpfloat 4s 1s ease-in-out infinite;cursor:pointer}
.cta{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px}
.lpbox{background:var(--card);border:1px solid var(--line);border-radius:20px}
.lptabs{display:flex;gap:8px;margin:12px 0}.lptabs button{flex:1}
.lpit{margin:8px 0;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:var(--card);animation:lpin .35s both}
.lpit summary{display:flex;gap:12px;align-items:center;cursor:pointer;font-weight:800;list-style:none}.lpit summary i{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:12px;background:#c4283a;color:#fff;font:800 1.1rem var(--hz);font-style:normal}.lpit p{margin:8px 0 0}
.lpcard{width:100%;min-height:96px;margin-top:10px;font:900 2.4rem var(--hz);transition:transform .25s}
#lpf{height:230px;display:grid;place-items:center;touch-action:pan-y;cursor:grab}#lpf .av2{width:118px;height:118px}
#lp input[type=range]{width:100%;accent-color:#c4283a}
.lpsel{display:flex;gap:6px;overflow-x:auto;padding:8px 0}.lpsel button{flex:none;font-family:var(--hz);min-width:46px}
#lp .org{background:linear-gradient(135deg,#7f1d1d,#dc2626);color:#fff;border-radius:22px;text-align:center}#lp .org button{background:#fde68a;color:#7f1d1d}
@keyframes lpdrop{from{opacity:0;transform:translateY(-60px) scale(.6)}}@keyframes lpfloat{50%{transform:translateY(-8px)}}@keyframes lpin{from{opacity:0;transform:translateX(30px)}}
@media(prefers-reduced-motion:reduce){.lplogo,.lpit{animation:none!important}}`;
document.head.append(st);
const close=()=>{const e=$("#lp");if(e)e.remove()};
function show(){
  const p=document.createElement("div");p.id="lp";
  const btns=`<div class="cta"><button data-in>${x("start")}</button><button class="ghost" data-guest>${x("guest")}</button></div>`;
  p.innerHTML=`<div class="top2"><img src="icon.svg" alt=""><b>Zhongwenfy</b><select aria-label="Language">${NAMES.map((n,i)=>`<option value="${i}"${i==lang?" selected":""}>${n}</option>`).join("")}</select><button class="sm" data-in>${x("in")}</button></div>
  <div class="c"><img class="lplogo" src="icon.svg" alt="Zhongwenfy"><h1 style="margin-top:16px">Zhongwenfy</h1><p>${x("sub")}</p>${btns}</div>
  <div><h2>${x("what")}</h2><p>${x("whatd")}</p></div>
  <div><h2>${x("feat")}</h2><p class="hint">${x("tap")}</p><div class="lptabs">${[1,2,3].map(i=>`<button class="ghost" data-g="${i-1}">${x("g"+i)}</button>`).join("")}</div><div id="lpl"></div></div>
  <div class="c"><h2>${x("lv")}</h2><p>${x("lvd")}</p><div class="lpbox" style="padding:12px"><div id="lpf"></div><b id="lpn"></b><input type="range" id="lpr" min="0" max="3000" step="10" value="0" aria-label="${x("words")}"><div class="lpsel" id="lps"></div></div></div>
  <div class="org"><h2>${x("org")}</h2><p>${x("orgd")}</p><a href="https://instagram.com/whyfy_" target="_blank" rel="noopener noreferrer"><button tabindex="-1">${x("reg")}</button></a></div>
  <div class="c">${btns}</div>`;
  document.body.append(p);
  const group=g=>{
    p.querySelectorAll("[data-g]").forEach(b=>{const on=+b.dataset.g==g;b.classList.toggle("ghost",!on);b.setAttribute("aria-pressed",on)});
    $("#lpl").innerHTML=F[g].map((f,i)=>`<details class="lpit" style="animation-delay:${i*.07}s"${i?"":" open"}><summary><i>${f[0]}</i>${pick(f[1])}</summary><p>${pick(f[2])}</p></details>`).join("")+(g?"":`<p class="hint c">${x("card")}</p><button class="ghost lpcard">学习</button>`);
    const c=p.querySelector(".lpcard");if(c)c.onclick=()=>{c.style.transform="rotateY(90deg)";setTimeout(()=>{c.textContent=c.textContent=="学习"?"xuéxí":"学习";c.style.transform=""},230)};
  };
  p.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>group(+b.dataset.g));group(0);
  if(window.lvDemo){
    const r=$("#lpr");let last=0;
    const paint=()=>{const d=lvDemo(+r.value);if(d.tier!==last){last=d.tier;$("#lpf").innerHTML=d.html}else $("#lpf b").textContent=d.level;$("#lpn").textContent=`${d.seal[d.tier-1]} ${d.name} · Level ${d.level} · ${r.value} ${x("words")}`};
    const base=lvDemo(0);
    $("#lps").innerHTML=base.seal.map((s,i)=>`<button class="ghost sm" data-n="${base.need[i]}">${s}</button>`).join("");
    p.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{r.value=b.dataset.n;paint()});
    r.oninput=paint;paint();
    let sx=null;const f=$("#lpf");
    f.onpointerdown=e=>{sx=e.clientX};
    f.onpointerup=e=>{if(sx==null)return;const dx=e.clientX-sx;sx=null;if(Math.abs(dx)<40)return;const i=Math.max(0,Math.min(base.need.length-1,lvDemo(+r.value).tier-1+(dx<0?1:-1)));r.value=base.need[i];paint()};
  }
  const logo=p.querySelector(".lplogo");logo.onclick=()=>logo.animate([{rotate:"0deg"},{rotate:"360deg"}],600);
  p.querySelector("select").onchange=e=>{try{localStorage.setItem("zw-lang",L[+e.target.value])}catch(err){}location.reload()};
  p.querySelectorAll("[data-in]").forEach(b=>b.onclick=close);
  p.querySelectorAll("[data-guest]").forEach(b=>b.onclick=()=>{close();setGuest(true);home()});
}
const installed=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const invited=/[?&](room|code|kelas|inbox)=|access_token|error_description/.test(location.search+location.hash);
let done=false;
function check(){
  const gate=document.querySelector("#app .gate");
  if((typeof user!="undefined"&&user)||document.querySelector("#app .view")){done=false;close();return}
  if(gate&&!done&&!installed&&!invited){done=true;show()}
}
new MutationObserver(check).observe(document.getElementById("app"),{childList:true});
check();
})();
