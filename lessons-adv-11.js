// Продвинутый уровень. Блок 11: события хуков (уроки 113–130).
window.LESSONS.push(
{
  level: 'adv', id: 'ad-ev-start', emoji: '🌅', title: 'SessionStart: контекст и переменные окружения', src: D + 'hooks',
  text: [
    'SessionStart срабатывает при новой или возобновлённой сессии. Здесь работают только хуки типов `command` и `mcp_tool`.',
    'Матчер — источник: `startup` (новый запуск), `resume`, `clear`, `compact`, `fork`. Например, хук с матчером `compact` вернёт важный контекст после каждого сжатия.',
    'На вход приходит `source`, иногда `model`, `agent_type`, `session_title`. При возобновлении и ветвлении с прошлым ответом (версия 2.1.251+) — ещё `seconds_since_last_response`, `context_tokens`, `prompt_cache_likely_expired` (кэш, вероятно, остыл) и `estimated_cache_write_usd` (ожидаемая цена записи в кэш).',
    'Что хук может вернуть: `additionalContext` (контекст в начало разговора; простой stdout тоже становится контекстом), `sessionTitle` (заголовок сессии), `initialUserMessage` (первое сообщение — в `-p`, SDK, VS Code и облаке), `watchPaths` (какие файлы отслеживать) и `reloadSkills` (пересканировать папки скиллов — пригодится, если хук сам ставит скиллы).',
    '**Сохранение переменных окружения.** Хуки SessionStart, Setup, CwdChanged и FileChanged получают путь в переменной `CLAUDE_ENV_FILE`. Допишите туда строки вида `export NAME=value` через `>>` — и переменные будут действовать в командах Bash этой сессии.',
    'Нюанс для PowerShell (версия 2.1.296+): переменные дойдут, только если **каждая** строка — простое присваивание (без незаэкранированного `$` и `source`); иначе не дойдёт ни одна. В песочнице PowerShell не получит ничего.',
    'Ловушка с возобновлением: контекст, добавленный хуком, сохраняется в транскрипте и при `--continue` воспроизводится. Но SessionStart при этом **запустится снова** с `source: "resume"` (или `"fork"`), так что можно освежить устаревшие данные.'
  ],
  key: ['Матчер: startup, resume, clear, compact, fork', 'Ответ: additionalContext, sessionTitle, watchPaths, reloadSkills', '`CLAUDE_ENV_FILE` + `export NAME=value` — переменные на всю сессию'],
  quiz: [
    { q: 'Какой матчер вернёт контекст после каждого сжатия?', o: ['compact', 'startup', 'clear'], a: 0, why: 'Источник compact — сессия после сжатия.' },
    { q: 'Как задать переменную окружения на всю сессию из хука?', o: ['Дописать export в файл из CLAUDE_ENV_FILE', 'Сделать export в хуке', 'Написать в CLAUDE.md'], a: 0, why: 'Обычный export умрёт вместе с процессом хука.' },
    { type: 'tf', q: 'В SessionStart работают хуки типа prompt.', a: false, why: 'Только command и mcp_tool.' },
    { q: 'Что сделает reloadSkills: true?', o: ['Пересканирует папки скиллов', 'Удалит скиллы', 'Перезапустит Claude Code'], a: 0, why: 'Полезно, если хук ставит скиллы.' },
    { type: 'tf', q: 'При --continue SessionStart запускается снова с source resume.', a: true, why: 'Можно обновить устаревшие данные.' }
  ]
},
{
  level: 'adv', id: 'ad-ev-setup', emoji: '🏗️', title: 'Setup и InstructionsLoaded', src: D + 'hooks',
  text: [
    '**Setup** — событие для **однократной подготовки**, а не для каждой сессии. Оно срабатывает при `claude --init-only`, а также при `claude -p --init` и `claude -p --maintenance`.',
    'Матчер — `init` или `maintenance`, на вход приходит `trigger`. Блокировать нельзя, любой JSON-вывод отбрасывается, работают только command-хуки. Зато доступен `CLAUDE_ENV_FILE`.',
    'Типичное применение: установить зависимости, подготовить базу данных или окружение в CI (непрерывной интеграции), один раз перед работой.',
    'Ловушка: MCP при Setup ещё недоступен, поэтому mcp_tool-хуки здесь пропускаются.',
    '**InstructionsLoaded** срабатывает, когда загружается файл инструкций: `CLAUDE.md` или правило из `.claude/rules/*.md` (AGENTS.md — с версии 2.1.346). Работает асинхронно и **ничего не решает** — это событие для наблюдения.',
    'Матчер — причина загрузки `load_reason`: `session_start` (при старте), `nested_traversal` (вложенный CLAUDE.md), `path_glob_match` (правило по путям), `include` (импорт через @), `compact` (после сжатия). Вход: `file_path`, `memory_type` (User, Project, Local, Managed), `globs` (для правил по путям), `trigger_file_path` (какой файл вызвал загрузку), `parent_file_path`.',
    'Главная польза — отладка. Хук, записывающий все эти поля в журнал, точно покажет, какое правило и когда подтянулось. Это лучший способ понять, почему правило с `paths:` не сработало.'
  ],
  key: ['Setup — разовая подготовка (`--init-only`, `-p --init/--maintenance`), без блокировок', 'InstructionsLoaded — наблюдение за загрузкой CLAUDE.md и правил', 'load_reason показывает, почему файл загрузился'],
  quiz: [
    { q: 'Когда срабатывает Setup?', o: ['При claude --init-only и -p --init/--maintenance', 'В начале каждой сессии', 'После каждого промпта'], a: 0, why: 'Это разовая подготовка.' },
    { type: 'tf', q: 'InstructionsLoaded может запретить загрузку CLAUDE.md.', a: false, why: 'Это событие только для наблюдения.' },
    { q: 'Какая причина загрузки у правила с paths?', o: ['path_glob_match', 'session_start', 'include'], a: 0, why: 'Правило подтянулось по совпадению шаблона.' },
    { q: 'Зачем InstructionsLoaded на практике?', o: ['Для отладки, какие правила и когда загрузились', 'Для блокировки правил', 'Для сжатия'], a: 0, why: 'Он записывает причину и файл-триггер.' },
    { type: 'tf', q: 'JSON-вывод хука Setup применяется.', a: false, why: 'Он отбрасывается.' }
  ]
},
{
  level: 'adv', id: 'ad-ev-prompt', emoji: '✉️', title: 'UserPromptSubmit и UserPromptExpansion', src: D + 'hooks',
  text: [
    '**UserPromptSubmit** срабатывает перед обработкой каждого промпта. А также для запланированных задач, отчётов фоновых субагентов и сообщений между сессиями. Матчера нет.',
    'Тайм-аут по умолчанию — 30 секунд. Если хук не успел, его вывод выбрасывается (с `onFailure: "block"` — блок). Если нажать Esc во время проверки, промпт не дойдёт до Claude, а текст вернётся в поле ввода.',
    'Вход: `prompt`, `session_title`, с версии 2.1.348 — `attachments`. Ответ: `decision: "block"` с `reason` (код 2 тоже блокирует, stderr — причина), `additionalContext`, `sessionTitle`, `suppressOriginalPrompt`.',
    'Важное ограничение: хук **не может переписать** промпт, только добавить контекст или заблокировать. В сообщении о блокировке в конце будет `Original prompt:`, если не задано `suppressOriginalPrompt: true`. И даже тогда промпт может остаться в транскрипте и истории.',
    'Применение: не пускать промпты с секретами (например, ключами доступа), добавлять к каждому промпту актуальный контекст (текущую ветку, задачу из трекера), автоматически давать сессии заголовок.',
    '**UserPromptExpansion** срабатывает, когда набранная команда раскрывается перед отправкой Claude. Это ловит прямые вызовы `/скилл`, которые обходят матчер Skill в PreToolUse.',
    'Матчер — `command_name` (пустой — все команды). Вход: `expansion_type` (`slash_command` или `mcp_prompt`), `command_name`, `command_args`, `command_source`, `prompt`. Ответ: `decision: "block"`, `reason`, `additionalContext`.'
  ],
  key: ['UserPromptSubmit: блок или контекст, но не переписывание промпта', 'Тайм-аут 30 с; Esc возвращает текст в поле', 'UserPromptExpansion ловит прямые /команды'],
  quiz: [
    { q: 'Может ли UserPromptSubmit переписать промпт?', o: ['Нет, только блок или контекст', 'Да', 'Только в -p'], a: 0, why: 'Переписывание не поддерживается.' },
    { type: 'tf', q: 'UserPromptSubmit срабатывает и для отчётов фоновых субагентов.', a: true, why: 'А также для задач по расписанию и сообщений сессий.' },
    { q: 'Что делает suppressOriginalPrompt: true?', o: ['Убирает «Original prompt:» из сообщения о блоке', 'Удаляет промпт из истории', 'Отправляет промпт дважды'], a: 0, why: 'В транскрипте промпт может остаться.' },
    { q: 'Какое событие поймает прямой вызов /deploy?', o: ['UserPromptExpansion', 'PostToolUse', 'Notification'], a: 0, why: 'Он обходит матчер Skill в PreToolUse.' },
    { type: 'tf', q: 'У UserPromptSubmit есть матчер.', a: false, why: 'Матчер там игнорируется.' }
  ]
},
{
  level: 'adv', id: 'ad-ev-skillshell', emoji: '🖥️', title: 'PreSkillShellCommand и MessageDisplay', src: D + 'hooks',
  text: [
    '**PreSkillShellCommand** (версия 2.1.332+) срабатывает перед выполнением встроенных команд вида `` !`cmd` ``, которые подставляют вывод в скилл при его загрузке. Для них **PreToolUse не срабатывает**, поэтому нужен отдельный хук.',
    'Матчер — `Bash|PowerShell`. Хук должен быть синхронным (не async) типа command, http или mcp_tool и лежать в настройках или плагине, **не во фронтматтере скилла**. Хуки prompt и agent здесь блокируют каждую подходящую команду. Документация советует ставить `onFailure: "block"`.',
    'Событие идёт **после** проверки разрешений и работает даже в bypassPermissions. В auto mode команды, требующие одобрения, при загрузке скилла не выполняются.',
    'Вход: `tool_name`, `tool_input.command`, `tool_use_id`, `command_name`, `command_source`, `invoked_by`. Хук может **только блокировать**: код 2, `permissionDecision: "deny"` или `decision: "block"`. Вместо вывода в скилл попадёт `[not run: blocked by hook: <причина>]`. Ответы ask, defer и подмена ввода тоже блокируют, а `continue: false` проваливает вызов скилла.',
    '**MessageDisplay** срабатывает, пока выводится текст ответа, — по одному разу на пачку готовых строк. Матчеров нет, касается только текста ассистента. Тайм-аут — 10 секунд; при сбое показывается исходный текст.',
    'Этот хук меняет **только отображение**: транскрипт и Claude видят оригинал. Поле `displayContent` в `hookSpecificOutput` заменяет показанный кусок. Вход: `turn_id`, `message_id`, `index`, `final`, `delta`. В SDK и `claude -p` — один вызов на сообщение с полным текстом.',
    'Применения MessageDisplay: скрыть случайно напечатанный секрет на экране, переводить термины, подсвечивать что-то для себя. Но помните: в истории останется исходный текст.'
  ],
  key: ['PreSkillShellCommand — для `!`cmd`` в скиллах; PreToolUse их не видит', 'Только блокировка; хук в настройках или плагине', 'MessageDisplay меняет только то, что вы видите'],
  quiz: [
    { q: 'Почему для `!`cmd`` в скиллах нужен отдельный хук?', o: ['PreToolUse для них не срабатывает', 'Они запрещены', 'Они идут через MCP'], a: 0, why: 'Это PreSkillShellCommand.' },
    { type: 'tf', q: 'Хук PreSkillShellCommand можно положить во фронтматтер скилла.', a: false, why: 'Только в настройки или плагин.' },
    { q: 'Что увидит скилл, если хук заблокировал команду?', o: ['[not run: blocked by hook: <причина>]', 'Пустую строку', 'Ошибку загрузки'], a: 0, why: 'Скилл загрузится без вывода команды.' },
    { type: 'tf', q: 'MessageDisplay меняет текст в транскрипте.', a: false, why: 'Только на экране.' },
    { q: 'Какое поле заменяет показанный текст в MessageDisplay?', o: ['displayContent', 'additionalContext', 'updatedInput'], a: 0, why: 'Оно внутри hookSpecificOutput.' }
  ]
},
{
  level: 'adv', id: 'ad-ev-pre-input', emoji: '🔍', title: 'PreToolUse: что приходит для каждого инструмента', src: D + 'hooks',
  text: [
    'PreToolUse срабатывает, когда параметры вызова уже собраны, но инструмент ещё не запущен. Подходит ко всем инструментам, включая MCP, кроме `EndConversation`.',
    'Не срабатывает для встроенных команд скиллов (для них PreSkillShellCommand) и для файлов, упомянутых через `@` в промпте.',
    'Общий вход: `tool_name`, `tool_input`, `tool_use_id`, для MCP — `mcp_server` с именем и источником. **Пути к файлам всегда абсолютные**; на Windows — с обратными слэшами, нормализуйте их перед сравнением.',
    'Поля `tool_input` по инструментам. **Bash / PowerShell**: `command`, `description`, `timeout` (в миллисекундах), `run_in_background`. **Write**: `file_path`, `content`. **Edit**: `file_path`, `old_string`, `new_string`, `replace_all`. **Read**: `file_path`, `offset`, `limit`.',
    '**Glob**: `pattern`, `path`. **Grep**: `pattern`, `path`, `glob`, `output_mode` (`content`, `files_with_matches` по умолчанию, `count`), `-i`, `multiline`. **WebFetch**: `url`, `prompt`, `offset`. **WebSearch**: `query`, `allowed_domains`, `blocked_domains`, `mode`.',
    '**Agent** (запуск субагента): `prompt`, `description`, `subagent_type`, `model`. **AskUserQuestion**: `questions` с вариантами. **ExitPlanMode**: в вход подставляются `plan` и `planFilePath` — то есть хук может прочитать готовый план.',
    'Практический пример: хук на `Write|Edit` берёт `file_path` и запрещает правку `.env` или файлов в `migrations/`. Хук на `Bash` проверяет `command` на опасные шаблоны. Хук на `ExitPlanMode` сохраняет каждый одобряемый план в архив.'
  ],
  key: ['PreToolUse — до запуска инструмента, для всех, кроме EndConversation', 'Пути абсолютные; на Windows — нормализуйте слэши', 'ExitPlanMode получает plan и planFilePath'],
  quiz: [
    { q: 'Какое поле у Edit содержит новый текст?', o: ['new_string', 'content', 'replacement'], a: 0, why: 'old_string — заменяемый.' },
    { type: 'tf', q: 'PreToolUse срабатывает для файлов, упомянутых через @.', a: false, why: 'Для них хук не срабатывает.' },
    { q: 'В каких единицах timeout у Bash в tool_input?', o: ['Миллисекунды', 'Секунды', 'Минуты'], a: 0, why: 'Не путайте с timeout хука в секундах.' },
    { q: 'Как хук может получить одобряемый план?', o: ['Из поля plan при ExitPlanMode', 'Из CLAUDE.md', 'Никак'], a: 0, why: 'Ещё есть planFilePath.' },
    { type: 'tf', q: 'Пути к файлам во входе хука всегда абсолютные.', a: true, why: 'На Windows — с обратными слэшами.' }
  ]
},
{
  level: 'adv', id: 'ad-ev-pre-decide', emoji: '⚖️', title: 'PreToolUse: решения, подмена ввода, отложенный вызов', src: D + 'hooks',
  text: [
    'Решение PreToolUse пишется в `hookSpecificOutput`. `permissionDecision`: `allow`, `deny`, `ask` или `defer`. `permissionDecisionReason`: при ask показывается вам, при deny отправляется Claude, при allow и defer — только в журнал отладки. `updatedInput` — заменяет **весь** объект ввода. `additionalContext` — контекст.',
    'Если хуков несколько, приоритет такой: **deny > defer > ask > allow**. Код 2 равен deny. Устаревшее поле верхнего уровня `decision`: `approve` значит allow, `block` — deny.',
    'Правила deny и ask действуют поверх хука: `allow` не отменит deny из настроек и не пропустит инструменты, помеченные «всегда спрашивать». А `deny` хука работает **во всех режимах**, даже bypassPermissions.',
    '**updatedInput** позволяет исправить вызов: например, добавить `--dry-run` или переписать путь. Ловушка в auto mode: `updatedInput` без `permissionDecision` может привести к отказу «a hook changed this call\'s input after auto mode reviewed it».',
    '**Инструменты с участием человека.** `AskUserQuestion` и `ExitPlanMode` можно «ответить» хуком: нужен `allow` плюс `updatedInput` с ответами. MCP-инструмент с пометкой `requiresUserInteraction` пропустить нельзя.',
    '**defer — отложить вызов** (только в `-p`; в интерактивном режиме обычный поток разрешений). Запуск завершится с `stop_reason: "tool_deferred"` и описанием вызова в `deferred_tool_use`. Ваша система может спросить человека, а потом продолжить: `claude -p --resume <id>` — тот же вызов снова придёт в PreToolUse, и хук вернёт allow. Срок ожидания не ограничен, сессия живёт до общей чистки (30 дней).',
    'Нюансы defer: если в одном ответе несколько отложенных вызовов, ждёт только первый; при возобновлении режим разрешений не восстанавливается — передайте флаги заново.'
  ],
  key: ['allow, deny, ask, defer; приоритет deny > defer > ask > allow', 'updatedInput заменяет весь ввод; в auto — вместе с permissionDecision', 'defer в -p: остановиться, спросить человека, продолжить через --resume'],
  quiz: [
    { q: 'Два хука: один ask, другой allow. Итог?', o: ['ask', 'allow', 'deny'], a: 0, why: 'Приоритет deny > defer > ask > allow.' },
    { type: 'tf', q: 'deny хука действует даже в bypassPermissions.', a: true, why: 'PreToolUse идёт до проверки режима.' },
    { q: 'Как хук может ответить на AskUserQuestion?', o: ['allow плюс updatedInput с ответами', 'Код 2', 'additionalContext'], a: 0, why: 'Так же для ExitPlanMode.' },
    { q: 'Где работает defer?', o: ['Только в -p', 'Везде', 'Только в VS Code'], a: 0, why: 'В интерактивном режиме — обычный поток.' },
    { type: 'tf', q: 'updatedInput меняет только указанные поля, остальные сохраняются.', a: false, why: 'Он заменяет весь объект ввода.' }
  ]
},
{
  level: 'adv', id: 'ad-ev-permreq', emoji: '🙋', title: 'PermissionRequest и PermissionDenied', src: D + 'hooks',
  text: [
    '**PermissionRequest** срабатывает, когда Claude Code вот-вот покажет вам запрос разрешения. Хук может ответить за вас. Если есть `--permission-prompt-tool` или обратный вызов `canUseTool`, хуки работают вместе с ними; побеждает первое решение.',
    'Не срабатывает для сетевых запросов песочницы — для них используйте уведомление `permission_prompt` (оно приходит примерно через 6 секунд). Вход: `tool_name`, `tool_input`, `mcp_server`, `permission_suggestions`; поля `tool_use_id` нет.',
    'Ответ — объект `hookSpecificOutput.decision`. `behavior`: `allow` или `deny`. Для allow: `updatedInput` (снова проверяется по deny и ask) и `updatedPermissions`. Для deny: `message` и `interrupt` (остановить Claude). **Код 2 здесь не решение.**',
    '**updatedPermissions** — изменения правил вместе с одобрением. Типы: `addRules`, `replaceRules`, `removeRules` (с `rules`, `behavior`, `destination`); `setMode` (режим); `addDirectories`, `removeDirectories`. Правило — `{toolName, ruleContent}`; для MCP `ruleContent` не указывается. Куда сохранить (`destination`): `session`, `localSettings`, `projectSettings`, `userSettings`.',
    'Ограничение: `setMode` на bypassPermissions сработает, только если этот режим был доступен при запуске, и никогда не сохраняется как режим по умолчанию.',
    'Применение: автоодобрение проверенных команд (например, `npm test` в любой папке проекта), а в `-p`-запуске без хозяина разрешений — это способ одобрить вызов, который иначе отклонится.',
    '**PermissionDenied** срабатывает, когда **классификатор auto mode** отклонил вызов (включая случаи без вердикта). Не срабатывает на отказ в диалоге, блок PreToolUse или правило deny. Вход добавляет `reason`. Ответ `retry: true` говорит модели, что можно попробовать снова. Удобно для журнала ложных срабатываний.'
  ],
  key: ['PermissionRequest отвечает за вас: decision.behavior allow/deny', 'updatedPermissions добавляет правила или меняет режим вместе с одобрением', 'PermissionDenied — отказ классификатора auto mode; retry: true'],
  quiz: [
    { q: 'Чем блокировать в PermissionRequest?', o: ['decision.behavior: "deny"', 'Кодом 2', 'continue: false'], a: 0, why: 'Код 2 здесь не решение.' },
    { type: 'tf', q: 'PermissionRequest срабатывает на сетевые запросы песочницы.', a: false, why: 'Для них — уведомление permission_prompt.' },
    { q: 'Как вместе с одобрением сохранить правило в .claude/settings.local.json?', o: ['updatedPermissions с destination localSettings', 'additionalContext', 'Никак'], a: 0, why: 'Тип addRules.' },
    { q: 'Когда срабатывает PermissionDenied?', o: ['Когда классификатор auto mode отклонил вызов', 'Когда вы нажали No', 'При правиле deny'], a: 0, why: 'Только отказ классификатора.' },
    { type: 'tf', q: 'setMode на bypassPermissions сохраняется как режим по умолчанию.', a: false, why: 'Никогда не сохраняется.' }
  ]
},
{
  level: 'adv', id: 'ad-ev-post', emoji: '📬', title: 'PostToolUse, PostToolUseFailure, PostToolBatch', src: D + 'hooks',
  text: [
    '**PostToolUse** срабатывает после **успешного** инструмента. Вход: `tool_input`, `tool_response`, `tool_use_id`, `duration_ms` (без времени на запросы разрешений и PreToolUse), `mcp_server`. Для Bash с версии 2.1.269 есть `tool_response.bashEditDiff` — какие файлы команда изменила, создала, удалила (бета).',
    'Что можно вернуть. `decision: "block"` с `reason` — причина ляжет рядом с результатом, но Claude всё равно увидит исходный вывод. `additionalContext`. `updatedToolOutput` — **заменить результат** (форма должна совпадать: для Bash — `stdout`, `stderr`, `interrupted`, `isImage`). `classifierContext` — пояснение для классификатора auto mode, до 2 000 символов.',
    'Предупреждение: инструмент **уже выполнился**, отменить это нельзя, а телеметрия записала оригинальный вывод. PostToolUse — для реакций (форматирование, тесты, проверка), а не для запретов.',
    'После прерывания: `Ctrl+Enter` даёт хукам 10 секунд, `Enter` оставляет их тайм-аут, `Esc` отменяет хуки. Хуки, работающие дольше 10 секунд, убиваются, если они не async.',
    '**PostToolUseFailure** срабатывает, когда запущенный инструмент упал или MCP-инструмент вернул ошибку. Не срабатывает на отказ при проверке ввода и на отказ в разрешении. Вход: `error` (строка), `is_interrupt`, `duration_ms`. Для Bash `error` начинается со строки `Exit code N` — ориентируйтесь на неё, остальное — текст для показа. Ответ — `additionalContext`, например подсказка, как чинить.',
    '**PostToolBatch** срабатывает **один раз** после всех вызовов в пачке, перед следующим запросом к модели. Матчера нет. Вход — массив `tool_calls` с ответами в том виде, в каком их видит модель. Ответ `additionalContext` добавляется один раз; `decision: "block"` или `continue: false` останавливают цикл до следующего запроса к модели.',
    'Когда что: реакция на каждый файл — PostToolUse; подсказка после ошибки — PostToolUseFailure; общий итог по нескольким параллельным вызовам (например, один запуск линтера на все изменённые файлы) — PostToolBatch.'
  ],
  key: ['PostToolUse — после успеха; действие уже не отменить', 'updatedToolOutput заменяет результат; classifierContext — для auto mode', 'PostToolBatch — один раз на пачку вызовов'],
  quiz: [
    { q: 'Может ли PostToolUse отменить выполненную правку?', o: ['Нет', 'Да, decision: block', 'Да, кодом 2'], a: 0, why: 'Инструмент уже отработал.' },
    { q: 'Какое событие подходит, чтобы один раз запустить линтер после пачки правок?', o: ['PostToolBatch', 'PostToolUse', 'Stop'], a: 0, why: 'Он срабатывает один раз на пачку.' },
    { type: 'tf', q: 'PostToolUseFailure срабатывает, когда вы отказали в разрешении.', a: false, why: 'Для отказов — другие события.' },
    { q: 'С чего начинается error у упавшей Bash-команды?', o: ['Exit code N', 'Error:', 'Failed'], a: 0, why: 'На эту строку и стоит ориентироваться.' },
    { type: 'tf', q: 'updatedToolOutput может заменить результат, который увидит Claude.', a: true, why: 'Форма должна совпадать с форматом инструмента.' }
  ]
},
{
  level: 'adv', id: 'ad-ev-notify', emoji: '🔔', title: 'Notification: когда Claude ждёт вас', src: D + 'hooks',
  text: [
    'Notification срабатывает, когда Claude Code хочет привлечь ваше внимание. Блокировать или менять уведомление хук не может — только отреагировать.',
    'Матчер — тип уведомления. `permission_prompt` — ждёт разрешения (примерно через 6 секунд). `idle_prompt` — ждёт следующего промпта (примерно через 60 секунд после ответа). `auth_success`, `auth_storage_failure`, типы для форм MCP, `agent_needs_input`, `agent_completed`, `quota_auto_resume_*`, `plugin_notification`.',
    'Вход: `message`, иногда `title`, `notification_type`. Пример: хук на `permission_prompt` шлёт уведомление на рабочий стол или в мессенджер, а на `agent_completed` — сообщает, что фоновый агент закончил.',
    '**Уведомления в терминале** без внешних программ — поле `terminalSequence` в JSON-ответе. Разрешены последовательности заголовка окна (OSC 0/1/2), уведомлений (OSC 9 — iTerm2, Windows Terminal, WezTerm; OSC 99 — Kitty; OSC 777 — Ghostty, Warp, urxvt) и звонок BEL. Работает только в интерактивной сессии и только из не фоновых хуков.',
    'Пример для Ghostty и Warp: скрипт берёт `message` через `jq`, собирает последовательность `\\033]777;notify;Заголовок;Текст\\007` и выводит `{"terminalSequence": ...}`, тоже через `jq`.',
    '**tmux** (3.3+): добавьте `set -g allow-passthrough on` в `~/.tmux.conf` и выполните `tmux source-file ~/.tmux.conf`. Значение `on` покрывает видимые панели, `all` (tmux 3.4+) — и остальные. **GNU screen**: окно Claude Code должно быть видимым.',
    'На macOS и Linux у хука нет управляющего терминала, поэтому `echo` в `/dev/tty` не сработает — только через `terminalSequence` или внешнюю программу вроде `osascript` или `notify-send`.'
  ],
  key: ['permission_prompt (~6 с), idle_prompt (~60 с), agent_completed и др.', 'terminalSequence — уведомление прямо в терминале', 'В tmux нужен allow-passthrough'],
  quiz: [
    { q: 'Какой тип уведомления, когда Claude ждёт разрешения?', o: ['permission_prompt', 'idle_prompt', 'auth_success'], a: 0, why: 'Он приходит примерно через 6 секунд.' },
    { type: 'tf', q: 'Notification-хук может отменить уведомление.', a: false, why: 'Только отреагировать.' },
    { q: 'Что нужно в tmux для уведомлений через terminalSequence?', o: ['set -g allow-passthrough on', 'Ничего', 'Перезагрузка'], a: 0, why: 'Иначе последовательность не дойдёт до терминала.' },
    { type: 'tf', q: 'terminalSequence работает в claude -p.', a: false, why: 'Только в интерактивной сессии.' },
    { q: 'Когда приходит idle_prompt?', o: ['Примерно через 60 секунд после ответа', 'Сразу', 'Через час'], a: 0, why: 'Claude ждёт следующего промпта.' }
  ]
},
{
  level: 'adv', id: 'ad-ev-stop', emoji: '✋', title: 'Stop и StopFailure: не дать Claude остановиться', src: D + 'hooks',
  text: [
    '**Stop** срабатывает, когда Claude закончил отвечать. Не срабатывает при вашем прерывании — для этого Interrupt. При ошибке API вместо Stop срабатывает StopFailure.',
    'Вход: `stop_hook_active` (true, если Claude уже продолжает работу из-за Stop-хука), `last_assistant_message` (последний ответ — надёжнее транскрипта), `background_tasks`, `session_crons`.',
    'Чтобы Claude **продолжил**, верните `decision: "block"` с `reason` — причина станет указанием, что ещё сделать (или `additionalContext`). Типичный сценарий: «тесты не прошли — исправляй» или «в коде остались TODO».',
    '**Лимит блокировок**: Claude Code перебьёт Stop-хук после **8 блокировок подряд** без вызова инструментов между ними и закончит ход с предупреждением. Правильный хук проверяет `stop_hook_active` и выходит сразу, если он true. Если действительно нужно больше итераций, поднимите лимит переменной `CLAUDE_CODE_STOP_HOOK_BLOCK_CAP`.',
    'Ловушка: для Stop код 2 с сообщением `No such file` или `can\'t open` считается **пропавшим скриптом** и не блокирует. Документация советует для Stop печатать JSON `decision: "block"` и выходить с кодом 0. `onFailure` в Stop игнорируется.',
    'При структурированном выводе (JSON-схема в `-p`) Stop-хук не может продлить работу.',
    '**StopFailure** срабатывает при ошибке API. Матчер и поле `error`: `rate_limit`, `authentication_failed`, `billing_error`, `invalid_request`, `model_not_found`, `server_error` (включая перегрузку 529), `max_output_tokens`, `unknown` и другие. Вывод и код игнорируются, кроме `terminalSequence`, — используйте его, чтобы узнать о сбое, даже если отошли.'
  ],
  key: ['Stop + decision: block → Claude продолжает работу', 'Лимит 8 блокировок подряд; проверяйте stop_hook_active', 'StopFailure — ошибка API; решать ничего не может'],
  quiz: [
    { q: 'Как заставить Claude продолжить из Stop-хука?', o: ['decision: "block" с reason', 'continue: true', 'Код 1'], a: 0, why: 'reason станет указанием.' },
    { q: 'Сколько блокировок подряд позволит Claude Code?', o: ['8', '1', 'Без ограничений'], a: 0, why: 'Лимит меняется CLAUDE_CODE_STOP_HOOK_BLOCK_CAP.' },
    { type: 'tf', q: 'Stop срабатывает, когда вы нажали Esc.', a: false, why: 'Для прерываний — Interrupt.' },
    { q: 'Зачем проверять stop_hook_active?', o: ['Чтобы не зациклиться', 'Чтобы узнать модель', 'Это обязательное поле ответа'], a: 0, why: 'Если true — Claude уже продолжает из-за хука.' },
    { type: 'tf', q: 'StopFailure может заставить Claude повторить запрос.', a: false, why: 'Вывод игнорируется, кроме terminalSequence.' }
  ]
},
{
  level: 'adv', id: 'ad-ev-agents', emoji: '👥', title: 'События субагентов, задач и напарников', src: D + 'hooks',
  text: [
    '**SubagentStart** — запуск, возобновление субагента и сообщения напарникам. Матчер — тип агента (`Explore`, `Plan`, свой, плагинный вида `^my-plugin:reviewer$`). Вход: `agent_id`, `agent_type`. Заблокировать нельзя, но можно добавить `additionalContext` в начало разговора субагента.',
    '**SubagentStop** — субагент закончил. Вход: `stop_hook_active`, `agent_id`, `agent_type`, `agent_transcript_path`, `last_assistant_message`. Как и Stop, `decision: "block"` с `reason` заставит его продолжать. Stop-хук во фронтматтере субагента автоматически превращается в SubagentStop.',
    '**TaskCreated** — создаётся задача в списке задач. Матчера нет. Вход: `task_id`, `task_subject`, иногда `task_description`, `teammate_name`, `team_name`, `agent_id`. Код 2 или `decision: "block"` — задача **удаляется** (откат создания). Можно, например, требовать описание у каждой задачи.',
    '**TaskCompleted** — задача отмечается выполненной. Вход тот же. Код 2 или блок — задача **остаётся открытой**. Классика: не давать закрыть задачу, пока не прошли тесты.',
    '**TeammateIdle** — напарник в команде агентов собирается простаивать. Вход: `teammate_name`, `team_name`, `agent_id`. Код 2 или блок отправляет обратную связь и оставляет его работать; `continue: false` — пусть простаивает.',
    'Помните про лимит и защиту от зацикливания: для SubagentStop тоже проверяйте `stop_hook_active`, а для блокирующих событий задач печатайте JSON-решение и выходите с кодом 0 — код 2 с «No such file» считается пропавшим скриптом.',
    'Эти события делают из хуков «контроль качества» для параллельной работы: проверка итогов субагентов, правила для задач, удержание напарников в работе.'
  ],
  key: ['SubagentStart — контекст; SubagentStop — можно заставить продолжать', 'TaskCreated блок — задача удаляется; TaskCompleted блок — остаётся открытой', 'TeammateIdle блок — напарник продолжает'],
  quiz: [
    { q: 'Что будет, если заблокировать TaskCompleted?', o: ['Задача останется открытой', 'Задача удалится', 'Ничего'], a: 0, why: 'Удобно, пока не прошли тесты.' },
    { type: 'tf', q: 'SubagentStart может запретить запуск субагента.', a: false, why: 'Только добавить контекст.' },
    { q: 'Во что превращается Stop-хук во фронтматтере субагента?', o: ['В SubagentStop', 'В SessionEnd', 'Остаётся Stop'], a: 0, why: 'Так он относится к субагенту.' },
    { q: 'Что делает блок в TaskCreated?', o: ['Удаляет созданную задачу', 'Закрывает задачу', 'Создаёт дубль'], a: 0, why: 'Создание откатывается.' },
    { type: 'tf', q: 'TeammateIdle с блоком оставляет напарника работать.', a: true, why: 'И передаёт ему обратную связь.' }
  ]
},
{
  level: 'adv', id: 'ad-ev-compact', emoji: '🗜️', title: 'PreCompact и PostCompact', src: D + 'hooks',
  text: [
    '**PreCompact** срабатывает перед сжатием разговора. Матчер: `manual` (команда `/compact`) или `auto` (автосжатие).',
    'Вход: `trigger` и `custom_instructions` — ваш фокус из `/compact <текст>` (для автосжатия — null).',
    'Главная возможность: **простой stdout при коде 0 становится инструкциями для сводки** (до 10 000 символов). То есть хук может каждый раз подсказывать, что обязательно сохранить: например, список изменённых файлов из `git diff --name-only` и текущий план.',
    'Ещё PreCompact умеет **блокировать** сжатие: код 2 или `decision: "block"`. Пригодится, если в определённой фазе работы сжатие недопустимо — но помните, что без сжатия контекст переполнится.',
    '**PostCompact** срабатывает после сжатия. Те же матчеры. Вход: `trigger` и `compact_summary` — готовая сводка. Решений нет; это событие для наблюдения: сохранить сводку в журнал, проверить, что в ней есть важное.',
    'Чем отличается от SessionStart с матчером `compact`. PreCompact влияет на **содержание сводки**. SessionStart(compact) **добавляет контекст** уже после сжатия. Вместе они дают полный контроль: подсказать, что сохранить, и вернуть то, что сводка не удержит.',
    'Напомним из блока про контекст: контекст, добавленный хуками раньше, пересказывается вместе с разговором. Поэтому критичное лучше возвращать через SessionStart(compact).'
  ],
  key: ['PreCompact stdout → инструкции для сводки (до 10 000 символов)', 'PreCompact может заблокировать сжатие', 'PostCompact получает compact_summary'],
  quiz: [
    { q: 'Как хук может подсказать, что сохранить в сводке?', o: ['Напечатать текст в stdout PreCompact', 'Через PostCompact', 'Через Notification'], a: 0, why: 'Этот текст станет инструкциями.' },
    { type: 'tf', q: 'PreCompact может заблокировать сжатие.', a: true, why: 'Кодом 2 или decision: block.' },
    { q: 'Что получает PostCompact?', o: ['compact_summary', 'Весь транскрипт', 'Ничего'], a: 0, why: 'Готовую сводку.' },
    { q: 'Чем значение custom_instructions будет при автосжатии?', o: ['null', 'Текст из CLAUDE.md', 'Пустая строка «auto»'], a: 0, why: 'Фокус есть только у ручного /compact.' },
    { type: 'tf', q: 'PostCompact может изменить сводку.', a: false, why: 'Решений у него нет.' }
  ]
},
{
  level: 'adv', id: 'ad-ev-config', emoji: '🧾', title: 'ConfigChange: аудит изменений настроек', src: D + 'hooks-guide',
  text: [
    'ConfigChange срабатывает, когда во время сессии **меняется файл настроек** или скиллы. Это основа для аудита: кто и что поменял в конфигурации.',
    'Матчер — источник: `user_settings`, `project_settings`, `local_settings`, `policy_settings`, `skills`. Вход: `source` и `file_path`.',
    'Хук может **заблокировать перезагрузку** изменений: кодом 2 или `decision: "block"`. Тогда новые значения не применятся к текущей сессии. Блокировка проходит **молча** — ни вы, ни Claude сообщения не увидите, так что хорошо бы самому записать, что произошло.',
    'Исключение: изменения `policy_settings` (управляемых настроек) **заблокировать нельзя**.',
    'Важная деталь из блока про настройки: ConfigChange срабатывает на **прямые правки файлов**, но не на управляемые настройки, пришедшие от MDM (системы управления устройствами) или из консоли claude.ai.',
    'Типичные применения: записывать каждое изменение в журнал аудита; не давать Claude (или кому-то ещё) во время сессии ослабить разрешения в `.claude/settings.local.json`; оповещать команду, если поменялся общий проектный файл.',
    'Пример идеи: хук на `local_settings` сравнивает новый файл со старым и блокирует, если в `permissions.allow` появилось слишком широкое правило вроде `Bash(*)`.'
  ],
  key: ['Матчер: user/project/local/policy_settings, skills', 'Блок — изменения не применятся, молча', 'policy_settings заблокировать нельзя'],
  quiz: [
    { q: 'Что делает блок в ConfigChange?', o: ['Изменения не применяются к сессии', 'Файл удаляется', 'Claude получает сообщение'], a: 0, why: 'И это происходит молча.' },
    { type: 'tf', q: 'Можно заблокировать изменения управляемых настроек.', a: false, why: 'policy_settings блокировать нельзя.' },
    { q: 'Какой матчер для .claude/settings.local.json?', o: ['local_settings', 'project_settings', 'user_settings'], a: 0, why: 'project_settings — общий файл.' },
    { type: 'tf', q: 'ConfigChange срабатывает на настройки, пришедшие из консоли claude.ai.', a: false, why: 'Только на прямые правки файлов.' },
    { q: 'Для чего ConfigChange подходит лучше всего?', o: ['Аудит изменений конфигурации', 'Форматирование кода', 'Уведомления'], a: 0, why: 'Кто и что поменял.' }
  ]
},
{
  level: 'adv', id: 'ad-ev-files', emoji: '📁', title: 'CwdChanged, DirectoryAdded, FileChanged', src: D + 'hooks',
  text: [
    'Три события реагируют на изменения в файловой системе. Ни одно из них не блокирует — они для реакции.',
    '**CwdChanged** — сменилась текущая папка, например после `cd`. Вход: `old_cwd`, `new_cwd`. Хук может вернуть `watchPaths` — новый список файлов для отслеживания (заменяет прежний динамический список FileChanged). Может писать в `CLAUDE_ENV_FILE`; эти переменные очищаются при следующем CwdChanged.',
    'Классический сценарий — как direnv: зашли в папку с `.envrc` — подгрузили её переменные, вышли — переменные пропали.',
    '**DirectoryAdded** — после `/add-dir` или запроса SDK `register_repo_root`. Не срабатывает для флага `--add-dir` и `/permissions`. Матчер: `slash_command` или `register_repo_root`. Вход: `directory`, `source`. Работает в фоне, тайм-аут 600 секунд.',
    '**FileChanged** — отслеживает файлы. Матчер — **буквальные имена файлов** через `|`, например `.envrc|.env`; он же фильтрует хуки по имени файла. Вход: `file_path`, `event` (`change`, `add`, `unlink`). Ответ — `watchPaths`. Отслеживание включается, только если что-то называет конкретный файл.',
    'Пример из документации: хук убирает виндовые переводы строк из файла: читает `file_path` через `jq`, и если в файле есть `\\r`, удаляет их через `perl`.',
    '**Ловушка зацикливания**: если хук FileChanged сам меняет отслеживаемый файл, он снова сработает. Пример выше безопасен, потому что меняет файл только при наличии `\\r`. Более «размытая» проверка зациклится навсегда.'
  ],
  key: ['CwdChanged: old_cwd/new_cwd, watchPaths, CLAUDE_ENV_FILE', 'DirectoryAdded: после /add-dir, не после --add-dir', 'FileChanged: матчер — имена файлов; берегитесь зацикливания'],
  quiz: [
    { q: 'Срабатывает ли DirectoryAdded на флаг --add-dir?', o: ['Нет', 'Да', 'Только в -p'], a: 0, why: 'Только /add-dir и register_repo_root.' },
    { q: 'Как записать матчер FileChanged для двух файлов?', o: ['.envrc|.env', '.envrc && .env', '*.env*'], a: 0, why: 'Буквальные имена через |.' },
    { type: 'tf', q: 'FileChanged может заблокировать изменение файла.', a: false, why: 'Он только реагирует.' },
    { q: 'Что делать, чтобы хук FileChanged не зациклился?', o: ['Менять файл только при реальной необходимости', 'Увеличить тайм-аут', 'Ничего'], a: 0, why: 'Иначе изменение снова запустит хук.' },
    { type: 'tf', q: 'Переменные из CLAUDE_ENV_FILE в CwdChanged очищаются при следующей смене папки.', a: true, why: 'Так работает сценарий в духе direnv.' }
  ]
},
{
  level: 'adv', id: 'ad-ev-worktree', emoji: '🌳', title: 'WorktreeCreate и WorktreeRemove', src: D + 'hooks',
  text: [
    '**WorktreeCreate** не просто реагирует, а **заменяет** стандартное создание git worktree. Это нужно, если у вас своя система: не git, другая структура папок, особая подготовка копии.',
    'Вход: `name`. Command-хук печатает путь к созданной папке **последней непустой строкой stdout**, HTTP-хук возвращает `hookSpecificOutput.worktreePath`. Абсолютные пути с `.` или `..` и пути через символические ссылки отвергаются.',
    'Особенности: **любой ненулевой код** проваливает создание, независимо от JSON. Command-хук **не может вернуть JSON** — его stdout занят путём. Матчера нет.',
    'Когда не срабатывает: если Claude сам выполнил `git worktree add` через Bash. С `--worktree --tmux` плагинные хуки пропускаются.',
    '**WorktreeRemove** — удаление worktree. Вход: `worktree_path`. Срабатывает при выходе, `ExitWorktree`, удалении фоновой сессии и очистке Remote Control. Не срабатывает для worktree субагентов и workflow.',
    'Правила результата: код 0, а папка осталась — удаляйте её сами. Ненулевой код, а папка осталась — удаление считается проваленным. Ветку в любом случае удаляйте сами.',
    'Эти события — для продвинутых сценариев: монорепозитории с частичным клонированием, системы контроля версий кроме git, подготовка зависимостей в каждой новой копии.'
  ],
  key: ['WorktreeCreate заменяет создание: печатает путь последней строкой', 'Любой ненулевой код — провал; JSON из command-хука вернуть нельзя', 'WorktreeRemove: ветку удаляйте сами'],
  quiz: [
    { q: 'Как command-хук WorktreeCreate сообщает путь?', o: ['Последней непустой строкой stdout', 'В JSON worktreePath', 'Кодом выхода'], a: 0, why: 'JSON вернуть command-хук не может.' },
    { type: 'tf', q: 'WorktreeCreate срабатывает на git worktree add через Bash.', a: false, why: 'Только на создание самим Claude Code.' },
    { q: 'Что значит ненулевой код в WorktreeCreate?', o: ['Создание провалилось', 'Предупреждение', 'Ничего'], a: 0, why: 'Независимо от JSON.' },
    { type: 'tf', q: 'WorktreeRemove удаляет и ветку.', a: false, why: 'Ветку нужно удалить самим.' },
    { q: 'Для чего WorktreeCreate?', o: ['Своя система создания рабочих копий', 'Форматирование кода', 'Уведомления'], a: 0, why: 'Он заменяет стандартный git worktree.' }
  ]
},
{
  level: 'adv', id: 'ad-ev-model', emoji: '🔀', title: 'PreModelSwitch и PostModelSwitch', src: D + 'hooks',
  text: [
    '**PreModelSwitch** (версия 2.1.251+) срабатывает при смене модели через `/model`, окно выбора, `/config`, fast mode и `set_model` в SDK. **Не** срабатывает при автоматической замене модели и при возобновлении.',
    'Матчер — каноническое имя модели (например, `.*opus.*`). Вход: `from_model`, `to_model`, `requested_model`, `source`, `context_tokens`, `prompt_cache_warm` (тёплый ли кэш), `cache_ttl`, `estimated_cache_write_usd` (ожидаемая цена перечитывания), `pricing`.',
    'Решение — `permissionDecision`: `allow`, `deny` или `ask`; приоритет deny > ask > allow. Код 2 блокирует смену. **Тайм-аут тоже блокирует** — это единственное событие, где зависший хук запрещает действие. Тайм-аут по умолчанию 30 секунд. `ask` работает только в интерактивном `/model`.',
    'Зачем это: смена модели стоит запроса без кэша. Хук может, например, спрашивать подтверждение, если `estimated_cache_write_usd` больше порога, или вовсе запрещать переход на дорогую модель посреди большой сессии. Тот же хук используется, чтобы требовать или пропускать встроенное подтверждение смены модели.',
    '**PostModelSwitch** (2.1.251+) срабатывает **после любой** смены модели, включая автоматическую замену и возобновление (`source` равен `auto` или `resume`). Блокировать не может.',
    'Ответ PostModelSwitch — `additionalContext`, он придёт вместе со следующим запросом. Применение: напомнить новой модели об особенностях, например «ты переключён на быструю модель, проверяй результаты тщательнее».',
    'Помните из блока про кэш: при `opusplan` каждый вход и выход из plan mode — смена модели, так что эти хуки будут срабатывать часто.'
  ],
  key: ['PreModelSwitch может запретить или спросить; тайм-аут блокирует', 'Вход знает цену: estimated_cache_write_usd, prompt_cache_warm', 'PostModelSwitch — после любой смены, добавляет контекст'],
  quiz: [
    { q: 'Срабатывает ли PreModelSwitch при автоматической замене модели?', o: ['Нет', 'Да', 'Только в -p'], a: 0, why: 'А PostModelSwitch — срабатывает.' },
    { type: 'tf', q: 'Зависший хук PreModelSwitch блокирует смену модели.', a: true, why: 'Это особенность этого события.' },
    { q: 'Какое поле поможет оценить цену смены?', o: ['estimated_cache_write_usd', 'session_id', 'cwd'], a: 0, why: 'И prompt_cache_warm.' },
    { q: 'Что может вернуть PostModelSwitch?', o: ['additionalContext', 'deny', 'updatedInput'], a: 0, why: 'Блокировать он не может.' },
    { type: 'tf', q: 'ask в PreModelSwitch работает в любом режиме запуска.', a: false, why: 'Только в интерактивном /model.' }
  ]
},
{
  level: 'adv', id: 'ad-ev-end', emoji: '🔚', title: 'SessionEnd и Interrupt', src: D + 'hooks',
  text: [
    '**SessionEnd** срабатывает при завершении сессии. Причина `reason`: `clear`, `resume`, `logout`, `prompt_input_exit` (вы вышли из поля ввода) или `other`. Матчер — эта же причина.',
    'Главное ограничение — **время**. Все хуки SessionEnd делят бюджет **1,5 секунды**. Его можно поднять полем `timeout` у хука (бюджет вырастет до 60 секунд) или переменной `CLAUDE_CODE_SESSIONEND_HOOKS_TIMEOUT_MS`. Вывод игнорируется, блокировать нельзя.',
    'Применение: архивировать транскрипт (поле `transcript_path`), отправить итоги в журнал, почистить временные файлы. Тяжёлые операции лучше запускать в фоне, иначе не уложитесь в бюджет.',
    '**Interrupt** (версия 2.1.335+) срабатывает, когда ход прерван. Именно его используют вместо Stop, ведь Stop при прерывании не срабатывает.',
    'Вход: `source` — кто прервал (`user`, `session`, `system`); `reason` — почему (`stop`, `permission_denied`, `rewind`, `other`); `via` — как (`terminal`, `client`). Матчер — `source`. Тайм-аут по умолчанию 30 секунд.',
    'Вывод Interrupt игнорируется, кроме `terminalSequence`. Поля `async` и `asyncRewake` здесь игнорируются.',
    'Связка для учёта времени: SessionStart записывает начало, Stop и Interrupt — завершение каждого хода, SessionEnd — конец сессии.'
  ],
  key: ['SessionEnd: общий бюджет 1,5 с (можно до 60 с)', 'Interrupt — для прерываний, Stop при них не срабатывает', 'Interrupt: source, reason, via'],
  quiz: [
    { q: 'Сколько времени по умолчанию у всех хуков SessionEnd?', o: ['1,5 секунды', '10 минут', '30 секунд'], a: 0, why: 'Бюджет общий.' },
    { q: 'Какое событие сработает, если вы нажали Esc посреди хода?', o: ['Interrupt', 'Stop', 'SessionEnd'], a: 0, why: 'Stop при прерывании не срабатывает.' },
    { type: 'tf', q: 'SessionEnd может отменить завершение сессии.', a: false, why: 'Вывод игнорируется.' },
    { q: 'Какая reason у SessionEnd при /clear?', o: ['clear', 'logout', 'other'], a: 0, why: 'Матчер — та же причина.' },
    { type: 'tf', q: 'Бюджет SessionEnd можно поднять переменной CLAUDE_CODE_SESSIONEND_HOOKS_TIMEOUT_MS.', a: true, why: 'Или полем timeout у хука.' }
  ]
},
{
  level: 'adv', id: 'ad-ev-elicit', emoji: '📋', title: 'Elicitation и ElicitationResult: формы от MCP', src: D + 'hooks',
  text: [
    'MCP-сервер может посреди работы попросить у вас данные — это называется **elicitation** (запрос сведений): появляется форма или ссылка. Хуки позволяют отвечать на такие запросы автоматически.',
    '**Elicitation** срабатывает при запросе. Матчер — имя MCP-сервера. Вход: `mcp_server_name`, `message`, `mode`, `url`, `requested_schema` (схема ожидаемых полей).',
    'Ответ — `hookSpecificOutput.action`: `accept` с `content` (например, `{"username": "alice"}`), `decline` или `cancel`. Если хук ничего не вернул, форма остаётся вам. Код 2 или `decision: "block"` — отклонить без диалога. Поля `hookSpecificOutput` применяются только при коде 0.',
    'Применение: скрипт, который подставляет стандартные ответы на формы конкретного сервера, — чтобы не заполнять одно и то же. Или отклонение запросов от недоверенных серверов.',
    '**ElicitationResult** срабатывает после ответа — вашего или хука. Матчер — имя сервера. Вход: `action`, `content`, `mode`. Ответ: `accept` с заменой `content` (заменяет **весь** объект), `decline` или `cancel`; код 2 или блок тоже блокируют.',
    '**Ловушка**: в ElicitationResult всегда проверяйте, что входной `action` действительно `accept`, прежде чем возвращать accept. Иначе хук превратит ваш отказ в согласие.',
    'Нюанс версий: верхнеуровневое `decision` игнорировалось с версии 2.1.105 до 2.1.284, так что на старых версиях используйте код 2.'
  ],
  key: ['Elicitation: accept с content, decline, cancel — или оставить форму вам', 'ElicitationResult может заменить ответ целиком', 'Проверяйте входной action перед accept'],
  quiz: [
    { q: 'Что значит отсутствие ответа от хука Elicitation?', o: ['Форма останется вам', 'Запрос отклонится', 'Запрос примется'], a: 0, why: 'Решение остаётся за вами.' },
    { type: 'tf', q: 'В ElicitationResult можно вернуть accept, не проверяя входной action.', a: false, why: 'Так отказ станет согласием.' },
    { q: 'Как отклонить запрос без диалога?', o: ['Код 2 или decision: block', 'continue: false', 'Ничего не выводить'], a: 0, why: 'Это decline.' },
    { q: 'С чем сравнивается матчер Elicitation?', o: ['С именем MCP-сервера', 'С именем инструмента', 'С типом уведомления'], a: 0, why: 'Можно отвечать только для нужного сервера.' },
    { type: 'tf', q: 'content в ElicitationResult заменяет весь объект ответа.', a: true, why: 'Не отдельные поля.' }
  ]
}
);
