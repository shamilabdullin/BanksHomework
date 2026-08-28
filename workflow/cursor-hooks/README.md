# Хуки Cursor для последовательной сдачи

Плагин Superpowers в этой сессии скиллы сам не вшил. Эти скрипты — тот же смысл:
не проскочить план и не сделать commit/push одним промптом.

## Что делают

| Событие | Скрипт | Поведение |
|---|---|---|
| `sessionStart` | `session-start.sh` | В контекст агента: план → согласование → один шаг |
| `beforeShellExecution` | `gate-git-publish.sh` | На `git commit` / `git push` — спросить Шамиля |

Нужен `python3` в PATH.

## Как включить

Cursor читает **`.cursor/hooks.json` в корне открытого проекта**. Запись в скрытый `.cursor/hooks/` из агента в этой сессии была запрещена — файлы лежат здесь.

1. Скопировать `hooks.json` из этой папки в `.cursor/hooks.json` корня `acquiring-vitrine`.
2. Если открыта папка раздатки (родитель) — ещё один `.cursor/hooks.json` там, с путями `acquiring-vitrine/workflow/cursor-hooks/…`.
3. `chmod +x` оба `.sh`.
4. Перезапустить сессию Cursor, чтобы сработал `sessionStart`.

Пока файлы не скопированы в `.cursor/hooks.json`, действует скилл `sequential-work` и правило `hw2-process.mdc`.
