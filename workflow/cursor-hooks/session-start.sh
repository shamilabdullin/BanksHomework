#!/usr/bin/env python3
"""Inject sequential-work rules at session start (Cursor additional_context)."""
import json

context = """
<SEQUENTIAL_WORK>
ДЗ №2, проект acquiring-vitrine.
Плагин Superpowers на диске есть, в Cursor скиллы сами не подхватились — процесс держит этот хук и скилл sequential-work.
Правила: стадию планирования не пропускать; советоваться; один согласованный шаг за ход; строго по ТЗ; не коммитить и не пушить без явной просьбы.
Следующий обязательный разрыв ТЗ: git-репозиторий со ссылкой (не папка раздатки с видео).
Сначала план шага, потом действие.
</SEQUENTIAL_WORK>
""".strip()

print(json.dumps({"additional_context": context}, ensure_ascii=False))
