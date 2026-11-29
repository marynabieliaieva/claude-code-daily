/* Озвучка смешанного текста: русский голос + английские слова.
   1) Частые английские слова и аббревиатуры читает русский голос по словарю (DICT).
   2) Остальные английские слова читает английский голос.
   SPEECH.segments(text) → [{ lang: 'ru' | 'en', text }]. */
(function () {
  // Как русский голос должен произносить слово. Ключ — в нижнем регистре.
  const DICT = {
    // продукт и компании
    claude: 'клод', code: 'код', anthropic: 'антропик', opus: 'опус', sonnet: 'сонет', haiku: 'хайку',
    opusplan: 'опус-план', ai: 'эй-ай', com: 'ком', github: 'гитхаб', gitlab: 'гитлаб', microsoft: 'майкрософт',
    jetbrains: 'джетбрейнс', vs: 'ви-эс', windows: 'виндоус', linux: 'линукс', macos: 'мак-о-эс', ios: 'ай-о-эс',
    android: 'андроид', wsl: 'дабл-ю-эс-эл', powershell: 'пауэршелл', bash: 'баш', sh: 'шелл', shell: 'шелл',
    typescript: 'тайпскрипт', javascript: 'джаваскрипт', python: 'пайтон', node: 'ноуд', npm: 'эн-пи-эм',
    npx: 'эн-пи-икс', docker: 'докер', dockerfile: 'докер-файл', tmux: 'ти-макс', vim: 'вим', git: 'гит',
    gh: 'джи-эйч', ssh: 'эс-эс-эйч', cd: 'си-ди', ls: 'эл-эс', rm: 'эр-эм', cp: 'си-пи', mv: 'эм-ви',
    cmd: 'си-эм-ди', grep: 'греп', rg: 'эр-джи', jq: 'джей-кью', zod: 'зод', yaml: 'ямл', yml: 'ямл',
    // файлы и форматы
    md: 'эм-ди', json: 'джейсон', jsonl: 'джейсон-эл', js: 'джи-эс', ts: 'ти-эс', txt: 'текст',
    gitignore: 'гит-игнор', claudeignore: 'клод-игнор', worktreeinclude: 'ворктри-инклуд', utf: 'ю-ти-эф',
    // аббревиатуры
    mcp: 'эм-си-пи', api: 'эй-пи-ай', sdk: 'эс-ди-кей', cli: 'си-эл-ай', ci: 'си-ай', pr: 'пи-ар',
    id: 'ай-ди', url: 'ю-ар-эл', http: 'эйч-ти-ти-пи', https: 'эйч-ти-ти-пи-эс', repl: 'репл',
    stdio: 'стандартный ввод-вывод', stdin: 'стандартный ввод', stdout: 'стандартный вывод', stderr: 'поток ошибок',
    oauth: 'оу-аутх', oidc: 'оу-ай-ди-си', mdm: 'эм-ди-эм', lfs: 'эл-эф-эс', vm: 'ви-эм', rc: 'ар-си',
    utc: 'ю-ти-си', qr: 'кью-ар', pid: 'пи-ай-ди', todo: 'ту-ду', env: 'энв', key: 'ки', ok: 'окей',
    // клавиши
    ctrl: 'контрол', esc: 'эскейп', enter: 'энтер', shift: 'шифт', tab: 'таб', alt: 'альт', space: 'пробел',
    // частые термины Claude Code
    model: 'модел', models: 'моделс', deny: 'денай', allow: 'эллоу', ask: 'аск', true: 'тру', false: 'фолс',
    plugin: 'плагин', plugins: 'плагинс', worktree: 'ворктри', worktrees: 'ворктриз', effort: 'эффорт',
    edit: 'эдит', edits: 'эдитс', read: 'рид', write: 'райт', clear: 'клир', compact: 'компакт',
    rewind: 'ривайнд', hook: 'хук', hooks: 'хуки', tool: 'тул', tools: 'тулс', bare: 'бэр', mode: 'мод',
    settings: 'сеттингс', setting: 'сеттинг', local: 'локал', skill: 'скилл', skills: 'скиллс',
    permission: 'пермишн', permissions: 'пермишнс', config: 'конфиг', usage: 'юзедж', memory: 'мемори',
    plan: 'план', web: 'веб', fetch: 'фетч', search: 'сёрч', diff: 'дифф', review: 'ревью', debug: 'дебаг',
    fast: 'фаст', auto: 'авто', resume: 'резюм', manual: 'мануал', run: 'ран', doctor: 'доктор',
    agent: 'эйджент', agents: 'эйдженты', user: 'юзер', pull: 'пул', push: 'пуш', remote: 'ремоут',
    control: 'контрол', safe: 'сейф', init: 'инит', test: 'тест', tests: 'тесты', explore: 'эксплор',
    project: 'проджект', prompt: 'промпт', stop: 'стоп', type: 'тайп', main: 'мейн', fork: 'форк',
    glob: 'глоб', commit: 'коммит', branch: 'бранч', status: 'статус', deploy: 'деплой', sandbox: 'сэндбокс',
    marketplace: 'маркетплейс', loop: 'луп', schedule: 'шедьюл', ship: 'шип', hotfix: 'хотфикс',
    dev: 'дев', name: 'нейм', version: 'вёршн', context: 'контекст',
    server: 'сервер', servers: 'серверы', advisor: 'эдвайзер', steward: 'стюард', ultrareview: 'ультраревью',
    ultrathink: 'ультратинк', ultra: 'ультра', goal: 'гоул', rules: 'рулз', subagent: 'сабэйджент',
    description: 'дескрипшн', workflow: 'воркфлоу', workflows: 'воркфлоус', routine: 'рутина', routines: 'рутины',
    teleport: 'телепорт', devbox: 'девбокс', btw: 'би-ти-дабл-ю', mod: 'мод', mods: 'модс', terminal: 'терминал'
  };
  // Буквы — по-русски, как их называют в английском.
  const LETTER = {
    a: 'эй', b: 'би', c: 'си', d: 'ди', e: 'и', f: 'эф', g: 'джи', h: 'эйч', i: 'ай', j: 'джей', k: 'кей',
    l: 'эл', m: 'эм', n: 'эн', o: 'оу', p: 'пи', q: 'кью', r: 'ар', s: 'эс', t: 'ти', u: 'ю', v: 'ви',
    w: 'дабл-ю', x: 'икс', y: 'уай', z: 'зед'
  };
  const SEP = { '.': ' точка ', '/': ' слэш ', '_': ' ', '-': ' ' };

  // Латинское «слово» целиком: settings.json, ~/.claude, ANTHROPIC_API_KEY, code-review, WSL2.
  const TOKEN = /\.?[A-Za-z][A-Za-z0-9]*(?:[._\-\/][A-Za-z0-9]+)*/g;

  // Одна часть слова → [lang, text].
  function part(w) {
    const low = w.toLowerCase();
    if (DICT[low]) return ['ru', DICT[low]];
    if (/^\d+$/.test(w)) return ['ru', w];
    if (w.length === 1) return ['ru', LETTER[low]];
    if (/^[A-Z]{2,3}$/.test(w)) return ['ru', [...low].map(c => LETTER[c]).join('-')];
    // Длинные слова капсом (DISABLE, HOME) английский голос читает лучше строчными.
    return ['en', /^[A-Z]+$/.test(w) ? low : w];
  }

  // Слово → куски: разделители, camelCase, буквы/цифры.
  function token(t) {
    const pieces = t.split(/([._\-\/])/).filter(Boolean);
    const words = p => DICT[p.toLowerCase()] ? [p] : (p.match(/[A-Z]+(?![a-z])|[A-Z]?[a-z]+|\d+/g) || [p]);
    const ru = [];
    let hasEn = false;
    for (const p of pieces) {
      if (SEP[p]) { ru.push(SEP[p]); continue; }
      for (const w of words(p)) { const [lang, s] = part(w); if (lang === 'en') hasEn = true; ru.push(s, ' '); }
    }
    if (!hasEn) return [['ru', ru.join('').replace(/\s+$/, '')]];
    // Если в слове есть незнакомая часть (PreToolUse, CLAUDE_CODE_DISABLE_…), всё слово читает
    // английский голос: так голос не меняется посреди одного слова.
    const EN_SEP = { '.': ' dot ', '/': ' slash ', '_': ' ', '-': ' ' };
    const en = pieces.map(p => EN_SEP[p] || words(p).map(w => /^[A-Z]{4,}$/.test(w) ? w.toLowerCase() : w).join(' '));
    return [['en', en.join(' ')]];
  }

  function segments(text) {
    const raw = [];
    let last = 0;
    for (const m of text.matchAll(TOKEN)) {
      if (m.index > last) raw.push(['ru', text.slice(last, m.index)]);
      raw.push(...token(m[0]));
      last = m.index + m[0].length;
    }
    if (last < text.length) raw.push(['ru', text.slice(last)]);

    // Пробелы и знаки препинания между двумя английскими кусками — тоже английские,
    // чтобы «git log --oneline» звучало одной фразой, без смены голоса.
    for (let i = 1; i < raw.length - 1; i++) {
      if (raw[i][0] === 'ru' && raw[i - 1][0] === 'en' && raw[i + 1][0] === 'en' && !/[А-Яа-яЁё\d]/.test(raw[i][1])) raw[i][0] = 'en';
    }
    const segs = [];
    for (const [lang, t] of raw) {
      const prev = segs[segs.length - 1];
      if (prev && prev.lang === lang) prev.text += t;
      else segs.push({ lang, text: t });
    }
    return segs.filter(s => /[\p{L}\p{N}]/u.test(s.text)).map(s => ({ lang: s.lang, text: s.text.replace(/\s+/g, ' ').trim() }));
  }

  window.SPEECH = { segments, DICT };
})();
