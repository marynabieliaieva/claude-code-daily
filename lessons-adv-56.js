// Продвинутый уровень. Блок 56: Agent SDK — tool search, субагенты, скиллы, плагины (уроки 462–466).
window.LESSONS.push(
{
  level: 'adv', id: 'ad-sdk-toolsearch', emoji: '🔎', title: 'Tool search: тысячи инструментов', src: D + 'agent-sdk/tool-search',
  text: [
    '**Проблема**: описания инструментов занимают контекст (50 инструментов — 10–20 тыс. токенов), а точность выбора падает, когда их сразу больше 30–50.',
    '**Tool search** (включён по умолчанию): описания MCP-инструментов и части встроенных **не кладутся в контекст**. Агент видит краткий список и ищет нужные, когда задача требует. За раз подгружается до 5 самых подходящих; они остаются до сжатия, после — ищутся снова. Основные встроенные (Bash, Read, Edit) грузятся всегда.',
    '**Цена**: лишний запрос на каждый поиск. Если инструментов меньше ~10 и они помещаются — загрузить всё сразу обычно быстрее.',
    '**`ENABLE_TOOL_SEARCH`** (через `env`): не задан или `true` — включён; `false` — выключен, всё в контексте; `auto` — включится, когда откладываемые описания займут 10% окна; `auto:5` — порог 5%. На старых моделях и некоторых развёртываниях (Foundry в Azure, ранние модели в Google Cloud) — всегда загрузка сразу.',
    '**Чтобы поиск находил**: давайте говорящие имена (`search_slack_messages`, а не `query_slack`) и описания с ключевыми словами («Search Slack messages by keyword, channel, or date range»). Помогает строка в `append` вроде «You can search for tools to interact with Slack, GitHub, and Jira.».',
    '**Пределы**: до 10 000 инструментов в каталоге. Конкретный инструмент всегда в контексте — `alwaysLoad: true`.'
  ],
  key: ['Описания не в контексте — ищутся по требованию', 'ENABLE_TOOL_SEARCH: true / false / auto / auto:N', 'Хорошие имена и описания = хороший поиск'],
  quiz: [
    { q: 'Сколько инструментов подгружается за поиск по умолчанию?', o: ['До 5', 'Все', 'Один'], a: 0, why: 'Самые подходящие.' },
    { q: 'Что делает ENABLE_TOOL_SEARCH=auto:5?', o: ['Включает поиск при 5% окна', 'Подгружает 5 инструментов', 'Ищет 5 секунд'], a: 0, why: 'Порог в процентах.' },
    { type: 'tf', q: 'Bash и Read тоже откладываются tool search.', a: false, why: 'Основные встроенные грузятся сразу.' },
    { q: 'Какое имя инструмента лучше для поиска?', o: ['search_slack_messages', 'qs', 'tool1'], a: 0, why: 'Говорящее имя.' },
    { type: 'tf', q: 'При 5 инструментах загрузить всё сразу обычно быстрее.', a: true, why: 'Нет лишних поисков.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-subagents', emoji: '👥', title: 'Субагенты: параметр agents', src: D + 'agent-sdk/subagents',
  text: [
    '**Субагент** — отдельный экземпляр агента для подзадачи. Плюсы: **изоляция контекста** (родитель получает только итог), **параллельность**, **специальные инструкции**, **ограничение инструментов**.',
    '**Три способа**: опция `agents` (рекомендуется для SDK); файлы в `.claude/agents/`; встроенный `general-purpose` — доступен всегда (выключить: `CLAUDE_AGENT_SDK_DISABLE_BUILTIN_AGENTS=1`). Программные определения сильнее файловых с тем же именем.',
    '**Пример**: `agents: { "code-reviewer": { description: "Expert code review specialist. Use for quality, security, and maintainability reviews.", prompt: "You are a code review specialist…", tools: ["Read", "Grep", "Glob"], model: "sonnet" } }` и **`"Agent"` в `allowedTools`** — Claude вызывает субагентов через инструмент Agent.',
    '**Поля `AgentDefinition`**: обязательны `description` (когда звать) и `prompt` (роль); дальше `tools`, `disallowedTools` (в т. ч. `mcp__server__*`), `model` (`sonnet`, `opus`, `haiku`, `inherit`), `effort`, `skills` (предзагрузить), `mcpServers`, `maxTurns`, `background`, `permissionMode`, `memory`.',
    '**Что получает субагент**: свой промпт, задание от Claude, CLAUDE.md проекта, инструменты. **Не получает**: историю родителя и его системный промпт. Поэтому всё нужное (пути, ошибки, решения) должно быть в задании. Исключение — **fork** (`subagent_type: "fork"`), он копирует разговор; запретить — `disallowedTools: ["Agent(fork)"]`.',
    '**Динамика**: определения можно строить функцией по условиям — например, «strict» ревьюер на `opus`, обычный на `sonnet`.'
  ],
  key: ['agents + "Agent" в allowedTools', 'description решает, когда звать; prompt — роль', 'Историю родителя субагент не видит'],
  quiz: [
    { q: 'Что нужно добавить в allowedTools для субагентов?', o: ['"Agent"', '"Task" и "Bash"', 'Ничего'], a: 0, why: 'Вызов идёт через инструмент Agent.' },
    { q: 'Какие поля AgentDefinition обязательны?', o: ['description и prompt', 'model и tools', 'name и id'], a: 0, why: 'Остальные — по желанию.' },
    { type: 'tf', q: 'Субагент видит всю историю родителя.', a: false, why: 'Кроме fork.' },
    { q: 'Что сильнее при совпадении имени?', o: ['Программное определение', 'Файл в .claude/agents', 'Встроенный'], a: 0, why: 'agents из опций.' },
    { type: 'tf', q: 'model: "inherit" берёт модель родителя.', a: true, why: 'Агента, который запустил субагента.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-subagents2', emoji: '🧭', title: 'Субагенты: вызов, отслеживание, лимиты', src: D + 'agent-sdk/subagents',
  text: [
    '**Как Claude выбирает**: автоматически по `description` — пишите конкретно («Performance optimization specialist for query tuning»). Явно — по имени в промпте: «Use the code-reviewer agent to check the authentication module».',
    '**Фон или ожидание**: по умолчанию субагент идёт **в фоне** (`status: "async_launched"`, отчёт придёт позже). Claude ждёт, если следующее действие зависит от отчёта, или если вы попросили «…and wait for it». `background: true` в определении — всегда в фоне.',
    '**Отследить**: вызов — блок `tool_use` с именем `"Agent"` (в старых версиях `"Task"`; в списке `init` — тоже `"Task"`, проверяйте оба); сообщения изнутри субагента несут `parent_tool_use_id`, в TS ещё `agent_id`.',
    '**Продолжить субагента**: в результате инструмента есть `agentId: <id>`; сохраните `session_id`, затем `resume: sessionId` и промпт «Resume agent <id> and …» — с теми же `agents` в опциях.',
    '**Ограничить рост дерева**: `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` (глубина, по умолчанию 3; `1` — субагенты не порождают своих), `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` (одновременно, по умолчанию от 20), `maxBudgetUsd` (бюджет включает субагентов). Особенно важно на Opus 5 — он охотнее делегирует.',
    '**Сотни агентов** — уже не субагенты, а инструмент `Workflow` (dynamic workflows, TS). Отчёт субагента родитель может пересказать — нужно дословно, попросите в промпте.'
  ],
  key: ['По умолчанию субагент в фоне', 'tool_use "Agent" и parent_tool_use_id', 'Глубина, параллельность, бюджет — ограничивайте'],
  quiz: [
    { q: 'Как явно вызвать субагента?', o: ['Назвать его в промпте', 'Вызвать agent()', 'Через CLAUDE.md'], a: 0, why: '«Use the code-reviewer agent…»' },
    { q: 'По какому полю видно сообщение изнутри субагента?', o: ['parent_tool_use_id', 'is_subagent', 'thread'], a: 0, why: 'В TS ещё agent_id.' },
    { type: 'tf', q: 'По умолчанию Claude всегда ждёт окончания субагента.', a: false, why: 'Он идёт в фоне, если отчёт не нужен сразу.' },
    { q: 'Что значит CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH=1?', o: ['Субагенты не порождают своих', 'Только один субагент', 'Один ход'], a: 0, why: 'Глубина вложенности.' },
    { type: 'tf', q: 'Бюджет maxBudgetUsd учитывает и субагентов.', a: true, why: 'Их расходы входят в общий.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-skills', emoji: '🎓', title: 'Скиллы и команды в SDK', src: D + 'agent-sdk/skills',
  text: [
    '**Скиллы в SDK** — только файлы `SKILL.md` в своих папках (`.claude/skills/<имя>/`, `~/.claude/skills/`), находятся через `settingSources` (`user`, `project`) и папки из `additionalDirectories`. Claude вызывает их сам по описанию или вы — через `/<имя>`.',
    '**Опция `skills`**: не задана — все найденные доступны; `"all"` — все; `["pdf", "docx"]` — только эти (для плагинов `plugin:skill`); `[]` — ни одного. Маски не поддерживаются — список имён проверяется до старта. Если задаёте `tools`, добавьте `"Skill"`. Ограничение списка не действует на субагентов и на вызов по имени.',
    '**Проверить**: в `init` есть массив `skills` (пользовательские скиллы с описанием + встроенные) и `slash_commands` (все доступные команды).',
    '**Команды как промпт**: строка, начинающаяся с `/<имя>`, запускает команду: встроенные (`/compact`, `/clear`), встроенные скиллы (`/code-review`), ваши скиллы и старые файлы `.claude/commands/`. Неизвестная команда уходит Claude обычным сообщением.',
    '**`/compact`** — только в сессии с историей (`continue: true`), результат — сообщение `compact_boundary` с `compact_metadata.pre_tokens`; **`/clear`** — очистить контекст в потоковой сессии (прежний разговор остаётся на диске для `resume`).',
    '**Не нашёлся скилл**: проверьте `settingSources` (нужны `user`/`project`), `cwd` (папка `.claude/skills` на этом уровне или выше), что имя есть в `skills`, и что описание конкретное. Ошибка «Skill <name> is not in this session\'s skills allowlist» — добавьте имя в список.'
  ],
  key: ['Скиллы — файлы, видны через settingSources', 'skills: "all" / список / []', '/<имя> в prompt запускает команду'],
  quiz: [
    { q: 'Как разрешить только скиллы pdf и docx?', o: ['skills: ["pdf", "docx"]', 'allowedTools: ["pdf"]', 'skills: "pdf*"'], a: 0, why: 'Маски не поддерживаются.' },
    { q: 'Как сжать историю из SDK?', o: ['Промпт "/compact" с continue', 'Опция compact: true', 'Метод compress()'], a: 0, why: 'Нужна история.' },
    { type: 'tf', q: 'При settingSources: [] скиллы проекта найдутся.', a: false, why: 'Нужны user/project.' },
    { q: 'Где список доступных команд?', o: ['slash_commands в init', 'В ResultMessage', 'В CLAUDE.md'], a: 0, why: 'Только неинтерактивные.' },
    { type: 'tf', q: 'Вызов /<имя> работает даже если скилла нет в списке skills.', a: true, why: 'Список ограничивает только Claude.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-plugins', emoji: '🧩', title: 'Плагины в SDK', src: D + 'agent-sdk/plugins',
  text: [
    '**Плагин** в SDK — папка со скиллами, агентами, хуками и MCP-серверами. Загружается **только по локальному пути**: `plugins: [{ type: "local", path: "./my-plugin" }, { type: "local", path: "/absolute/path/to/another-plugin" }]`.',
    '**Пути**: относительные — от `cwd`; абсолютные — как есть; `~` **не раскрывается**. Путь — корень плагина (родитель `skills/`, `agents/`, `hooks/`, `commands/`, `.claude-plugin/`). Несуществующий путь пропускается молча — проверяйте.',
    '**Из маркетплейса**: скачайте плагин и укажите локальную папку; установленные через CLI лежат в `~/.claude/plugins/`.',
    '**Проверка**: в `init` — `plugins` (имя и путь), `skills` (например, `my-plugin:greet`), `slash_commands`; причины сбоев — в `plugin_errors`.',
    '**Пространство имён**: скиллы плагина вызываются как `/my-plugin:greet`. Это защищает от конфликтов имён.',
    '**Обновление без новой сессии**: TS — `reloadPlugins()` на объекте `Query`, добавить новый — `reloadPlugins({ addPlugins: [{ type: "local", path: "/abs/path" }] })`; Python — отправить промпт `/reload-plugins`.'
  ],
  key: ['plugins: [{ type: "local", path }]', 'Скиллы плагина: /плагин:скилл', 'Проверяйте plugins и plugin_errors в init'],
  quiz: [
    { q: 'Какой type у плагина в SDK?', o: ['"local"', '"marketplace"', '"git"'], a: 0, why: 'Единственный допустимый.' },
    { q: 'Как вызвать скилл greet из плагина my-plugin?', o: ['/my-plugin:greet', '/greet', 'my-plugin.greet'], a: 0, why: 'С пространством имён.' },
    { type: 'tf', q: 'SDK раскрывает ~ в пути плагина.', a: false, why: 'Используйте полный путь.' },
    { q: 'Где искать причину, почему плагин не загрузился?', o: ['plugin_errors в init', 'В CLAUDE.md', 'В stdout npm'], a: 0, why: 'Поле системного сообщения.' },
    { type: 'tf', q: 'Плагин из маркетплейса сначала нужно скачать.', a: true, why: 'SDK грузит только локальные папки.' }
  ]
}
);
