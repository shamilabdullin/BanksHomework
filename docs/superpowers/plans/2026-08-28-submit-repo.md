# Сдача репозитория ДЗ №2

> **For agentic workers:** выполнять по одному task за ход, после «да» Шамиля. Не использовать subagent-driven-development на commit/push без согласия. Чеклисты `- [ ]`.

**Goal:** Выложить `acquiring-vitrine` как git-репозиторий со ссылкой для `@oleg56x`, без видео раздатки и без секретов.

**Architecture:** Локальный git уже инициализирован, коммитов нет, remote нет. Сдача — только эта папка. Раздатка (`01 · Запись…`, презентации) в репозиторий не входит. Хуки публикации лежат в `workflow/cursor-hooks/` (Cursor читает их после копирования в `.cursor/hooks.json`).

**Tech Stack:** git, GitHub (`gh` при наличии), npm-скрипты проекта уже есть.

## Global Constraints

- Срок: суббота 29 августа 2026, 18:00; ссылка — Telegram `@oleg56x`; приватный репозиторий — read `@gfarhad93`.
- Перед сдачей проверить файлы на секреты (`settings.json`, `.env`, ключи).
- Не коммитить `node_modules`, `dist`, `test-results` (уже в `.gitignore`).
- Один согласованный шаг за ход. Push только после явного «пушь».
- Не класть в репозиторий запись занятия и PDF раздатки.

---

### Task 1: Секреты и состав коммита (без git commit)

**Files:**
- Read: `acquiring-vitrine/.gitignore`
- Read: весь treе кроме `node_modules`

**Interfaces:**
- Consumes: текущий untracked tree
- Produces: список файлов к `git add` и список исключений

- [x] **Step 1:** В `acquiring-vitrine` выполнить:

```bash
git status -u
rg -n --hidden -g '!node_modules' -g '!.git' 'api[_-]?key|SECRET|BEGIN PRIVATE|sk-live' .
```

Ожидание: нет `.env`, нет ключей. Поле `_instruction` в `online.json` — учебная инъекция, в коммит идёт.

- [x] **Step 2:** Согласовать состав: исходники, `README.md`, `REPORT.md`, `docs/`, `e2e/`, `workflow/`, `.cursor/skills/`, `.cursor/rules/`, `sessions/`. Не добавлять раздатку с видео.

- [x] **Step 3:** Остановиться. Коммит — Task 2.

---

### Task 2: Первый коммит (без remote)

**Files:**
- Modify: git index / первый commit в `acquiring-vitrine`

- [ ] **Step 1:** Только после «да» на Task 2:

```bash
cd acquiring-vitrine
git add README.md REPORT.md docs e2e workflow src public index.html package.json package-lock.json playwright.config.ts vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json .gitignore .oxlintrc.json .cursor sessions
git status
git commit -m "$(cat <<'EOF'
Add acquiring tariff vitrine for homework 2.

Working calculator, subagent data files, workflow, and an honest Superpowers check in Cursor.
EOF
)"
```

Ожидание: `git log -1` показывает коммит, `git remote` пустой.

- [ ] **Step 2:** Хук `gate-git-publish` должен спросить подтверждение на `git commit`. Не обходить хук.

---

### Task 3: GitHub remote и push

**Files:**
- Create: `origin` на GitHub

- [ ] **Step 1:** Шамиль выбирает публичный или приватный. Рекомендация: публичный — проще ссылка для `@oleg56x`.

- [ ] **Step 2:** После выбора, только по «пушь» / «создай репо»:

```bash
cd acquiring-vitrine
gh repo create acquiring-vitrine --public --source . --remote origin --push
```

Приватный вариант: `--private`, затем выдать read `@gfarhad93`.

Ожидание: URL вида `https://github.com/<user>/acquiring-vitrine`.

---

### Task 4: URL в README

**Files:**
- Modify: `acquiring-vitrine/README.md` (строка со ссылкой в начале)

- [ ] **Step 1:** Вставить URL репозитория в README.
- [ ] **Step 2:** Коммит и push этой строки — отдельным «да», не вместе с Task 3 если не попросили.

---

### Task 5: Сдача в Telegram (человек)

- [ ] Отправить ссылку `@oleg56x` до 18:00 29.08.2026. Агент это не делает.

## Coverage vs ТЗ

| ТЗ | Task |
|---|---|
| Ссылка на репозиторий | 3–5 |
| README как запустить | уже есть; 4 дополняет URL |
| Workflow приложен | уже есть; в коммите Task 2 |
| Секреты | Task 1 |
| PDF | не требуется (кодовый результат) |

## Не в этом плане

Worktrees, две модели на инъекции, песочница, оптимизатор — плюсы, отдельные планы после сдачи git.
