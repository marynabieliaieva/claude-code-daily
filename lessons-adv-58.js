// Продвинутый уровень. Блок 58: Agent SDK — хуки (уроки 471–473).
window.LESSONS.push(
{
  level: 'adv', id: 'ad-sdk-hooks', emoji: '🪝', title: 'Хуки в SDK: функции обратного вызова', src: D + 'agent-sdk/hooks',
  text: [
    '**Хуки в SDK** — ваши функции, которые вызываются на событиях агента: перед инструментом, после него, при остановке и т. д. Они работают **в вашем процессе**, не занимают контекст и могут блокировать, менять вход, добавлять контекст, писать журнал.',
    '**Как работает**: событие → SDK собирает хуки (из `options.hooks` и файловые из настроек) → **matcher** фильтрует (для инструментов — по имени, например `"Write|Edit"`; без matcher — на всё) → вызывается функция → она возвращает решение.',
    '**Регистрация**: TS — `hooks: { PreToolUse: [{ matcher: "Bash", hooks: [myCallback], timeout: 30 }] }`; Python — `hooks={"PreToolUse": [HookMatcher(matcher="Bash", hooks=[my_callback])]}`.',
    '**Аргументы функции**: (1) вход события — общие `session_id`, `cwd`, `hook_event_name`, для инструментов `tool_name` и `tool_input`, внутри субагента `agent_id` и `agent_type`; (2) `tool_use_id` — связывает Pre и Post одного вызова; (3) контекст — в TS `signal` (`AbortSignal`).',
    '**Ответ**: `{}` — без решения (дальше обычная проверка разрешений); `systemMessage` — сообщение пользователю (не модели); `continue: false` (Python `continue_`) — закончить ход; `hookSpecificOutput` — решение для конкретного события.',
    '**Фоновый хук**: только логирование или webhook — верните `{ async: true, asyncTimeout: 30000 }` (Python `async_`), агент не ждёт. Но такой хук ничего не может запретить или изменить.'
  ],
  key: ['hooks: { Событие: [{ matcher, hooks: [fn] }] }', '{} = без решения', 'async: true — только для побочных эффектов'],
  quiz: [
    { q: 'По чему matcher фильтрует PreToolUse?', o: ['По имени инструмента', 'По пути файла', 'По тексту промпта'], a: 0, why: 'Путь проверяйте внутри функции.' },
    { q: 'Что значит вернуть {} из PreToolUse?', o: ['Без решения — обычные разрешения', 'Запрет', 'Одобрение'], a: 0, why: 'Хук не вмешивается.' },
    { type: 'tf', q: 'Хуки занимают место в контексте модели.', a: false, why: 'Работают в вашем процессе.' },
    { q: 'Кому показывается systemMessage?', o: ['Пользователю', 'Модели', 'Никому'], a: 0, why: 'Модели — additionalContext.' },
    { type: 'tf', q: 'Фоновый (async) хук может запретить вызов.', a: false, why: 'Агент уже пошёл дальше.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-pretool', emoji: '🚧', title: 'PreToolUse: запретить или изменить вызов', src: D + 'agent-sdk/hooks',
  text: [
    '**`hookSpecificOutput`** для `PreToolUse`: `hookEventName: "PreToolUse"`, `permissionDecision` — `"allow"`, `"deny"`, `"ask"` или `"defer"`; `permissionDecisionReason` (причину увидит Claude); `updatedInput` — новый вход.',
    '**Запретить**: например, правку `.env`: matcher `"Write|Edit"`, внутри проверяем `tool_input.file_path` и возвращаем `deny` с причиной. Или Bash с `rm -rf` → `deny` «Destructive command blocked».',
    '**Изменить вход**: перенаправить Write в песочницу — `updatedInput: { ...tool_input, file_path: "/sandbox" + originalPath }` и `permissionDecision: "allow"`. **`updatedInput` заменяет вход целиком** — копируйте неизменённые поля. Должен лежать внутри `hookSpecificOutput`. С `defer` изменённый вход теряется.',
    '**Несколько хуков**: приоритет решений `deny` > `defer` > `ask` > `allow`.',
    '**Ограничения**: `allow` из хука не отменяет deny- и ask-правил и не одобрит удаление критических путей вроде `rm -rf ~`. **`defer`** заканчивает ход с `stop_reason: "tool_deferred"` — вызов можно продолжить позже (полезно для долгого одобрения человеком).',
    '**Если хук упал**: по умолчанию действие **выполняется** (приходит предупреждение `hook_callback_failed`). Для защитных хуков ставьте `onFailure: "block"` (Python `on_failure="block"`). При таймауте `PreToolUse` вызов блокируется.'
  ],
  key: ['permissionDecision: allow / deny / ask / defer', 'updatedInput заменяет вход целиком', 'Защитный хук — onFailure: "block"'],
  quiz: [
    { q: 'Какое решение побеждает при конфликте хуков?', o: ['deny', 'allow', 'ask'], a: 0, why: 'deny > defer > ask > allow.' },
    { type: 'tf', q: 'updatedInput можно вернуть только с изменёнными полями.', a: false, why: 'Он заменяет вход целиком.' },
    { q: 'Что делает defer?', o: ['Откладывает вызов, ход заканчивается', 'Запрещает навсегда', 'Повторяет вызов'], a: 0, why: 'stop_reason: tool_deferred.' },
    { q: 'Что будет, если защитный хук упал без onFailure?', o: ['Действие выполнится', 'Сессия закроется', 'Вызов отклонится'], a: 0, why: 'Ставьте onFailure: "block".' },
    { type: 'tf', q: 'allow из хука одобрит rm -rf ~.', a: false, why: 'Критические пути так не одобряются.' }
  ]
},
{
  level: 'adv', id: 'ad-sdk-hook-events', emoji: '📅', title: 'Остальные события хуков', src: D + 'agent-sdk/hooks',
  text: [
    '**В обоих SDK**: `PreToolUse`, `PostToolUse` (после результата: журнал, `additionalContext` к результату, `updatedToolOutput` — заменить вывод), `PostToolUseFailure`, `UserPromptSubmit` (добавить контекст к промпту), `Stop`, `SubagentStart`/`SubagentStop`, `PreCompact` (архив перед сжатием), `PermissionRequest`, `Notification` (статусы → Slack, PagerDuty).',
    '**Только TypeScript**: `SessionStart`, `SessionEnd`, `PostCompact`, `StopFailure` (ход закончился ошибкой API), `Interrupt`, `PreModelSwitch`/`PostModelSwitch`, `PermissionDenied`, `TaskCreated`/`TaskCompleted`, `ConfigChange`, `InstructionsLoaded`, `FileChanged`, `CwdChanged`, `Elicitation` и др. В Python сессионные события — через файловые хуки в `.claude/settings.json`.',
    '**Таймауты по умолчанию**: 600 с для большинства, 30 с для `UserPromptSubmit`, свой `timeout` — в секундах у matcher. При таймауте `PostToolUse` результат сохраняется; `UserPromptSubmit` — промпт блокируется; `Stop` — считается «без решения».',
    '**Частые проблемы**: имя события чувствительно к регистру (`PreToolUse`, не `preToolUse`); matcher смотрит только имя инструмента — путь проверяйте внутри; `Stop` игнорирует matcher; на лимите `max_turns` хуки могут не сработать.',
    '**Ловушки с субагентами**: каждый субагент может спрашивать разрешения отдельно — одобряйте нужное хуком `PreToolUse` или правилами (они наследуются). `UserPromptSubmit`, порождающий субагентов, может зациклиться — отмечайте, что вы уже внутри субагента (`agent_id`).',
    '**Паттерны**: аудит всех вызовов в файл; запрет опасных команд; перенаправление путей; уведомление в Slack при `Notification`; добавление соглашений проекта через `additionalContext`.'
  ],
  key: ['Python: нет SessionStart/End — используйте файловые хуки', 'PostToolUse: additionalContext, updatedToolOutput', 'Имена событий чувствительны к регистру'],
  quiz: [
    { q: 'Как в Python выполнить код при старте сессии?', o: ['Файловый хук SessionStart или первое сообщение', 'HookMatcher SessionStart', 'Никак'], a: 0, why: 'Python-тип его не содержит.' },
    { q: 'Чем PostToolUse может заменить вывод инструмента?', o: ['updatedToolOutput', 'updatedInput', 'systemMessage'], a: 0, why: 'Для встроенных и MCP.' },
    { type: 'tf', q: 'Matcher может фильтровать по пути файла.', a: false, why: 'Только по имени инструмента.' },
    { q: 'Таймаут UserPromptSubmit по умолчанию?', o: ['30 секунд', '600 секунд', '1 секунда'], a: 0, why: 'Большинство — 600.' },
    { type: 'tf', q: 'UserPromptSubmit, порождающий субагентов, может зациклиться.', a: true, why: 'Проверяйте agent_id.' }
  ]
}
);
