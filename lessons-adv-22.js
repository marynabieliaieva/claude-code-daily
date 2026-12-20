// Продвинутый уровень. Блок 22: плагины — загрузка, команды, проблемы (уроки 260–262).
window.LESSONS.push(
{
  level: 'adv', id: 'ad-pl-loading', emoji: '🧬', title: 'Откуда загружается плагин и почему не обновился', src: D + 'plugins/loading',
  text: [
    '**Три стадии**: плагин **объявлен** в настройках (`enabledPlugins`), **скачан** на диск (`~/.claude/plugins/`: `known_marketplaces.json`, `installed_plugins.json`, `cache/`) и **загружен** в сессию. Если что-то не так — проверьте, до какой стадии он дошёл. После изменений вне панели — `/reload-plugins`.',
    '**Происхождение по id**: `<имя>@<маркетплейс>` — установлен из маркетплейса; `@inline` — `--plugin-dir`/`--plugin-url`, только на сессию; `@skills-dir` — папка в `~/.claude/skills/` или `.claude/skills/` проекта; `@synced` — включён в аккаунте claude.ai (синхронизируется в фоне при запуске).',
    '**Где включён**: `enabledPlugins` бывает в шести источниках (от слабого к сильному): `--add-dir`, user, project, local, `--settings`, managed. Побеждает самый сильный источник, где упомянут плагин. Сообщение «Disabled in ~/.claude/settings.json but still loads» значит, что его включает более сильный источник. Отказаться от плагина проекта — `false` в `.claude/settings.local.json`.',
    '**Копия или на месте**: `--plugin-dir`, папки skills и плагины из локального маркетплейса читаются **на месте** — правки видны после `/reload-plugins`. Остальные **копируются** в `cache/<маркетплейс>/<плагин>/<версия>/`; файлы вне папки плагина (`../shared`) не копируются.',
    '**Почему не обновился**: «already at the latest version» — вычисленная версия не изменилась. Порядок: `version` в `plugin.json`, затем в записи маркетплейса, затем коммит (для git) или хеш архива. Закреплённая `version` держит всех на старой копии. Автообновление идёт через случайную паузу до 10 минут после первого сообщения.',
    '**Конфликт имён** (одно имя манифеста): управляемые настройки > `--plugin-dir` > установленный из маркетплейса > папка skills > синхронизированный с claude.ai. Старые версии в кеше удаляются через 14 дней.'
  ],
  key: ['Стадии: объявлен → скачан → загружен', 'Суффикс id: @маркетплейс, @inline, @skills-dir, @synced', 'Обновления нет — не изменилась вычисленная версия'],
  quiz: [
    { q: 'Что значит id formatter@inline?', o: ['Загружен через --plugin-dir на одну сессию', 'Установлен из маркетплейса inline', 'Встроенный плагин'], a: 0, why: 'inline — плагины на сессию.' },
    { type: 'tf', q: 'Плагин из --plugin-dir копируется в кеш.', a: false, why: 'Читается на месте.' },
    { q: 'Как отказаться от плагина, который включил проект?', o: ['false в .claude/settings.local.json', 'Удалить .claude/settings.json', 'Никак'], a: 0, why: 'local сильнее project.' },
    { q: 'Почему плагин не обновился после новых коммитов?', o: ['В plugin.json закреплена прежняя version', 'Мало коммитов', 'Нет README'], a: 0, why: 'Версия — ключ кеша.' },
    { type: 'tf', q: 'Плагин из управляемых настроек побеждает --plugin-dir с тем же именем.', a: true, why: 'Он первый по старшинству.' }
  ]
},
{
  level: 'adv', id: 'ad-pl-cli', emoji: '⌨️', title: 'Команды claude plugin, /plugin и /reload-plugins', src: D + 'plugins/cli-reference',
  text: [
    '**В оболочке** (`claude plugin …`): `install` (`--scope`, `--marketplace`, `--yes`, `--config`), `uninstall` (`--keep-data`, `--prune`), `enable`, `disable`, `update`, `list` (`--json`), `details` (стоимость и состав), `validate` (`--strict`), `init` (`--with skills`), `tag` (`--push`, `--dry-run`), `prune`, `configure`, `eval` и `eval init`, `test` (тесты модов). Маркетплейсы: `claude plugin marketplace add | list | update | remove`.',
    '**В сессии**: `/plugin` — панель на вкладке Discover (синонимы `/plugins`, `/marketplace`). `/plugin help` — список подкоманд. `/plugin list --enabled`, `/plugin install <плагин>` (`i`), `/plugin manage` — вкладка Installed, `/plugin errors` — вкладка ошибок, `/plugin stats` — статистика, `/plugin enable|disable|uninstall <плагин>`, `/plugin configure <плагин>`, `/plugin validate <путь>`, `/plugin marketplace add [источник]` (короче — `/plugin market`).',
    'В `claude -p` команда `/plugin` не работает («isn\'t available in this environment») — используйте `claude plugin` в оболочке. Уже установленные плагины в `-p` загружаются.',
    '**`/reload-plugins`** применяет отложенные изменения без перезапуска и печатает строку «Reloaded: N plugins · N skills · N agents · N hooks · …». Если перезагрузка сбросит кеш промптов, она откажется — тогда `/reload-plugins --force`.',
    '**Флаги одной сессии**: `--plugin-dir <папка или .zip>` (можно повторять), `--plugin-url <адрес .zip>`. Отключить такой плагин, если его передаёт родительский процесс: `"enabledPlugins": { "имя@inline": false }`.',
    'Частые ошибки в командах: не `claude plugin add`, а `claude plugin marketplace add`; не `/install`, а `/plugin install <плагин>@<маркетплейс>`.'
  ],
  key: ['claude plugin — в оболочке; /plugin — в сессии', '/plugin не работает в -p', '/reload-plugins [--force] — применить без перезапуска'],
  quiz: [
    { q: 'Как открыть вкладку ошибок плагинов?', o: ['/plugin errors', '/errors', 'claude plugin errors'], a: 0, why: 'Или вкладка Errors в /plugin.' },
    { type: 'tf', q: '/plugin работает в claude -p.', a: false, why: 'Используйте claude plugin в оболочке.' },
    { q: 'Как добавить маркетплейс из оболочки?', o: ['claude plugin marketplace add <источник>', 'claude plugin add <источник>', '/install'], a: 0, why: 'claude plugin add — частая ошибка.' },
    { q: 'Что делать, если /reload-plugins отказывается из-за кеша промптов?', o: ['/reload-plugins --force', 'Удалить кеш вручную', 'Перезагрузить компьютер'], a: 0, why: 'Это стоит один запрос без кеша.' },
    { type: 'tf', q: 'claude plugin details показывает стоимость плагина в токенах.', a: true, why: 'Always-on и при вызове.' }
  ]
},
{
  level: 'adv', id: 'ad-pl-trouble', emoji: '🩹', title: 'Решение проблем с плагинами', src: D + 'plugins/troubleshooting',
  text: [
    '**Первые шаги**: `/plugin` → вкладки **Installed** и **Errors**, затем `/reload-plugins`. В оболочке — `claude plugin list` (или `--json`), `claude plugin validate <путь>`, подробный журнал — `claude --debug`.',
    '**«Marketplace "<имя>" not found»**: для официального — `/plugin marketplace add anthropics/claude-plugins-official`; для других — узнайте источник у того, кто прислал команду. **«Plugin not found in marketplace»**: каталог устарел — `/plugin marketplace update <маркетплейс>`, проверьте точное имя на вкладке Discover.',
    '**Скиллов нет**: `skills/` и `commands/` должны лежать в корне плагина, а не в `.claude-plugin/`. **Claude не вызывает скилл сам** — уберите `disable-model-invocation: true`. **Хуки не срабатывают** — имена событий чувствительны к регистру (`PostToolUse`), проверьте `matcher`; JSON-ошибки найдёт `claude plugin validate`.',
    '**MCP-сервер не подключается**: `/mcp` — статус; `claude --debug` и файл `~/.claude/debug/<id-сессии>.txt`; не заданы переменные — `/plugin configure <плагин>`.',
    '**Git**: «Git clone timed out after 120s» — `export CLAUDE_CODE_PLUGIN_GIT_TIMEOUT_MS=300000`; ошибки входа — `gh auth login` и `gh auth setup-git`, для SSH проверьте `ssh -T git@<хост>` без вопросов. Относительные пути в маркетплейсе по адресу — используйте источник `github` или git-репозиторий.',
    '**Прочее**: «is on in project settings but isn\'t installed here» — `claude plugin install <имя>@<маркетплейс> --scope project`; «blocked by enterprise policy» — к администратору; версия `unknown` — `claude update`, затем обновить маркетплейс и плагин.'
  ],
  key: ['Сначала /plugin → Errors и /reload-plugins', 'skills/ в корне, не в .claude-plugin/', 'Долгий клон — CLAUDE_CODE_PLUGIN_GIT_TIMEOUT_MS'],
  quiz: [
    { q: 'Что сделать при «Plugin not found in marketplace»?', o: ['Обновить маркетплейс и проверить имя', 'Удалить Claude Code', 'Написать в поддержку сразу'], a: 0, why: 'Локальный каталог мог устареть.' },
    { q: 'Почему Claude не вызывает скилл плагина сам?', o: ['Стоит disable-model-invocation: true', 'Плагин платный', 'Нет README'], a: 0, why: 'Тогда скилл запускается только командой.' },
    { type: 'tf', q: 'Имена событий хуков не зависят от регистра.', a: false, why: 'PostToolUse, а не posttooluse.' },
    { q: 'Как увеличить время на клонирование маркетплейса?', o: ['CLAUDE_CODE_PLUGIN_GIT_TIMEOUT_MS', 'MCP_TIMEOUT', '--timeout'], a: 0, why: 'По умолчанию 120 секунд.' },
    { type: 'tf', q: 'Вкладка Errors в /plugin показывает, что не загрузилось и почему.', a: true, why: 'С неё начинают поиск проблемы.' }
  ]
}
);
