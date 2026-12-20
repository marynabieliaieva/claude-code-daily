// Продвинутый уровень. Блок 54: Agent SDK — потоковый и структурированный вывод (уроки 453–456).
window.LESSONS.push(
{
  level: 'adv', id: 'ad-sdk-stream', emoji: '⚡', title: 'Потоковый вывод: частичные сообщения', src: D + 'agent-sdk/streaming-output',
  text: [
    'По умолчанию SDK отдаёт **целый** `AssistantMessage` для каждого блока, когда Claude его допишет. Чтобы показывать текст **по мере генерации**, включите `includePartialMessages: true` (Python: `include_partial_messages=True`).',
    'Тогда дополнительно приходят **`StreamEvent`** (в TS тип `SDKPartialAssistantMessage` с `type: "stream_event"`; в Python импорт из `claude_agent_sdk.types`). Внутри поле `event` — **сырое событие Claude API**, текст нужно накапливать самому.',
    '**Типы событий**: `message_start`, `content_block_start` (начало блока — текст или tool_use), `content_block_delta` (кусочек), `content_block_stop`, `message_delta` (причина остановки, usage), `message_stop`.',
    '**Печать текста**: проверяете три уровня — это `stream_event` → `event.type === "content_block_delta"` → `event.delta.type === "text_delta"` → печатаете `event.delta.text`.',
    '**Порядок**: `message_start` → `content_block_start` → дельты → **полный `AssistantMessage` этого блока** → `content_block_stop` → … → `message_stop` → выполнение инструментов → следующий ход → `ResultMessage`.',
    '**Ограничения**: потоковые события идут **только из основной сессии** — дельты субагентов не пересылаются (`parent_tool_use_id` в них всегда пустой); принадлежность субагенту смотрите по полным сообщениям. Если поток оборвался, `message_stop` всё равно придёт, но `content_block_stop` для вызова инструмента может отсутствовать — считайте его вход неполным.'
  ],
  key: ['includePartialMessages: true → StreamEvent', 'Текст: content_block_delta + text_delta', 'Субагенты в поток не попадают'],
  quiz: [
    { q: 'Как включить частичные сообщения?', o: ['includePartialMessages: true', 'stream: true', 'partial: "on"'], a: 0, why: 'Python: include_partial_messages.' },
    { q: 'Где кусок текста?', o: ['content_block_delta с text_delta', 'message_start', 'message_stop'], a: 0, why: 'Поле delta.text.' },
    { type: 'tf', q: 'StreamEvent содержит уже накопленный текст.', a: false, why: 'Сырые дельты — накапливайте сами.' },
    { q: 'Приходят ли дельты субагентов?', o: ['Нет', 'Да', 'Только в Python'], a: 0, why: 'Только основная сессия.' },
    { type: 'tf', q: 'Полный AssistantMessage приходит до content_block_stop этого блока.', a: true, why: 'Так устроен порядок.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-stream-ui', emoji: '🖥️', title: 'Поток в своём интерфейсе', src: D + 'agent-sdk/streaming-output',
  text: [
    '**Вызовы инструментов тоже идут потоком**: `content_block_start` с `content_block.type === "tool_use"` — инструмент начинается (имя в `content_block.name`); `content_block_delta` с `delta.type === "input_json_delta"` — кусок входного JSON (`partial_json`), накапливайте; `content_block_stop` — вызов сформирован.',
    '**Шаблон UI**: флаг `inTool`. На старте tool_use печатаем `[Using Read...]` и ставим `inTool = true`; текстовые дельты показываем только вне инструмента; на `content_block_stop` — « done» и сбрасываем флаг; на `result` — «Complete».',
    '**Структурированный вывод в потоке**: JSON идёт как **непроверенные** `input_json_delta` вызова инструмента `StructuredOutput`; проверенный результат — только в `ResultMessage.structured_output`. В интерфейсе не показывайте этот вызов как «шаг агента».',
    '**Сообщения одного ответа** делят ID (`message.message.id` в TS, `message.message_id` в Python) — удобно группировать блоки.',
    '**Оборванный поток** (прерывание, разрыв, переход на непотоковый запрос): если ответ «висит» как незавершённый после конца хода — обновите SDK (исправлено в новых версиях).',
    '**Если живой вывод не нужен** — не включайте частичные сообщения: меньше событий, проще код.'
  ],
  key: ['tool_use start → input_json_delta → stop', 'Флаг inTool для статусов «[Using X...]»', 'StructuredOutput в потоке — не проверенный, не показывайте'],
  quiz: [
    { q: 'Какой тип дельты у входа инструмента?', o: ['input_json_delta', 'text_delta', 'tool_delta'], a: 0, why: 'Поле partial_json.' },
    { q: 'Где брать проверенный структурированный вывод?', o: ['ResultMessage.structured_output', 'Из input_json_delta', 'Из message_stop'], a: 0, why: 'Поток не проверен.' },
    { type: 'tf', q: 'Блоки одного ответа имеют общий ID сообщения.', a: true, why: 'Удобно группировать.' },
    { q: 'Как узнать имя инструмента в потоке?', o: ['content_block.name в content_block_start', 'event.tool', 'message_delta.name'], a: 0, why: 'При старте блока.' },
    { type: 'tf', q: 'Вызов StructuredOutput стоит показывать пользователю как шаг агента.', a: false, why: 'Это механизм SDK.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-structured', emoji: '🧾', title: 'Структурированный вывод: JSON Schema', src: D + 'agent-sdk/structured-outputs',
  text: [
    '**Зачем**: по умолчанию агент отвечает текстом — удобно для чата, но не для программы. Структурированный вывод даёт **проверенный JSON** нужной формы — его можно сразу класть в базу или интерфейс. При этом агент по-прежнему пользуется любыми инструментами.',
    '**Как**: `outputFormat: { type: "json_schema", schema }` (Python: `output_format`). Результат — в **`structured_output`** у `ResultMessage`. SDK проверяет вывод по схеме и при несоответствии просит переделать.',
    '**Пример**: схема `{ type: "object", properties: { company_name: { type: "string" }, founded_year: { type: "number" }, headquarters: { type: "string" } }, required: ["company_name"] }` + промпт «Research Anthropic…» → `{ company_name: "Anthropic", founded_year: 2021, … }`.',
    '**Поддерживается**: все базовые типы, `enum`, `const`, `required`, вложенные объекты, `$ref`. Стандарт — **JSON Schema draft-07**. Невалидная схема — ошибка при старте. `format` (например, `"email"`) принимается, но не проверяется.',
    '**Ошибки**: `error_max_structured_output_retries` — не удалось получить валидный JSON за несколько попыток. Даже при `success` проверьте `is_error` и наличие `structured_output` — их отсутствие тоже провал.',
    '**Советы**: держите схему простой, поля, которых может не быть, делайте необязательными (в примере с TODO `author` и `date` — необязательны, потому что `git blame` может не дать данных), пишите ясный промпт.'
  ],
  key: ['outputFormat: { type: "json_schema", schema }', 'Результат — ResultMessage.structured_output', 'draft-07; необязательные поля для неизвестного'],
  quiz: [
    { q: 'Где лежит проверенный JSON?', o: ['structured_output', 'result', 'usage'], a: 0, why: 'У ResultMessage.' },
    { q: 'Какой стандарт схем?', o: ['JSON Schema draft-07', 'OpenAPI 3', 'XML Schema'], a: 0, why: 'Новее — отклоняется.' },
    { type: 'tf', q: 'При структурированном выводе агент не может пользоваться инструментами.', a: false, why: 'Может, JSON — в конце.' },
    { q: 'Что значит error_max_structured_output_retries?', o: ['Нет валидного JSON после попыток', 'Схема слишком большая', 'Кончился бюджет'], a: 0, why: 'Упростите схему или промпт.' },
    { type: 'tf', q: 'Поля, которых может не быть, лучше делать необязательными.', a: true, why: 'Иначе агент застрянет.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-zod', emoji: '🛡️', title: 'Zod и Pydantic: типобезопасные схемы', src: D + 'agent-sdk/structured-outputs',
  text: [
    'Вместо ручного JSON Schema опишите форму данных в **Zod** (TypeScript) или **Pydantic** (Python): библиотека сгенерирует схему, а ответ можно разобрать в **типизированный объект** с автодополнением и проверкой типов.',
    '**Zod**: `const FeaturePlan = z.object({ feature_name: z.string(), summary: z.string(), steps: z.array(z.object({ step_number: z.number(), description: z.string(), estimated_complexity: z.enum(["low", "medium", "high"]) })), risks: z.array(z.string()) })` → `z.toJSONSchema(FeaturePlan, { target: "draft-7" })` — **обязательно `target: "draft-7"`**, по умолчанию Zod делает draft 2020-12, и SDK его отклонит.',
    '**Разбор в TS**: `FeaturePlan.safeParse(message.structured_output)` → `parsed.data` с типом `z.infer<typeof FeaturePlan>`.',
    '**Pydantic**: классы `Step(BaseModel)` и `FeaturePlan(BaseModel)` → схема `FeaturePlan.model_json_schema()` → разбор `FeaturePlan.model_validate(message.structured_output)` → `plan.summary`, `plan.steps`.',
    '**Механизм под капотом**: Claude Code добавляет в сессию инструмент **`StructuredOutput`**; агент вызывает его с объектом. Успех — `tool_result` «Structured output provided successfully»; несоответствие — `is_error: true` и повторный вызов. Поэтому в потоке может быть несколько таких вызовов на один запрос.',
    'Для одного вызова модели без инструментов есть структурированный вывод прямо в Claude API — SDK нужен, когда сначала требуется поработать с файлами и командами.'
  ],
  key: ['Zod: z.toJSONSchema(..., { target: "draft-7" })', 'Pydantic: model_json_schema() и model_validate()', 'Под капотом — инструмент StructuredOutput'],
  quiz: [
    { q: 'Что обязательно передать в z.toJSONSchema?', o: ['target: "draft-7"', 'strict: true', 'version: 2020'], a: 0, why: 'Иначе draft 2020-12 будет отклонён.' },
    { q: 'Как получить схему из Pydantic?', o: ['model_json_schema()', 'to_schema()', 'schema_json(2020)'], a: 0, why: 'И model_validate для разбора.' },
    { type: 'tf', q: 'Инструмент StructuredOutput нужно определить самому.', a: false, why: 'Claude Code добавляет его сам.' },
    { q: 'Как разобрать ответ в TS с Zod?', o: ['safeParse(structured_output)', 'JSON.parse(result)', 'z.read()'], a: 0, why: 'Получаете типизированные данные.' },
    { type: 'tf', q: 'На один запрос может быть несколько вызовов StructuredOutput.', a: true, why: 'При ошибках проверки.' }
  ]
}
);
