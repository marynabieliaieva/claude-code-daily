// Продвинутый уровень. Блок 24: моды — API, тесты, проблемы, организация (уроки 271–275).
window.LESSONS.push(
{
  level: 'adv', id: 'ad-mod-api', emoji: '🧰', title: 'API модов: свои команды и инструменты', src: D + 'plugins/mods/api',
  text: [
    '**API модов** — всё, через что мод действует: объект `$` с пространствами имён (`$.ui`, `$.fs`, `$.command` и др.). Команды и инструменты регистрируют в обработчике `session.start` — Claude Code дождётся его до первого промпта.',
    '**Команда** — для пользователя: `await $.command.register({ name: "standup", description: "Summarize what changed today", argumentHint: "[days]" })`, а ответ — в `on("command.run", { command: "standup" }, async ($, e) => ({ text: "…" + e.args }))`. Текст печатается в переписке и его читает Claude; скрыть от Claude — `isTextDisplayOnly: true`. Выполнять даже во время работы Claude — `immediate: true`. Занятое имя (`/focus`) вызовет ошибку — регистрируйте команды в конце обработчика или в `try`.',
    'В `claude -p "/standup"` можно задать код выхода: поле `exitCode` (0–255) в ответе.',
    '**Инструмент** — для Claude: `$.tool.register({ name: "ticket", description: "…", inputSchema: { … } })`. Claude видит его как `mcp__<плагин>__ticket`; вызовы обрабатывайте в `tool.call` с этим полным именем и возвращайте `{ result: … }`. Чтобы описание было видно всегда, без поиска инструментов, — `isDeferred: false`.',
    '**Без нового хода**: `$.ui.status(text)` — строка под полем ввода; `$.ui.toast(text)` — всплывающее уведомление на несколько секунд; `$.ui.log(text)` — тусклая строка в переписке (Claude её не читает); `$.ui.notify(text)` — системное уведомление терминала (по настройке `preferredNotifChannel`).',
    '**Доступ наружу** (с правами пользователя): `$.fs` (файлы), `$.process.run([...])` (без оболочки, 30 с по умолчанию), `$.http.fetch`, `$.store`, `$.env`, `$.settings.read()`, `$.session.messages()`, `$.mcp.call`. В самом модуле нет Node.js API и `setTimeout`.'
  ],
  key: ['$.command.register + command.run — своя команда', '$.tool.register → mcp__<плагин>__<имя>', 'status, toast, log, notify — показать без нового хода'],
  quiz: [
    { q: 'Где регистрировать команды и инструменты мода?', o: ['В обработчике session.start', 'В plugin.json', 'В CLAUDE.md'], a: 0, why: 'Claude Code дождётся его до первого промпта.' },
    { q: 'Как Claude видит инструмент ticket из мода my-mod?', o: ['mcp__my-mod__ticket', 'ticket', 'my-mod:ticket'], a: 0, why: 'Префикс mcp__ и имя плагина.' },
    { type: 'tf', q: 'Текст $.ui.log читает Claude.', a: false, why: 'Это строка только для человека.' },
    { q: 'Как дать команде работать, пока Claude занят?', o: ['immediate: true', 'async: true', 'Никак'], a: 0, why: 'Флаг при регистрации.' },
    { type: 'tf', q: 'В модуле мода доступен setTimeout.', a: false, why: 'Есть $.clock.after и $.clock.every.' }
  ]
},
{
  level: 'adv', id: 'ad-mod-api2', emoji: '⏲️', title: 'API модов: модель, таймеры, другие сессии', src: D + 'plugins/mods/api',
  text: [
    '**Вызов модели**: `$.model.complete({ model: "haiku", system: "Reply with one word: bug, feature, or question.", prompt: e.args, maxTokens: 20, timeoutMs: 15000 })` — отдельный запрос для маленькой задачи (классифицировать, кратко пересказать). Сбой API не выбрасывает ошибку — проверяйте `r.isAnswered`. `$.model.fork({ prompt })` — отправляет **весь текущий разговор** плюс ваш промпт (почти всё берётся из кеша). Оба тратят **лимит пользователя**.',
    '**Кеш промптов в своих вызовах**: передайте `prompt` массивом блоков и пометьте `cache: true` последний блок постоянной части (правил). Постоянное ставьте в начало `prompt`, а не в `system`, если мод будет работать у людей с Bedrock, Vertex или шлюзом.',
    '**Таймеры**: `$.clock.every(60000, fn)` и `$.clock.after(5000, fn)` вместо `setInterval`/`setTimeout`; у таймера есть `cancel()`. Запускайте в `session.start` и не ждите их. Пример: раз в минуту `gh pr checks` и `$.ui.status("checks: …")`. После перезагрузки модуля таймеры останавливаются.',
    '**Начать ход**: `$.prompt.submit({ text })` — Claude прочитает текст с пометкой, что он от вашего мода (`asUser: true` — как будто от пользователя). Не ждите его внутри обработчика, пока Claude работает.',
    '**После остановки хода** (Esc) вызовы, начинающие новую работу, **отклоняются** до следующего ввода пользователя («the session was stopped and nobody has sent input since»). Повторите их из обработчика `turn.complete`. В `claude -p` мод, отправляющий промпт после каждого хода, не даст процессу завершиться — ставьте `--max-turns`.',
    '**Сообщения между сессиями**: `$.session.send({ to: { sessionId }, text })` — как инструмент SendMessage; проверяйте `isDelivered`. События `session.receive` и `session.send` позволяют наблюдать сообщения. Имени отправителя не доверяйте — его пишет сам отправитель.'
  ],
  key: ['$.model.complete — свой запрос; $.model.fork — с текущим разговором', '$.clock.every / after вместо setInterval / setTimeout', 'После Esc вызовы отклоняются до ввода пользователя'],
  quiz: [
    { q: 'Чем $.model.fork отличается от $.model.complete?', o: ['Отправляет весь текущий разговор плюс ваш промпт', 'Работает без модели', 'Бесплатен'], a: 0, why: 'complete отправляет только ваш промпт.' },
    { type: 'tf', q: 'Сбой API в $.model.complete выбрасывает исключение.', a: false, why: 'Проверяйте r.isAnswered.' },
    { q: 'Чем заменить setInterval в моде?', o: ['$.clock.every', 'while(true)', 'setTimeout'], a: 0, why: 'Таймерных глобалов в модуле нет.' },
    { q: 'Как не дать claude -p с модом работать вечно?', o: ['--max-turns', '--safe', 'Ничего не делать'], a: 0, why: 'Тогда лишний промпт будет отклонён.' },
    { type: 'tf', q: 'Имени отправителя сообщения между сессиями можно доверять.', a: false, why: 'Его пишет сам отправитель.' }
  ]
},
{
  level: 'adv', id: 'ad-mod-test', emoji: '🧫', title: 'Тестирование мода', src: D + 'plugins/mods/test',
  text: [
    'Тесты мода запускаются в оболочке: `claude plugin test` — без сессии, входа и сети. Файлы — `*.test.ts` где угодно в папке плагина. Импорт: `import { expect, test, mock } from "claude-code/testing"`. В каждом файле нужен хотя бы один `test()`.',
    'Тест получает два аргумента. `$` — **это сам Claude Code** в тесте: `$.tool.call({ tool: "Bash", command: "ls" })` запускает событие через обработчики мода; так же `$.command.run`, `$.prompt.submit`, `$.session.start`, `$.turn.complete`, `$.classic.Stop`. `on` — регистрирует **заглушки**, которые отвечают вместо Claude Code.',
    'Пример из документации: заглушка `on("tool.call", () => ({ result: "ok" }))`, два вызова инструментов, потом `$.command.run({ command: "tally", args: "" })` и `expect(answer.text).toBe("Claude has made 2 tool calls since this mod loaded")`.',
    '**Правила**: все заглушки регистрируйте **до** первого вызова `$`. `session.start` сам не запускается — вызовите его в тесте (и заглушите `command.register`). Заглушка для вызова API модов возвращает `{ value: … }` (например `store.get` → `{ value: 7 }`), для события — его результат (`tool.call` → `{ result }`). Ошибка «no implementation for …» — нет нужной заглушки.',
    '**Готовые заготовки**: `mock.clock(on)` — часы, которые двигает тест (`clock.advance(1000)`), чтобы не ждать таймеры; `mock.store(on, { count: 7 })`; `mock.env(on, { CI: "true" })`; `mock.session(on)`.',
    '**Интерфейс**: `const ui = await $.ui.mount({ ...PANE, surface: "terminal" })`, затем `ui.press({ key: "more" })`, `ui.input({ key, text })`, `ui.select(...)`, `ui.find({ type: "Text", text: /Count/ })`. Тест по умолчанию ограничен 5 секундами (`timeoutMs`). При провале команда возвращает код 1 — подходит для CI.'
  ],
  key: ['claude plugin test, файлы *.test.ts', '$ — это Claude Code в тесте, on — заглушки', 'mock.clock двигает время без ожидания'],
  quiz: [
    { q: 'Чем запускают тесты мода?', o: ['claude plugin test', 'npm test', 'claude plugin eval'], a: 0, why: 'eval — для поведения Claude с плагином.' },
    { q: 'Что такое $ в тесте мода?', o: ['Имитация Claude Code, запускающая события', 'API модов', 'Модель'], a: 0, why: 'Его методы запускают события через ваш мод.' },
    { type: 'tf', q: 'Заглушки можно регистрировать после первого вызова $.', a: false, why: 'Это вызовет ошибку.' },
    { q: 'Как проверить таймер, не ожидая минуту?', o: ['mock.clock(on) и clock.advance', 'Поставить таймаут 60 с', 'Нельзя'], a: 0, why: 'Время двигает тест.' },
    { type: 'tf', q: 'session.start в тесте запускается сам.', a: false, why: 'Его нужно вызвать вручную.' }
  ]
},
{
  level: 'adv', id: 'ad-mod-trouble', emoji: '🩻', title: 'Решение проблем с модом', src: D + 'plugins/mods/troubleshoot',
  text: [
    'Сломанный мод часто выглядит как мод, который **ничего не делает**: Claude Code пропускает его и продолжает работу. Сначала — `claude plugin validate ./мод` (ловит плохой манифест и нечитаемый модуль).',
    '**Где искать строку о проблеме**: в сессии с `--plugin-dir` или горячей перезагрузкой — тусклая строка в переписке; в обычной сессии — журнал отладки (`claude --debug` или `--debug-file ./mod-debug.log`, затем `tail -f ./mod-debug.log | grep first-mod`); в `claude -p` — stderr.',
    '**Могут ли моды загружаться вообще**: `claude plugin test` в папке без мода. «no hooks module to load» — могут; «hooks modules are turned off here» — блокирует настройка (`disableAllHooks` или политика организации).',
    '**Мод не загрузился**: в `/plugin` строка «mods active» не называет мод — ищите в журнале `not loaded:` и причину (например `disableAllHooks in managed settings`, `--bare`, `allowManagedModsOnly`). `validate` проходит, но нет строки `hooks:` — в `hooks.json` нет ключа `modules`. `hooks module did not load:` — ошибка кода с файлом и строкой. Мод не грузится в новой папке — не принят диалог доверия; ни один плагин не грузится — запущено с `--safe-mode`.',
    '**Обработчик пропущен**: `hook skipped:` и причина (исключение, превышено время, неверная форма результата). `it crashed the hooks worker` — мод заблокировал общий поток (например бесконечный цикл без `await`) и был выгружен. Если поток падал 3 раза — все не встроенные моды выключены до `/reload-plugins`.',
    '**Интерфейс**: панель пуста — дерево не прошло проверку (`ui.render hook skipped … a tree Pane refuses …`); `$.ui.open` без панели — смотрите `reason` (`no-surface` в `-p`); горячие клавиши не работают — у панели нет фокуса (Ctrl+X, затем Tab) или полоса свёрнута. Значение сбрасывается при перезагрузке — храните его в `$.state` или `$.store`.'
  ],
  key: ['Сломанный мод часто «просто ничего не делает»', 'Журнал: claude --debug-file и grep по имени мода', 'hook skipped / not loaded / did not load — ищите причину'],
  quiz: [
    { q: 'Где искать причину в обычной интерактивной сессии?', o: ['В журнале отладки (claude --debug)', 'В CLAUDE.md', 'Нигде'], a: 0, why: 'В переписку строка идёт только при горячей перезагрузке.' },
    { q: 'validate проходит, но нет строки hooks:. Почему?', o: ['В hooks.json нет ключа modules', 'Слишком длинный код', 'Нет README'], a: 0, why: 'Без modules плагин не мод.' },
    { type: 'tf', q: 'Бесконечный цикл без await может выгрузить мод.', a: true, why: 'Он блокирует общий поток модов.' },
    { q: 'Почему значение в переменной модуля сбросилось?', o: ['Модуль перезагрузился', 'Сломался диск', 'Так задумано Claude'], a: 0, why: 'Используйте $.state или $.store.' },
    { type: 'tf', q: 'При запуске с --safe-mode ваши моды загружаются.', a: false, why: 'Safe mode отключает установленные плагины.' }
  ]
},
{
  level: 'adv', id: 'ad-mod-admin', emoji: '🏢', title: 'Моды в организации', src: D + 'plugins/mods/admin',
  text: [
    '**По умолчанию** моды включены. Встроенный **защитник** `sec-default@builtin` загружается перед модами пользователя, если на машине есть управляемые настройки или `managed-mcp.json`, либо вход — через Team/Enterprise. Он не даёт модам пользователя переписать системный промпт, управляемый CLAUDE.md, ответ на чтение настроек и описания инструментов управляемых MCP-серверов. Вызов, запрещённый правилом `deny`, остаётся запрещённым, `ask` — всё равно спрашивает.',
    '**Но**: собственные вызовы мода (`$.fs`, `$.process`, `$.tool.call`, `$.mcp.call`) могут обходить ваши правила. С `Read(.env)` в deny мод всё равно прочитает файл через `$.fs.read`. И мод не в песочнице.',
    '**Запретить моды пользователей**: в управляемых настройках `"pluginConfigs": { "cc-plugin-sec-default@builtin": { "options": { "allowManagedModsOnly": true } } }`. Работают только моды организации и встроенные; хуки настроек, строки состояния и `/goal` пользователей продолжают работать. Шире: `allowManagedHooksOnly` (блокирует и хуки пользователя) и `disableAllHooks` (выключает вообще всё, включая ваши управляемые хуки).',
    '**Свои моды организации**: включите плагин в управляемом `enabledPlugins`, объявите маркетплейс в `extraKnownMarketplaces`, поставьте в `prependPlugins` (перед модами пользователей; не забудьте `sec-default@builtin` в списке) или `appendPlugins` (после них). Мод из папки на машине должен лежать в каталоге, доступном на запись только администратору.',
    '**Проверка мода**: `claude plugin validate` — смотрите `calls:` (`$.fs.write`, `$.process.run`, `$.http.fetch`, `$.env.get`, `$.mcp.call`, `$.model.complete`, `$.prompt.submit`…) и `hooks:` (`tool.call`, `tool.check`, `session.append`, `skill.prompt`…).',
    '**Мод-политика**: в `prependPlugins`, обработчик `plugin.register` читает `e.uses.calls` и отказывает чужому моду (например, если он вызывает `process.run`). Добавьте `.catch`, чтобы при сбое проверки мод **не** загружался. Учтите: если поток модов падал трижды, выгружаются и ваши моды.'
  ],
  key: ['Защитник sec-default бережёт управляемое от модов пользователей', 'allowManagedModsOnly — только моды организации', 'prependPlugins / appendPlugins — порядок своих модов'],
  quiz: [
    { q: 'Как оставить только моды организации?', o: ['allowManagedModsOnly: true в опциях sec-default', 'disableAllHooks: true', 'Удалить /plugin'], a: 0, why: 'Хуки настроек пользователей продолжат работать.' },
    { type: 'tf', q: 'Правило deny Read(.env) не даст моду прочитать .env через $.fs.read.', a: false, why: 'Собственные вызовы мода обходят правила.' },
    { q: 'Что делает disableAllHooks в управляемых настройках?', o: ['Выключает все моды и все хуки, включая управляемые', 'Только моды пользователя', 'Ничего'], a: 0, why: 'Это самый широкий выключатель.' },
    { q: 'Куда поставить мод-политику, чтобы он видел других первым?', o: ['prependPlugins', 'appendPlugins', 'enabledPlugins только'], a: 0, why: 'Он запускается перед модами пользователей.' },
    { type: 'tf', q: 'Задав prependPlugins, нужно явно указать в нём sec-default@builtin.', a: true, why: 'Иначе защитник не загрузится.' }
  ]
}
);
