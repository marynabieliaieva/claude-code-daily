// Продвинутый уровень. Блок 55: Agent SDK — инструменты и MCP (уроки 457–461).
window.LESSONS.push(
{
  level: 'adv', id: 'ad-sdk-tools', emoji: '🔧', title: 'Встроенные инструменты: tools, allowedTools, disallowedTools', src: D + 'agent-sdk/custom-tools',
  text: [
    '**Встроенные инструменты** SDK — те же, что у Claude Code: файлы `Read`, `Edit`, `Write`; поиск `Glob`, `Grep`; выполнение `Bash`; веб `WebSearch`, `WebFetch`; `ToolSearch`; оркестрация `Agent`, `Skill`, `AskUserQuestion`, `TaskCreate`, `TaskUpdate`.',
    '**Два слоя управления**: **доступность** — видит ли Claude инструмент вообще; **разрешение** — одобряется ли вызов, когда Claude его сделал.',
    '**`tools: ["Read", "Grep"]`** — в контексте только эти встроенные (MCP-инструменты не затрагиваются). **`tools: []`** — встроенных нет совсем, остаются только ваши MCP-инструменты.',
    '**`allowedTools`** — предодобрение: перечисленные выполняются без вопросов; остальные **остаются доступными** и идут через режим разрешений и `canUseTool`. Можно сужать: `"Bash(npm test)"`.',
    '**`disallowedTools`**: голое имя `"Bash"` **убирает** инструмент из контекста; правило `"Bash(rm *)"` оставляет инструмент, но запрещает совпадающие вызовы (по тексту команды — обходимо).',
    '**Частая ошибка**: перечислить набор в `allowedTools`, думая, что остальное запрещено. Чтобы ограничить набор — `tools`; чтобы убрать конкретный — `disallowedTools`; чтобы не спрашивать — `allowedTools`.'
  ],
  key: ['tools — что видно; allowedTools — что без вопросов', 'disallowedTools "Bash" убирает, "Bash(rm *)" запрещает вызовы', 'tools: [] — только ваши MCP-инструменты'],
  quiz: [
    { q: 'Как оставить агенту только Read и Grep?', o: ['tools: ["Read", "Grep"]', 'allowedTools: ["Read", "Grep"]', 'permissionMode: "plan"'], a: 0, why: 'allowedTools не убирает остальные.' },
    { q: 'Что делает disallowedTools: ["Bash"]?', o: ['Убирает Bash из контекста', 'Спрашивает перед Bash', 'Ничего'], a: 0, why: 'Голое имя — убрать.' },
    { type: 'tf', q: 'tools: [] убирает и ваши MCP-инструменты.', a: false, why: 'Только встроенные.' },
    { q: 'Что значит "Bash(npm test)" в allowedTools?', o: ['Одобрять только эту команду', 'Запретить её', 'Запустить её сразу'], a: 0, why: 'Сужение правила.' },
    { type: 'tf', q: 'Неперечисленные в allowedTools инструменты идут через режим разрешений.', a: true, why: 'И canUseTool.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-customtool', emoji: '🛠️', title: 'Свои инструменты: tool() и MCP внутри процесса', src: D + 'agent-sdk/custom-tools',
  text: [
    '**Свой инструмент** — ваша функция, которую Claude может вызвать: запрос в базу, внешний API, бизнес-логика. Четыре части: **имя**, **описание** (по нему Claude решает, когда вызывать), **схема входа**, **обработчик** (async-функция).',
    '**TypeScript**: `tool("get_temperature", "Get the current temperature at a location", { latitude: z.number().describe("Latitude coordinate"), longitude: z.number() }, async (args) => ({ content: [{ type: "text", text: "Temperature: …" }] }))` — `args` типизированы из схемы Zod.',
    '**Python**: декоратор `@tool("get_temperature", "...", {"latitude": Annotated[float, "Latitude coordinate"], "longitude": float})` над `async def get_temperature(args): ...` — словарь типов превращается в JSON Schema.',
    '**Сервер**: оберните инструменты — `createSdkMcpServer({ name: "weather", version: "1.0.0", tools: [getTemperature] })` / `create_sdk_mcp_server(...)`. Сервер работает **в вашем процессе**, не отдельной программой.',
    '**Подключение**: `mcpServers: { weather: weatherServer }` и `allowedTools: ["mcp__weather__get_temperature"]`. Имя всегда `mcp__<ключ сервера>__<инструмент>` (точки и пробелы в ключе → `_`); для всех инструментов сервера — `mcp__weather__*`.',
    '**Много инструментов**: tool search включён по умолчанию — Claude видит компактный список имён и загружает схему по требованию. Держать полную схему всегда — `alwaysLoad: true` (TS).'
  ],
  key: ['Имя, описание, схема, обработчик', 'createSdkMcpServer → mcpServers', 'Имя вызова: mcp__сервер__инструмент'],
  quiz: [
    { q: 'Где работает SDK MCP-сервер?', o: ['В вашем процессе', 'Отдельной программой', 'В облаке Anthropic'], a: 0, why: 'In-process.' },
    { q: 'Как называется инструмент get_temperature на сервере weather?', o: ['mcp__weather__get_temperature', 'weather.get_temperature', 'get_temperature'], a: 0, why: 'Двойные подчёркивания.' },
    { type: 'tf', q: 'Описание инструмента помогает Claude решить, когда его вызывать.', a: true, why: 'Пишите его понятно.' },
    { q: 'Чем задаётся схема в TS?', o: ['Zod', 'JSDoc', 'XML'], a: 0, why: 'В Python — словарь типов или JSON Schema.' },
    { type: 'tf', q: 'Свой инструмент работает без mcpServers.', a: false, why: 'Его нужно передать через сервер.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-tool-details', emoji: '🧷', title: 'Схемы, ошибки и аннотации инструментов', src: D + 'agent-sdk/custom-tools',
  text: [
    '**Необязательный параметр**: TS — `.optional()` у поля Zod и значение по умолчанию в обработчике (`args.hours ?? 12`); Python — полная JSON Schema без поля в `required` и `args.get("hours", 12)`. Перечисления (`enum`) в Python — тоже через полную JSON Schema.',
    '**Ответ обработчика**: `content` — массив блоков `text`, `image` (base64 в `data` + обязательный `mimeType`, без префикса `data:`), `resource` (`uri` + `text` или `blob`), `resource_link`, `audio`; по желанию `structuredContent` — машиночитаемый JSON (в Python-декораторе не передаётся).',
    '**Ошибки**: необработанное исключение не роняет агента — Claude увидит сырое сообщение. Лучше поймать и вернуть `isError: true` (Python: `"is_error": True`) с понятным текстом: «API error: 503 Service Unavailable», «Unsupported conversion: …». Тогда Claude может повторить, взять другой инструмент или объяснить пользователю.',
    '**Аннотации**: `readOnlyHint` (не меняет окружение → можно вызывать параллельно), `destructiveHint`, `idempotentHint`, `openWorldHint`. TS — пятым аргументом `{ annotations: { readOnlyHint: true } }`; Python — `annotations=ToolAnnotations(readOnlyHint=True)`. Это **метаданные, а не защита** — держите их честными.',
    '**Всегда спрашивать** (TS): у конфигурации сервера `tools: [{ name: "get_temperature", permission_policy: "always_ask" }]` — тогда `allowedTools` не одобрит вызов и он дойдёт до `canUseTool`; `always_deny` — запретить. В auto/plan добавьте `destructiveHint: true`.',
    '**Большие ответы**: свыше ~25 000 токенов результат MCP сохраняется в файл, и Claude читает его по частям (`MAX_MCP_OUTPUT_TOKENS`).'
  ],
  key: ['Ошибки — isError: true с понятным текстом', 'readOnlyHint → параллельные вызовы', 'Аннотации — подсказки, не защита'],
  quiz: [
    { q: 'Как лучше сообщить об ошибке API?', o: ['Вернуть isError: true с текстом', 'Бросить исключение', 'Вернуть пустой content'], a: 0, why: 'Claude прочитает понятное сообщение.' },
    { type: 'tf', q: 'Необработанное исключение в инструменте останавливает агента.', a: false, why: 'Превращается в результат-ошибку.' },
    { q: 'Что обязательно у image-блока?', o: ['mimeType', 'url', 'width'], a: 0, why: 'И base64 в data.' },
    { q: 'Что даёт readOnlyHint: true?', o: ['Параллельный вызов с другими читающими', 'Запрет записи', 'Кэширование'], a: 0, why: 'Это подсказка, не ограничение.' },
    { type: 'tf', q: 'permission_policy: "always_ask" заставит вызов дойти до canUseTool.', a: true, why: 'allowedTools его не одобрит.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-mcp', emoji: '🔌', title: 'MCP в SDK: stdio и HTTP', src: D + 'agent-sdk/mcp',
  text: [
    '**MCP** (Model Context Protocol) — открытый стандарт подключения агентов к внешним инструментам: базы, GitHub, Slack и т. п. — без написания своих инструментов.',
    '**Как выбрать транспорт**: в документации сервера **команда** (`npx @modelcontextprotocol/server-filesystem`) — **stdio**; **URL** — **HTTP** (`type: "http"`) или **SSE** (`type: "sse"`); свои инструменты в коде — **SDK-сервер**.',
    '**stdio**: `mcpServers: { filesystem: { command: "npx", args: ["-y", "@modelcontextprotocol/server-filesystem", "/Users/me/projects"] } }` + `allowedTools: ["mcp__filesystem__*"]`.',
    '**HTTP**: `{ "claude-code-docs": { type: "http", url: "https://code.claude.com/docs/mcp" } }` + `allowedTools: ["mcp__claude-code-docs__*"]`.',
    '**Из файла**: `.mcp.json` в корне проекта подхватывается источником `"project"` (по умолчанию включён). **Разрешения**: MCP-инструменты требуют явного одобрения — используйте `allowedTools` с маской. `acceptEdits` их **не** одобряет, а `bypassPermissions` одобряет всё подряд — шире, чем нужно.',
    '**Какие инструменты есть**: смотрите массив `tools` в `init` (имена с `mcp__`) или спросите Claude. Первый ход ждёт подключения серверов из `mcpServers`; время ожидания — `CLAUDE_CODE_MCP_STARTUP_WAIT_MS`.'
  ],
  key: ['Команда → stdio; URL → http/sse; код → SDK-сервер', 'allowedTools: ["mcp__сервер__*"]', '.mcp.json грузится источником project'],
  quiz: [
    { q: 'Какой транспорт для сервера, запускаемого командой npx?', o: ['stdio', 'http', 'sse'], a: 0, why: 'Локальный процесс.' },
    { type: 'tf', q: 'acceptEdits одобряет MCP-инструменты.', a: false, why: 'Только правки файлов и файловые команды.' },
    { q: 'Как разрешить все инструменты сервера github?', o: ['mcp__github__*', 'github.*', 'mcp:github'], a: 0, why: 'Маска.' },
    { q: 'Где увидеть подключённые MCP-инструменты?', o: ['В массиве tools сообщения init', 'В ResultMessage', 'В CLAUDE.md'], a: 0, why: 'Имена начинаются с mcp__.' },
    { type: 'tf', q: '.mcp.json в корне проекта подхватывается по умолчанию.', a: true, why: 'Источник project включён.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-mcp2', emoji: '🔐', title: 'MCP: аутентификация и ошибки', src: D + 'agent-sdk/mcp',
  text: [
    '**Учётные данные stdio-серверу** — через поле `env`: `{ command: "npx", args: [...], env: { API_KEY: process.env.API_KEY } }`; в `.mcp.json` — `"API_KEY": "${API_KEY}"` (подставится при запуске).',
    '**Удалённому серверу** — заголовки: `headers: { Authorization: "Bearer " + process.env.API_TOKEN }`. Пример: GitHub MCP `https://api.githubcopilot.com/mcp/` с токеном `GITHUB_TOKEN`.',
    '**OAuth**: SDK **не открывает браузер** и не проходит интерактивный OAuth. Сервер без токена получит статус `needs-auth` или `failed`. Выход — пройти OAuth в своём приложении и передать access token в `headers` (или войти в интерактивном Claude Code на той же машине).',
    '**Статусы** в `init` (`mcp_servers`): `connected`, `pending`, `failed`, `needs-auth`, `disabled`. `pending` — **не ошибка**: сервер ещё подключается или список инструментов взят из кэша. Проверяйте `failed` и `needs-auth`; позже — `mcpServerStatus()` (TS) / `get_mcp_status()` (Python); переподключить — `reconnectMcpServer()` / `reconnect_mcp_server()`.',
    '**Сервер упал — агент продолжает** без его инструментов и может переключиться на встроенные. Поэтому проверяйте статус, прежде чем доверять результату.',
    '**Причины `failed`**: не заданы переменные окружения, не установлен пакет или Node, неверная строка подключения к базе, сеть или файрвол. Таймаут подключения — 30 с (`MCP_TIMEOUT`), вызова — `MCP_TOOL_TIMEOUT`. Для базы данных — сервер в режиме только чтения (например, DBHub с `readonly = true`).'
  ],
  key: ['stdio — env; удалённый — headers', 'OAuth делаете сами, токен — в headers', 'pending ≠ ошибка; ловите failed и needs-auth'],
  quiz: [
    { q: 'Как передать токен удалённому MCP-серверу?', o: ['В headers', 'В prompt', 'В CLAUDE.md'], a: 0, why: 'Authorization: Bearer ...' },
    { type: 'tf', q: 'SDK сам открывает браузер для OAuth.', a: false, why: 'Пройдите OAuth в приложении.' },
    { q: 'Что значит статус pending в init?', o: ['Ещё подключается или кэш', 'Ошибка', 'Отключён'], a: 0, why: 'Не считайте это сбоем.' },
    { q: 'Что делает агент, если MCP-сервер упал?', o: ['Продолжает без его инструментов', 'Останавливается', 'Перезапускает систему'], a: 0, why: 'Проверяйте статус.' },
    { type: 'tf', q: 'Для базы данных разумно включить режим только чтения у MCP-сервера.', a: true, why: 'Агент не сможет изменить данные.' }
  ]
}
);
