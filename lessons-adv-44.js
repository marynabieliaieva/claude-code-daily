// Продвинутый уровень. Блок 44: отладка и ошибки (уроки 389–395).
window.LESSONS.push(
{
  level: 'adv', id: 'ad-dbgcfg', emoji: '🔎', title: 'Отладка конфигурации', src: D + 'debug-your-config',
  text: [
    'Когда Claude «игнорирует» инструкцию или настроенная функция не появляется, причина почти всегда одна из трёх: файл **не загрузился**, загрузился **не оттуда**, или его **перебил** другой файл.',
    '**Что загрузилось**: `/context` (в полноэкранном — `/context all`) показывает всё в окне: системный промпт, инструменты, MCP, субагенты, файлы памяти, скиллы. Дальше по категориям: `/memory`, `/skills`, `/hooks`, `/mcp`, `/permissions`, `/status` (активные источники настроек, есть ли управляемые). Вложенные CLAUDE.md подгружаются по требованию — в `/context` их сразу нет.',
    '**Файл загрузился, но правило не выполняется** — значит, дело в формулировке: расплывчато, противоречит другому файлу или файл слишком длинный. И помните: CLAUDE.md — советы, **запрещать** надо правилами разрешений или хуками.',
    '**Частые ошибки**: `matcher` хука — массив вместо строки (`"Edit|Write"`) или с маленькой буквы (`bash`); хуки в отдельном файле вместо ключа `"hooks"` в settings.json; разрешения и хуки в `~/.claude.json` (это файл состояния!) вместо `~/.claude/settings.json`; скилл как `.claude/skills/name.md` вместо папки с `SKILL.md`; `.mcp.json` внутри `.claude/` или с ключом `servers` вместо `mcpServers` в корне; `settings.local.json` перебивает `settings.json`.',
    '**MCP не грузится**: отклонили одноразовое одобрение проектного сервера — `claude mcp reset-project-choices` и перезапуск; относительные пути в `command` — используйте абсолютные; ноль инструментов — Reconnect, затем `claude --debug=mcp`.',
    '**Чистая проверка**: `claude --safe-mode` — запуск без CLAUDE.md, скиллов, плагинов, хуков, MCP, стилей и т. д. Проблема исчезла — виновата одна из настроек. Ещё чище: `CLAUDE_CONFIG_DIR=~/claude-clean/config claude --setting-sources user` в пустой папке.'
  ],
  key: ['/context — что реально загрузилось', 'Типичные ошибки: matcher, ~/.claude.json, путь скилла, .mcp.json', 'claude --safe-mode — проверка без настроек'],
  quiz: [
    { q: 'С чего начать, если CLAUDE.md будто не работает?', o: ['/context', '/clear', 'Переустановить'], a: 0, why: 'Проверить, загрузился ли файл.' },
    { q: 'Где должны лежать хуки пользователя?', o: ['В ~/.claude/settings.json', 'В ~/.claude.json', 'В hooks.json'], a: 0, why: '~/.claude.json — файл состояния.' },
    { type: 'tf', q: 'matcher хука можно задать массивом ["Edit","Write"].', a: false, why: 'Нужна строка "Edit|Write".' },
    { q: 'Что делает claude --safe-mode?', o: ['Запускает без ваших настроек и расширений', 'Включает песочницу', 'Отключает сеть'], a: 0, why: 'Чтобы найти виновника.' },
    { type: 'tf', q: 'Скилл можно положить файлом .claude/skills/name.md.', a: false, why: 'Нужна папка name/SKILL.md.' }
  ]
},
{
  level: 'adv', id: 'ad-debuglog', emoji: '🪵', title: '--debug, --debug-file и /debug', src: D + 'debug-your-config',
  text: [
    '**`claude --debug`** включает журнал отладки: загрузка настроек, хуки, MCP, сетевые запросы. Журнал пишется в `~/.claude/debug/<session-id>.txt`.',
    '**Фильтр по категориям** — только через `=`: `--debug=mcp,startup` (только эти), `--debug=\'!mcp\'` (всё, кроме MCP), `--debug=hooks`. Фильтр через пробел не сработает — включится общий режим.',
    '**`--debug-file путь`** — писать журнал в указанный файл, например `claude --debug-file ./claude-debug.txt`, затем искать в нём нужное (так проверяют, сработал ли хук: строка `modified tool input keys`).',
    '**`/debug [описание]`** — встроенный скилл прямо в сессии: включает журнал и просит Claude самому разобраться по журналу и путям настроек. Например: «/debug my PreToolUse hook never fires».',
    '**`--verbose`** — подробный пошаговый вывод в терминале (а не журнал); в `-p` нужен для `stream-json`. `Ctrl+O` — просмотрщик транскрипта с полными вызовами инструментов.',
    '**Что смотреть в журнале**: ошибки разбора JSON настроек, неизвестные ключи и действия `keybindings.json`, вывод stderr MCP-серверов, решения хуков. Не выкладывайте журналы публично — в них могут быть пути и фрагменты данных.'
  ],
  key: ['--debug → ~/.claude/debug/<session>.txt', 'Фильтр только через =: --debug=mcp,hooks', '/debug — Claude сам разберёт журнал'],
  quiz: [
    { q: 'Где лежит журнал --debug?', o: ['~/.claude/debug/<session-id>.txt', '/var/log/claude', 'В CLAUDE.md'], a: 0, why: 'Или в файле --debug-file.' },
    { q: 'Как включить журнал только для MCP?', o: ['--debug=mcp', '--debug mcp', '--mcp-debug'], a: 0, why: 'Фильтр — только через =.' },
    { type: 'tf', q: '/debug — встроенный скилл, который сам разбирает журнал.', a: true, why: 'Можно описать проблему аргументом.' },
    { q: 'Что делает --verbose?', o: ['Подробный пошаговый вывод в терминале', 'Пишет журнал в файл', 'Включает песочницу'], a: 0, why: 'Журнал — это --debug.' },
    { type: 'tf', q: 'Журналы отладки безопасно выкладывать публично.', a: false, why: 'Могут содержать данные.' }
  ]
},
{
  level: 'adv', id: 'ad-err-api', emoji: '🌩️', title: 'Ошибки API и сети', src: D + 'errors',
  text: [
    '**Ошибки сервера**: `API Error: 500`, `Repeated 529 Overloaded` («high load»), `No response from API` — проблема на стороне Anthropic. Claude Code сам повторяет запросы («will retry in…»); если не помогло — подождать, сменить модель или попробовать позже.',
    '**Лимиты скорости**: `Request rejected (429)`, «Server is temporarily limiting requests» — подождать и повторить; в CI ограничьте параллельность.',
    '**Сеть**: `Unable to connect to API`, `Socket is closed`, `Request timed out` — проверьте интернет, VPN, прокси (`HTTPS_PROXY`). `API_TIMEOUT_MS` — сколько ждать ответа (по умолчанию 10 мин). «Stream idle timeout» — сработал сторож простоя потока.',
    '**Сертификаты**: `SSL certificate verification failed`, `unable to get local issuer certificate` — корпоративный прокси подменяет TLS. Укажите корневой сертификат компании через `NODE_EXTRA_CA_CERTS=/path/ca.pem`. Никогда не отключайте проверку TLS.',
    '**Контекст**: `Prompt is too long`, «Context limit reached · /compact or /clear to continue» — `/compact` или `/clear`; если сразу после `/clear` — слишком много грузится при старте (CLAUDE.md, MCP, скиллы). «Autocompact is thrashing» — читайте большие файлы кусками или через субагента.',
    '**Модель**: `model not found` / нет доступа — проверьте имя модели и права аккаунта (`/model`, `/status`). При диске: «Disk full», `ENOSPC` — освободите место.'
  ],
  key: ['500/529 — подождать, Claude Code повторяет сам', 'SSL-ошибки — NODE_EXTRA_CA_CERTS, не отключать проверку', 'Prompt is too long — /compact или /clear'],
  quiz: [
    { q: 'Что делать при Repeated 529 Overloaded?', o: ['Подождать или сменить модель', 'Переустановить Claude Code', 'Удалить CLAUDE.md'], a: 0, why: 'Это перегрузка серверов.' },
    { q: 'Как исправить unable to get local issuer certificate?', o: ['NODE_EXTRA_CA_CERTS с корпоративным сертификатом', 'Отключить TLS', 'Сменить модель'], a: 0, why: 'Проверку TLS отключать нельзя.' },
    { type: 'tf', q: 'При Prompt is too long помогает /compact или /clear.', a: true, why: 'Освобождают контекст.' },
    { q: 'Что значит 429?', o: ['Лимит скорости запросов', 'Ошибка входа', 'Нет файла'], a: 0, why: 'Подождите и повторите.' },
    { type: 'tf', q: 'Claude Code сам повторяет запрос при временной ошибке сервера.', a: true, why: 'Показывает «will retry in».' }
  ]
},
{
  level: 'adv', id: 'ad-err-login', emoji: '🔑', title: 'Ошибки входа и лимитов', src: D + 'errors',
  text: [
    '**Не вошли / вход истёк**: «Not logged in · Please run /login», «Login expired», «OAuth token revoked» — выполните `/login` (или `claude auth login` в оболочке). Проверить состояние — `claude auth status`.',
    '**Ключ**: `Invalid API key`, «Could not resolve authentication method» — проверьте `ANTHROPIC_API_KEY` и метод входа. Помните: заданный `ANTHROPIC_API_KEY` или `apiKeyHelper` **важнее** входа по подписке — если хотите подписку, уберите ключ.',
    '**Политика организации**: «Your organization has disabled API key authentication / Claude subscription access», «This organization has been disabled», «Claude Code access has not been granted» — разрешённый способ входа или роль выдаёт администратор.',
    '**Лимиты тарифа**: «You\'ve hit your session limit / weekly limit» — общий для всех моделей, ждите сброса (время указано) или включите **usage credits** (`/usage-credits`); «Opus limit»/«Sonnet limit» — можно переключиться на другую семью моделей. Claude Code может подождать сброса и продолжить сам (`autoContinueAtUsageLimit`), `/rate-limit-options` — варианты.',
    '**Кредиты**: «Credit balance is too low» (Console) — пополнить баланс; «Usage credits ran out» — добавить кредиты или поднять лимит трат.',
    '**Вход в WSL2, SSH, контейнерах**: если браузер не открылся или показывает ошибку localhost — скопируйте ссылку входа из терминала в браузер, войдите и вставьте код в терминал. В CI — `claude setup-token` и `CLAUDE_CODE_OAUTH_TOKEN`.'
  ],
  key: ['/login или claude auth login; claude auth status', 'API-ключ в окружении перебивает вход по подписке', 'Лимит сессии/недели — ждать или usage credits'],
  quiz: [
    { q: 'Что делать при Login expired?', o: ['/login', '/clear', 'claude update'], a: 0, why: 'Или claude auth login.' },
    { type: 'tf', q: 'Если задан ANTHROPIC_API_KEY, Claude Code всё равно использует подписку.', a: false, why: 'Ключ важнее.' },
    { q: 'Помогает ли смена модели при weekly limit?', o: ['Нет, лимит общий', 'Да, всегда', 'Только на Haiku'], a: 0, why: 'Помогает лишь при лимите конкретной семьи.' },
    { q: 'Как войти в контейнере без браузера?', o: ['Открыть ссылку входа вручную и вставить код', 'Нельзя', 'Через --bare'], a: 0, why: 'Скопировать URL из терминала.' },
    { type: 'tf', q: 'Для CI подходит claude setup-token.', a: true, why: 'Даёт долгоживущий токен подписки.' }
  ]
},
{
  level: 'adv', id: 'ad-err-mcp', emoji: '🧯', title: 'Ошибки MCP и плагинов', src: D + 'errors',
  text: [
    '**MCP требует входа**: «MCP server "<name>" needs you to sign in again» — `/mcp` → пройти авторизацию заново. **Выключен**: «…is disabled — re-enable it via /mcp» — включите там же.',
    '**Сервер не стартует**: в `/mcp` статус failed — проверьте команду и абсолютные пути, переменные `env` в записи сервера, `MCP_TIMEOUT` (30 с на запуск); подробности — `claude --debug=mcp` (stderr сервера в журнале).',
    '**Инструмент**: «No such tool available», «connection closed before the tool call was answered» — сервер упал или переподключился; Reconnect в `/mcp`. «Tool name has N characters… at most 128» — укоротите имя сервера или инструмента. «MCP tools exceed the API\'s limit» — включите поиск инструментов (tool search), выключите лишние серверы.',
    '**Проект**: сервер из `.mcp.json` не появился — вы не одобрили его; `claude mcp reset-project-choices`. Сервер в `settings.json` под `mcpServers` не читается — нужен `.mcp.json` или `claude mcp add`.',
    '**Плагины**: «Plugin path not found» — исправьте путь в `--plugin-dir` (для синхронизированных с claude.ai — перезапуск); «Failed to load marketplace configuration», «Marketplace … is added but ignored» — проверьте маркетплейс (`/plugin marketplace update <имя>`); «Plugin … not found in marketplace» — обновите каталог; «Language server couldn\'t start» — не установлен бинарник языкового сервера.',
    '**После правок** плагинов — `/reload-plugins`; ошибки загрузки видны в `/plugin` и в `system/init` (`plugin_errors`) для `-p`.'
  ],
  key: ['/mcp — войти заново, включить, Reconnect', 'claude --debug=mcp — stderr сервера', 'Плагины: путь, маркетплейс update, /reload-plugins'],
  quiz: [
    { q: 'Что делать, если MCP-серверу нужно войти снова?', o: ['/mcp и пройти авторизацию', 'Удалить сервер', '/clear'], a: 0, why: 'Повторный OAuth.' },
    { q: 'Как увидеть, почему сервер падает?', o: ['claude --debug=mcp', '/context', '/usage'], a: 0, why: 'В журнале stderr сервера.' },
    { type: 'tf', q: 'Имя MCP-инструмента может быть любой длины.', a: false, why: 'API принимает до 128 символов.' },
    { q: 'Плагин не находится в маркетплейсе — первое действие?', o: ['/plugin marketplace update <имя>', 'Переустановить ОС', '/compact'], a: 0, why: 'Каталог мог устареть.' },
    { type: 'tf', q: '«Language server couldn\'t start» часто значит, что не установлен бинарник сервера.', a: true, why: 'Плагин его не содержит.' }
  ]
},
{
  level: 'adv', id: 'ad-install-issues', emoji: '📥', title: 'Проблемы установки', src: D + 'troubleshoot-install',
  text: [
    '**`command not found: claude`** — папка установки не в PATH. Нативный установщик кладёт `claude` в `~/.local/bin` (Windows: `%USERPROFILE%\\.local\\bin`) — добавьте её в PATH и откройте **новый** терминал. Проверка — `claude --version`.',
    '**Несколько установок** (npm и нативная) конфликтуют — `claude doctor` покажет; оставьте одну. npm-установку не ставьте через `sudo` — потом не обновится. Для npm лучше `npm install -g @anthropic-ai/claude-code@latest`, а не `npm update -g`.',
    '**Windows**: PowerShell — `irm https://claude.ai/install.ps1 | iex`; CMD — свой вариант с `install.cmd`. Ошибка «irm is not recognized» — вы в CMD; «The token && is not valid» — вы в PowerShell. Git for Windows желателен для инструмента Bash. 32-битная Windows не поддерживается.',
    '**Скрипт вернул HTML** (`syntax error near unexpected token \'<\'`, 403) — сеть или прокси подменили ответ; `Killed` на Linux — мало памяти, добавьте swap; `EACCES` — права на папку установки; TLS-ошибки — обновить корневые сертификаты или указать корпоративный CA.',
    '**Обновления**: «Auto-update failed · Run claude doctor» — выполните `claude update` в оболочке. Homebrew, WinGet и пакетные менеджеры Linux сами **не обновляются** — `brew upgrade claude-code` и т. п.',
    '**Чистая переустановка**: удалите бинарник и версии (`~/.local/bin/claude`, `~/.local/share/claude`) и поставьте снова. Настройки (`~/.claude`, `~/.claude.json`) удаляйте, только если хотите всё сбросить — там история и правила.'
  ],
  key: ['command not found — ~/.local/bin в PATH, новый терминал', 'Одна установка; npm без sudo', 'claude doctor — диагностика без запуска сессии'],
  quiz: [
    { q: 'Куда нативный установщик кладёт claude на macOS/Linux?', o: ['~/.local/bin', '/usr/bin', '~/claude'], a: 0, why: 'Эта папка должна быть в PATH.' },
    { type: 'tf', q: 'npm-установку лучше делать через sudo.', a: false, why: 'Тогда не будут работать автообновления.' },
    { q: 'Что значит «irm is not recognized» на Windows?', o: ['Вы в CMD, а команда для PowerShell', 'Нет интернета', 'Старая Windows'], a: 0, why: 'У CMD своя команда установки.' },
    { q: 'Как обновиться при ошибке автообновления?', o: ['claude update в оболочке', '/clear', 'Удалить ~/.claude'], a: 0, why: 'Ошибку покажет claude doctor.' },
    { type: 'tf', q: 'Homebrew-установка обновляется автоматически.', a: false, why: 'Нужен brew upgrade.' }
  ]
},
{
  level: 'adv', id: 'ad-perf', emoji: '🐢', title: 'Производительность и зависания', src: D + 'troubleshooting',
  text: [
    '**Высокая нагрузка на CPU или память**: регулярно `/compact`; перезапускайте Claude Code между крупными задачами; добавьте большие папки сборки в `.gitignore`; проверьте `claude --safe-mode` — если стало лучше, виноват плагин, MCP-сервер или хук.',
    '**Память > 2,5 ГБ** — появится предупреждение: перезапустите и продолжите `claude --continue`. Для разбора — `/heapdump` (снимок и `-diagnostics.json` на рабочий стол). **Снимок содержит весь разговор и учётные данные** — в issue прикладывайте только `-diagnostics.json`.',
    '**Зависание**: `Ctrl+C`; если не помогает — закрыть терминал и `claude --resume` в той же папке.',
    '**«Autocompact is thrashing»**: контекст сразу заполняется снова. Читайте большой файл кусками, `/compact keep only the plan and the diff`, вынесите работу с большим файлом в субагента, при `auto (400k)` — `/autocompact 1M`, или `/clear`.',
    '**Поиск не находит файлы**: встроенный ripgrep может не работать на системе — установите системный (`brew install ripgrep`, `apt install ripgrep`) и задайте `USE_BUILTIN_RIPGREP=0`; проверка — `claude doctor` (строка Search). В **WSL** проекты на `/mnt/c/` медленные — держите их в `/home/` или используйте нативную Windows.',
    '**Отображение**: каша из символов в терминале VS Code — `/terminal-setup` (выключит GPU-ускорение); дёргается экран — полноэкранный режим `/tui fullscreen`. Сообщить о проблеме — `/feedback`; общая проверка — `/doctor`.'
  ],
  key: ['/compact, перезапуск, --safe-mode — против нагрузки', 'Зависло — Ctrl+C, затем claude --resume', 'Поиск — системный ripgrep и USE_BUILTIN_RIPGREP=0'],
  quiz: [
    { q: 'Что сделать при предупреждении о памяти 2,5 ГБ?', o: ['Перезапустить и claude --continue', 'Удалить проект', 'Включить fast mode'], a: 0, why: 'Новый процесс, тот же разговор.' },
    { type: 'tf', q: 'Файл .heapsnapshot безопасно прикладывать к публичному issue.', a: false, why: 'В нём разговор и учётные данные.' },
    { q: 'Как починить поиск при сломанном встроенном ripgrep?', o: ['Системный ripgrep и USE_BUILTIN_RIPGREP=0', '/clear', '--bare'], a: 0, why: 'Проверка — claude doctor.' },
    { q: 'Почему поиск медленный в WSL?', o: ['Проект на /mnt/c/', 'Мало памяти', 'Старая модель'], a: 0, why: 'Держите проект в /home/.' },
    { type: 'tf', q: 'claude --safe-mode помогает понять, виноват ли плагин или хук.', a: true, why: 'Они там отключены.' }
  ]
}
);
