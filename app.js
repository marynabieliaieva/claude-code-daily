/* Claude Code за 5 минут в день — одна глава в день + 5 заданий */
(function () {
  const ALL = window.LESSONS;
  const KEY = 'ccdaily-v1';
  const ordered = () => {
    const adv = ALL.filter(l => l.level === 'adv'), basic = ALL.filter(l => l.level !== 'adv');
    return basic.concat(adv);
  };
  const $app = document.getElementById('app');

  // ---------- state ----------
  const today = () => {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  const dayDiff = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
  const DEF = { done: {}, xp: 0, streak: 0, lastDay: null, speed: 1.5 };
  let S = load();
  let L = ordered();
  function load() {
    try { return Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); }
    catch (e) { return Object.assign({}, DEF); }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); renderStats(); }
  function liveStreak() {
    if (!S.lastDay) return 0;
    return dayDiff(S.lastDay, today()) <= 1 ? S.streak : 0;
  }
  function renderStats() {
    document.getElementById('streak').textContent = liveStreak();
    document.getElementById('xp').textContent = S.xp;
  }
  const nextIndex = () => L.findIndex(l => !S.done[l.id]);
  const doneToday = () => S.lastDay === today();
  const canOpen = i => !!S.done[L[i].id] || i === nextIndex();
  const todayCount = () => (S.today && S.today.day === today()) ? S.today.n : 0;
  const bonusFor = n => n * 15; // бонус за (n+1)-ю главу за день

  // ---------- helpers ----------
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function go(fn) { stopSpeech(); window.scrollTo(0, 0); fn(); }
  document.getElementById('homeBtn').onclick = () => go(home);

  // ---------- speech ----------
  let speaking = false, ruVoice = null, enVoice = null, runId = 0;
  function pickVoice() {
    const vs = speechSynthesis.getVoices();
    ruVoice = vs.find(v => /ru/i.test(v.lang) && /google|milena|irina|svetlana|dariya/i.test(v.name)) || vs.find(v => /^ru/i.test(v.lang)) || null;
    enVoice = vs.find(v => /^en[-_]US/i.test(v.lang) && /google|samantha|natural|aria|jenny|zira/i.test(v.name))
      || vs.find(v => /^en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function speakable(s) {
    return s.replace(/`/g, '').replace(/\*\*/g, '')
      .replace(/(\w)\+(\w)/g, '$1 плюс $2')
      .replace(/~\//g, 'домашняя папка, ')
      .replace(/\s\//g, ' слэш ')
      .replace(/^\//, 'слэш ');
  }
  function stopSpeech() {
    speaking = false;
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    document.querySelectorAll('.reading').forEach(e => e.classList.remove('reading'));
    const b = document.getElementById('playBtn'); if (b) b.textContent = '🔊 Слушать';
  }
  function speakAll(nodes) {
    if (!('speechSynthesis' in window)) { alert('Этот браузер не умеет читать текст вслух. Попробуйте Chrome или Safari.'); return; }
    if (speaking) { stopSpeech(); return; }
    speaking = true;
    document.getElementById('playBtn').textContent = '⏹ Стоп';
    const run = ++runId;
    let i = 0, parts = [];
    // Абзац делится на куски: русские читает русский голос, английские слова — английский.
    // Если английского голоса нет, весь абзац читает русский голос, как раньше.
    const say = () => {
      if (!speaking || run !== runId) return;
      if (!parts.length) { next(); return; }
      const p = parts.shift();
      const u = new SpeechSynthesisUtterance(p.text);
      if (p.lang === 'en') { u.lang = enVoice.lang; u.voice = enVoice; }
      else { u.lang = 'ru-RU'; if (ruVoice) u.voice = ruVoice; }
      u.rate = S.speed;
      u.onend = say; u.onerror = say;
      speechSynthesis.speak(u);
    };
    const next = () => {
      if (run !== runId) return;
      document.querySelectorAll('.reading').forEach(e => e.classList.remove('reading'));
      if (!speaking || i >= nodes.length) { stopSpeech(); return; }
      const el = nodes[i++];
      el.classList.add('reading');
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const text = speakable(el.dataset.say || el.textContent);
      parts = enVoice && window.SPEECH ? window.SPEECH.segments(text) : [{ lang: 'ru', text }];
      say();
    };
    speechSynthesis.cancel();
    next();
  }

  // ---------- home ----------
  function home() {
    const ni = nextIndex();
    const doneCount = Object.keys(S.done).filter(id => L.some(l => l.id === id)).length;
    const pct = Math.round(doneCount / L.length * 100);
    let heroText;
    if (ni === -1) heroText = 'Вы прошли весь курс! 🎉 Можно повторять любые главы.';
    else if (todayCount() > 0) heroText = `Сегодня пройдено глав: <b>${todayCount()}</b> 🔥 Следующая — <b>${esc(L[ni].title)}</b>, за неё бонус <b>+${bonusFor(todayCount())} ⭐</b>. Чем больше глав за день, тем больше бонус!`;
    else heroText = 'Сегодня: <b>' + esc(L[ni].title) + '</b> — около 5 минут. Каждая следующая глава за день даёт бонус ⭐';

    $app.innerHTML = `
      <section class="hero">
        <h1>Привет! 👋</h1>
        <p>${heroText}</p>
        <div class="progress"><i style="width:${pct}%"></i></div>
        <p style="margin:8px 0 0;font-size:14px">Пройдено ${doneCount} из ${L.length} глав</p>
      </section>
      <div class="path">
        ${L.map((l, i) => {
          const st = S.done[l.id] ? 'done' : (i === ni && canOpen(i) ? 'current' : (canOpen(i) ? '' : 'locked'));
          const icon = S.done[l.id] ? '⭐' : (st === 'locked' ? '🔒' : l.emoji);
          const lvl = l.level === 'adv' ? 'adv' : 'basic';
          const head = (i === 0 || (L[i - 1].level === 'adv' ? 'adv' : 'basic') !== lvl)
            ? `<div class="module ${lvl}">${lvl === 'adv' ? '🚀 Продвинутый уровень · нюансы и глубина' : '🌱 Основы'} <span>${plural(L.filter(x => (x.level === 'adv' ? 'adv' : 'basic') === lvl).length)}</span></div>` : '';
          const shift = [0, 55, 0, -55][i % 4];
          return `${head}<div class="node ${i === ni ? 'cur' : ''}" style="transform:translateX(${shift}px)"><button class="bubble ${st} ${lvl}" data-i="${i}" aria-label="${esc(l.title)}">${icon}</button><small>${i + 1}. ${esc(l.title)}</small></div>`;
        }).join('')}
      </div>
      <div class="tip">
        <h3>⏰ Напоминание каждый день</h3>
        <p style="margin:0 0 10px">Добавьте событие в календарь телефона — он будет напоминать про урок каждый день со ссылкой на это приложение.</p>
        <div class="row"><label>Время: <input type="time" id="remTime" value="09:00"></label>
        <button class="btn blue small" id="remBtn">Добавить в календарь</button></div>
      </div>
      <div class="tip" ${standalone ? 'hidden' : ''}>
        <h3>📱 Значок на рабочем столе</h3>
        ${installEvt ? `<button class="btn blue small" id="installBtn">Установить на телефон</button>`
          : `<p style="margin:0">Chrome: меню <b>⋮</b> → <b>«Добавить на главный экран»</b> (или «Установить приложение»). iPhone, Safari: кнопка <b>«Поделиться»</b> → <b>«На экран Домой»</b>.</p>`}
      </div>`;
    const ib = document.getElementById('installBtn');
    if (ib) ib.onclick = async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; home(); };
    const cur = $app.querySelector('.bubble.current');
    if (cur && ni > 2) cur.scrollIntoView({ block: 'center' });
    $app.querySelectorAll('.bubble').forEach(b => b.onclick = () => {
      const i = +b.dataset.i;
      if (canOpen(i)) go(() => lesson(i));
      else alert('Сначала пройдите предыдущие главы 🙂');
    });
    document.getElementById('remBtn').onclick = () => reminder(document.getElementById('remTime').value || '09:00');
  }

  function reminder(time) {
    const [h, m] = time.split(':');
    const d = new Date(); d.setDate(d.getDate() + 1);
    const ymd = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    const url = location.href.split('#')[0];
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ccdaily//RU', 'BEGIN:VEVENT',
      'UID:ccdaily-' + Date.now() + '@local',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
      'DTSTART:' + ymd + 'T' + h + m + '00', 'DURATION:PT10M', 'RRULE:FREQ=DAILY',
      'SUMMARY:✳️ Урок Claude Code (5 минут)', 'DESCRIPTION:Глава дня + 5 заданий: ' + url, 'URL:' + url,
      'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Пора на урок Claude Code', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'claude-code-urok.ics';
    document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------- lesson ----------
  function lesson(i) {
    const l = L[i];
    const speeds = [1, 1.25, 1.5, 2];
    $app.innerHTML = `
      <div class="lesson-head"><span class="em">${l.emoji}</span><div><div class="meta" style="margin:0">${l.level === 'adv' ? '🚀 Продвинутый · ' : '🌱 Основы · '}Глава ${i + 1} из ${L.length}</div><h2>${esc(l.title)}</h2></div></div>
      <div class="player">
        <button class="btn blue" id="playBtn">🔊 Слушать</button>
        <div class="speed">${speeds.map(s => `<button data-s="${s}" class="${s === S.speed ? 'on' : ''}">${s}×</button>`).join('')}</div>
      </div>
      <div class="text" id="txt">
        ${l.text.map(p => `<p>${fmt(p)}</p>`).join('')}
        <div class="key"><h3>🧠 Запомни</h3><ul>${l.key.map(k => `<li>${fmt(k)}</li>`).join('')}</ul></div>
      </div>
      ${l.src ? `<div class="src">Источник: <a href="${l.src}" target="_blank" rel="noopener">официальная документация</a></div>` : ''}
      <div class="footer-cta"><div><button class="btn" id="toQuiz">Перейти к заданиям 💪</button></div></div>`;
    const keyBox = $app.querySelector('.key');
    keyBox.dataset.say = 'Запомни. ' + l.key.join('. ');
    document.getElementById('playBtn').onclick = () => speakAll([...$app.querySelectorAll('#txt p'), keyBox]);
    $app.querySelectorAll('.speed button').forEach(b => b.onclick = () => {
      S.speed = +b.dataset.s; save();
      $app.querySelectorAll('.speed button').forEach(x => x.classList.toggle('on', x === b));
      if (speaking) { stopSpeech(); }
    });
    document.getElementById('toQuiz').onclick = () => go(() => quiz(i));
  }

  // ---------- quiz ----------
  function quiz(i) {
    const l = L[i];
    let queue = l.quiz.map((q, n) => ({ q, n }));
    const total = queue.length;
    const firstTry = new Set(), solved = new Set();
    let mistakes = 0;

    function step() {
      if (!queue.length) return finish(i, firstTry.size, total, mistakes);
      const { q, n } = queue[0];
      const tf = q.type === 'tf';
      const opts = tf ? [{ t: 'Правда ✅', ok: q.a === true }, { t: 'Неправда ❌', ok: q.a === false }]
        : shuffle(q.o.map((t, k) => ({ t, ok: k === q.a })));
      const retry = solved.has(n) === false && queue[0].retry;
      $app.innerHTML = `
        <div class="qtop"><button class="x" id="quit" aria-label="Выйти">✕</button><div class="qbar"><i style="width:${solved.size / total * 100}%"></i></div></div>
        <div class="qtype">${retry ? '🔁 Ещё раз' : (tf ? 'Правда или нет?' : 'Выберите ответ')}</div>
        <p class="qtext">${fmt(q.q)}</p>
        <div class="opts">${opts.map((o, k) => `<button class="opt" data-k="${k}">${fmt(o.t)}</button>`).join('')}</div>
        <div class="footer-cta" id="cta"><div><button class="btn" id="check" disabled>Проверить</button></div></div>`;
      let sel = null;
      document.getElementById('quit').onclick = () => { if (confirm('Выйти? Прогресс этой главы не сохранится.')) go(home); };
      $app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        sel = +b.dataset.k;
        $app.querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === b));
        document.getElementById('check').disabled = false;
      });
      document.getElementById('check').onclick = () => {
        const ok = opts[sel].ok;
        const btns = $app.querySelectorAll('.opt');
        btns.forEach((b, k) => { b.disabled = true; b.classList.remove('sel'); if (opts[k].ok) b.classList.add('ok'); });
        const item = queue.shift();
        if (ok) { solved.add(n); if (!item.retry) firstTry.add(n); buzz(30); }
        else { btns[sel].classList.add('bad'); mistakes++; queue.push({ q, n, retry: true }); buzz([60, 40, 60]); }
        document.getElementById('cta').remove();
        const fb = document.createElement('div');
        fb.className = 'feedback ' + (ok ? 'good' : 'wrong');
        fb.innerHTML = `<div><h3>${ok ? pick(['Отлично! 🎉', 'Верно! 👏', 'Супер! ⭐', 'Так держать! 💪']) : 'Не совсем 🙈'}</h3>
          <p>${fmt(q.why || '')}${ok ? '' : ' <i>Этот вопрос вернётся в конце.</i>'}</p>
          <button class="btn" id="cont">Продолжить</button></div>`;
        document.body.appendChild(fb);
        document.getElementById('cont').onclick = () => { fb.remove(); window.scrollTo(0, 0); step(); };
      };
    }
    step();
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function plural(n) { const m10 = n % 10, m100 = n % 100; return n + ' ' + (m10 === 1 && m100 !== 11 ? 'глава' : (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? 'главы' : 'глав')); }
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };

  function finish(i, perfect, total, mistakes) {
    const l = L[i];
    const first = !S.done[l.id];
    const prevToday = todayCount();
    const bonus = first ? bonusFor(prevToday) : 0;
    const gained = first ? perfect * 10 + 20 + bonus : perfect * 2;
    if (first) {
      const t = today();
      S.today = { day: t, n: prevToday + 1 };
      if (S.lastDay !== t) {
        S.streak = (S.lastDay && dayDiff(S.lastDay, t) === 1) ? S.streak + 1 : 1;
        S.lastDay = t;
      }
      S.done[l.id] = t;
    }
    S.xp += gained; save();
    const acc = Math.round(total / (total + mistakes) * 100);
    $app.innerHTML = `
      <div class="finish">
        <div class="big">${acc === 100 ? '🏆' : '🎉'}</div>
        <h2>Глава пройдена!</h2>
        <p>${esc(l.title)}</p>
        <div class="cards">
          <div class="card"><div>Опыт</div><div>+${gained} ⭐</div></div>
          <div class="card g"><div>Точность</div><div>${acc}%</div></div>
          <div class="card b"><div>Серия</div><div>${liveStreak()} 🔥</div></div>
        </div>
        ${bonus ? `<p style="font-weight:800;color:#a560e8">Комбо дня ×${prevToday + 1}! Бонус +${bonus} ⭐</p>` : ''}
        <p style="color:var(--muted)">${nextIndex() === -1 ? 'Вы прошли весь курс! 🏆' : (first ? `Сегодня глав: ${todayCount()} 🔥 Ещё одна — и бонус +${bonusFor(todayCount())} ⭐` : 'Повторение — мать учения 😉')}</p>
      </div>
      <div class="footer-cta"><div>
        ${nextIndex() !== -1 ? `<button class="btn" id="nextCh" style="margin-bottom:10px">Ещё глава! +${bonusFor(todayCount())} ⭐ бонус 🚀</button>` : ''}
        <button class="btn ghost" id="back">На главную</button></div></div>`;
    document.getElementById('back').onclick = () => go(home);
    const nx = document.getElementById('nextCh');
    if (nx) nx.onclick = () => go(() => lesson(nextIndex()));
    confetti(); buzz([40, 60, 40, 60, 120]);
  }
  function confetti() {
    const em = ['🎉', '⭐', '✨', '🔥', '💚', '🧡'];
    for (let k = 0; k < 28; k++) {
      const s = document.createElement('span');
      s.className = 'confetti'; s.textContent = pick(em);
      s.style.left = Math.random() * 100 + 'vw';
      s.style.animationDuration = (1.8 + Math.random() * 1.8) + 's';
      s.style.animationDelay = Math.random() * .6 + 's';
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 4500);
    }
  }

  let installEvt = null;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); installEvt = e;
    if (document.querySelector('.hero')) home();
  });
  window.addEventListener('appinstalled', () => { installEvt = null; if (document.querySelector('.hero')) home(); });

  renderStats();
  home();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
})();
