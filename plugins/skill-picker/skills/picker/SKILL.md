---
name: picker
description: 打开技能选择器窗口。Use only when the user explicitly requests the Skill Picker or wants to browse installed skills in a graphical window on Windows.
---

Launch the bundled picker.py two directories above this SKILL.md using PowerShell. Set $skillDir to the absolute directory containing this SKILL.md, then run:

```powershell
$script = (Resolve-Path -LiteralPath (Join-Path $skillDir '..\..\picker.py')).Path
$pythonw = python -c "import tkinter,yaml,sys,pathlib; print(pathlib.Path(sys.executable).with_name('pythonw.exe'))"
if ($LASTEXITCODE -eq 0) { Start-Process -FilePath $pythonw -ArgumentList ('"' + $script + '"') -WindowStyle Hidden }
```

The user interacts with the window directly. Explain that double-click copies the invocation for pasting into Codex. Do not paste or send it automatically. If startup fails, report the missing prerequisite (Python 3.12+ with Tk and PyYAML) or actual error.
