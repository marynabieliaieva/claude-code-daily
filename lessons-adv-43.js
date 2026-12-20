// Продвинутый уровень. Блок 43: CI и /ship (уроки 386–388).
window.LESSONS.push(
{
  level: 'adv', id: 'ad-gha-setup', emoji: '🔧', title: 'GitHub Actions: настройка и права', src: D + 'github-actions',
  text: [
    '**Быстрая настройка**: в репозитории выполните `claude`, затем **`/install-github-app`** (нужны права администратора репозитория и войденный `gh`). Установите Claude GitHub App в браузере, выберите workflow (упоминания `@claude` и/или ревью PR), выберите учётные данные — Claude Code сохранит секрет и откроет PR с файлами workflow. Слейте PR — и всё включено. Работает только с github.com.',
    '**Учётные данные**: секрет `ANTHROPIC_API_KEY` (ключ Console) или `CLAUDE_CODE_OAUTH_TOKEN` (токен подписки из `claude setup-token`). **Никогда не коммитьте ключи** — только GitHub Secrets. Для организации лучше API-ключ (токен привязан к подписке конкретного человека) или федерация через OIDC без долгоживущих секретов.',
    '**Права приложения**: самому Action нужны Contents, Issues, Pull requests (чтение и запись). Официальное приложение просит больше (его используют и Code Review, и auto-fix); если нужен минимум — своё GitHub App. В workflow указывайте `permissions:` (например, `contents: write`, `pull-requests: write`, `id-token: write`, `actions: read`) — только нужное.',
    '**Параметры** (`with:`): `prompt` (текст или `/скилл`), `claude_args` (любые флаги CLI: `--max-turns 5 --model claude-sonnet-5 --allowedTools "…"`), `trigger_phrase`, `settings`, `plugins`, `use_bedrock`/`use_vertex`/`use_foundry`.',
    '**Расход**: и минуты GitHub Actions, и токены. Экономия: конкретные просьбы, шаблоны issue, короткий CLAUDE.md, `--max-turns`, тайм-ауты и ограничение параллельности. Расписание: `on: schedule: - cron: "0 9 * * *"` + `prompt`.',
    '**Частые проблемы**: Claude молчит — проверьте приложение, секрет, что пишете именно `@claude` и у автора есть право записи; CI не запускается на коммитах Claude — не передавайте `github_token: ${{ secrets.GITHUB_TOKEN }}` (коммиты с ним не запускают workflow).'
  ],
  key: ['/install-github-app — быстрая настройка', 'Ключи только в GitHub Secrets; права — минимальные', 'claude_args — флаги CLI; --max-turns против перерасхода'],
  quiz: [
    { q: 'Как быстро подключить Action?', o: ['/install-github-app', '/github on', 'claude --gha'], a: 0, why: 'Он создаст секрет и PR с workflow.' },
    { type: 'tf', q: 'Ключ API можно вписать прямо в файл workflow.', a: false, why: 'Только через GitHub Secrets.' },
    { q: 'Как передать флаги CLI в Action?', o: ['Через claude_args', 'Через prompt', 'Нельзя'], a: 0, why: 'Например --max-turns.' },
    { q: 'Почему CI не запускается на коммитах Claude?', o: ['Используется GITHUB_TOKEN', 'Claude не умеет коммитить', 'Нет CLAUDE.md'], a: 0, why: 'Коммиты с ним не запускают workflow.' },
    { type: 'tf', q: 'Для общего секрета организации лучше API-ключ, чем OAuth-токен человека.', a: true, why: 'Токен привязан к чужой подписке.' }
  ]
},
{
  level: 'adv', id: 'ad-gitlab', emoji: '🦊', title: 'GitLab CI/CD', src: D + 'gitlab-ci-cd',
  text: [
    '**Claude Code для GitLab CI/CD** — бета, поддерживается GitLab. Работает на ваших раннерах: по событию (упоминание `@claude` в issue, MR, ветке ревью, ручной запуск) job собирает контекст и запускает `claude -p`, а результат приходит веткой и MR.',
    '**Быстрая настройка**: Settings → CI/CD → Variables → `ANTHROPIC_API_KEY` (masked); в `.gitlab-ci.yml` — job с образом `node`, установкой `curl -fsSL https://claude.ai/install.sh | bash` и командой `claude -p "Task: ${AI_FLOW_INPUT:-…}" --permission-mode acceptEdits --allowedTools "Bash Read Edit Write mcp__gitlab"`.',
    '**Для GitLab API** — `CI_JOB_TOKEN` или Project Access Token со scope `api` (`GITLAB_ACCESS_TOKEN`). Упоминания `@claude` требуют вебхука на «Comments» и слушателя, который вызывает trigger API с переменными `AI_FLOW_INPUT`, `AI_FLOW_CONTEXT`.',
    '**Облачные провайдеры**: Bedrock (`CLAUDE_CODE_USE_BEDROCK=1`, роль IAM через OIDC GitLab, `AWS_ROLE_TO_ASSUME`, `AWS_REGION`) или Vertex (Workload Identity Federation) — без долгоживущих ключей.',
    '**Примеры**: «@claude implement this feature based on the issue description», «@claude suggest a concrete approach to cache the results of this API call», «@claude fix the TypeError in the user dashboard component».',
    '**Безопасность и расход**: ключи — только в masked-переменных; ограничьте права job и сеть; проверяйте MR Claude как от любого участника. Тратятся минуты раннеров и токены: `--max-turns`, `timeout: 30m`, ограничение параллельности, короткий CLAUDE.md.'
  ],
  key: ['Job в .gitlab-ci.yml запускает claude -p', 'ANTHROPIC_API_KEY — masked-переменная', 'Bedrock/Vertex через OIDC, без ключей'],
  quiz: [
    { q: 'Как Claude работает в GitLab CI?', o: ['Job запускает claude -p', 'Через GitHub App', 'Только в облаке Anthropic'], a: 0, why: 'На ваших раннерах.' },
    { q: 'Где хранить ANTHROPIC_API_KEY?', o: ['В masked CI/CD-переменной', 'В .gitlab-ci.yml', 'В README'], a: 0, why: 'Никогда не в репозитории.' },
    { type: 'tf', q: 'Интеграция GitLab поддерживается GitLab и находится в бете.', a: true, why: 'Так указано в документации.' },
    { q: 'Что нужно для реакции на @claude в комментариях?', o: ['Вебхук на Comments и слушатель с trigger API', 'Ничего', 'GitHub App'], a: 0, why: 'Он передаёт AI_FLOW_* переменные.' },
    { type: 'tf', q: 'Для Bedrock в GitLab нужен долгоживущий ключ AWS.', a: false, why: 'Используется OIDC.' }
  ]
},
{
  level: 'adv', id: 'ad-ship', emoji: '🚢', title: '/ship: довести pull request до слияния', src: D + 'ship-command',
  text: [
    '**`/ship`** берёт готовое изменение и ведёт его к слиянию: (1) коммитит, пушит ветку и открывает PR от вашего имени (если его ещё нет); (2) делает ревью через `/code-review`; (3) начинает **наблюдение** (watch): чинит упавшие проверки, конфликты, отвечает на комментарии ревьюеров и находки ревью, пушит исправления; (4) **сливаете вы сами**. Работает с GitHub, GitLab, Bitbucket, Azure DevOps. **`/steward`** — то же наблюдение без ревью для уже открытого PR.',
    '**Подготовка**: войдите `gh auth login` (GitHub) или сохраните токен хоста; спрячьте лишние файлы (`git stash push -u -- <file>`); **проверьте содержимое файлов на секреты** — `/ship` смотрит только имена вроде `.env`. Перед коммитом и пушем появляется строка «(esc to cancel)» — `Esc` отменит.',
    '**Режим**: для работы без присмотра — **auto mode**; в Manual Claude ждёт ответа на каждом вопросе; в plan, bypass и фоновых сессиях наблюдение не начнётся.',
    '**Во время наблюдения**: держите сессию открытой, компьютер не спящим, ветку PR выгруженной. Claude Code блокирует его прямые команды слияния, одобрения, auto-merge и force-push. Но: если у PR включён **auto-merge**, хост сольёт сам, когда проверки пройдут. Новую работу ведите во втором клоне.',
    '**Аргументы**: `/ship low|high|max` — глубина ревью (по умолчанию high); `/ship 41` — конкретный PR; `+botname` — учитывать комментарии бота; `/ship origin/develop` — базовая ветка (не GitHub); `/ship stop` — закончить; `/ship terms` — что разрешено. Статус — `/tasks`.',
    '**Предупреждение**: запускайте наблюдение только там, где доверяете всем, кто может сливать в базовую ветку или пушить в вашу: их код может выполниться на вашем компьютере с вашими учётными данными. Инструкции для наблюдения — в `.claude/skills/steward/SKILL.md`.'
  ],
  key: ['/ship: коммит → PR → ревью → наблюдение → слияние вами', '/steward — наблюдение без ревью', 'Проверяйте секреты; auto mode; /ship stop'],
  quiz: [
    { q: 'Кто сливает PR после /ship?', o: ['Вы сами', 'Claude автоматически', 'Бот GitHub'], a: 0, why: 'Claude блокирует прямое слияние.' },
    { q: 'Чем /steward отличается от /ship?', o: ['Пропускает ревью и сразу наблюдает', 'Сливает PR', 'Работает только в облаке'], a: 0, why: 'Для уже открытого PR.' },
    { type: 'tf', q: '/ship проверяет содержимое файлов на секреты.', a: false, why: 'Только имена; содержимое проверяйте сами.' },
    { q: 'Как прекратить наблюдение?', o: ['/ship stop', '/clear', 'Закрыть PR'], a: 0, why: 'Или Esc, но без подтверждения.' },
    { type: 'tf', q: 'Включённый auto-merge может привести к слиянию во время наблюдения.', a: true, why: 'Хост сольёт, когда условия выполнены.' }
  ]
}
);
