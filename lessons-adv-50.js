// Продвинутый уровень. Блок 50: Agent SDK — введение (уроки 429–435).
window.LESSONS.push(
{
  level: 'adv', id: 'ad-sdk-what', emoji: '🧩', title: 'Что такое Agent SDK', src: D + 'agent-sdk/overview',
  text: [
    '**Агент** — программа, которая сама планирует шаги и вызывает инструменты (читает файлы, запускает команды, правит код), пока не выполнит задачу. **Claude Agent SDK** — это **Claude Code в виде библиотеки** для Python и TypeScript: тот же агентный цикл, те же инструменты и то же управление контекстом, но внутри вашего приложения.',
    '**Что доступно**: встроенные инструменты (Read, Edit, Bash, Grep, WebSearch…), хуки, субагенты, MCP, разрешения, сессии (продолжение и ветвление), скиллы, команды и память из `.claude/` и `~/.claude/`, плагины по локальному пути.',
    '**Как устроено**: SDK запускает бинарный файл Claude Code (он поставляется вместе с пакетом) и общается с ним. Поэтому почти всё, что вы знаете о Claude Code из прошлых уроков — правила разрешений, хуки, скиллы, CLAUDE.md, — работает и здесь.',
    '**Зачем**: свой бот поддержки, агент ревью в CI, исследовательский ассистент, внутренний инструмент, который правит конфиги, — всё, где нужен «Claude Code без терминала» и под вашим контролем.',
    '**Важно про вход**: без отдельного одобрения Anthropic сторонним продуктам **нельзя** предлагать вход через claude.ai и лимиты подписки. Агенты на SDK используют **API-ключ** или облачных провайдеров.',
    '**Брендинг**: можно «Claude Agent», «<Ваше имя> Powered by Claude»; нельзя называть продукт «Claude Code» или имитировать его оформление. Использование регулируют Commercial Terms of Service.'
  ],
  key: ['Agent SDK = Claude Code как библиотека', 'Те же инструменты, хуки, разрешения, сессии', 'Вход — API-ключ, не claude.ai'],
  quiz: [
    { q: 'Что такое Agent SDK?', o: ['Claude Code в виде библиотеки', 'Новый редактор', 'Сервис хостинга'], a: 0, why: 'Python и TypeScript.' },
    { q: 'Какие языки поддерживает SDK?', o: ['Python и TypeScript', 'Только Go', 'Java и C#'], a: 0, why: 'Остальные — через claude -p.' },
    { type: 'tf', q: 'Свой продукт на SDK может предлагать вход через claude.ai.', a: false, why: 'Без одобрения — нет; используйте API-ключ.' },
    { q: 'Как можно назвать свой агент?', o: ['«MyBot Powered by Claude»', '«Claude Code Agent»', '«Claude Code Pro»'], a: 0, why: '«Claude Code» в названии запрещён.' },
    { type: 'tf', q: 'SDK запускает бинарный файл Claude Code.', a: true, why: 'Он идёт вместе с пакетом.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-vs', emoji: '⚖️', title: 'SDK, CLI, Client SDK и Managed Agents', src: D + 'agent-sdk/overview',
  text: [
    'У Anthropic несколько способов дать Claude задачу. Разница — **кто запускает агента**, **что встроено** и **как к нему обращаться**.',
    '**Claude Code CLI** — терминал для ежедневной интерактивной работы и разовых задач. **Agent SDK** — встроить того же агента в своё Python/TS-приложение, в процессе, которым управляете вы; инструменты, разрешения, сессии и хуки уже есть.',
    '**Client SDK** (обычный Anthropic SDK, Messages API) — прямой вызов модели. Цикл «модель → инструмент → результат → модель» пишете **сами** (или используете бета-tool runner). Инструментов вроде Read или Bash нет — только то, что реализуете вы.',
    '**Managed Agents** — агента **хостит Anthropic**: цикл идёт на их стороне, сессии — в облачной песочнице Anthropic или в вашей; обращаетесь через API, CLI `ant` или SDK.',
    '**Как выбрать**: нужна полная гибкость и простые вызовы модели без файлов и команд — Client SDK; нужен готовый агент с файлами, командами и правилами в вашем сервисе — Agent SDK; не хотите обслуживать инфраструктуру — Managed Agents; работаете сами — CLI.',
    '**Другой язык** (Go, Rust, Java): запускайте CLI как подпроцесс — `claude -p "…" --output-format json` (или `stream-json`) — это тот же цикл.'
  ],
  key: ['Agent SDK — готовый агент в вашем процессе', 'Client SDK — цикл инструментов пишете сами', 'Managed Agents — агент на хостинге Anthropic'],
  quiz: [
    { q: 'Где цикл инструментов пишете вы сами?', o: ['Client SDK', 'Agent SDK', 'Claude Code CLI'], a: 0, why: 'Messages API без встроенных инструментов.' },
    { q: 'Что выбрать, чтобы агента хостил Anthropic?', o: ['Managed Agents', 'Agent SDK', 'CLI'], a: 0, why: 'Цикл на стороне Anthropic.' },
    { type: 'tf', q: 'Из Go можно использовать того же агента через claude -p.', a: true, why: 'С --output-format json.' },
    { q: 'Где есть встроенные Read, Edit и Bash?', o: ['В Agent SDK', 'В Client SDK', 'Нигде'], a: 0, why: 'Как в Claude Code.' },
    { type: 'tf', q: 'Agent SDK работает только на серверах Anthropic.', a: false, why: 'В вашем процессе.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-install', emoji: '📥', title: 'Установка: Python и TypeScript', src: D + 'agent-sdk/quickstart',
  text: [
    '**Требования**: Node.js **18.14+** или Python **3.10+**, аккаунт в Claude Console.',
    '**TypeScript, новый проект**: `npm init -y`, `npm pkg set type=module` (чтобы работал `await` на верхнем уровне), `npm install @anthropic-ai/claude-agent-sdk`, `npm install --save-dev tsx` (запуск .ts напрямую). В существующем CommonJS-проекте назовите скрипт `agent.mts`.',
    '**Python через uv**: `uv init`, `uv add claude-agent-sdk`. **Через pip**: `python3 -m venv .venv`, `source .venv/bin/activate`, `pip install claude-agent-sdk` (на Windows — `.venv\\Scripts\\Activate.ps1`).',
    '**Бинарный файл Claude Code** идёт внутри пакета — отдельно ставить Claude Code обычно не нужно. Исключения: pip поставил исходники вместо колеса (например, Windows ARM64) — установите Claude Code и он найдётся в PATH; npm с `--omit=optional` пропускает бинарник — переустановите без этого флага или укажите `pathToClaudeCodeExecutable`.',
    '**Папка работы**: агент по умолчанию видит файлы папки, из которой запущен, и её подпапок (это `cwd`).',
    'История изменений — CHANGELOG.md в репозиториях `claude-agent-sdk-typescript` и `claude-agent-sdk-python`; там же — issues для ошибок.'
  ],
  key: ['npm install @anthropic-ai/claude-agent-sdk', 'pip/uv: claude-agent-sdk', 'Бинарник Claude Code — внутри пакета'],
  quiz: [
    { q: 'Как называется npm-пакет?', o: ['@anthropic-ai/claude-agent-sdk', '@anthropic-ai/claude-code', 'claude-sdk'], a: 0, why: 'Старое имя — claude-code.' },
    { q: 'Минимальная версия Python?', o: ['3.10', '3.7', '3.12'], a: 0, why: 'Node — 18.14+.' },
    { type: 'tf', q: 'Обычно нужно отдельно ставить Claude Code.', a: false, why: 'Бинарник идёт в пакете.' },
    { q: 'Зачем npm pkg set type=module?', o: ['Для await на верхнем уровне', 'Для ускорения', 'Для TypeScript-типов'], a: 0, why: 'ES-модули.' },
    { type: 'tf', q: 'npm --omit=optional может оставить SDK без бинарника.', a: true, why: 'Он ставится как опциональная зависимость.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-auth', emoji: '🔑', title: 'Аутентификация в SDK', src: D + 'agent-sdk/quickstart',
  text: [
    '**Основной способ** — API-ключ из Claude Console в переменной окружения: `export ANTHROPIC_API_KEY=...` (PowerShell: `$env:ANTHROPIC_API_KEY = "..."`).',
    '**SDK не читает `.env` сам**. Ключ должен быть в окружении процесса, который запускает агента. Храните в `.env` — загрузите его сами (например, пакетом `dotenv`) до вызова SDK.',
    '**Облачные провайдеры** — те же переменные, что у Claude Code: Bedrock — `CLAUDE_CODE_USE_BEDROCK=1` и учётные данные AWS; Claude Platform on AWS — `CLAUDE_CODE_USE_ANTHROPIC_AWS=1` и `ANTHROPIC_AWS_WORKSPACE_ID`; Google Cloud — `CLAUDE_CODE_USE_VERTEX=1`; Microsoft Foundry — `CLAUDE_CODE_USE_FOUNDRY=1`.',
    '**Ошибки**: «Not logged in» или «Invalid API key» — почти всегда ключ не задан в той оболочке, где запускаете агента.',
    '**Чего нельзя**: строить продукт на входе через claude.ai и лимитах подписки (без одобрения Anthropic). Ваши пользователи не должны «входить своим Claude» в ваш агент.',
    '**Безопасность ключа**: не коммитьте его, в CI — через секреты, в продакшене — менеджер секретов. Ключ даёт расход денег — задайте лимиты в Console и `maxBudgetUsd` в агенте.'
  ],
  key: ['ANTHROPIC_API_KEY в окружении процесса', '.env SDK сам не читает', 'Bedrock/Vertex/Foundry — переменные CLAUDE_CODE_USE_*'],
  quiz: [
    { q: 'Где SDK ищет ключ?', o: ['В окружении процесса', 'В .env автоматически', 'В CLAUDE.md'], a: 0, why: '.env загрузите сами.' },
    { q: 'Как включить Bedrock?', o: ['CLAUDE_CODE_USE_BEDROCK=1', 'BEDROCK=true', '--bedrock'], a: 0, why: 'Плюс учётные данные AWS.' },
    { type: 'tf', q: 'SDK автоматически загружает .env.', a: false, why: 'Используйте dotenv.' },
    { q: 'Частая причина «Not logged in»?', o: ['Ключ не задан в этой оболочке', 'Нет интернета', 'Старый Node'], a: 0, why: 'Переменная окружения.' },
    { type: 'tf', q: 'Ключ API лучше хранить в менеджере секретов, а не в коде.', a: true, why: 'И не коммитить.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-first', emoji: '🐞', title: 'Первый агент: чинит ошибки сам', src: D + 'agent-sdk/quickstart',
  text: [
    '**Задача**: файл `utils.py` с двумя ошибками — `calculate_average([])` делит на ноль, `get_user_name(None)` падает с TypeError. Агент должен найти и исправить их без вас.',
    '**Код на Python** (суть): `async for message in query(prompt="Review utils.py for bugs that would cause crashes. Fix any issues you find.", options=ClaudeAgentOptions(allowed_tools=["Read", "Glob"], permission_mode="acceptEdits")):` — и внутри печатаем текст и имена инструментов.',
    '**На TypeScript** то же: `for await (const message of query({ prompt: "...", options: { allowedTools: ["Read", "Glob"], permissionMode: "acceptEdits" } }))`.',
    '**Запуск**: `npx tsx agent.ts`, `uv run agent.py` или `python agent.py`. Агент печатает рассуждения и вызовы инструментов, в конце — `Done: success`. Откройте `utils.py`: появились проверки пустого списка и `None`.',
    '**Что произошло**: агент сам **прочитал** файл, **понял** логику и граничные случаи, **отредактировал** файл. В этом отличие от Client SDK: инструменты выполняет Claude, а не вы.',
    '**Попробуйте**: «Add docstrings to all functions in utils.py», «Add type hints…», «Create a README.md documenting…». Добавьте `"Bash"` в инструменты и попросите «Write unit tests for utils.py, run them, and fix any failures».'
  ],
  key: ['query(prompt, options) — главный вход', 'allowed_tools + acceptEdits — без вопросов', 'Агент сам читает, анализирует и правит'],
  quiz: [
    { q: 'Какая функция запускает агентный цикл?', o: ['query', 'run', 'agent.start'], a: 0, why: 'Возвращает асинхронный поток сообщений.' },
    { q: 'Что значит permission_mode="acceptEdits"?', o: ['Правки файлов одобряются сами', 'Все команды разрешены', 'Только чтение'], a: 0, why: 'Bash всё ещё по правилам.' },
    { type: 'tf', q: 'В Agent SDK инструменты Read и Edit вы реализуете сами.', a: false, why: 'Они встроены.' },
    { q: 'Как запустить TS-агента?', o: ['npx tsx agent.ts', 'node agent.ts', 'claude agent.ts'], a: 0, why: 'tsx исполняет TypeScript.' },
    { type: 'tf', q: 'В конце успешного запуска печатается Done: success.', a: true, why: 'Подтип итогового сообщения.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-anatomy', emoji: '🔬', title: 'Разбор кода первого агента', src: D + 'agent-sdk/quickstart',
  text: [
    '**Три части**: `query` — точка входа, создаёт агентный цикл и возвращает **асинхронный итератор**; `prompt` — что сделать (какие инструменты использовать, Claude решает сам); `options` — настройки агента.',
    '**Цикл `async for`** крутится, пока Claude думает, вызывает инструменты, смотрит результаты и решает, что дальше. Каждая итерация отдаёт сообщение: рассуждение, вызов инструмента, его результат или итог. Оркестрацию, выполнение инструментов, контекст и повторы SDK берёт на себя.',
    '**Фильтрация**: без неё вы увидите и служебные сообщения (инициализация системы и т. п.) — полезно для отладки, шумно для пользователя. В примере: для `AssistantMessage` печатаем блоки с `text` и `name`; для `ResultMessage` — `subtype`.',
    '**`allowedTools` vs `tools`**: `allowedTools: ["Read", "Glob"]` **предодобряет** эти инструменты, но другие остаются доступны (по режиму разрешений). Чтобы агент **вообще не видел** лишние инструменты, используйте `tools`.',
    '**Наборы**: только анализ — `Read`, `Glob`, `Grep`; анализ и правки — `Read`, `Edit`, `Glob`; полная автоматизация — плюс `Bash` и `Grep`.',
    '**Не нужен живой вывод?** Соберите сообщения в список и разберите после цикла.'
  ],
  key: ['query → асинхронный поток сообщений', 'allowedTools предодобряет, tools ограничивает набор', 'Фильтруйте поток: assistant и result'],
  quiz: [
    { q: 'Что возвращает query?', o: ['Асинхронный итератор сообщений', 'Строку ответа', 'Промис с числом'], a: 0, why: 'Сообщения приходят по ходу работы.' },
    { q: 'Как скрыть от агента лишние инструменты?', o: ['Через tools', 'Через allowedTools', 'Через prompt'], a: 0, why: 'allowedTools только предодобряет.' },
    { type: 'tf', q: 'allowedTools запрещает все неперечисленные инструменты.', a: false, why: 'Они доступны по режиму разрешений.' },
    { q: 'Какой набор — только анализ?', o: ['Read, Glob, Grep', 'Read, Edit, Bash', 'Bash, Write'], a: 0, why: 'Без записи.' },
    { type: 'tf', q: 'Повторы и контекст SDK обрабатывает сам.', a: true, why: 'Вы только читаете поток.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-migrate', emoji: '🔁', title: 'Переход со старого Claude Code SDK', src: D + 'agent-sdk/migration-guide',
  text: [
    '**Claude Code SDK переименован в Claude Agent SDK** — потому что он годится для любых агентов, не только для кода. Документация переехала в раздел Agent SDK.',
    '**TypeScript**: `npm uninstall @anthropic-ai/claude-code`, `npm install @anthropic-ai/claude-agent-sdk`, импорты `from "@anthropic-ai/claude-agent-sdk"`, обновить диапазон версии в package.json.',
    '**Python**: `pip uninstall -y claude-code-sdk`, `pip install claude-agent-sdk`; импорт `from claude_agent_sdk import query, ClaudeAgentOptions` — тип **`ClaudeCodeOptions` переименован в `ClaudeAgentOptions`**.',
    '**Главное изменение поведения**: системный промпт Claude Code **больше не включён по умолчанию** — теперь минимальный промпт. Вернуть старое: `systemPrompt: { type: "preset", preset: "claude_code" }` (Python: `system_prompt={"type": "preset", "preset": "claude_code"}`), или задать свой.',
    '**settingSources**: менять ничего не нужно — без этой опции загружаются пользовательские, проектные и локальные настройки (как в CLI), включая CLAUDE.md и команды. Для изоляции — `settingSources: []` (в Python нужна версия новее 0.1.59).',
    'Переходите с OpenAI Agents SDK? Есть отдельный рецепт в Claude Cookbook, сопоставляющий примитивы.'
  ],
  key: ['claude-code-sdk → claude-agent-sdk', 'ClaudeCodeOptions → ClaudeAgentOptions', 'Промпт claude_code теперь только явно'],
  quiz: [
    { q: 'Как называется новый Python-пакет?', o: ['claude-agent-sdk', 'claude-code-sdk', 'anthropic-agents'], a: 0, why: 'Импорт claude_agent_sdk.' },
    { q: 'Во что переименован ClaudeCodeOptions?', o: ['ClaudeAgentOptions', 'AgentConfig', 'ClaudeOptions'], a: 0, why: 'Python-тип.' },
    { type: 'tf', q: 'Новый SDK по умолчанию использует системный промпт Claude Code.', a: false, why: 'Только с preset: claude_code.' },
    { q: 'Как изолировать агента от файловых настроек?', o: ['settingSources: []', 'settings: false', 'noConfig: true'], a: 0, why: 'Без опции настройки грузятся.' },
    { type: 'tf', q: 'Без settingSources загружаются CLAUDE.md и настройки проекта.', a: true, why: 'Как в CLI.' }
  ]
}
);
