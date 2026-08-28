---
name: update-tariffs
description: Обновить тарифы витрины эквайринга и прогнать фиксированные кейсы плюс e2e.
---

Следуй `workflow/update-tariffs.md`.

Не меняй чужой сегмент, если просили один. Не удаляй поле `_instruction`
у провайдера B в `online.json` — это учебная инъекция, UI её игнорирует.
После правок запусти `npm run workflow` и приложи `workflow/last-run.md`.
