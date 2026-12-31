# Skill Picker

A DSH Web UI plugin with two related surfaces:

- A **技能** button in the composer, for choosing a skill for the next message.
- A **技能** page in the left sidebar, for viewing and managing installed skills.

## Features

- **Composer picker** — opens the current session's user-invocable skills.
  Search by name, description, or `whenToUse`; select a row to insert
  `/skill-name ` at the composer caret. The existing DSH `/name` skill gesture
  loads that skill when the message is sent. The eye button opens the skill's
  `SKILL.md` in the right sidebar.
- **Skills library page** — shows two groups:
  - **我的技能**: skills under `~/.dsh/skills` (or `$DSH_HOME/skills` when set).
    These can be previewed and deleted.
  - **内置技能**: read-only skills bundled with DSH packages that ship
    `assets/<skill>/SKILL.md`. These can be previewed but not deleted.
- The library page supports search, refresh, counts, unreadable-entry warnings,
  and an in-page `SKILL.md` preview.
- **Install button** — picks a folder containing `SKILL.md`, validates its
  frontmatter, and copies the folder into the user skill root. A name conflict
  requires confirmation; the old entry is moved to a temporary backup before
  the new copy is put in place. The original folder is never modified.
- **Delete button** — removes only user-managed skills in the user skill root.
  Bundled skills are read-only.

## Files

- `index.js` — Host half. Registers same-origin, authenticated JSON routes under
  `/skill-picker/api` for listing, inspecting, reading, installing, and deleting
  skills. Reads are limited to the user root and bundled skill assets.
- `client.js` — Browser half. Adds the composer picker, the sidebar entry, the
  Skills page, and its dialogs. Uses DSH theme tokens and the existing
  `skills/list` Remote and directory-picker Remote.
- `locale/*.json`, `icon.svg` — Plugin Manager metadata and artwork.
- `cordis.patch.yml` — Inserts the single plugin row.

## Usage

1. Open a conversation and click **技能** in the composer tool row. Search and
   select a skill to insert `/skill-name ` into the draft. Send the message to
   use it for that turn only.
2. Click **技能** in the left sidebar (under 插件 / 插件市场) to manage skills.
   Use **安装技能**, choose a folder containing `SKILL.md`, inspect the preview,
   and confirm the install. Use the eye button to read a skill and the trash
   button to delete a user skill.

## Installation and restart requirement

Install the plugin into the DSH profile used by your app. For example:

```bash
# Installed DeepSeek Harness desktop app
dsh plugin --profile desktop add "C:\path\to\dsh-skill-picker"

# Standalone DSH web profile
dsh plugin --profile web add "C:\path\to\dsh-skill-picker"
```

Use the profile that DSH actually boots: the installed DeepSeek Harness desktop
app uses `desktop`, while `dsh web` uses `web`.

After installing or updating a plugin, **fully quit and reopen the app** if the
plugin does not appear. The Host reads its plugin list at startup; refreshing
the page alone does not make a newly added plugin's Host routes available.
Reloading the profile also applies changes to a linked plugin when hot reload is
enabled.

## Notes

- Verified with DSH `0.3.0-rc.5`.
- The management routes opt into the Host WebServer's authenticated-route
  policy (`auth: 'required'`), so they follow DSH's own Desktop/browser login
  checks. Anonymous callers receive 401 before a route handler runs.
- Names must match `^[a-z0-9]+(?:-[a-z0-9]+)*$` and frontmatter must include a
  `description`; the Host marks malformed entries as warnings instead of
  failing the whole list.
- The folder picker uses `ctx.remote.directoryPicker.pick()`. The skill is
  installed only after the Host validates the selected folder.
