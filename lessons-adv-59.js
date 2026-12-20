// Продвинутый уровень. Блок 59: Agent SDK — откат, стоимость, наблюдаемость, задачи (уроки 474–477).
window.LESSONS.push(
{
  level: 'adv', id: 'ad-sdk-checkpoint', emoji: '⏪', title: 'Контрольные точки файлов и откат', src: D + 'agent-sdk/file-checkpointing',
  text: [
    '**Контрольные точки** в SDK: перед правкой через Write, Edit или NotebookEdit делается копия файла. Каждый промпт, начинающий ход, — точка; её ID — **UUID сообщения пользователя**. Откат возвращает **файлы**, разговор остаётся как был.',
    '**Включить**: `enableFileCheckpointing: true` (Python `enable_file_checkpointing=True`) и `extraArgs: { "replay-user-messages": null }` (Python `extra_args={"replay-user-messages": None}`) — без второго в потоке не будет UUID.',
    '**Поймать точку**: первое сообщение `user` с `uuid` — исходное состояние. Для нескольких точек берите только промпты (не результаты инструментов): в TS — `isReplay`, в Python — `tool_use_result is None` и `parent_tool_use_id is None`.',
    '**Откатить**: прямо во время потока — `await response.rewindFiles(uuid)` / `await client.rewind_files(uuid)`; после окончания — возобновить сессию (`resume`) с **пустым промптом**, включённым checkpointing, и вызвать откат внутри цикла. Из CLI: `CLAUDE_CODE_ENABLE_SDK_FILE_CHECKPOINTING=true claude -p --resume <id> --rewind-files <uuid>`.',
    '**При откате**: созданные агентом файлы удаляются, изменённые — восстанавливаются; ссылки (symlink) пропускаются.',
    '**Не откатывается**: изменения через Bash (`sed -i` и т. п.) — кроме файлов, которые основной разговор уже правил инструментами; правки **субагентов**; создание и удаление папок; удалённые файлы. Точки привязаны к сессии. Для остального — git. Несовместимо с внешним хранилищем сессий.'
  ],
  key: ['enableFileCheckpointing + replay-user-messages', 'Точка = UUID промпта пользователя', 'Bash и субагенты не откатываются — нужен git'],
  quiz: [
    { q: 'Что ещё нужно, кроме enableFileCheckpointing?', o: ['replay-user-messages в extraArgs', 'persistSession: false', 'plan mode'], a: 0, why: 'Иначе нет UUID в потоке.' },
    { q: 'Как откатить после конца потока?', o: ['resume с пустым промптом и rewindFiles', 'Новый query без resume', 'git reset'], a: 0, why: 'Соединение закрывается после цикла.' },
    { type: 'tf', q: 'Откат возвращает и разговор к точке.', a: false, why: 'Только файлы.' },
    { q: 'Что не откатывается?', o: ['Изменения через Bash', 'Правки Edit', 'Новые файлы от Write'], a: 0, why: 'И правки субагентов.' },
    { type: 'tf', q: 'Файлы, созданные агентом после точки, удаляются при откате.', a: true, why: 'Возврат к состоянию точки.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-cost', emoji: '💰', title: 'Стоимость и расход токенов', src: D + 'agent-sdk/cost-tracking',
  text: [
    '**`total_cost_usd`** в `ResultMessage` — **оценка на клиенте** по встроенному прайсу, а не счёт. Годится для разработки и примерного бюджета; не выставляйте по ней счета клиентам. Точные суммы — в биллинге Console.',
    '**Три поля и субагенты**: `usage` — только основной цикл (субагенты **не** входят); `total_cost_usd` — включая субагентов; `modelUsage` / `model_usage` — включая субагентов, по моделям (`costUSD`, `inputTokens`, `outputTokens`, `cacheReadInputTokens`, `cacheCreationInputTokens`). Для полного учёта — `modelUsage`.',
    '**По шагам**: у сообщений ассистента есть `usage`, но при параллельных инструментах несколько сообщений **делят один ID** — считайте каждый ID один раз. И `output_tokens` на шаге — заглушка; реальный вывод берите из результата.',
    '**Несколько вызовов**: независимые `query()` — складывайте последний ненулевой `total_cost_usd` каждого; вызовы, продолжающие **одну сессию**, уже включают прежние траты — читайте последний (иначе двойной счёт). В потоковом режиме у каждого хода свой результат с накопительным итогом; `/clear` обнуляет.',
    '**Ошибки и падения**: у ошибочных результатов тоже есть стоимость. После краха процесса поля могут быть нулевыми — берите итог предыдущего хода или суммируйте `usage` шагов (без вывода и субагентов).',
    '**Кэш**: `cache_creation_input_tokens` (запись, дороже) и `cache_read_input_tokens` (чтение, дешевле). Много коротких сессий с паузами больше 5 минут — `ENABLE_PROMPT_CACHING_1H=1` (кэш на час, запись дороже). Экономия: `effort: "low"`, меньшая модель, лимиты, субагенты.'
  ],
  key: ['total_cost_usd — оценка, не счёт', 'modelUsage включает субагентов, usage — нет', 'Сообщения одного шага делят ID — не считайте дважды'],
  quiz: [
    { q: 'Какое поле учитывает субагентов по моделям?', o: ['modelUsage', 'usage', 'num_turns'], a: 0, why: 'И total_cost_usd.' },
    { type: 'tf', q: 'total_cost_usd — точная сумма счёта.', a: false, why: 'Это оценка на клиенте.' },
    { q: 'Как не посчитать шаг дважды?', o: ['Учитывать каждый ID сообщения один раз', 'Делить на 2', 'Брать только text-блоки'], a: 0, why: 'Параллельные вызовы делят ID.' },
    { q: 'Что делает ENABLE_PROMPT_CACHING_1H=1?', o: ['Кэш живёт час', 'Отключает кэш', 'Сбрасывает кэш каждый час'], a: 0, why: 'Запись дороже, зато больше попаданий.' },
    { type: 'tf', q: 'Возобновлённая сессия уже включает прошлые траты в итог.', a: true, why: 'Не складывайте результаты.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-otel', emoji: '📡', title: 'OpenTelemetry: наблюдаемость агента', src: D + 'agent-sdk/observability',
  text: [
    '**Как устроено**: SDK запускает CLI, а у CLI встроена телеметрия **OpenTelemetry** (открытый стандарт метрик, журналов и трассировок). SDK лишь передаёт переменные окружения — экспорт идёт прямо из CLI в ваш коллектор (OTLP).',
    '**Включить**: `CLAUDE_CODE_ENABLE_TELEMETRY=1`; экспортёры `OTEL_METRICS_EXPORTER=otlp` (токены, стоимость, сессии), `OTEL_LOGS_EXPORTER=otlp` (события: промпт, запрос API, ошибка, результат инструмента), `OTEL_TRACES_EXPORTER=otlp` + `CLAUDE_CODE_ENHANCED_TELEMETRY_BETA=1` (трассировки, бета); `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf`, `OTEL_EXPORTER_OTLP_HEADERS`.',
    '**Важно**: не используйте экспортёр `console` — stdout занят сообщениями SDK. Ошибки экспорта по умолчанию **молчаливые**; показать — `CLAUDE_CODE_OTEL_DIAG_STDERR=1` и колбэк `stderr`. Для коротких задач уменьшите интервалы (`OTEL_METRIC_EXPORT_INTERVAL=1000` и др.), иначе данные могут не успеть уйти.',
    '**Трассировки**: `claude_code.interaction` (ход) → дочерние `claude_code.llm_request` (запрос к API) и `claude_code.tool` (инструмент; внутри ожидание разрешения и выполнение); субагенты вкладываются внутрь. Активный спан вашего приложения автоматически становится родителем (`TRACEPARENT`).',
    '**Метки**: `OTEL_SERVICE_NAME=support-triage-agent`, `OTEL_RESOURCE_ATTRIBUTES=deployment.environment=production`; для конечных пользователей — `enduser.id=…,tenant.id=…` (значения кодируйте) — получите журнал аудита по пользователям.',
    '**Приватность**: по умолчанию содержимое **не пишется**. Добавляют его только явные флаги: `OTEL_LOG_USER_PROMPTS=1`, `OTEL_LOG_TOOL_DETAILS=1`, `OTEL_LOG_TOOL_CONTENT=1`, `OTEL_LOG_RAW_API_BODIES` — включайте, только если хранилище одобрено для таких данных.'
  ],
  key: ['CLAUDE_CODE_ENABLE_TELEMETRY=1 + экспортёры otlp', 'Не console: stdout занят SDK', 'Содержимое — только по явным флагам'],
  quiz: [
    { q: 'Почему нельзя экспортёр console в SDK?', o: ['stdout — канал сообщений SDK', 'Он платный', 'Он медленный'], a: 0, why: 'Используйте локальный коллектор.' },
    { q: 'Что нужно для трассировок?', o: ['OTEL_TRACES_EXPORTER и ENHANCED_TELEMETRY_BETA=1', 'Только ENABLE_TELEMETRY', 'Плагин'], a: 0, why: 'Трассировки в бете.' },
    { type: 'tf', q: 'Тексты промптов экспортируются по умолчанию.', a: false, why: 'Только с OTEL_LOG_USER_PROMPTS=1.' },
    { q: 'Как пометить данные конкретного агента?', o: ['OTEL_SERVICE_NAME', 'Имя файла', 'CLAUDE.md'], a: 0, why: 'И OTEL_RESOURCE_ATTRIBUTES.' },
    { type: 'tf', q: 'Ошибки экспорта по умолчанию не видны.', a: true, why: 'CLAUDE_CODE_OTEL_DIAG_STDERR=1 покажет.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-todos', emoji: '✅', title: 'Отслеживание списка задач', src: D + 'agent-sdk/todo-tracking',
  text: [
    '**Инструменты задач** — `TaskCreate`, `TaskUpdate`, `TaskGet`, `TaskList` (или `TodoWrite` при `CLAUDE_CODE_ENABLE_TASKS=0`). Claude ведёт письменный список и меняет статусы по ходу работы, а вы видите это в потоке как вызовы инструментов.',
    '**Доступность**: по умолчанию — только на старых моделях (Opus 4.7, Sonnet 4.6, Haiku 4.5 и раньше). Новые справляются без списка. Включить явно: назвать инструмент в `allowedTools`, перечислить в `tools` или `CLAUDE_CODE_ENABLE_TODO_TOOLS=1` в `env`. Включайте, только если приложение читает эти вызовы.',
    '**Жизненный цикл**: создана `pending` → `in_progress` → `completed`; удалена — `TaskUpdate` со `status: "deleted"`. Создаётся для задач из 3+ шагов, списков от пользователя, долгих операций или по просьбе.',
    '**Отслеживание**: в сообщениях ассистента ищите `tool_use` с именем `TaskCreate` (`input.subject`, `activeForm`) и `TaskUpdate` (`taskId`, `status`). Читайте поля защитно: модель может написать `id` или `task_id` вместо `taskId` — Claude Code исправит при выполнении, но в потоке будет исходный вариант.',
    '**ID задачи** не во входе `TaskCreate`, а в результате: сообщение `user` с блоком `tool_result` (сопоставляйте по `tool_use_id`) несёт `tool_use_result.task.id`.',
    '**Интерфейс прогресса**: храните задачи в словаре по ID, при каждом изменении перерисовывайте «2/5 completed», для активной показывайте `activeForm` («Running tests») вместо `subject`.'
  ],
  key: ['TaskCreate / TaskUpdate видны как tool_use', 'На новых моделях — включать явно', 'ID задачи — в tool_use_result.task.id'],
  quiz: [
    { q: 'Как включить инструменты задач на новой модели?', o: ['CLAUDE_CODE_ENABLE_TODO_TOOLS=1', 'Они всегда включены', 'Через CLAUDE.md'], a: 0, why: 'Или allowedTools / tools.' },
    { q: 'Где ID созданной задачи?', o: ['tool_use_result.task.id в ответе', 'Во входе TaskCreate', 'В ResultMessage'], a: 0, why: 'Сопоставляйте по tool_use_id.' },
    { type: 'tf', q: 'Задача удаляется статусом deleted.', a: true, why: 'Через TaskUpdate.' },
    { q: 'Что показывать для задачи в работе?', o: ['activeForm', 'taskId', 'description'], a: 0, why: '«Running tests».' },
    { type: 'tf', q: 'В потоке поле всегда называется taskId.', a: false, why: 'Модель может написать id или task_id.' }
  ]
}
);
