/* =====================================================================
   ТЕЛЕФОН: отдельное окно с приложениями (Телега, Скам, КВ). Правь контент ниже.
   Открывается: кнопкой «Телефон» (после set:{phone:1}) или сценой с phone:"join".
   ===================================================================== */
const SCHEDULE = [["Пн","1 пара · Сети · 112","2 пара · Практика · 112"],["Вт","1 пара · Безопасность · 112","2 пара · Основы ОС · 112"],
  ["Ср","Подготовка к демо-экзамену · 112"],["Чт","1 пара · Базы данных · 112","2 пара · Практика · 112"],["Пт","Консультация по демо-экзамену · 112"]];
// ответы персонажей в личке: t = [мало, средне, много симпатии], kw = [[регулярка по тексту, ответ]]
const REPLIES = {
  yar:{t:[["Привет. Ты как?","Ага, понял."],["Привет! Булочку уже взял{|а}?","Спасибо, что написал{|а}."],["Привет! Идёшь в буфет? Я как раз за водой.","Рад, что ты пишешь."]],
    kw:[["булоч|вода|лимон","Лимонная вода — всегда. Могу и тебе взять."],["батончик","Беру два, как обычно."],["леха|лёха","Он просто мало пишет. Это нормально."]]},
  kira:{t:[["Привет. По расписанию — смотри закреп.","Хорошо."],["Привет. Как первые дни?","Ага, поняла."],["Привет. Рада, что написал{|а}.","Если что — пиши, не стесняйся."]],
    kw:[["расписан","Закреплено в чате группы."],["ведомост|отмет","Тебя уже отметила."],["демо|экзамен","Скоро поделим задание."]]},
  ilya:{t:[["Привет! Если что — обращайся, я всё улажу.","О, {n}! Как тебе у нас?"],["Привет! Расскажи, как первые дни?","Ха, ты быстро осваиваешься!"],["Всегда рад поболтать!","Давай как-нибудь все вместе куда-нибудь выберемся."]],
    kw:[["оптимус|трансформ|робот","О, ты тоже любишь? Сразу видно человека."],["староста|кира","Кира нормальная, просто стеснительная."],["помо|проблем","Я как Депутат всё улажу."]]},
  lesha:{t:[["Привет.","Ок.","Понял."],["Да, нормально.","Пойдёт.","Ага."],["Нормально. Сам как?","Ладно, рассказывай.","Ну, давай."]],
    kw:[["привет|здаров","Привет."],["спасибо|благодар","Не за что."],["демо|экзамен","Разберёмся."],["чак|пекарн","Можно."]]},
  andr:{t:[["Привет! Чем могу помочь?","Спрашивай, если что по технике."],["О, {n}! Что нового?","Давай, сейчас отвечу."],["Ха, ну ты даёшь.","Заходи вечером в Чак-Чак, обсудим."]],
    kw:[["техник|комп|сайт|сеть|сети","Скинь, посмотрю. По технике вывезу."],["демо|экзамен","Разберём по шагам, не парься."],["чак|пекарн","Чак-Чак — это святое."]]}
};
// базовые фразы: привет, пока, как дела, как здоровье и др. (на них отвечают все, у каждого — свой голос)
const INTENTS = [["greet","прив|здаров|хай|добрый|доброе|\\bку\\b"],["bye","пока|до свид|споки|бывай|до завтра|удачи"],["how","как дела|как ты|как жизнь|что нового|как сам"],
  ["health","здоровь|самочувств|болеешь|болен|заболел|температур|простуд"],["thanks","спасибо|благодар"],["sorry","прости|извин|виноват"],["doing","чем занят|что делаешь|чем занимаешься"],
  ["where","где ты|ты где"],["invite","пойд[её]м|пошли|погуляем|встретимся|сходим"],["help","помоги|помощ|выручи"],["joke","шутк|анекдот|смешн"],["love","скучаю|люблю|нравишься"],
  ["weather","погод|холодно|снег|мороз"],["food","голод|поесть|еда|обед|чай|кофе|булоч"],["study","пара|урок|домашк|экзамен|демо|курсач"]];
const intentOf = low => { for (const [k, re] of INTENTS) if (new RegExp(re).test(low)) return k; return null; };
const SAY = {
  yar:{greet:"Привет. Рад, что написал{|а}.",bye:"Пока. Заходи в буфет.",how:"Нормально. Сегодня булочки вкусные.",health:"Хорошо, только чуть простыл. Лимонная вода помогает.",thanks:"Не за что.",sorry:"Да ничего, всё нормально.",doing:"Стою в очереди в буфет.",where:"В буфете, где ещё.",invite:"Можно. Только давай недолго.",help:"Постараюсь помочь.",joke:"Я не умею шутить, но Андрей знает пару.",love:"Эм… спасибо. Мне приятно.",weather:"Холодно. Хорошо, что есть горячий чай.",food:"Булочку или батончик? Я за обе.",study:"Давай разберём вместе."},
  kira:{greet:"Привет.",bye:"Пока. Не забудь про ведомость.",how:"Нормально. Сверяю списки.",health:"Всё в порядке, спасибо, что спросил{|а}.",thanks:"Пожалуйста.",sorry:"Ничего страшного.",doing:"Заполняю ведомость.",where:"В аудитории 112.",invite:"Давай в другой раз, мне надо закончить.",help:"Что нужно? Скажи конкретно.",joke:"Это было неожиданно смешно.",love:"Ой. Я не знаю, что ответить.",weather:"Холодно, но на улице красиво.",food:"Чай в термосе у меня всегда с собой.",study:"Расписание закреплено в чате."},
  ilya:{greet:"Привет-привет! Депутат на связи!",bye:"Пока! Если что — я рядом.",how:"Отлично! Опять что-то улаживаю.",health:"Здоров как бык. А ты не болеешь?",thanks:"Обращайся, это моя работа!",sorry:"Да забей, с кем не бывает.",doing:"Полирую Оптимуса и улаживаю вопросы.",where:"Везде и нигде. Но чаще у кабинета.",invite:"Конечно! Я за любую движуху.",help:"Сейчас всё решим, рассказывай.",joke:"Почему сисадмин не ходит в лес? Там нет вайфая.",love:"Ха, мило. Я тоже тебя ценю.",weather:"Мороз! Самое время за чаем.",food:"Я бы сейчас съел весь буфет.",study:"Демо-экзамен — ерунда. Главное не паниковать."},
  lesha:{greet:"Привет.",bye:"Пока.",how:"Нормально. Ты как?",health:"Нормально. Не болею.",thanks:"Не за что.",sorry:"Ладно, забыли.",doing:"Сижу, слушаю музыку.",where:"Недалеко.",invite:"Можно. Во сколько?",help:"Что случилось?",joke:"Ха. Ну, нормально.",love:"Не знаю, что на это сказать.",weather:"Холодно. Ничего нового.",food:"Чай был бы кстати.",study:"Разберёмся."},
  andr:{greet:"Привет! Что нового?",bye:"Давай, до связи!",how:"Всё огонь. Чиню чужие компы.",health:"Живой, здоровый. Кофе помогает.",thanks:"Да ладно, не за что.",sorry:"Забей, не парься.",doing:"Ковыряюсь в железе.",where:"В компьютерном классе, где ещё.",invite:"Я за! Чак-Чак?",help:"Скинь подробности, посмотрю.",joke:"— Как дела? — Не работает, перезагрузи. Классика.",love:"Ха, спасибо. Приятно.",weather:"Холод — отличный повод посидеть в тёплой пекарне.",food:"Чак-Чак — это святое.",study:"По технике вывезу, не волнуйся."}
};
Object.keys(SAY).forEach(k => REPLIES[k].i = SAY[k]);
Object.assign(RAND.mom,{i:{greet:"Привет, {родной|родная}!",bye:"Целую. Береги себя.",how:"У меня всё хорошо. Главное — как ты.",health:"Не болей, одевайся тепло.",thanks:"Всегда пожалуйста.",sorry:"Ну что ты, всё хорошо.",doing:"Готовлю ужин, думаю о тебе.",where:"Дома, жду тебя.",invite:"Приезжай на выходные, испеку пирог.",help:"Конечно, говори, что нужно.",love:"И я тебя очень люблю.",weather:"Шапку надень!",food:"Купи нормальной еды, не только булки.",study:"Ты у меня умница, всё получится."}});
Object.assign(RAND.dad,{i:{greet:"Привет.",bye:"Давай. Звони.",how:"Нормально, работаю. Как ты там?",health:"Всё в порядке. Ты не болеешь?",thanks:"Не за что.",sorry:"Ничего, бывает.",doing:"На работе, потом домой.",where:"На работе.",invite:"В выходные можем съездить на рыбалку.",help:"Скажи, чем помочь.",love:"Я тоже, {сын|дочка}.",weather:"Холодно, одевайся.",food:"Не забывай нормально питаться.",study:"Главное — не запускай."}});
Object.assign(RAND.gran,{i:{greet:"Здравствуй, {мой хороший|моя хорошая}!",bye:"Целую, звони бабушке.",how:"Всё хорошо, только давление. Ты как?",health:"Давление скачет, но держусь. Ты шапку носишь?",thanks:"Да что ты, милый.",sorry:"Ничего, ничего.",doing:"Вяжу носки, смотрю сериал.",where:"Дома, у окна.",invite:"Приезжай, пирожки испеку.",help:"Чем смогу, помогу.",love:"И я тебя люблю, {внучек|внучка}.",weather:"Мороз крепкий, шарф надень!",food:"Вот пирожков бы тебе.",study:"Учись, {внучек|внучка}, пригодится."}});
Object.assign(RAND.tema,{i:{greet:"О, привет! Давно не писал{|а}!",bye:"Давай, до связи!",how:"Норм. Скучно без тебя на парах.",health:"Жив-здоров, а ты?",thanks:"Да без проблем.",sorry:"Забей, мы же друзья.",doing:"Сижу на паре, ничего не слушаю.",where:"В старом колледже, где ещё.",invite:"Приезжай на выходные, посидим!",help:"Расскажи, что случилось.",joke:"Анекдот про сисадмина: всё работает, пока не трогаешь.",love:"Ха, я тоже скучаю.",weather:"Холодрыга, как у вас?",food:"Сходим в столовую? Хотя ты уже далеко.",study:"Курсач сдал{|а}? Я пока нет."}});
const GROUP = {kira:["Напоминаю: ведомость закрывается в 9:00.","Хорошо."], ilya:["Согласен!","Это надо обсудить на перемене."], andr:["+","Да, я за."], yar:["ага","Поддерживаю."], lesha:["ок","Ага."]};
const KVPOSTS = [["ilya","Новый Оптимус в коллекции. Берегите нервы.",12],["andr","Кто сегодня в Чак-Чак?",7],["kira","Напоминание: ведомость закрывается в 9:00.",25],["yar","Лимонная вода закончилась. Печаль.",5]];
const MOM = {q:"Как первый день на новом месте? Ты поел{|а}?", opts:["Всё хорошо, мам.","Непросто, но справляюсь.","Расскажу вечером."],
  ans:["Я рада. Не забывай кушать.","Ты у меня сильн{ый|ая}. Всё получится.","Хорошо, жду. Люблю тебя."], end:"Я тобой горжусь."};

// случайные контакты: родные и знакомые (отвечают по ключевым словам, без кармы)
const RAND = {
  mom:{n:"Мама", col:"#c96f8a", seed:"Как первый день на новом месте? Ты поел{|а}?", t:["Хорошо, {родной|родная}. Только не забывай кушать.","Я за тебя переживаю. Позвони, как сможешь.","Умница. Я тобой горжусь."], kw:[["поел|еда|голод","Суп в контейнере, не забудь разогреть."],["деньги","Переведу, не волнуйся."],["люблю","И я тебя, {мой родной|моя родная}."]]},
  dad:{n:"Папа", col:"#5b8fc7", seed:"Пропуск в колледж получил{|а}? Если нет, зайди в учебную часть.", t:["Понял. Если что, звони.","Молодец.","Держись, всё получится."], kw:[["пропуск|документ","Папку с документами я положил в нижний ящик."],["деньги","Скину на карту."]]},
  gran:{n:"Бабушка", col:"#d9a441", seed:"Звони, как сможешь, {мой хороший|моя хорошая}. Пирожки в субботу будут.", t:["Береги себя, {внучек|внучка}.","Шапку надень, на улице холодно.","Целую, {мой родной|моя родная}."], kw:[["пирож|еда","Испеку твои любимые."],["холод|зима","Шарф надень!"]]},
  tema:{n:"Тёма · старый колледж", col:"#6bb38a", seed:"Ну как там на новом месте? Расскажи, какая группа.", t:["Ха, держись там.","Рассказывай подробности!","Скучаю по нашим парам, если честно."], kw:[["групп|одногруппник","Расскажи, какие они там."],["привет|как дела","Нормально. У нас без тебя скучно."]]},
  shop:{n:"Доставка", col:"#8a8fa8", seed:"Ваш заказ №4172 будет доставлен сегодня до 18:00.", t:["Это автоматический чат, ответ не требуется."], kw:[]}
};
const replyRand = (k, text) => { const R = RAND[k], low = text.toLowerCase(); const it = intentOf(low); if (it && R.i && R.i[it]) return R.i[it]; for (const [re, ans] of R.kw) if (new RegExp(re).test(low)) return ans; return pick(R.t); };
// ---------- служебное ----------
const PH = () => {
  if (!S.ph) S.ph = {joined:false, t:0, chats:{}, unread:{}, likes:{}, status:"Новый год — новый колледж", sk:{ann:false, mom:[], step:0}};
  const q = S.ph;
  if (!q.seeded){ q.seeded = true; Object.keys(RAND).forEach((k, i) => { q.chats[k] = [{f:k, t:fmt(RAND[k].seed), c:"09:0" + (3 + i)}]; q.unread[k] = 1; }); }
  return q;
};
const nm = k => k === "me" ? S.name : (S.f["m_" + k] ? CHARS[k][0] : "???");
const pick = a => a[Math.floor(Math.random() * a.length)];
const esc = s => String(s).replace(/[&<>]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
const clock = () => { const t = 560 + PH().t; return String(Math.floor(t / 60) % 24).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); };
const LOGO = `<svg class="logo" viewBox="0 0 48 48"><defs><linearGradient id="tg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5bb8f0"/><stop offset="1" stop-color="#2b6fd6"/></linearGradient></defs><circle cx="24" cy="24" r="23" fill="url(#tg)"/><path d="M11 19h24l-2.5 11h-19z" fill="#c68a4a" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/><path d="M35 24l8-6" stroke="#fff" stroke-width="2" stroke-linecap="round"/><g fill="#ffffff33" stroke="#fff" stroke-width="1.6"><circle cx="17" cy="34" r="4.5"/><circle cx="30" cy="34" r="4.5"/></g><path d="M17 29.5v9M12.5 34h9M30 29.5v9M25.5 34h9" stroke="#fff" stroke-width="1"/></svg>`;
const av = k => RAND[k] ? `<div class="av gr" style="background:${RAND[k].col}">${esc(RAND[k].n[0])}</div>` : k === "group" ? `<div class="av gr">СА</div>` : EMO[k] ? `<img class="av" src="assets/emo/${k}_n.png" alt="">` : `<div class="av gr">${esc((CHARS[k] || [k])[0][0])}</div>`;
let phApp = null, phChat = null, phTyping = null, phShownFor = null;

function phTop(title, extra){ return `<div class="top"><button data-act="back">‹</button>${extra || ""}<b>${title}</b></div>`; }
function render(){
  if (typeof FN !== "undefined" && phApp !== "fn") FN.leave();
  const p = PH(); let h;
  if (!phApp){
    const ub = Object.values(p.unread).reduce((a, b) => a + b, 0);
    h = `<div class="home"><div class="grid">
      <button class="ico" data-act="app" data-a="tg">${LOGO}<span>Телега</span>${ub ? `<i class="bd">${ub}</i>` : ""}</button>
      <button class="ico" data-act="app" data-a="sk"><div class="ic sk">С</div><span>Скам</span></button>
      <button class="ico" data-act="app" data-a="kv"><div class="ic kv">КВ</div><span>КВ</span></button>
      <button class="ico" data-act="app" data-a="fn"><div class="ic fn">5</div><span>5 ночей</span></button>
      <button class="ico" data-act="app" data-a="mus"><div class="ic mu">♫</div><span>Музыка</span></button>
      <div class="ico dis"><div class="ic g">✎</div><span>Заметки</span></div></div></div>`;
  } else h = phApp === "tg" ? (phChat ? tgChat(phChat) : tgList()) : phApp === "sk" ? skam() : phApp === "mus" ? musicApp() : phApp === "fn" ? FN.screen() : kv();
  $("#phone").innerHTML = `<div class="ph"><div class="sb"><span>${clock()}</span><span>LTE ▮▮▮▯</span></div><div class="scr">${h}</div><div class="navb"><button data-act="home" aria-label="Домой"></button></div></div><button class="xph" data-act="close">Убрать телефон ✕</button>`;
  if (phApp === "tg" && phChat && phChat !== "invite" && phChat !== "sched") renderMsgs();
  if (phApp === "fn") FN.mount();
}
// ---------- Телега ----------
const chatList = () => { const o = []; if (PH().joined){ o.push("group"); ["yar","kira","ilya","lesha","andr"].forEach(k => { if (S.f["m_" + k]) o.push(k); }); } return o.concat(Object.keys(RAND)); };   // одногруппники и группа — только после вступления
const chatName = c => c === "group" ? "СА-423/1 Сисадмины" : RAND[c] ? RAND[c].n : nm(c);
const lastOf = c => { const m = (PH().chats[c] || []).slice(-1)[0]; return m ? (m.f === "sys" ? "" : m.f === "me" ? "Вы: " : c === "group" ? nm(m.f) + ": " : "") + m.t : "Нет сообщений"; };
function tgList(){
  const p = PH();
  const rows = chatList().map(c => `<button class="row" data-act="chat" data-c="${c}">${av(c)}<div class="rt"><b>${chatName(c)}</b><small>${esc(lastOf(c))}</small></div>${p.unread[c] ? `<i class="bd">${p.unread[c]}</i>` : ""}</button>`).join("");
  const inv = (p.joined || !S.f.invite) ? "" : `<button class="row" data-act="chat" data-c="invite">${av("group")}<div class="rt"><b>Приглашение в группу</b><small>СА-423/1 Сисадмины</small></div><i class="bd">1</i></button>`;
  return `<div class="tg">${phTop("Телега")}<div class="list">${inv}${rows || (inv ? "" : "<p class='empty'>Пока нет чатов</p>")}</div></div>`;
}
const statText = c => phTyping && phTyping.chat === c ? (c === "group" ? nm(phTyping.who) + " печатает…" : "печатает…") : (c === "group" ? "25 участников" : "в сети");
function tgChat(c){
  if (c === "invite") return `<div class="tg">${phTop("Телега")}<div class="invite">${LOGO}<h3>СА-423/1 Сисадмины</h3><p>25 участников</p><p class="sm">Вас пригласила ${nm("kira")} (староста)</p><button class="jbtn" data-act="join">Вступить в группу</button></div></div>`;
  if (c === "sched") return `<div class="tg">${phTop("Расписание")}<div class="sched">${SCHEDULE.map(r => `<b>${r[0]}</b> — ${r.slice(1).join("; ")}`).join("<br>")}</div></div>`;
  return `<div class="tg">${phTop("", av(c) + `<div class="rt"><b>${chatName(c)}</b><small id="stat">${statText(c)}</small></div>`)}${c === "group" ? `<button class="pin" data-act="sched">Закреплено: расписание на неделю</button>` : ""}<div id="msgs"></div><div class="inp"><input id="phin" maxlength="140" placeholder="Сообщение" autocomplete="off"><button data-act="send">➤</button></div></div>`;
}
function renderMsgs(){
  const box = $("#msgs"); if (!box) return;
  box.innerHTML = (PH().chats[phChat] || []).map(m => m.f === "sys" ? `<div class="sysm">${esc(m.t)}</div>`
    : `<div class="msg${m.f === "me" ? " me" : ""}">${m.f !== "me" && phChat === "group" ? `<b style="color:${CHARS[m.f][1]}">${nm(m.f)}</b>` : ""}${esc(m.t)}<small>${m.c}</small></div>`).join("");
  box.scrollTop = box.scrollHeight;
}
function setStat(){ const e = $("#stat"); if (e) e.textContent = statText(phChat); }
function push(chat, f, t, raw){
  const p = PH(); p.t++; (p.chats[chat] = p.chats[chat] || []).push({f, t: raw ? t : fmt(t), c: clock()});
  const here = phoneOpen && phApp === "tg" && phChat === chat;
  if (f !== "me" && f !== "sys" && !here) p.unread[chat] = (p.unread[chat] || 0) + 1;
  if (here) renderMsgs(); else if (phoneOpen && (!phApp || (phApp === "tg" && !phChat))) render();
}
function botReply(chat, who, text){
  phTyping = {chat, who}; setStat();
  setTimeout(() => { phTyping = null; push(chat, who, text); setStat(); }, 1300 + Math.random() * 1200);
}
function replyFor(k, text){
  const R = REPLIES[k], v = S.aff[k], low = text.toLowerCase(); const it = intentOf(low); if (it && R.i && R.i[it]) return R.i[it];
  for (const [re, ans] of R.kw) if (new RegExp(re).test(low)) return ans;
  return pick(R.t[v < 1 ? 0 : v < 3 ? 1 : 2]);
}
function send(){
  const i = $("#phin"), t = i && i.value.trim(); if (!t) return;
  i.value = ""; const c = phChat; push(c, "me", t, true);
  if (c === "group") ["kira","ilya","andr","yar","lesha"].sort(() => Math.random() - .5).slice(0, 2).forEach((k, j) => setTimeout(() => botReply("group", k, pick(GROUP[k])), 700 + j * 2100));
  else if (RAND[c]) botReply(c, c, replyRand(c, t));
  else { if (!S.f["dm_" + c]){ S.f["dm_" + c] = 1; S.aff[c] += 1; } botReply(c, c, replyFor(c, t)); }
}
function joinGroup(){
  const p = PH(); if (p.joined) return; p.joined = true;
  push("group", "sys", `${nm("kira")} добавила вас в группу «СА-423/1 Сисадмины»`); push("group", "sys", "{n} вступил{|а} в группу");
  [["kira","Добавила {n}. Расписание закреплено."],["ilya","Добро пожаловать!"],["andr","привет"],["yar","привет!"],["lesha","привет"]].forEach(([k, t], i) => setTimeout(() => push("group", k, t), 1200 + i * 1300));
}
// ---------- Скам ----------
function skam(){
  const s = PH().sk;
  if (phChat === "ann"){
    return `<div class="sk">${phTop("Колледж · Объявления")}<div class="chat"><div class="msg">Колледж<br>Напоминаем: до конца недели выберите партнёра для демо-экзамена. Расписание — в чате группы.</div>${s.ann ? `<div class="sysm">Прочитано</div>` : ""}</div>${s.ann ? "" : `<div class="opts"><button class="q" data-act="ann">Принято</button></div>`}</div>`;
  }
  if (phChat === "mom"){
    const m = [["Мама", MOM.q]].concat(s.mom).map(([w, t]) => `<div class="msg${w === "me" ? " me" : ""}">${w === "me" ? "" : "<b>Мама</b>"}${esc(fmt(t))}</div>`).join("");
    return `<div class="sk">${phTop("Мама")}<div class="chat">${m}</div>${s.step ? "" : `<div class="opts">${MOM.opts.map((t, i) => `<button class="q" data-act="mom" data-i="${i}">${t}</button>`).join("")}</div>`}</div>`;
  }
  return `<div class="sk">${phTop("Скам")}<div class="list"><button class="row" data-act="chat" data-c="ann"><div class="av gr">К</div><div class="rt"><b>Колледж · Объявления</b><small>Напоминаем: до конца недели…</small></div>${s.ann ? "" : `<i class="bd">1</i>`}</button><button class="row" data-act="chat" data-c="mom"><div class="av gr">М</div><div class="rt"><b>Мама</b><small>${s.step ? MOM.end : "Как первый день на новом месте?"}</small></div>${s.step ? "" : `<i class="bd">1</i>`}</button></div></div>`;
}
// ---------- Плеер ----------
function musicApp(){
  const c = MUSIC.current(), on = CFG.mus;
  return `<div class="mu">${phTop("Плеер")}<div class="np"><div class="disc${on ? "" : " off"}"></div><b>${c ? c.name : "—"}</b><small>${CFG.trk === "auto" ? "Режим: по сцене" : "Выбрано вручную"}</small><div class="ctl"><button data-act="mprev">⏮</button><button data-act="mplay">${on ? "❚❚" : "▶"}</button><button data-act="mnext">⏭</button></div><input type="range" id="mvol" min="0" max="100" value="${CFG.vol}"></div><div class="list">${MUSIC.tracks.map(t => `<button class="row" data-act="mtrk" data-t="${t.id}"><div class="av gr">♪</div><div class="rt"><b>${t.name}</b><small>${CFG.trk === t.id ? "играет" : "выбрать"}</small></div></button>`).join("")}<button class="row" data-act="mauto"><div class="av gr">A</div><div class="rt"><b>Авто (по сцене)</b></div></button></div></div>`;
}
// ---------- КВ ----------
function kv(){
  const p = PH();
  const posts = KVPOSTS.map(([k, t, n], i) => `<div class="post">${av(k)}<div><b>${nm(k)}</b><p>${t}</p><button class="lk${p.likes[i] ? " on" : ""}" data-act="like" data-i="${i}">♥ ${n + (p.likes[i] ? 1 : 0)}</button></div></div>`).join("");
  return `<div class="kv">${phTop("КВ")}<div class="prof"><div class="av gr">${esc(S.name[0] || "?")}</div><div><b>${esc(S.name)}</b><small>${esc(p.status)}</small></div></div><div class="inp"><input id="kvin" maxlength="60" placeholder="Изменить статус" autocomplete="off"><button data-act="kvs">✓</button></div><div class="feed">${posts}</div></div>`;
}
// ---------- управление ----------
function openPhone(mode){
  phoneOpen = true; $("#phone").classList.remove("hide"); phApp = null; phChat = null;
  if (mode === "join" && !PH().joined){ phApp = "tg"; phChat = "invite"; }
  render();
}
function closePhone(){
  if (typeof FN !== "undefined") FN.leave();
  if (cur && cur.phone === "join") joinGroup();
  phoneOpen = false; $("#phone").classList.add("hide"); phApp = null; phChat = null; phTyping = null;
  if (cur && cur.phone && !cur.ch && !cur.end && !typing){ lockUntil = 0; next(); }
}
$("#phone").addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act, p = PH(), s = p.sk;
  if (a === "close") return closePhone();
  if (a === "home"){ phApp = null; phChat = null; return render(); }
  if (a === "back"){ phChat = phChat === "sched" ? "group" : phChat ? null : (phApp = null); if (phChat === null && phApp === "tg") {} return render(); }
  if (a === "app"){ phApp = b.dataset.a; phChat = null; return render(); }
  if (a === "chat"){ phChat = b.dataset.c; p.unread[phChat] = 0; render(); const i = $("#phin"); if (i) i.focus(); return; }
  if (a === "join"){ joinGroup(); phChat = "group"; p.unread.group = 0; render(); const i = $("#phin"); if (i) i.focus(); return; }
  if (a === "send") return send();
  if (a === "sched"){ phChat = "sched"; return render(); }
  if (a === "ann"){ s.ann = true; return render(); }
  if (a === "mom"){ const i = +b.dataset.i; s.mom.push(["me", MOM.opts[i]], ["Мама", MOM.ans[i]], ["Мама", MOM.end]); s.step = 1; return render(); }
  if (a === "mplay"){ CFG.mus = !CFG.mus; saveCFG(); MUSIC.start(); MUSIC.apply(); return render(); }
  if (a === "mnext" || a === "mprev"){ MUSIC.step(a === "mnext" ? 1 : -1); return render(); }
  if (a === "mtrk"){ MUSIC.setTrack(b.dataset.t); return render(); }
  if (a === "mauto"){ MUSIC.setTrack("auto"); return render(); }
  if (a === "like"){ p.likes[b.dataset.i] = !p.likes[b.dataset.i]; return render(); }
  if (a === "kvs"){ const i = $("#kvin"); if (i && i.value.trim()){ p.status = i.value.trim(); render(); } return; }
});
$("#phone").addEventListener("keydown", e => {
  if (e.key === "Enter"){ if (e.target.id === "phin") send(); if (e.target.id === "kvin") $("#phone").querySelector("[data-act=kvs]").click(); }
});
$("#phone").addEventListener("input", e => { if (e.target.id === "mvol"){ CFG.vol = +e.target.value; saveCFG(); MUSIC.apply(); } });
document.addEventListener("keydown", e => { if (phoneOpen && e.key === "Escape") closePhone(); });
$("#bPh").onclick = e => { e.stopPropagation(); openPhone(); };
