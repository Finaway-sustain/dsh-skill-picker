"""Windows companion window for the Codex skill-picker plugin."""
import os
import re
import shutil
import tempfile
import tkinter as tk
from pathlib import Path
from tkinter import filedialog, messagebox, ttk

import yaml

CODEX = Path(os.environ.get("CODEX_HOME") or Path.home() / ".codex")
USER = Path.home() / ".agents/skills"
LEGACY = CODEX / "skills"


def linked(path):
    return path.is_symlink() or path.is_junction()


def read_skill(folder):
    doc = (folder / "SKILL.md").read_text(encoding="utf-8-sig")
    parts = re.split(r"(?m)^---[ \t]*$", doc, maxsplit=2)
    if len(parts) != 3 or parts[0].strip():
        raise ValueError("缺少 YAML 元数据")
    meta = yaml.safe_load(parts[1])
    if not isinstance(meta, dict) or not all(
        isinstance(meta.get(k), str) and meta[k].strip() for k in ("name", "description")
    ):
        raise ValueError("需要 name 和 description")
    return meta["name"].strip(), meta["description"].strip(), doc


def sources():
    yield USER, "个人", ""
    yield LEGACY, "个人", ""
    yield LEGACY / ".system", "系统", ""
    for plugin in (CODEX / "plugins/cache").glob("*/*"):
        versions = [p for p in plugin.glob("*/skills") if p.is_dir()]
        if versions:
            latest = max(versions, key=lambda p: p.parent.stat().st_mtime)
            yield latest, "插件缓存", plugin.name + ":"


def catalog():
    for root, group, prefix in sources():
        for md in root.glob("**/SKILL.md"):
            if any(p.startswith(".") for p in md.relative_to(root).parts):
                continue
            try:
                name, desc, _ = read_skill(md.parent)
                yield group, prefix + name, desc, md.parent
            except (OSError, ValueError, yaml.YAMLError, RecursionError) as err:
                yield "异常", md.parent.name, str(err), md.parent


def check_target(path):
    if (path.parent not in (USER, LEGACY) or path.name.startswith(".")
            or linked(path.parent) or linked(path)
            or not (path / "SKILL.md").is_file()):
        raise ValueError("仅支持管理个人技能目录下的普通技能文件夹")


def archive(path):
    check_target(path)
    backup = path.parent.parent / "skill-picker-backups"
    backup.mkdir(exist_ok=True)
    if linked(backup):
        raise ValueError("备份目录不能是链接")
    dest = Path(tempfile.mkdtemp(dir=backup)) / path.name
    path.rename(dest)
    return dest


def inspect_source(src):
    if linked(src) or any(linked(p) for p in src.rglob("*")):
        raise ValueError("不支持含链接的技能包")
    name, desc, _ = read_skill(src)
    if (not re.fullmatch("[a-z0-9]+(-[a-z0-9]+)*", name)
            or len(name) > 64 or re.fullmatch(r"con|prn|aux|nul|com[1-9]|lpt[1-9]", name)):
        raise ValueError("名称须为小写英文、数字和短横线，最多 64 字符")
    if src.resolve() in USER.resolve().parents or src.resolve() == USER.resolve():
        raise ValueError("请选择单个技能文件夹")
    dst = USER / name
    if linked(USER) or linked(dst) or dst.resolve() in src.resolve().parents or dst.resolve() == src.resolve():
        raise ValueError("目标为链接或与源目录重叠")
    if dst.exists():
        check_target(dst)
    return dst, desc


def install(src, dst, replace):
    if inspect_source(src)[0] != dst or dst.exists() != replace:
        raise ValueError("安装目标已变化，请重试")
    USER.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=USER.parent) as temp:
        stage = Path(temp) / "copy"
        shutil.copytree(src, stage, symlinks=True)
        if inspect_source(stage)[0] != dst:
            raise ValueError("复制期间名称发生变化")
        old = archive(dst) if replace else None
        try:
            stage.rename(dst)
        except OSError:
            if old:
                old.rename(dst)
            raise
        return old


class Picker(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("技能选择器  ·  Codex")
        self.geometry("990x630")
        self.minsize(760, 460)
        self.option_add("*Font", ("Microsoft YaHei UI", 10))
        style = ttk.Style()
        style.theme_use("clam")
        style.configure("Treeview", rowheight=32, font=("Segoe UI", 10))
        style.map("Treeview", background=[("selected", "#146458")])
        top = ttk.Frame(self, padding=14)
        top.pack(fill="x")
        ttk.Label(top, text="搜索技能").pack(side="left")
        self.query = tk.StringVar()
        entry = ttk.Entry(top, textvariable=self.query)
        entry.pack(side="left", fill="x", expand=True, padx=12)
        entry.focus_set()
        self.bind("<Control-f>", lambda _: entry.focus_set())
        for title, fn in [("刷新", self.refresh), ("安装技能…", self.add)]:
            ttk.Button(top, text=title, command=fn).pack(side="left", padx=3)
        pane = ttk.Panedwindow(self, orient="horizontal")
        pane.pack(fill="both", expand=True, padx=14)
        left = ttk.Frame(pane)
        pane.add(left, weight=2)
        self.tree = ttk.Treeview(left, columns=("group", "name"), show="headings",
                                 selectmode="browse")
        for key, title, width in [("group", "来源", 88), ("name", "技能名称", 290)]:
            self.tree.heading(key, text=title)
            self.tree.column(key, width=width, stretch=key == "name")
        self.preview = tk.Text(pane, wrap="word", padx=16, pady=12, relief="flat",
                               width=50, font=("Microsoft YaHei UI", 10))
        pane.add(self.preview, weight=3)
        bar = ttk.Scrollbar(left, command=self.tree.yview)
        bar.pack(side="right", fill="y")
        self.tree.configure(yscrollcommand=bar.set)
        self.tree.pack(fill="both", expand=True)
        bottom = ttk.Frame(self, padding=14)
        bottom.pack(fill="x")
        self.info = ttk.Label(bottom)
        self.info.pack(side="left")
        self.remove = ttk.Button(bottom, text="移除并备份", command=self.delete)
        self.remove.pack(side="right")
        self.copy_btn = ttk.Button(bottom, text="复制调用词", command=self.copy)
        self.copy_btn.pack(side="right", padx=8)
        self.tree.bind("<<TreeviewSelect>>", self.show)
        self.tree.bind("<Double-1>", lambda e: self.copy() if self.tree.identify_row(e.y) else None)
        self.bind("<Return>", lambda _: self.copy())
        self.query.trace_add("write", self.filter)
        self.refresh()
        self.deiconify()
        self.lift()

    def refresh(self):
        self.rows = list(catalog())
        self.filter()

    def filter(self, *_):
        self.tree.delete(*self.tree.get_children())
        for i, (group, name, desc, _) in enumerate(self.rows):
            if self.query.get().casefold() in f"{group} {name} {desc}".casefold():
                self.tree.insert("", "end", iid=str(i), values=(group, name))
        items = self.tree.get_children()
        self.info.configure(text=f"{len(items)} / {len(self.rows)} 项    双击复制，回到 Codex 按 Ctrl+V")
        if items:
            self.tree.selection_set(items[0])
        self.show()

    def current(self):
        ids = self.tree.selection()
        return self.rows[int(ids[0])] if ids else None

    def show(self, *_):
        row = self.current()
        self.remove.configure(state="disabled")
        self.copy_btn.configure(state="disabled")
        text = "没有匹配的技能"
        if row:
            group, name, desc, path = row
            try:
                text = str(path) + "\n\n" + (path / "SKILL.md").read_text(encoding="utf-8-sig")
                if group != "异常":
                    self.copy_btn.configure(state="normal")
                else:
                    text = desc + "\n\n" + text
                check_target(path)
                self.remove.configure(state="normal")
            except (OSError, UnicodeError) as err:
                text = str(err)
            except ValueError:
                pass
        self.preview.configure(state="normal")
        self.preview.delete("1.0", "end")
        self.preview.insert("end", text)
        self.preview.configure(state="disabled")

    def copy(self):
        if self.current() and not self.copy_btn.instate(["disabled"]):
            token = "$" + self.current()[1]
            self.clipboard_clear()
            self.clipboard_append(token + " ")
            self.info.configure(text="已复制 " + token + "    回到 Codex 按 Ctrl+V")

    def delete(self):
        path = self.current()[3]
        if messagebox.askyesno("移除技能", f"将整个目录移至备份？\n{path}"):
            dest = archive(path)
            self.refresh()
            messagebox.showinfo("已移除", f"备份位置\n{dest}")

    def add(self):
        folder = filedialog.askdirectory(title="选择可信的 SKILL.md 所在文件夹")
        if folder:
            src = Path(folder)
            dst, desc = inspect_source(src)
            replace = dst.exists()
            action = "备份并替换" if replace else "安装至"
            if messagebox.askyesno("确认安装", f"{action}\n{dst}\n\n{desc[:500]}\n\n仅安装可信来源。"):
                old = install(src, dst, replace)
                self.query.set(dst.name)
                self.refresh()
                messagebox.showinfo("已安装", str(dst) + (f"\n备份位置\n{old}" if old else ""))

    def report_callback_exception(self, kind, err, tb):
        messagebox.showerror("操作失败", str(err))


if __name__ == "__main__":
    Picker().mainloop()
