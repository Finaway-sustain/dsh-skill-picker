window.__ModuleLoader__.load({
  id: '@local/skill-picker',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } = React;

    const NS = 'skill-picker';

    /** Client dictionary: key set is the same in both locales. */
    const zh = {
      'trigger.label': '技能',
      'trigger.title': '查看当前会话已安装且可用的技能，并为下一条消息选择技能',
      'trigger.aria': '打开已安装的技能',
      'trigger.ariaCount': '打开已安装的技能，{count} 个可用',
      'panel.aria': '已安装的技能',
      'panel.title': '已安装技能',
      'panel.count': '{count} 个可用',
      'panel.footer': '选择后会向输入框插入 /技能名，发送这条消息时生效。',
      'search.placeholder': '搜索名称或说明',
      'search.aria': '搜索技能',
      'search.clear': '清除搜索',
      'action.refresh': '刷新技能列表',
      'action.close': '关闭技能列表',
      'status.loading': '正在读取技能…',
      'status.empty': '当前会话没有可选的技能。',
      'status.noResults': '没有匹配的技能。',
      'status.readError': '技能列表加载失败：{message}',
      'status.refreshError': '刷新失败：{message}',
      'status.retry': '重试',
      'row.use': '使用 /{name}',
      'row.whenToUse': '何时使用',
      'row.inspect': '查看 SKILL.md',
      'row.inspectAria': '查看 /{name} 的 SKILL.md',
      'badge.userOnly': '仅用户',
      'nav.label': '技能',
      'studio.kicker': '技能库',
      'studio.title': '技能',
      'studio.subtitle': '检查已安装的技能，为下一条消息选择技能，并管理你的本地技能库。',
      'studio.mySection': '我的技能',
      'studio.bundledSection': '内置技能',
      'studio.myMeta': '保存在 {path}',
      'studio.bundledMeta': '随 DSH 安装，只读',
      'studio.count': '{count} 个',
      'studio.install': '安装技能',
      'studio.refresh': '刷新',
      'studio.refreshing': '正在刷新…',
      'studio.searchPlaceholder': '搜索技能名称或说明',
      'studio.searchAria': '搜索已安装的技能',
      'studio.searchClear': '清除搜索',
      'studio.emptyTitle': '还没有安装自己的技能',
      'studio.emptyBody': '选择一个包含 SKILL.md 的技能文件夹，它会复制到你的用户技能目录。',
      'studio.emptyAction': '选择技能文件夹',
      'studio.emptyBundled': '没有可显示的内置技能。',
      'studio.noResultsTitle': '没有匹配的技能',
      'studio.noResultsBody': '试试其他名称或关键词。',
      'studio.noResultsAction': '清除搜索',
      'studio.loading': '正在读取技能库…',
      'studio.loadError': '技能库加载失败：{message}',
      'studio.refreshError': '刷新失败：{message}',
      'studio.retry': '重试',
      'studio.userSkill': '我的',
      'studio.bundledSkill': '内置',
      'studio.userOnly': '仅用户',
      'studio.open': '查看 SKILL.md',
      'studio.remove': '删除技能',
      'studio.removeAria': '删除 /{name}',
      'studio.installed': '已安装 /{name}',
      'studio.replaced': '已替换 /{name}',
      'studio.removed': '已删除 /{name}',
      'studio.warnings': '{count} 个条目无法读取',
      'studio.warningItem': '{entry}：{message}',
      'studio.installTitle': '安装技能',
      'studio.installDesc': '选择一个包含 SKILL.md 的文件夹。技能会复制到你的用户技能目录，不会修改原文件夹。',
      'studio.pickFolder': '选择技能文件夹',
      'studio.changeFolder': '更换文件夹',
      'studio.folderHint': '请选择一个技能文件夹',
      'studio.inspectError': '无法检查这个文件夹：{message}',
      'studio.conflictTitle': '已存在同名技能',
      'studio.conflictBody': '继续会替换“{name}”。原版本会被移到备份位置，成功安装后删除。',
      'studio.installAction': '安装',
      'studio.replaceAction': '替换并安装',
      'studio.installing': '正在安装…',
      'studio.inspecting': '正在检查…',
      'studio.cancel': '取消',
      'studio.close': '关闭',
      'studio.pickerUnavailable': '当前环境不支持选择文件夹，请直接把技能复制到 {path}。',
      'studio.pickerError': '选择文件夹失败：{message}',
      'studio.installError': '安装失败：{message}',
      'studio.removeTitle': '删除技能',
      'studio.removeDesc': '将删除“/{name}”。此操作会从 {path} 移除这个技能，且无法撤销。',
      'studio.removeAction': '删除',
      'studio.removing': '正在删除…',
      'studio.removeError': '删除失败：{message}',
      'studio.target': '安装位置',
      'studio.readOnly': '只读',
      'studio.noDescription': '没有说明。',
      'studio.previewLoading': '正在读取 SKILL.md…',
      'studio.previewEmpty': '这个 SKILL.md 没有正文。',
      'studio.previewError': '读取 SKILL.md 失败：{message}',
    };

    const en = {
      'trigger.label': 'Skills',
      'trigger.title': 'Browse this session’s installed, available skills and add one to the next message',
      'trigger.aria': 'Open installed skills',
      'trigger.ariaCount': 'Open installed skills, {count} available',
      'panel.aria': 'Installed skills',
      'panel.title': 'Installed skills',
      'panel.count': '{count} available',
      'panel.footer': 'Adds /skill-name to the composer; it applies when you send this message.',
      'search.placeholder': 'Search names or descriptions',
      'search.aria': 'Search skills',
      'search.clear': 'Clear search',
      'action.refresh': 'Refresh skill list',
      'action.close': 'Close skill list',
      'status.loading': 'Loading skills…',
      'status.empty': 'No skills are available in this session.',
      'status.noResults': 'No skills match this search.',
      'status.readError': 'Couldn’t load skills: {message}',
      'status.refreshError': 'Refresh failed: {message}',
      'status.retry': 'Retry',
      'row.use': 'Use /{name}',
      'row.whenToUse': 'When to use',
      'row.inspect': 'Open SKILL.md',
      'row.inspectAria': 'Open /{name} SKILL.md',
      'badge.userOnly': 'user-only',
      'nav.label': 'Skills',
      'studio.kicker': 'Skill library',
      'studio.title': 'Skills',
      'studio.subtitle': 'Inspect installed skills, pick one for your next message, and manage your local skill library.',
      'studio.mySection': 'My skills',
      'studio.bundledSection': 'Bundled skills',
      'studio.myMeta': 'Stored in {path}',
      'studio.bundledMeta': 'Installed with DSH; read-only',
      'studio.count': '{count}',
      'studio.install': 'Install skill',
      'studio.refresh': 'Refresh',
      'studio.refreshing': 'Refreshing…',
      'studio.searchPlaceholder': 'Search skill names or descriptions',
      'studio.searchAria': 'Search installed skills',
      'studio.searchClear': 'Clear search',
      'studio.emptyTitle': 'No skills of your own yet',
      'studio.emptyBody': 'Choose a skill folder containing SKILL.md. It will be copied into your user skill directory.',
      'studio.emptyAction': 'Choose skill folder',
      'studio.emptyBundled': 'No bundled skills to show.',
      'studio.noResultsTitle': 'No matching skills',
      'studio.noResultsBody': 'Try a different name or keyword.',
      'studio.noResultsAction': 'Clear search',
      'studio.loading': 'Loading skill library…',
      'studio.loadError': 'Couldn’t load the skill library: {message}',
      'studio.refreshError': 'Refresh failed: {message}',
      'studio.retry': 'Retry',
      'studio.userSkill': 'Mine',
      'studio.bundledSkill': 'Bundled',
      'studio.userOnly': 'user-only',
      'studio.open': 'Open SKILL.md',
      'studio.remove': 'Delete skill',
      'studio.removeAria': 'Delete /{name}',
      'studio.installed': 'Installed /{name}',
      'studio.replaced': 'Replaced /{name}',
      'studio.removed': 'Deleted /{name}',
      'studio.warnings': '{count} entries couldn’t be read',
      'studio.warningItem': '{entry}: {message}',
      'studio.installTitle': 'Install skill',
      'studio.installDesc': 'Choose a folder containing SKILL.md. The skill is copied into your user skill directory and your source folder is left untouched.',
      'studio.pickFolder': 'Choose skill folder',
      'studio.changeFolder': 'Change folder',
      'studio.folderHint': 'Choose a skill folder',
      'studio.inspectError': 'Couldn’t inspect this folder: {message}',
      'studio.conflictTitle': 'A skill with this name already exists',
      'studio.conflictBody': 'Continuing replaces “{name}”. The old version is moved aside and removed after a successful install.',
      'studio.installAction': 'Install',
      'studio.replaceAction': 'Replace and install',
      'studio.installing': 'Installing…',
      'studio.inspecting': 'Inspecting…',
      'studio.cancel': 'Cancel',
      'studio.close': 'Close',
      'studio.pickerUnavailable': 'This environment can’t open a folder picker. Copy the skill to {path} instead.',
      'studio.pickerError': 'Couldn’t choose a folder: {message}',
      'studio.installError': 'Install failed: {message}',
      'studio.removeTitle': 'Delete skill',
      'studio.removeDesc': 'Delete “/{name}”. This removes the skill from {path} and can’t be undone.',
      'studio.removeAction': 'Delete',
      'studio.removing': 'Deleting…',
      'studio.removeError': 'Delete failed: {message}',
      'studio.target': 'Installs to',
      'studio.readOnly': 'read-only',
      'studio.noDescription': 'No description.',
      'studio.previewLoading': 'Loading SKILL.md…',
      'studio.previewEmpty': 'This SKILL.md has no instructions.',
      'studio.previewError': 'Couldn’t read SKILL.md: {message}',
    };

    const CSS = `
.dsh-skp-root{display:inline-flex;align-items:center;min-width:0}
.dsh-skp-trigger{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-tertiary);height:24px;padding:0 6px;border-radius:var(--dsw-radius-md);display:inline-flex;align-items:center;gap:5px;font:inherit;font-size:12px;line-height:20px;cursor:pointer;white-space:nowrap;transition:background-color .12s ease,color .12s ease}
.dsh-skp-trigger:hover,.dsh-skp-trigger.is-open{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}
.dsh-skp-triggerLabel{font-weight:400}
.dsh-skp-triggerCount{min-width:16px;text-align:center;color:var(--dsw-alias-label-tertiary);background:var(--dsw-alias-interactive-bg-hover);border-radius:999px;padding:0 4px;font-size:10px;line-height:14px}
.dsh-skp-panel{position:absolute;left:0;right:0;bottom:calc(100% + 4px);z-index:101;box-sizing:border-box;isolation:isolate;display:flex;flex-direction:column;max-height:min(380px,56vh);color:var(--dsw-alias-label-primary);border-radius:var(--dsw-radius-lg);box-shadow:var(--dsw-elevation-prominent);overflow:hidden}
.dsh-skp-material{position:absolute;inset:0;z-index:-1;border-radius:inherit;background:var(--dsw-menu-surface-fill,var(--dsw-specific-menu));backdrop-filter:var(--dsw-menu-backdrop-filter,none);pointer-events:none}
.dsh-skp-head{display:flex;align-items:center;gap:6px;padding:9px 8px 7px 12px;flex:none}
.dsh-skp-headLead{display:flex;align-items:center;gap:6px;min-width:0;flex:1;color:var(--dsw-alias-label-secondary)}
.dsh-skp-headTitle{color:var(--dsw-alias-label-primary);font-size:13px;font-weight:500;line-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsh-skp-headCount{flex:none;color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:14px;white-space:nowrap}
.dsh-skp-iconBtn{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-tertiary);width:24px;height:24px;padding:0;display:inline-grid;place-items:center;flex:none;border-radius:var(--dsw-radius-md);cursor:pointer;transition:background-color .12s ease,color .12s ease}
.dsh-skp-iconBtn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}
.dsh-skp-iconBtn:disabled{cursor:default;opacity:.7}
.dsh-skp-searchWrap{display:flex;align-items:center;gap:6px;flex:none;margin:0 10px 4px;padding:0 8px;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-tertiary)}
.dsh-skp-search{flex:1;min-width:0;appearance:none;border:0;outline:none;background:transparent;color:var(--dsw-alias-label-primary);padding:5px 0;font:inherit;font-size:12px;line-height:20px}
.dsh-skp-search::placeholder{color:var(--dsw-alias-label-tertiary)}
.dsh-skp-searchClear{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-tertiary);width:20px;height:20px;padding:0;display:inline-grid;place-items:center;flex:none;border-radius:var(--dsw-radius-sm);cursor:pointer}
.dsh-skp-searchClear:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}
.dsh-skp-list{min-height:0;flex:1;overflow-y:auto;padding:2px 6px 6px;margin:0;list-style:none;scrollbar-width:thin;scrollbar-color:var(--dsw-alias-scrollbar-bg-l2) transparent}
.dsh-skp-row{display:flex;align-items:stretch;border-radius:var(--dsw-radius-md);min-width:0}
.dsh-skp-row:hover,.dsh-skp-row.is-active{background:var(--dsw-alias-interactive-bg-hover)}
.dsh-skp-rowMain{appearance:none;border:0;background:transparent;flex:1;min-width:0;display:flex;align-items:flex-start;gap:8px;text-align:left;color:inherit;font:inherit;padding:7px 4px 7px 8px;cursor:pointer}
.dsh-skp-rowIcon{flex:none;display:inline-flex;margin-top:1px;color:var(--dsw-alias-label-tertiary)}
.dsh-skp-row.is-active .dsh-skp-rowIcon{color:var(--dsw-alias-label-primary)}
.dsh-skp-rowText{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1}
.dsh-skp-rowTop{display:flex;align-items:center;gap:6px;min-width:0}
.dsh-skp-rowName{min-width:0;color:var(--dsw-alias-label-primary);font-size:12px;font-weight:500;line-height:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsh-skp-badge{flex:none;color:var(--dsw-alias-label-tertiary);border:.5px solid var(--dsw-alias-border-l1);border-radius:999px;padding:0 5px;font-size:9px;line-height:14px;white-space:nowrap}
.dsh-skp-rowDesc{color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.dsh-skp-rowInspect{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-tertiary);width:28px;flex:none;margin:2px 2px 2px 0;padding:0;display:grid;place-items:center;border-radius:var(--dsw-radius-sm);cursor:pointer;opacity:.55;transition:opacity .12s ease,background-color .12s ease,color .12s ease}
.dsh-skp-row:hover .dsh-skp-rowInspect,.dsh-skp-row.is-active .dsh-skp-rowInspect{opacity:1}
.dsh-skp-rowInspect:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}
.dsh-skp-status{display:flex;flex-direction:column;align-items:center;gap:8px;padding:18px 16px;text-align:center;color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}
.dsh-skp-statusError{color:var(--dsw-alias-state-error-primary)}
.dsh-skp-statusText{max-width:100%;overflow-wrap:anywhere}
.dsh-skp-retry{appearance:none;border:.5px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-secondary);padding:3px 10px;font:inherit;font-size:12px;line-height:18px;cursor:pointer}
.dsh-skp-retry:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dsh-skp-errorBanner{margin:0 10px 4px;padding:5px 8px;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary);font-size:11px;line-height:16px;overflow-wrap:anywhere;flex:none}
.dsh-skp-foot{flex:none;border-top:.5px solid var(--dsw-alias-border-l2);padding:7px 12px;color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:16px}
.dsh-skp-spinner{display:inline-block;width:13px;height:13px;border-radius:50%;border:1.5px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-label-secondary);animation:dsh-skp-spin .8s linear infinite}
.dsh-skp-trigger:focus-visible,.dsh-skp-iconBtn:focus-visible,.dsh-skp-searchClear:focus-visible,.dsh-skp-rowMain:focus-visible,.dsh-skp-rowInspect:focus-visible,.dsh-skp-retry:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:-2px}
@keyframes dsh-skp-spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.dsh-skp-spinner{animation:none}.dsh-skp-trigger,.dsh-skp-iconBtn,.dsh-skp-rowInspect{transition:none}}
.dsh-skp-page{width:100%;min-width:0;height:100%;min-height:0;display:flex;overflow:hidden;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:14px;line-height:1.55}
.dsh-skp-pageScroll{flex:1;min-height:0;overflow:auto;scrollbar-gutter:stable;--dsh-scrollbar-width:9px;--dsh-scrollbar-thumb-border:2px}
.dsh-skp-pageInner{max-width:960px;margin:0 auto;padding:0 clamp(24px,4vw,48px) 56px}
.dsh-skp-pageHeader{display:flex;align-items:flex-start;justify-content:space-between;gap:24px;padding-top:calc(30px + var(--dsh-frame-top-clearance,0px));margin-bottom:24px}
.dsh-skp-pageHeader h1{margin:6px 0 8px;font-size:22px;line-height:30px;font-weight:600;letter-spacing:-.01em}
.dsh-skp-kicker{display:inline-flex;align-items:center;gap:6px;color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:16px;letter-spacing:.04em}
.dsh-skp-pageSubtitle{max-width:620px;margin:0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px}
.dsh-skp-pageActions{flex:none;display:flex;align-items:center;gap:8px}
.dsh-skp-btn{appearance:none;box-sizing:border-box;border:0;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:36px;padding:0 14px;border-radius:var(--dsw-radius-md);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:20px;white-space:nowrap;cursor:pointer;transition:background-color .12s ease,border-color .12s ease,color .12s ease}
.dsh-skp-btn:disabled{cursor:default;opacity:.45}
.dsh-skp-btnPrimary{background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground)}
.dsh-skp-btnPrimary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}
.dsh-skp-btnSecondary{border:.5px solid var(--dsw-alias-border-l3)}
.dsh-skp-btnSecondary:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}
.dsh-skp-btnDanger{background:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-label-primary-foreground)}
.dsh-skp-btnDanger:hover:not(:disabled){filter:brightness(.92)}
.dsh-skp-btnSm{height:32px;padding:0 12px;font-size:12px;border-radius:var(--dsw-radius-sm)}
.dsh-skp-searchBar{display:flex;align-items:center;gap:8px;max-width:440px;height:38px;box-sizing:border-box;margin-bottom:22px;padding:0 10px;border:.5px solid var(--dsw-alias-border-l3);border-radius:12px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-tertiary);transition:border-color .15s}
.dsh-skp-searchBar:hover{border-color:var(--dsw-alias-border-l2)}
.dsh-skp-searchBar:focus-within{border-color:var(--dsw-alias-state-business-primary)}
.dsh-skp-searchBar input{flex:1;min-width:0;appearance:none;border:0;outline:none;background:transparent;color:var(--dsw-alias-label-primary);padding:0;font:inherit;font-size:13px;line-height:20px}
.dsh-skp-searchBar input::placeholder{color:var(--dsw-alias-label-caption)}
.dsh-skp-searchBar input:focus-visible{outline:none}
.dsh-skp-searchClear{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-tertiary);width:22px;height:22px;padding:0;display:inline-grid;place-items:center;flex:none;border-radius:var(--dsw-radius-sm);cursor:pointer}
.dsh-skp-searchClear:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}
.dsh-skp-section{margin-top:24px}
.dsh-skp-section:first-of-type{margin-top:0}
.dsh-skp-sectionHead{display:flex;align-items:baseline;gap:8px;min-width:0;margin:0 0 10px}
.dsh-skp-sectionTitle{margin:0;font-size:14px;line-height:22px;font-weight:600}
.dsh-skp-sectionCount{flex:none;color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:20px}
.dsh-skp-sectionMeta{flex:1;min-width:0;margin-left:8px;color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:18px;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsh-skp-listCard{border:.5px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);overflow:hidden}
.dsh-skp-skillRow{display:flex;align-items:flex-start;gap:12px;min-width:0;padding:12px 10px 12px 14px;transition:background-color .12s ease}
.dsh-skp-skillRow + .dsh-skp-skillRow{border-top:.5px solid var(--dsw-alias-border-l2)}
.dsh-skp-skillRow:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dsh-skp-skillIcon{flex:none;display:inline-grid;place-items:center;width:34px;height:34px;border-radius:10px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}
.dsh-skp-skillText{flex:1;min-width:0}
.dsh-skp-skillTop{display:flex;align-items:center;gap:6px;min-width:0}
.dsh-skp-skillName{min-width:0;color:var(--dsw-alias-label-primary);font-family:var(--dsw-font-markdown-code-font-family,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace);font-size:13px;font-weight:600;line-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsh-skp-skillDesc{display:-webkit-box;margin-top:2px;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:19px;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.dsh-skp-skillWhen{display:-webkit-box;margin-top:3px;color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:16px;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
.dsh-skp-skillActions{flex:none;display:flex;align-items:center;gap:2px;margin:2px 0 0 2px}
.dsh-skp-actionBtn{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-tertiary);width:28px;height:28px;padding:0;display:inline-grid;place-items:center;border-radius:var(--dsw-radius-sm);cursor:pointer;transition:background-color .12s ease,color .12s ease}
.dsh-skp-actionBtn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dsh-skp-actionBtnDanger:hover{background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary)}
.dsh-skp-emptyCard{display:flex;flex-direction:column;align-items:center;gap:6px;padding:30px 24px;border:.5px dashed var(--dsw-alias-border-l3);border-radius:12px;text-align:center;color:var(--dsw-alias-label-secondary)}
.dsh-skp-emptyIcon{display:inline-grid;place-items:center;width:38px;height:38px;margin-bottom:2px;border-radius:12px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}
.dsh-skp-emptyTitle{margin:0;color:var(--dsw-alias-label-primary);font-size:14px;line-height:22px;font-weight:500}
.dsh-skp-emptyBody{max-width:460px;margin:0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:19px}
.dsh-skp-emptyCard .dsh-skp-btn{margin-top:10px}
.dsh-skp-banner{display:flex;align-items:flex-start;gap:8px;margin-bottom:14px;padding:10px 12px;border-radius:10px;font-size:12px;line-height:18px;overflow-wrap:anywhere}
.dsh-skp-bannerNotice{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}
.dsh-skp-bannerError{background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary)}
.dsh-skp-bannerWarning{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}
.dsh-skp-bannerIcon{flex:none;display:inline-flex;margin-top:2px}
.dsh-skp-bannerText{flex:1;min-width:0}
.dsh-skp-warnings{margin:-4px 0 14px;border-radius:10px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
.dsh-skp-warnings summary{padding:9px 12px;cursor:pointer;user-select:none}
.dsh-skp-warningList{display:flex;flex-direction:column;gap:4px;margin:0;padding:0 12px 10px 30px;list-style:none;overflow-wrap:anywhere}
.dsh-skp-modalLayer{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:24px}
.dsh-skp-modalMask{position:absolute;inset:0;background:var(--dsw-alias-bg-mask-1);backdrop-filter:var(--dsw-mask-blur)}
.dsh-skp-modal{position:relative;z-index:1;box-sizing:border-box;display:flex;flex-direction:column;width:min(460px,100%);max-height:calc(100vh - 48px);border-radius:var(--dsw-radius-panel);background:var(--dsw-alias-bg-layer-2);box-shadow:var(--dsw-elevation-prominent);outline:none;overflow:hidden;animation:dsh-skp-modal-in .16s ease}
.dsh-skp-modalWide{width:min(820px,100%)}
.dsh-skp-skillMd{margin:0;padding:16px;border:.5px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-family:var(--dsw-font-markdown-code-font-family,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace);font-size:12px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere}
.dsh-skp-previewLoading{display:flex;align-items:center;gap:8px;padding:18px 0;color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:20px}
.dsh-skp-modalHeader{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:22px 14px 12px 24px}
.dsh-skp-modalTitle{margin:0;color:var(--dsw-alias-label-primary);font-size:16px;line-height:24px;font-weight:500}
.dsh-skp-modalBody{min-height:0;padding:0 24px 4px;overflow:auto}
.dsh-skp-modalBody > p{margin:0 0 14px;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px}
.dsh-skp-modalFooter{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:20px 24px 24px}
.dsh-skp-folderPick{box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;padding:12px;border:.5px dashed var(--dsw-alias-border-l3);border-radius:10px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;text-align:left;cursor:pointer;transition:background-color .12s ease,border-color .12s ease}
.dsh-skp-folderPick:hover:not(:disabled){border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-interactive-bg-hover)}
.dsh-skp-folderPick:disabled{cursor:default;opacity:.65}
.dsh-skp-folderIcon{flex:none;display:inline-flex;color:var(--dsw-alias-label-tertiary)}
.dsh-skp-folderText{flex:1;min-width:0}
.dsh-skp-folderPath{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;overflow-wrap:anywhere;word-break:break-all}
.dsh-skp-folderHint{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}
.dsh-skp-folderAction{flex:none;color:var(--dsw-alias-state-business-primary);font-size:12px;line-height:18px}
.dsh-skp-preview{display:flex;align-items:flex-start;gap:10px;margin:14px 0;padding:12px;border:.5px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}
.dsh-skp-previewText{flex:1;min-width:0}
.dsh-skp-previewTop{display:flex;align-items:center;gap:6px;min-width:0}
.dsh-skp-previewName{min-width:0;color:var(--dsw-alias-label-primary);font-family:var(--dsw-font-markdown-code-font-family,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace);font-size:13px;font-weight:600;line-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsh-skp-previewDesc{margin:3px 0 0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;overflow-wrap:anywhere}
.dsh-skp-previewMeta{margin:6px 0 0;color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:16px;overflow-wrap:anywhere}
.dsh-skp-previewMeta code{font-family:var(--dsw-font-markdown-code-font-family,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace);font-size:11px}
.dsh-skp-conflict{display:flex;align-items:flex-start;gap:8px;margin:14px 0;padding:10px 12px;border-radius:10px;background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:18px}
.dsh-skp-conflictIcon{flex:none;display:inline-flex;margin-top:2px}
.dsh-skp-conflictText{flex:1;min-width:0;overflow-wrap:anywhere}
.dsh-skp-conflictTitle{display:block;font-weight:600}
.dsh-skp-spin{animation:dsh-skp-rotate .8s linear infinite}
@keyframes dsh-skp-rotate{to{transform:rotate(360deg)}}
@keyframes dsh-skp-modal-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
.dsh-skp-btn:focus-visible,.dsh-skp-searchClear:focus-visible,.dsh-skp-actionBtn:focus-visible,.dsh-skp-folderPick:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}
@media (max-width:720px){.dsh-skp-pageHeader{flex-direction:column;gap:16px}.dsh-skp-pageActions{align-self:stretch}.dsh-skp-pageActions .dsh-skp-btn{flex:1}.dsh-skp-sectionHead{flex-wrap:wrap}.dsh-skp-sectionMeta{flex-basis:100%;text-align:left;margin-left:0}.dsh-skp-modalLayer{padding:16px}.dsh-skp-modalBody{padding:0 18px 4px}.dsh-skp-modalHeader{padding:18px 10px 10px 18px}.dsh-skp-modalFooter{padding:16px 18px 20px}}
@media (prefers-reduced-motion:reduce){.dsh-skp-page .dsh-skp-btn,.dsh-skp-page .dsh-skp-skillRow,.dsh-skp-page .dsh-skp-actionBtn,.dsh-skp-page .dsh-skp-folderPick{transition:none}.dsh-skp-modal,.dsh-skp-spin{animation:none}}
`;

    function cx(...values) {
      return values.filter(Boolean).join(' ');
    }

    function createStore(initial) {
      let state = initial;
      const listeners = new Set();
      return {
        getSnapshot: () => state,
        subscribe: (listener) => {
          listeners.add(listener);
          return () => {
            listeners.delete(listener);
          };
        },
        set: (update) => {
          const next = typeof update === 'function' ? update(state) : { ...state, ...update };
          if (next === state) return;
          state = next;
          for (const listener of [...listeners]) listener();
        },
      };
    }

    // The sidebar-right resource protocol used by the shipped skill references.
    const FILE_ADDRESS_PREFIX = 'dsh-resource://file/';

    function encodeSegment(segment) {
      return encodeURIComponent(segment).replace(/%3A/gi, ':');
    }

    function encodePath(path) {
      return path.split('/').map(encodeSegment).join('/');
    }

    function sessionFileAddress(sessionId, path) {
      return `${FILE_ADDRESS_PREFIX}session/${encodeSegment(sessionId)}/${encodePath(path)}`;
    }

    function isWindowsStylePath(value) {
      return /^[A-Za-z]:[/\\]/.test(value) || value.startsWith('\\\\');
    }

    function isAbsoluteWorkspacePath(value) {
      return value.startsWith('/') || isWindowsStylePath(value);
    }

    function fileAddressFor(sessionId, cwd, path) {
      const normalized = path.replace(/\\/g, '/');
      if (!isAbsoluteWorkspacePath(normalized)) return sessionFileAddress(sessionId, normalized);
      const root = cwd === undefined ? '' : cwd.replace(/\\/g, '/').replace(/\/+$/, '');
      if (root !== '' && normalized === root) return sessionFileAddress(sessionId, '');
      if (root !== '' && normalized.startsWith(`${root}/`)) {
        return sessionFileAddress(sessionId, normalized.slice(root.length + 1));
      }
      return sessionFileAddress(sessionId, normalized);
    }

    const LIBRARY_API = '/skill-picker/api';

    function errorMessage(error) {
      return error instanceof Error ? error.message : String(error);
    }

    async function libraryRequest(path, options = {}) {
      const method = options.method ?? 'GET';
      const headers = { accept: 'application/json' };
      const init = { method, headers, credentials: 'same-origin' };
      if (options.body !== undefined) {
        headers['content-type'] = 'application/json';
        init.body = JSON.stringify(options.body);
      }

      const response = await fetch(`${LIBRARY_API}${path}`, init);
      let data = null;
      try {
        data = await response.json();
      } catch {
        // The status below is still useful when the Host sent a non-JSON error.
      }
      if (!response.ok || data === null || data.ok !== true) {
        const failure = new Error((data && typeof data.message === 'string' && data.message) || `HTTP ${response.status}`);
        if (data && typeof data.code === 'string') failure.code = data.code;
        throw failure;
      }
      return data;
    }

    /**
     * One per-session view model. Both composer entries read this same store, so
     * opening from the button and choosing from the picker are one operation.
     */
    class SkillPickerSession {
      constructor(ctx, sessionId) {
        this.ctx = ctx;
        this.sessionId = sessionId;
        this.store = createStore({
          open: false,
          query: '',
          active: 0,
          status: 'idle',
          skills: [],
          error: null,
        });
        this.caret = null;
        this.abort = null;
        this.sequence = 0;
        this.disposed = false;
      }

      /** Fill the count before the picker is opened; errors stay out of the way. */
      ensureLoaded() {
        if (this.disposed) return;
        if (this.store.getSnapshot().status === 'idle') void this.load();
      }

      open(span) {
        if (this.disposed) return;
        this.caret = span || null;
        this.store.set((state) => ({ ...state, open: true, query: '', active: 0 }));
        void this.load();
      }

      close() {
        if (this.disposed) return;
        this.caret = null;
        this.abort?.abort();
        this.abort = null;
        this.sequence += 1;
        this.store.set((state) => {
          if (!state.open && state.status !== 'loading' && state.status !== 'refreshing') return state;
          return {
            ...state,
            open: false,
            query: '',
            active: 0,
            status: state.skills.length > 0 ? 'ready' : 'idle',
            error: null,
          };
        });
      }

      async load() {
        if (this.disposed) return;
        this.abort?.abort();
        const abort = new AbortController();
        this.abort = abort;
        const sequence = ++this.sequence;
        this.store.set((state) => ({
          ...state,
          status: state.skills.length > 0 ? 'refreshing' : 'loading',
          error: null,
        }));

        try {
          const result = await this.ctx.remote.skills.list({ sessionId: this.sessionId }, abort.signal);
          if (this.disposed || abort.signal.aborted || sequence !== this.sequence) return;
          if (!result || result.ok !== true) {
            const detail = result && result.error
              ? `${result.error.code}: ${result.error.message}`
              : 'unknown error';
            throw new Error(detail);
          }
          const skills = Array.isArray(result.value?.skills) ? result.value.skills : [];
          this.store.set((state) => ({
            ...state,
            status: 'ready',
            error: null,
            skills,
            active: Math.min(state.active, Math.max(0, skills.length - 1)),
          }));
        } catch (error) {
          if (this.disposed || abort.signal.aborted || sequence !== this.sequence) return;
          this.store.set((state) => ({
            ...state,
            status: 'error',
            error: error instanceof Error ? error.message : String(error),
          }));
        }
      }

      setQuery(query) {
        this.store.set((state) => {
          if (!state.open || state.query === query) return state;
          return { ...state, query, active: 0 };
        });
      }

      setActive(active) {
        this.store.set((state) => {
          if (!state.open || state.active === active) return state;
          return { ...state, active };
        });
      }

      dispose() {
        this.disposed = true;
        this.abort?.abort();
        this.abort = null;
        this.sequence += 1;
        this.store.set((state) => ({ ...state, open: false, status: state.skills.length > 0 ? 'ready' : 'idle', error: null }));
      }
    }

    function SkillIcon({ size = 14 }) {
      return h('svg', {
        viewBox: '0 0 16 16',
        width: size,
        height: size,
        fill: 'none',
        'aria-hidden': true,
        focusable: 'false',
      },
        h('path', { d: 'M8 1.8 14 5l-6 3.2L2 5l6-3.2Z', fill: 'currentColor' }),
        h('path', {
          d: 'M2 8.1 8 11.3l6-3.2',
          stroke: 'currentColor',
          strokeWidth: 1.2,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          opacity: 0.7,
        }),
        h('path', {
          d: 'M2 11.1 8 14.3l6-3.2',
          stroke: 'currentColor',
          strokeWidth: 1.2,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          opacity: 0.4,
        })
      );
    }

    function SearchIcon({ size = 14 }) {
      return h('svg', {
        viewBox: '0 0 16 16',
        width: size,
        height: size,
        fill: 'none',
        'aria-hidden': true,
        focusable: 'false',
      },
        h('circle', { cx: 7, cy: 7, r: 4.1, stroke: 'currentColor', strokeWidth: 1.2 }),
        h('path', { d: 'm10.1 10.1 3.9 3.9', stroke: 'currentColor', strokeWidth: 1.2, strokeLinecap: 'round' })
      );
    }

    function RefreshIcon({ size = 14 }) {
      return h('svg', {
        viewBox: '0 0 16 16',
        width: size,
        height: size,
        fill: 'none',
        'aria-hidden': true,
        focusable: 'false',
      },
        h('path', {
          d: 'M13.2 8a5.2 5.2 0 1 1-1.5-3.7',
          stroke: 'currentColor',
          strokeWidth: 1.2,
          strokeLinecap: 'round',
        }),
        h('path', {
          d: 'M13.2 2.7V5h-2.3',
          stroke: 'currentColor',
          strokeWidth: 1.2,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        })
      );
    }

    function CloseIcon({ size = 14 }) {
      return h('svg', {
        viewBox: '0 0 16 16',
        width: size,
        height: size,
        fill: 'none',
        'aria-hidden': true,
        focusable: 'false',
      },
        h('path', {
          d: 'm3.6 3.6 8.8 8.8M12.4 3.6l-8.8 8.8',
          stroke: 'currentColor',
          strokeWidth: 1.2,
          strokeLinecap: 'round',
        })
      );
    }

    function EyeIcon({ size = 14 }) {
      return h('svg', {
        viewBox: '0 0 16 16',
        width: size,
        height: size,
        fill: 'none',
        'aria-hidden': true,
        focusable: 'false',
      },
        h('path', {
          d: 'M1.7 8s2.4-4 6.3-4 6.3 4 6.3 4-2.4 4-6.3 4S1.7 8 1.7 8Z',
          stroke: 'currentColor',
          strokeWidth: 1.2,
          strokeLinejoin: 'round',
        }),
        h('circle', { cx: 8, cy: 8, r: 1.8, stroke: 'currentColor', strokeWidth: 1.2 })
      );
    }

    function PlusIcon({ size = 14 }) {
      return h('svg', {
        viewBox: '0 0 16 16',
        width: size,
        height: size,
        fill: 'none',
        'aria-hidden': true,
        focusable: 'false',
      },
        h('path', {
          d: 'M8 3.2v9.6M3.2 8h9.6',
          stroke: 'currentColor',
          strokeWidth: 1.3,
          strokeLinecap: 'round',
        })
      );
    }

    function TrashIcon({ size = 14 }) {
      return h('svg', {
        viewBox: '0 0 16 16',
        width: size,
        height: size,
        fill: 'none',
        'aria-hidden': true,
        focusable: 'false',
      },
        h('path', {
          d: 'M2.9 4.4h10.2M6.1 4.4V2.9h3.8v1.5M4.4 4.4l.5 8.7h6.2l.5-8.7M6.6 6.7v4M9.4 6.7v4',
          stroke: 'currentColor',
          strokeWidth: 1.15,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        })
      );
    }

    function FolderIcon({ size = 16 }) {
      return h('svg', {
        viewBox: '0 0 16 16',
        width: size,
        height: size,
        fill: 'none',
        'aria-hidden': true,
        focusable: 'false',
      },
        h('path', {
          d: 'M1.9 4.3c0-.6.5-1.1 1.1-1.1h3l1.2 1.5h5.8c.6 0 1.1.5 1.1 1.1v5.9c0 .6-.5 1.1-1.1 1.1H3c-.6 0-1.1-.5-1.1-1.1V4.3Z',
          stroke: 'currentColor',
          strokeWidth: 1.15,
          strokeLinejoin: 'round',
        })
      );
    }

    function WarningIcon({ size = 15 }) {
      return h('svg', {
        viewBox: '0 0 16 16',
        width: size,
        height: size,
        fill: 'none',
        'aria-hidden': true,
        focusable: 'false',
      },
        h('path', {
          d: 'M8 2.1 14.1 13H1.9L8 2.1Z',
          stroke: 'currentColor',
          strokeWidth: 1.15,
          strokeLinejoin: 'round',
        }),
        h('path', {
          d: 'M8 6.1v3.2M8 11.4v.1',
          stroke: 'currentColor',
          strokeWidth: 1.25,
          strokeLinecap: 'round',
        })
      );
    }

    function SkillPickerTrigger({ controller, inputActions, available, t }) {
      const state = useSyncExternalStore(controller.store.subscribe, controller.store.getSnapshot);

      useEffect(() => {
        if (available) controller.ensureLoaded();
      }, [controller, available]);

      const showCount = state.status === 'ready' || state.status === 'refreshing' || state.skills.length > 0;
      const count = showCount ? state.skills.length : null;

      const toggle = () => {
        if (state.open) {
          controller.close();
          return;
        }
        let span;
        try {
          span = inputActions?.captureInsertion?.();
        } catch {
          span = undefined;
        }
        controller.open(span);
      };

      if (!available) return null;

      return h('span', { className: 'dsh-skp-root', 'data-skill-picker-root': true },
        h('button', {
          type: 'button',
          className: cx('dsh-skp-trigger', state.open && 'is-open'),
          'aria-expanded': state.open,
          'aria-haspopup': 'dialog',
          'aria-label': count === null ? t('trigger.aria') : t('trigger.ariaCount', { count }),
          title: t('trigger.title'),
          onClick: toggle,
        },
          h(SkillIcon, { size: 14 }),
          h('span', { className: 'dsh-skp-triggerLabel' }, t('trigger.label')),
          count === null ? null : h('span', { className: 'dsh-skp-triggerCount', 'aria-hidden': true }, String(count))
        )
      );
    }

    function SkillPickerPanel({ controller, inputActions, available, useInput, inspectSkill, focusComposer, t }) {
      const state = useSyncExternalStore(controller.store.subscribe, controller.store.getSnapshot);
      const draft = useInput((snapshot) => snapshot?.draft ?? '');
      const searchRef = useRef(null);
      const listId = useId();

      const query = state.query.trim().toLowerCase();
      const filtered = useMemo(() => {
        if (query === '') return state.skills;
        return state.skills.filter((skill) => {
          const haystack = [skill.name, skill.description, skill.whenToUse]
            .filter((value) => typeof value === 'string' && value !== '')
            .join('\n')
            .toLowerCase();
          return haystack.includes(query);
        });
      }, [state.skills, query]);

      const activeIndex = filtered.length === 0
        ? -1
        : Math.min(Math.max(state.active, 0), filtered.length - 1);

      useEffect(() => {
        if (available && state.open) searchRef.current?.focus();
      }, [available, state.open]);

      useEffect(() => {
        if (!available || !state.open) return undefined;

        const onPointerDown = (event) => {
          const target = event.target;
          if (target instanceof Element && target.closest('[data-skill-picker-root]') !== null) return;
          controller.close();
        };
        const onKeyDown = (event) => {
          if (event.isComposing || event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          controller.close();
          focusComposer?.();
        };

        document.addEventListener('pointerdown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown, true);
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true);
          document.removeEventListener('keydown', onKeyDown, true);
        };
      }, [available, state.open, controller, focusComposer]);

      if (!available || !state.open) return null;

      const preventMouseDown = (event) => {
        event.preventDefault();
      };

      const choose = (skill) => {
        if (!skill) return;
        const token = `/${skill.name} `;
        let inserted = false;

        if (inputActions && typeof inputActions.insertText === 'function' && controller.caret) {
          const caret = controller.caret;
          const start = typeof caret.start === 'number' ? caret.start : 0;
          const end = typeof caret.end === 'number' ? caret.end : start;
          // Never replace a selection: selection-based insertion goes after it.
          const insertAt = start === end ? start : end;
          const prefix = insertAt > 0 && !/\s/.test(draft.charAt(insertAt - 1)) ? ' ' : '';
          const span = { ...caret, start: insertAt, end: insertAt };
          inserted = inputActions.insertText(prefix + token, span) === true;
        }

        if (!inserted) {
          const separator = draft !== '' && !/\s$/.test(draft) ? ' ' : '';
          if (inputActions && typeof inputActions.setDraft === 'function') {
            inputActions.setDraft(`${draft}${separator}${token}`);
          }
        }

        controller.close();
        focusComposer?.();
      };

      const inspect = (event, skill) => {
        event.preventDefault();
        event.stopPropagation();
        inspectSkill?.(skill);
        controller.close();
      };

      const moveActive = (delta) => {
        if (filtered.length === 0) return;
        controller.setActive((activeIndex + delta + filtered.length) % filtered.length);
      };

      const onSearchKeyDown = (event) => {
        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return;
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          moveActive(1);
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          moveActive(-1);
        } else if (event.key === 'Enter') {
          const skill = filtered[activeIndex];
          if (skill) {
            event.preventDefault();
            choose(skill);
          }
        }
      };

      const clearQuery = () => {
        controller.setQuery('');
        searchRef.current?.focus();
      };

      const loading = state.status === 'loading' || state.status === 'refreshing';
      const showCount = state.status === 'ready' || state.status === 'refreshing' || state.skills.length > 0;

      let body;
      if (state.status === 'loading' && state.skills.length === 0) {
        body = h('div', { className: 'dsh-skp-status', role: 'status' },
          h('span', { className: 'dsh-skp-spinner', 'aria-hidden': true }),
          h('span', null, t('status.loading'))
        );
      } else if (state.status === 'error' && state.skills.length === 0) {
        body = h('div', { className: 'dsh-skp-status', role: 'alert' },
          h('span', { className: 'dsh-skp-statusError dsh-skp-statusText' }, t('status.readError', { message: state.error || '' })),
          h('button', {
            type: 'button',
            className: 'dsh-skp-retry',
            onClick: () => controller.load(),
            onMouseDown: preventMouseDown,
          }, t('status.retry'))
        );
      } else if (filtered.length === 0) {
        body = h('div', { className: 'dsh-skp-status', role: 'status' },
          h('span', null, state.skills.length === 0 ? t('status.empty') : t('status.noResults'))
        );
      } else {
        body = h('div', { className: 'dsh-skp-list', id: listId, role: 'list' },
          filtered.map((skill, index) => {
            const description = typeof skill.description === 'string' ? skill.description : '';
            const whenToUse = typeof skill.whenToUse === 'string' && skill.whenToUse !== ''
              ? `\n\n${t('row.whenToUse')}: ${skill.whenToUse}`
              : '';
            const details = `${description}${whenToUse}`;
            const hasPath = typeof skill.path === 'string' && skill.path !== '';
            return h('div', {
              key: skill.name,
              className: cx('dsh-skp-row', index === activeIndex && 'is-active'),
              onMouseEnter: () => controller.setActive(index),
            },
              h('button', {
                type: 'button',
                className: 'dsh-skp-rowMain',
                title: details,
                'aria-label': t('row.use', { name: skill.name }),
                onMouseDown: preventMouseDown,
                onClick: () => choose(skill),
              },
                h('span', { className: 'dsh-skp-rowIcon' }, h(SkillIcon, { size: 14 })),
                h('span', { className: 'dsh-skp-rowText' },
                  h('span', { className: 'dsh-skp-rowTop' },
                    h('span', { className: 'dsh-skp-rowName' }, `/${skill.name}`),
                    skill.modelInvocable === false
                      ? h('span', { className: 'dsh-skp-badge' }, t('badge.userOnly'))
                      : null
                  ),
                  description === '' ? null : h('span', { className: 'dsh-skp-rowDesc' }, description)
                )
              ),
              hasPath
                ? h('button', {
                    type: 'button',
                    className: 'dsh-skp-rowInspect',
                    title: t('row.inspect'),
                    'aria-label': t('row.inspectAria', { name: skill.name }),
                    onMouseDown: preventMouseDown,
                    onClick: (event) => inspect(event, skill),
                  }, h(EyeIcon, { size: 14 }))
                : null
            );
          })
        );
      }

      return h(React.Fragment, null,
        h('div', {
          className: 'dsh-skp-panel',
          'data-skill-picker-root': true,
          role: 'dialog',
          'aria-label': t('panel.aria'),
        },
          h('div', { className: 'dsh-skp-material', 'aria-hidden': true }),
          h('div', { className: 'dsh-skp-head' },
            h('span', { className: 'dsh-skp-headLead' },
              h(SkillIcon, { size: 14 }),
              h('span', { className: 'dsh-skp-headTitle' }, t('panel.title')),
              showCount ? h('span', { className: 'dsh-skp-headCount' }, t('panel.count', { count: state.skills.length })) : null
            ),
            h('button', {
              type: 'button',
              className: 'dsh-skp-iconBtn',
              title: t('action.refresh'),
              'aria-label': t('action.refresh'),
              disabled: loading,
              onMouseDown: preventMouseDown,
              onClick: () => controller.load(),
            }, loading ? h('span', { className: 'dsh-skp-spinner', 'aria-hidden': true }) : h(RefreshIcon, { size: 14 })),
            h('button', {
              type: 'button',
              className: 'dsh-skp-iconBtn',
              title: t('action.close'),
              'aria-label': t('action.close'),
              onMouseDown: preventMouseDown,
              onClick: () => {
                controller.close();
                focusComposer?.();
              },
            }, h(CloseIcon, { size: 14 }))
          ),
          h('div', { className: 'dsh-skp-searchWrap' },
            h(SearchIcon, { size: 14 }),
            h('input', {
              ref: searchRef,
              className: 'dsh-skp-search',
              type: 'text',
              value: state.query,
              placeholder: t('search.placeholder'),
              'aria-label': t('search.aria'),
              'aria-controls': listId,
              autoComplete: 'off',
              spellCheck: false,
              onChange: (event) => controller.setQuery(event.target.value),
              onKeyDown: onSearchKeyDown,
            }),
            state.query === ''
              ? null
              : h('button', {
                  type: 'button',
                  className: 'dsh-skp-searchClear',
                  title: t('search.clear'),
                  'aria-label': t('search.clear'),
                  onMouseDown: preventMouseDown,
                  onClick: clearQuery,
                }, h(CloseIcon, { size: 11 }))
          ),
          state.status === 'error' && state.skills.length > 0
            ? h('div', { className: 'dsh-skp-errorBanner', role: 'alert' }, t('status.refreshError', { message: state.error || '' }))
            : null,
          body,
          h('div', { className: 'dsh-skp-foot' }, t('panel.footer'))
        )
      );
    }

    function AlertBanner({ kind = 'error', children }) {
      const isError = kind === 'error';
      return h('div', {
        className: cx('dsh-skp-banner', isError ? 'dsh-skp-bannerError' : 'dsh-skp-bannerNotice'),
        role: isError ? 'alert' : 'status',
      },
        isError
          ? h('span', { className: 'dsh-skp-bannerIcon', 'aria-hidden': true }, h(WarningIcon, { size: 14 }))
          : null,
        h('span', { className: 'dsh-skp-bannerText' }, children)
      );
    }

    function ModalFrame({ t, title, onClose, locked = false, wide = false, body, footer }) {
      const titleId = useId();
      const dialogRef = useRef(null);
      const closeRef = useRef(() => undefined);
      closeRef.current = () => {
        if (!locked) onClose();
      };

      useEffect(() => {
        const previous = document.activeElement;
        const dialog = dialogRef.current;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        try {
          dialog?.focus?.({ preventScroll: true });
        } catch {
          dialog?.focus?.();
        }

        const onKeyDown = (event) => {
          if (event.key === 'Escape' && !event.isComposing) {
            event.preventDefault();
            event.stopPropagation();
            closeRef.current();
            return;
          }
          if (event.key !== 'Tab' || dialog === null) return;
          const focusable = Array.from(dialog.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )).filter((node) => node.getClientRects().length > 0);
          if (focusable.length === 0) {
            event.preventDefault();
            dialog.focus();
            return;
          }
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        };

        document.addEventListener('keydown', onKeyDown, true);
        return () => {
          document.removeEventListener('keydown', onKeyDown, true);
          document.body.style.overflow = previousOverflow;
          if (previous && typeof previous.focus === 'function') {
            try {
              previous.focus({ preventScroll: true });
            } catch {
              previous.focus();
            }
          }
        };
      }, []);

      return h('div', { className: 'dsh-skp-modalLayer', role: 'presentation' },
        h('div', {
          className: 'dsh-skp-modalMask',
          'aria-hidden': 'true',
          onClick: () => {
            if (!locked) onClose();
          },
        }),
        h('div', {
          ref: dialogRef,
          className: cx('dsh-skp-modal', wide ? 'dsh-skp-modalWide' : undefined),
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': titleId,
          tabIndex: -1,
        },
          h('div', { className: 'dsh-skp-modalHeader' },
            h('h2', { id: titleId, className: 'dsh-skp-modalTitle' }, title),
            h('button', {
              type: 'button',
              className: 'dsh-skp-iconBtn',
              title: t('studio.close'),
              'aria-label': t('studio.close'),
              disabled: locked,
              onClick: onClose,
              onMouseDown: (event) => event.preventDefault(),
            }, h(CloseIcon, { size: 14 }))
          ),
          h('div', { className: 'dsh-skp-modalBody' }, body),
          h('div', { className: 'dsh-skp-modalFooter' }, footer)
        )
      );
    }

    function SkillRow({ skill, t, onInspect, onDelete }) {
      const description = typeof skill.description === 'string' && skill.description !== ''
        ? skill.description
        : t('studio.noDescription');
      const whenToUse = typeof skill.whenToUse === 'string' && skill.whenToUse !== ''
        ? skill.whenToUse
        : '';
      const hasPath = typeof skill.path === 'string' && skill.path !== '';
      const canDelete = skill.source === 'user' && skill.writable === true;

      return h('div', { className: 'dsh-skp-skillRow', role: 'listitem' },
        h('span', { className: 'dsh-skp-skillIcon', 'aria-hidden': true }, h(SkillIcon, { size: 15 })),
        h('div', { className: 'dsh-skp-skillText' },
          h('div', { className: 'dsh-skp-skillTop' },
            h('span', { className: 'dsh-skp-skillName' }, `/${skill.name}`),
            skill.modelInvocable === false
              ? h('span', { className: 'dsh-skp-badge' }, t('studio.userOnly'))
              : null
          ),
          h('div', { className: 'dsh-skp-skillDesc' }, description),
          whenToUse === '' ? null : h('div', { className: 'dsh-skp-skillWhen' }, `${t('row.whenToUse')}: ${whenToUse}`)
        ),
        h('div', { className: 'dsh-skp-skillActions' },
          hasPath
            ? h('button', {
              type: 'button',
              className: 'dsh-skp-actionBtn',
              title: t('studio.open'),
              'aria-label': t('row.inspectAria', { name: skill.name }),
              onClick: () => onInspect(skill),
            }, h(EyeIcon, { size: 14 }))
            : null,
          canDelete
            ? h('button', {
              type: 'button',
              className: 'dsh-skp-actionBtn dsh-skp-actionBtnDanger',
              title: t('studio.remove'),
              'aria-label': t('studio.removeAria', { name: skill.name }),
              onClick: () => onDelete(skill),
            }, h(TrashIcon, { size: 14 }))
            : null
        )
      );
    }

    function SkillsPage({ t, pickFolder }) {
      const [data, setData] = useState(null);
      const [loading, setLoading] = useState(true);
      const [refreshing, setRefreshing] = useState(false);
      const [loadError, setLoadError] = useState(null);
      const [notice, setNotice] = useState(null);
      const [query, setQuery] = useState('');
      const [dialog, setDialog] = useState(null);
      const sequence = useRef(0);
      const searchRef = useRef(null);

      const load = useCallback(async (isRefresh) => {
        const id = ++sequence.current;
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        setLoadError(null);
        try {
          const result = await libraryRequest('/skills');
          if (id !== sequence.current) return;
          setData(result);
        } catch (error) {
          if (id !== sequence.current) return;
          setLoadError(errorMessage(error));
        } finally {
          if (id === sequence.current) {
            setLoading(false);
            setRefreshing(false);
          }
        }
      }, []);

      useEffect(() => {
        void load(false);
        return () => {
          sequence.current += 1;
        };
      }, [load]);

      const refresh = () => {
        setNotice(null);
        void load(true);
      };

      const openInstall = () => {
        setNotice(null);
        setDialog({ type: 'install' });
      };

      const installed = (result) => {
        setDialog(null);
        setNotice(t(result.replaced === true ? 'studio.replaced' : 'studio.installed', {
          name: result.skill?.name ?? '',
        }));
        setQuery('');
        void load(true);
      };

      const removed = (result) => {
        setDialog(null);
        setNotice(t('studio.removed', { name: result.name ?? '' }));
        void load(true);
      };

      const openDelete = (skill) => {
        setDialog({ type: 'delete', skill });
      };

      const openPreview = (skill) => {
        setDialog({ type: 'preview', skill });
      };

      const skills = data !== null && Array.isArray(data.skills) ? data.skills : [];
      const warnings = data !== null && Array.isArray(data.warnings) ? data.warnings : [];
      const rootDisplay = data !== null && typeof data.rootDisplay === 'string' ? data.rootDisplay : '';
      const normalizedQuery = query.trim().toLowerCase();
      const matches = (skill) => {
        if (normalizedQuery === '') return true;
        return [skill.name, skill.entry, skill.description, skill.whenToUse]
          .filter((value) => typeof value === 'string')
          .some((value) => value.toLowerCase().includes(normalizedQuery));
      };
      const userSkills = skills.filter((skill) => skill.source === 'user');
      const bundledSkills = skills.filter((skill) => skill.source !== 'user');
      const userMatches = userSkills.filter(matches);
      const bundledMatches = bundledSkills.filter(matches);

      const clearSearch = () => {
        setQuery('');
        searchRef.current?.focus();
      };

      const sectionHead = (title, count, meta) => h('div', { className: 'dsh-skp-sectionHead' },
        h('h2', { className: 'dsh-skp-sectionTitle' }, title),
        h('span', { className: 'dsh-skp-sectionCount' }, t('studio.count', { count })),
        meta === '' ? null : h('span', { className: 'dsh-skp-sectionMeta', title: meta }, meta)
      );

      const renderRows = (items) => h('div', { className: 'dsh-skp-listCard', role: 'list' },
        items.map((skill) => h(SkillRow, {
          key: skill.id ?? `${skill.source}:${skill.entry}`,
          skill,
          t,
          onInspect: openPreview,
          onDelete: openDelete,
        }))
      );

      const emptyUser = () => h('div', { className: 'dsh-skp-emptyCard' },
        h('span', { className: 'dsh-skp-emptyIcon', 'aria-hidden': true }, h(SkillIcon, { size: 19 })),
        h('p', { className: 'dsh-skp-emptyTitle' }, t('studio.emptyTitle')),
        h('p', { className: 'dsh-skp-emptyBody' }, t('studio.emptyBody')),
        h('button', {
          type: 'button',
          className: 'dsh-skp-btn dsh-skp-btnPrimary dsh-skp-btnSm',
          onClick: openInstall,
        }, h(PlusIcon, { size: 13 }), t('studio.emptyAction'))
      );

      const noResults = () => h('div', { className: 'dsh-skp-emptyCard', role: 'status' },
        h('span', { className: 'dsh-skp-emptyIcon', 'aria-hidden': true }, h(SearchIcon, { size: 18 })),
        h('p', { className: 'dsh-skp-emptyTitle' }, t('studio.noResultsTitle')),
        h('p', { className: 'dsh-skp-emptyBody' }, t('studio.noResultsBody')),
        h('button', {
          type: 'button',
          className: 'dsh-skp-btn dsh-skp-btnSecondary dsh-skp-btnSm',
          onClick: clearSearch,
        }, t('studio.noResultsAction'))
      );

      const warningsBlock = warnings.length === 0 ? null : h('details', { className: 'dsh-skp-warnings' },
        h('summary', null, t('studio.warnings', { count: warnings.length })),
        h('ul', { className: 'dsh-skp-warningList' },
          warnings.map((warning, index) => h('li', {
            key: `${warning.source ?? ''}:${warning.entry ?? index}`,
            className: 'dsh-skp-warningItem',
          }, t('studio.warningItem', {
            entry: warning.entry ?? '',
            message: warning.message ?? '',
          })))
        )
      );

      let content;
      if (loading && data === null) {
        content = h('div', { className: 'dsh-skp-emptyCard', role: 'status' },
          h('span', { className: 'dsh-skp-spinner', 'aria-hidden': true }),
          h('p', { className: 'dsh-skp-emptyBody' }, t('studio.loading'))
        );
      } else if (data === null && loadError !== null) {
        content = h('div', { className: 'dsh-skp-emptyCard', role: 'alert' },
          h('span', { className: 'dsh-skp-emptyIcon', 'aria-hidden': true }, h(WarningIcon, { size: 18 })),
          h('p', { className: 'dsh-skp-emptyBody' }, t('studio.loadError', { message: loadError })),
          h('button', {
            type: 'button',
            className: 'dsh-skp-btn dsh-skp-btnPrimary dsh-skp-btnSm',
            onClick: () => void load(false),
          }, t('studio.retry'))
        );
      } else if (normalizedQuery !== '' && userMatches.length === 0 && bundledMatches.length === 0) {
        content = noResults();
      } else {
        const sections = [];
        if (normalizedQuery === '' || userMatches.length > 0) {
          sections.push(h('section', {
            key: 'user',
            className: 'dsh-skp-section',
            'aria-label': t('studio.mySection'),
          },
            sectionHead(t('studio.mySection'), userMatches.length,
              rootDisplay === '' ? '' : t('studio.myMeta', { path: rootDisplay })),
            userMatches.length > 0 ? renderRows(userMatches) : emptyUser()
          ));
        }
        if (bundledMatches.length > 0) {
          sections.push(h('section', {
            key: 'bundled',
            className: 'dsh-skp-section',
            'aria-label': t('studio.bundledSection'),
          },
            sectionHead(t('studio.bundledSection'), bundledMatches.length, t('studio.bundledMeta')),
            renderRows(bundledMatches)
          ));
        }
        content = h(React.Fragment, null, sections, warningsBlock);
      }

      let dialogNode = null;
      if (dialog !== null && dialog.type === 'install') {
        dialogNode = h(InstallDialog, {
          t,
          rootDisplay,
          pickFolder,
          onClose: () => setDialog(null),
          onInstalled: installed,
        });
      } else if (dialog !== null && dialog.type === 'delete') {
        dialogNode = h(DeleteDialog, {
          t,
          skill: dialog.skill,
          rootDisplay,
          onClose: () => setDialog(null),
          onDeleted: removed,
        });
      } else if (dialog !== null && dialog.type === 'preview') {
        dialogNode = h(SkillPreviewDialog, {
          t,
          skill: dialog.skill,
          onClose: () => setDialog(null),
        });
      }

      return h('section', { className: 'dsh-skp-page', 'aria-label': t('studio.title') },
        h('div', { className: 'dsh-skp-pageScroll' },
          h('div', { className: 'dsh-skp-pageInner' },
            h('header', { className: 'dsh-skp-pageHeader' },
              h('div', null,
                h('div', { className: 'dsh-skp-kicker' },
                  h(SkillIcon, { size: 12 }),
                  t('studio.kicker')
                ),
                h('h1', null, t('studio.title')),
                h('p', { className: 'dsh-skp-pageSubtitle' }, t('studio.subtitle'))
              ),
              h('div', { className: 'dsh-skp-pageActions' },
                h('button', {
                  type: 'button',
                  className: 'dsh-skp-btn dsh-skp-btnSecondary',
                  disabled: loading || refreshing,
                  onClick: refresh,
                },
                  refreshing
                    ? h('span', { className: 'dsh-skp-spinner', 'aria-hidden': true })
                    : h(RefreshIcon, { size: 14 }),
                  refreshing ? t('studio.refreshing') : t('studio.refresh')
                ),
                h('button', {
                  type: 'button',
                  className: 'dsh-skp-btn dsh-skp-btnPrimary',
                  disabled: data === null && !loading,
                  onClick: openInstall,
                }, h(PlusIcon, { size: 14 }), t('studio.install'))
              )
            ),
            notice === null ? null : h(AlertBanner, { kind: 'notice' }, notice),
            data !== null && loadError !== null
              ? h(AlertBanner, { kind: 'error' }, t('studio.refreshError', { message: loadError }))
              : null,
            skills.length === 0 && data !== null
              ? null
              : h('div', { className: 'dsh-skp-searchBar' },
                h(SearchIcon, { size: 14 }),
                h('input', {
                  ref: searchRef,
                  type: 'text',
                  value: query,
                  placeholder: t('studio.searchPlaceholder'),
                  'aria-label': t('studio.searchAria'),
                  autoComplete: 'off',
                  spellCheck: false,
                  onChange: (event) => setQuery(event.target.value),
                  onKeyDown: (event) => {
                    if (event.key === 'Escape' && query !== '' && !event.isComposing) {
                      event.preventDefault();
                      clearSearch();
                    }
                  },
                }),
                query === '' ? null : h('button', {
                  type: 'button',
                  className: 'dsh-skp-searchClear',
                  title: t('studio.searchClear'),
                  'aria-label': t('studio.searchClear'),
                  onClick: clearSearch,
                }, h(CloseIcon, { size: 11 }))
              ),
            content
          )
        ),
        dialogNode
      );
    }

    function SkillPreviewDialog({ t, skill, onClose }) {
      const [loaded, setLoaded] = useState(null);
      const [error, setError] = useState(null);

      useEffect(() => {
        let alive = true;
        setLoaded(null);
        setError(null);
        libraryRequest('/read', {
          method: 'POST',
          body: { source: skill.source, entry: skill.entry },
        }).then((result) => {
          if (alive) setLoaded(result.skill);
        }, (readError) => {
          if (alive) setError(errorMessage(readError));
        });
        return () => {
          alive = false;
        };
      }, [skill.source, skill.entry]);

      let body;
      if (error !== null) {
        body = h(AlertBanner, { kind: 'error' }, t('studio.previewError', { message: error }));
      } else if (loaded === null) {
        body = h('div', { className: 'dsh-skp-previewLoading', role: 'status' },
          h('span', { className: 'dsh-skp-spinner', 'aria-hidden': true }),
          t('studio.previewLoading')
        );
      } else {
        const instructions = typeof loaded.instructions === 'string' && loaded.instructions !== ''
          ? loaded.instructions
          : '';
        body = h('pre', { className: 'dsh-skp-skillMd' },
          instructions === '' ? t('studio.previewEmpty') : instructions
        );
      }

      return h(ModalFrame, {
        t,
        title: `/${skill.name} · SKILL.md`,
        onClose,
        wide: true,
        body,
        footer: h('button', {
          type: 'button',
          className: 'dsh-skp-btn dsh-skp-btnSecondary',
          onClick: onClose,
        }, t('studio.close')),
      });
    }

    function InstallDialog({ t, rootDisplay, pickFolder, onClose, onInstalled }) {
      const [inspection, setInspection] = useState(null);
      const [pickedPath, setPickedPath] = useState('');
      const [busy, setBusy] = useState(null);
      const [error, setError] = useState(null);
      const locked = busy !== null;
      const busyInspecting = busy === 'inspecting';
      const busyInstalling = busy === 'installing';

      const choose = async () => {
        if (locked) return;
        setError(null);
        if (typeof pickFolder !== 'function') {
          setError(t('studio.pickerUnavailable', { path: rootDisplay }));
          return;
        }
        setBusy('picking');
        let picked;
        try {
          picked = await pickFolder();
        } catch (pickError) {
          setBusy(null);
          setError(t('studio.pickerError', { message: errorMessage(pickError) }));
          return;
        }
        if (picked === null || typeof picked !== 'object' || picked.ok !== true) {
          setBusy(null);
          if (picked !== null && typeof picked === 'object' && picked.unavailable === true) {
            setError(t('studio.pickerUnavailable', { path: rootDisplay }));
          } else {
            setError(t('studio.pickerError', {
              message: picked?.error?.message ?? 'unknown',
            }));
          }
          return;
        }
        if (typeof picked.value !== 'string' || picked.value === '') {
          setBusy(null);
          return;
        }

        setInspection(null);
        setPickedPath(picked.value);
        setBusy('inspecting');
        try {
          const result = await libraryRequest('/inspect', { method: 'POST', body: { path: picked.value } });
          setInspection(result);
          setPickedPath(result.sourceDisplay ?? picked.value);
        } catch (inspectError) {
          setError(t('studio.inspectError', { message: errorMessage(inspectError) }));
        } finally {
          setBusy(null);
        }
      };

      const install = async () => {
        if (inspection === null || locked) return;
        setBusy('installing');
        setError(null);
        try {
          const result = await libraryRequest('/install', {
            method: 'POST',
            body: {
              path: inspection.source,
              ...(inspection.conflict === null ? {} : { replace: true }),
            },
          });
          onInstalled(result);
        } catch (installError) {
          setBusy(null);
          setError(t('studio.installError', { message: errorMessage(installError) }));
        }
      };

      const shownPath = inspection !== null
        ? inspection.sourceDisplay ?? pickedPath
        : pickedPath;
      const body = h(React.Fragment, null,
        h('p', null, t('studio.installDesc')),
        h('button', {
          type: 'button',
          className: 'dsh-skp-folderPick',
          disabled: locked,
          'aria-busy': locked,
          onClick: choose,
        },
          h('span', { className: 'dsh-skp-folderIcon', 'aria-hidden': true }, h(FolderIcon, { size: 17 })),
          h('span', { className: 'dsh-skp-folderText' },
            shownPath === ''
              ? h('span', { className: 'dsh-skp-folderHint' }, busyInspecting ? t('studio.inspecting') : t('studio.folderHint'))
              : h('span', { className: 'dsh-skp-folderPath' }, shownPath)
          ),
          h('span', { className: 'dsh-skp-folderAction' },
            inspection === null ? t('studio.pickFolder') : t('studio.changeFolder')
          )
        ),
        busy === 'picking' || busyInspecting
          ? h('div', { className: 'dsh-skp-banner dsh-skp-bannerNotice', role: 'status' },
            h('span', { className: 'dsh-skp-bannerIcon', 'aria-hidden': true },
              h('span', { className: 'dsh-skp-spinner' })
            ),
            h('span', { className: 'dsh-skp-bannerText' },
              busyInspecting ? t('studio.inspecting') : t('studio.pickFolder')
            )
          )
          : null,
        error === null ? null : h(AlertBanner, { kind: 'error' }, error),
        inspection === null
          ? null
          : h('div', { className: 'dsh-skp-preview' },
            h('span', { className: 'dsh-skp-skillIcon', 'aria-hidden': true }, h(SkillIcon, { size: 16 })),
            h('div', { className: 'dsh-skp-previewText' },
              h('div', { className: 'dsh-skp-previewTop' },
                h('span', { className: 'dsh-skp-previewName' }, `/${inspection.skill?.name ?? ''}`),
                inspection.skill?.modelInvocable === false
                  ? h('span', { className: 'dsh-skp-badge' }, t('studio.userOnly'))
                  : null
              ),
              h('p', { className: 'dsh-skp-previewDesc' },
                inspection.skill?.description || t('studio.noDescription')
              ),
              h('p', { className: 'dsh-skp-previewMeta' },
                t('studio.target'), ' ',
                h('code', null, inspection.targetDisplay ?? '')
              )
            )
          ),
        inspection === null || inspection.conflict === null
          ? null
          : h('div', { className: 'dsh-skp-conflict' },
            h('span', { className: 'dsh-skp-conflictIcon', 'aria-hidden': true }, h(WarningIcon, { size: 14 })),
            h('span', { className: 'dsh-skp-conflictText' },
              h('span', { className: 'dsh-skp-conflictTitle' }, t('studio.conflictTitle')),
              t('studio.conflictBody', { name: inspection.conflict.name })
            )
          )
      );
      const footer = h(React.Fragment, null,
        h('button', {
          type: 'button',
          className: 'dsh-skp-btn dsh-skp-btnSecondary',
          disabled: locked,
          onClick: onClose,
        }, t('studio.cancel')),
        h('button', {
          type: 'button',
          className: 'dsh-skp-btn dsh-skp-btnPrimary',
          disabled: locked || inspection === null,
          onClick: install,
        }, busyInstalling
          ? t('studio.installing')
          : inspection !== null && inspection.conflict !== null
            ? t('studio.replaceAction')
            : t('studio.installAction'))
      );

      return h(ModalFrame, {
        t,
        title: t('studio.installTitle'),
        onClose,
        locked,
        body,
        footer,
      });
    }

    function DeleteDialog({ t, skill, rootDisplay, onClose, onDeleted }) {
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState(null);

      const remove = async () => {
        if (busy) return;
        setBusy(true);
        setError(null);
        try {
          const result = await libraryRequest('/delete', {
            method: 'POST',
            body: { entry: skill.entry },
          });
          onDeleted(result);
        } catch (removeError) {
          setBusy(false);
          setError(t('studio.removeError', { message: errorMessage(removeError) }));
        }
      };

      const body = h(React.Fragment, null,
        h('p', null, t('studio.removeDesc', { name: skill.name, path: rootDisplay })),
        error === null ? null : h(AlertBanner, { kind: 'error' }, error)
      );
      const footer = h(React.Fragment, null,
        h('button', {
          type: 'button',
          className: 'dsh-skp-btn dsh-skp-btnSecondary',
          disabled: busy,
          onClick: onClose,
        }, t('studio.cancel')),
        h('button', {
          type: 'button',
          className: 'dsh-skp-btn dsh-skp-btnDanger',
          disabled: busy,
          onClick: remove,
        }, busy ? t('studio.removing') : t('studio.removeAction'))
      );

      return h(ModalFrame, {
        t,
        title: t('studio.removeTitle'),
        onClose,
        locked: busy,
        body,
        footer,
      });
    }

    const inject = ['slots', 'locale', 'remote', 'remote.skills', 'remote.directoryPicker', 'sessions', 'sidebarRight'];

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'skill-picker: dictionaries');
      ctx.effect(() => {
        const style = document.createElement('style');
        style.setAttribute('data-skill-picker-style', '');
        style.textContent = CSS;
        document.head.appendChild(style);
        return () => style.remove();
      }, 'skill-picker: styles');
      const t = ctx.locale.bind(NS);

      const pickFolder = async () => {
        try {
          const picker = ctx.remote.directoryPicker;
          if (!picker || typeof picker.pick !== 'function') {
            return { ok: false, unavailable: true };
          }
          return await picker.pick();
        } catch (error) {
          return { ok: false, error: { message: errorMessage(error) } };
        }
      };

      ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: 'skills',
        locale: NS,
        inject: () => ({ pickFolder }),
      }, SkillsPage));

      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: 'skills',
        order: 2,
        locale: NS,
        label: () => t('nav.label'),
      }, SkillIcon));

      const controllers = new Map();
      const controllerFor = (sessionId) => {
        let controller = controllers.get(sessionId);
        if (controller === undefined) {
          controller = new SkillPickerSession(ctx, sessionId);
          controllers.set(sessionId, controller);
        }
        return controller;
      };

      const focusComposer = (sessionId) => {
        try {
          const binding = ctx.sessions.binding(sessionId);
          if (binding === undefined) return;
          binding.ctx.get('conversation')?.input?.for?.(binding.ctx)?.focus?.();
        } catch {
          // Focus is a convenience; the inserted token is already in the draft.
        }
      };

      const isAvailable = (sessionId) => {
        try {
          return ctx.sessions.subagentAddress?.(sessionId) === undefined;
        } catch {
          return false;
        }
      };

      const inspectSkill = (sessionId, skill) => {
        if (!skill || typeof skill.path !== 'string' || skill.path === '') return;
        const cwd = ctx.sessions.list.getSnapshot().byId[sessionId]?.cwd;
        ctx.sidebarRight.openResource(fileAddressFor(sessionId, cwd, skill.path));
      };

      ctx.effect(() => () => {
        for (const controller of controllers.values()) controller.dispose();
        controllers.clear();
      }, 'skill-picker: session controllers');

      ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
        name: 'conversation.input.left',
        id: 'skill-picker',
        order: 20,
        locale: NS,
        inject: (sessionId) => ({
          controller: controllerFor(sessionId),
          available: isAvailable(sessionId),
        }),
      }, SkillPickerTrigger));

      ctx.slots.inject('conversation.input.overlay', () => ctx.slots.register({
        name: 'conversation.input.overlay',
        id: 'skill-picker',
        order: 10,
        locale: NS,
        inject: (sessionId) => ({
          controller: controllerFor(sessionId),
          available: isAvailable(sessionId),
          focusComposer: () => focusComposer(sessionId),
          inspectSkill: (skill) => inspectSkill(sessionId, skill),
        }),
      }, SkillPickerPanel));
    }

    return { inject, apply };
  },
});
