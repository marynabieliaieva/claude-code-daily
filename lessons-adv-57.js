// Продвинутый уровень. Блок 57: Agent SDK — разрешения и ввод пользователя (уроки 467–470).
window.LESSONS.push(
{
  level: 'adv', id: 'ad-sdk-perm-modes', emoji: '🚦', title: 'Разрешения в SDK: порядок и режимы', src: D + 'agent-sdk/permissions',
  text: [
    '**Порядок проверки вызова**: (1) **хуки** — могут запретить; `allow` из хука не отменяет следующих шагов; (2) **deny-правила** — запрет даже в `bypassPermissions`; (3) **ask-правила** — вызов уходит в `canUseTool`; (4) **режим**; (5) **allow-правила**; (6) **`canUseTool`** — если никто не решил раньше.',
    '**Режимы**: `default` — что требует одобрения и не покрыто allow, идёт в `canUseTool` (нет функции — отказ); `dontAsk` — всё, что спросило бы, **отклоняется** (для безголовых агентов); `acceptEdits` — правки и файловые команды (`mkdir`, `touch`, `rm`, `mv`, `cp`, `sed`) в рабочих папках сами; `plan` — исследует и планирует, правки идут в `canUseTool` даже при allow; `auto` — классификатор решает; `bypassPermissions` — всё без вопросов (кроме того, что не одобряет ни один режим).',
    '**С Claude Code v2.1.302** приложение стартует в `default`, если режим не задан — и всё, что требует одобрения, отклоняется без allow-правил, хука или `canUseTool`. Частая причина «почему агент ничего не делает».',
    '**Запертый агент**: `allowedTools: ["Read", "Glob", "Grep"]` + `permissionMode: "dontAsk"` — разрешённое работает, остальное отклоняется без вопросов.',
    '**Опасность**: `allowedTools` **не ограничивает** `bypassPermissions` — с `["Read"]` в этом режиме одобрятся и Bash, и Write. Нужен запрет — `disallowedTools`. В `bypassPermissions` и на Linux/macOS запускайте не от root.',
    '**Наследование субагентами**: `plan`, `acceptEdits`, `auto`, `bypassPermissions` родителя передаются субагенту. При родительском `plan` субагент с `acceptEdits` всё равно в `plan`. Смена режима на ходу — `setPermissionMode()` / `set_permission_mode()`.'
  ],
  key: ['хуки → deny → ask → режим → allow → canUseTool', 'dontAsk — безголовый «нет» вместо вопроса', 'allowedTools не ограничивает bypassPermissions'],
  quiz: [
    { q: 'Что проверяется раньше режима?', o: ['Хуки и deny-правила', 'canUseTool', 'allow-правила'], a: 0, why: 'deny сработает даже в bypass.' },
    { q: 'Какой режим для безголового агента без человека?', o: ['dontAsk', 'default', 'plan'], a: 0, why: 'Отказ вместо вопроса.' },
    { type: 'tf', q: 'В bypassPermissions allowedTools ограничивает набор инструментов.', a: false, why: 'Используйте disallowedTools.' },
    { q: 'Что делает plan с правками при allow-правиле?', o: ['Отправляет в canUseTool', 'Одобряет', 'Игнорирует'], a: 0, why: 'План сначала.' },
    { type: 'tf', q: 'deny-правило работает даже в bypassPermissions.', a: true, why: 'Оно раньше режима.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-rules', emoji: '📏', title: 'Правила allow и deny в SDK', src: D + 'agent-sdk/permissions',
  text: [
    '**`allowedTools`** и **`disallowedTools`** добавляются к спискам allow и deny. Также читаются правила из `.claude/settings.json` (источник `project`) — там можно и `ask`.',
    '**Примеры**: `allowedTools: ["Read", "Grep"]` — без вопросов (кроме чтения сетевых путей); `disallowedTools: ["Bash"]` — убрать Bash; `["Bash(rm *)"]` — Bash остаётся, команды `rm …` запрещены во всех режимах (но `/bin/rm` пройдёт — это сопоставление текста); `["*"]` — все инструменты; `["mcp__*"]` — все MCP.',
    '**Маски в allow** работают только после конкретного префикса сервера: `mcp__puppeteer__*`, `mcp__github__get_*`. Голые `["*"]` или `["mcp__*"]` в allow **игнорируются**.',
    '**Пути**: `Edit(path)` управляет всеми пишущими инструментами (Write, NotebookEdit тоже) — правило `Write(path)` ни с чем не совпадёт. `Edit(//secrets/**)` — абсолютный путь; `Edit(/secrets/**)` — внутри рабочей папки. Скрипт, который Claude запустил, всё равно может писать — для этого песочница и `denyWrite`.',
    '**Что allow никогда не одобряет**: `AskUserQuestion`, MCP-инструменты с пометкой «требует пользователя», коннекторы, которые организация отметила `ask`, инструменты с `always_ask`, критические удаления вроде `rm -rf ~`. Они идут в `canUseTool` (в `dontAsk` — отклоняются).',
    '**Важно**: одобренное allow-правилом **не доходит** до `canUseTool` — проверки там молча пропускаются. Для проверки всех вызовов — хук `PreToolUse`. TS предупредит кодом `CLAUDE_SDK_CAN_USE_TOOL_SHADOWED`.'
  ],
  key: ['allow-маски только как mcp__сервер__*', 'Пути пишутся через Edit(...)', 'Одобренное allow не видит canUseTool — проверяйте хуком'],
  quiz: [
    { q: 'Сработает ли allowedTools: ["mcp__*"]?', o: ['Нет, игнорируется', 'Да, все MCP', 'Только для чтения'], a: 0, why: 'Нужен префикс сервера.' },
    { q: 'Как запретить запись в /secrets на диске?', o: ['Edit(//secrets/**) в deny', 'Write(/secrets)', 'Read(//secrets)'], a: 0, why: '// — абсолютный путь.' },
    { type: 'tf', q: 'Вызов, одобренный allow-правилом, проходит через canUseTool.', a: false, why: 'Он пропускает callback.' },
    { q: 'Чем проверить все вызовы, включая одобренные?', o: ['Хуком PreToolUse', 'canUseTool', 'CLAUDE.md'], a: 0, why: 'Хук видит всё.' },
    { type: 'tf', q: 'AskUserQuestion всегда идёт в canUseTool, даже при allow.', a: true, why: 'Нужен ответ пользователя.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-canusetool', emoji: '🙋', title: 'canUseTool: спросить пользователя', src: D + 'agent-sdk/user-input',
  text: [
    '**`canUseTool`** (Python: `can_use_tool`) — ваша функция, которая вызывается, когда инструменту нужно одобрение, а ничто раньше в цепочке его не решило. Аргументы: имя инструмента, вход (у Bash — `command`, `description`; у Write — `file_path`, `content`; у Edit — `file_path`, `old_string`, `new_string`) и контекст (`signal`, `suggestions`).',
    '**Ответы**: разрешить — `{ behavior: "allow", updatedInput: input }` (Python: `PermissionResultAllow(updated_input=...)`); запретить — `{ behavior: "deny", message: "User denied this action" }` — Claude прочитает причину и попробует иначе.',
    '**Варианты**: одобрить как есть; **одобрить с изменениями** (например, заменить `/tmp` на `/tmp/sandbox` в команде); **одобрить и запомнить** — вернуть подходящие `suggestions` в `updatedPermissions` (направление `localSettings` запишет правило в `.claude/settings.local.json`); отказать; **предложить альтернативу** («User doesn\'t want to delete files… compress them into an archive instead»); полностью сменить направление — новым сообщением через потоковый ввод.',
    '**Ожидание**: пока функция не вернула ответ, агент стоит на паузе — сколько угодно. Если человек может ответить через часы, лучше хук `PreToolUse` с решением `defer`: процесс завершится и продолжится позже из сохранённой сессии.',
    '**Python-особенность**: для `can_use_tool` нужен потоковый ввод (генератор промптов) и «пустой» хук `PreToolUse`, который держит поток открытым (`return {"continue_": True}`).',
    '**Уведомления** о том, что агент ждёт одобрения (Slack, почта, push), удобно слать из хука `PermissionRequest`.'
  ],
  key: ['allow + updatedInput / deny + message', 'Можно изменить вход или запомнить правило', 'Долгое ожидание — хук PreToolUse с defer'],
  quiz: [
    { q: 'Как разрешить вызов в TS?', o: ['{ behavior: "allow", updatedInput: input }', 'return true', '{ ok: 1 }'], a: 0, why: 'Можно изменить вход.' },
    { q: 'Что увидит Claude при deny?', o: ['Ваше сообщение message', 'Ничего', 'Ошибку сети'], a: 0, why: 'И попробует иначе.' },
    { type: 'tf', q: 'Агент продолжает работу, пока canUseTool думает.', a: false, why: 'Он на паузе.' },
    { q: 'Как запомнить разрешение на будущее?', o: ['Вернуть suggestions в updatedPermissions', 'Записать в CLAUDE.md', 'Повторить вызов'], a: 0, why: 'localSettings → settings.local.json.' },
    { type: 'tf', q: 'Входные параметры можно поменять перед выполнением.', a: true, why: 'Через updatedInput.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-askuser', emoji: '❓', title: 'AskUserQuestion: уточняющие вопросы', src: D + 'agent-sdk/user-input',
  text: [
    'Когда у задачи несколько разумных путей, Claude вызывает **`AskUserQuestion`** — и это приходит в тот же `canUseTool` с именем `"AskUserQuestion"`. Особенно часто в режиме `plan`. Если вы ограничили `tools`, **включите туда `AskUserQuestion`**, иначе Claude не сможет спросить.',
    '**Вход**: массив `questions`; у вопроса `question` (текст), `header` (метка до 12 символов), `options` (2–4 варианта с `label` и `description`), `multiSelect`. За раз 1–4 вопроса.',
    '**Ответ**: `{ behavior: "allow", updatedInput: { questions: input.questions, answers: { "How should I format the output?": "Summary", "Which sections should I include?": "Introduction, Conclusion" } } }` — ключ = текст вопроса, значение = `label` выбранного варианта (для нескольких — массив или через «, »). Исходные `questions` **обязательно** вернуть.',
    '**Свой ответ**: добавьте в интерфейсе вариант «Other» с полем ввода и кладите **текст пользователя** (не слово «Other») в значение. Поле `response` — если пользователь отклонил карточку и написал общий ответ.',
    '**Превью вариантов (TS)**: `toolConfig: { askUserQuestion: { previewFormat: "html" } }` или `"markdown"` — у вариантов появится `preview` (макет, схема) там, где сравнение наглядно.',
    '**Ограничения**: в субагентах `AskUserQuestion` недоступен; в `dontAsk` он отклоняется. Свои вопросы в этот поток добавить нельзя — спрашивайте пользователя в логике приложения или через свой инструмент.'
  ],
  key: ['AskUserQuestion приходит в canUseTool', 'answers: { текст вопроса: label }', 'Включите AskUserQuestion в tools'],
  quiz: [
    { q: 'Что является ключом в answers?', o: ['Текст вопроса', 'Номер вопроса', 'header'], a: 0, why: 'Значение — label варианта.' },
    { type: 'tf', q: 'Исходный массив questions возвращать не нужно.', a: false, why: 'Он обязателен.' },
    { q: 'Сколько вариантов у вопроса?', o: ['2–4', '1–10', 'Ровно 3'], a: 0, why: 'И 1–4 вопроса за вызов.' },
    { q: 'Что положить в ответ при «Other»?', o: ['Текст пользователя', 'Слово Other', 'Пустую строку'], a: 0, why: 'Свободный ответ.' },
    { type: 'tf', q: 'Субагенты могут задавать AskUserQuestion.', a: false, why: 'Пока недоступно.' }
  ]
}
);
