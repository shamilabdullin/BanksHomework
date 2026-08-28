#!/usr/bin/env python3
"""Ask before git commit / git push so homework is not published in one shot."""
import json
import re
import sys

raw = sys.stdin.read()
try:
    data = json.loads(raw) if raw.strip() else {}
except json.JSONDecodeError:
    data = {}

command = data.get("command") or data.get("command_line") or ""
if isinstance(command, dict):
    command = command.get("command") or ""

if re.search(r"\bgit\s+(commit|push|commit-tree)\b", command):
    print(
        json.dumps(
            {
                "permission": "ask",
                "user_message": "Git commit или push. Подтвердите, что этот шаг согласован (один шаг, не вся сдача).",
                "agent_message": "Хук gate-git-publish: commit/push только после явного согласия.",
            },
            ensure_ascii=False,
        )
    )
else:
    print(json.dumps({"permission": "allow"}))
