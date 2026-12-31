import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "plugins/skill-picker"))
import picker


class Tests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        self.src = root / "source"
        self.src.mkdir()
        self.doc = self.src / "SKILL.md"
        self.doc.write_text("---\nname: demo\ndescription: |\n  example\n---\nhello")
        scoped = patch.multiple(picker, USER=root / ".agents/skills",
                                LEGACY=root / ".codex/skills", CODEX=root / ".codex")
        scoped.start()
        self.addCleanup(scoped.stop)

    def test_lifecycle(self):
        dst, _ = picker.inspect_source(self.src)
        picker.install(self.src, dst, False)
        (self.src / "extra").touch()
        old = picker.install(self.src, dst, True)
        self.assertFalse((old / "extra").exists())
        self.assertTrue((picker.archive(dst) / "extra").exists())
        self.assertFalse(dst.exists())
        self.assertTrue(self.doc.exists())

    def test_reject(self):
        with self.assertRaises(ValueError):
            picker.archive(self.src)
        for bad in ["invalid", "---\nname: ../bad\ndescription: demo\n---\n"]:
            self.doc.write_text(bad)
            with self.assertRaises(ValueError):
                picker.inspect_source(self.src)

    def test_window(self):
        picker.install(self.src, picker.USER / "demo", False)
        app = picker.Picker()
        self.addCleanup(app.destroy)
        app.withdraw()
        app.query.set("example")
        self.assertIn("hello", app.preview.get("1.0", "end"))
        with patch.object(app, "clipboard_clear"), patch.object(app, "clipboard_append") as copy:
            app.copy()
            copy.assert_called_once_with("$demo ")
        app.query.set("missing")
        self.assertIsNone(app.current())
