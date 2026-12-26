/**
 * Host half of the Skill Picker bundle.
 *
 * The Client module owns the composer button, the picker, skill insertion and
 * the Skills library page. This half exposes a small, same-origin management
 * API over the user skill directory and bundled skill assets shipped with DSH packages.
 */
import { cp, lstat, mkdir, mkdtemp, readdir, readFile, realpath, rename, rm, stat } from 'node:fs/promises';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const API_BASE = '/skill-picker/api';
const PLUGIN_VERSION = '1.2.1';
const MAX_BODY_BYTES = 64 * 1024;
const SKILL_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

function dshHome() {
  const configured = process.env.DSH_HOME;
  return configured && configured.trim() !== ''
    ? resolve(configured)
    : join(homedir(), '.dsh');
}

function userSkillsRoot() {
  return join(dshHome(), 'skills');
}

function displayPath(absolutePath) {
  const home = homedir();
  const rel = relative(home, absolutePath);
  if (rel === '') return '~';
  if (rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel)) {
    return `~${sep}${rel}`;
  }
  return absolutePath;
}

function isSameOrInside(child, parent) {
  const rel = relative(resolve(parent), resolve(child));
  return rel === '' || (rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel));
}

function parseScalar(raw) {
  const value = raw.trim();
  if (value === '') return '';
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value.startsWith('"') && value.endsWith('"')) {
    try {
      return JSON.parse(value);
    } catch {
      return value.slice(1, -1);
    }
  }
  if (value.startsWith("'") && value.endsWith("'")) {
    return value.slice(1, -1).replace(/''/g, "'");
  }
  return value;
}

function blockScalar(lines, folded) {
  if (!folded) return lines.join('\n').trim();
  let result = '';
  for (const line of lines) {
    if (line.trim() === '') {
      result += '\n';
      continue;
    }
    if (result !== '' && !result.endsWith('\n')) result += ' ';
    result += line.trim();
  }
  return result.trim();
}

function parseFrontmatter(source) {
  const lines = source.split(/\r?\n/);
  const fields = {};
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (line.trim() === '' || line.trimStart().startsWith('#')) continue;
    if (/^\s/.test(line)) continue;
    const match = /^([A-Za-z0-9_-]+):(?:\s*(.*))?$/.exec(line);
    if (match === null) continue;
    const key = match[1];
    const written = (match[2] ?? '').trim();

    if (/^[|>][+-]?\d*$/.test(written)) {
      const block = [];
      let cursor = index + 1;
      while (cursor < lines.length) {
        const next = lines[cursor];
        if (next.trim() === '') {
          block.push('');
          cursor += 1;
          continue;
        }
        if (!/^\s/.test(next)) break;
        block.push(next);
        cursor += 1;
      }
      while (block.length > 0 && block[block.length - 1].trim() === '') block.pop();
      const nonEmpty = block.filter((entry) => entry.trim() !== '');
      const indent = nonEmpty.length === 0
        ? 0
        : Math.min(...nonEmpty.map((entry) => entry.match(/^\s*/)[0].length));
      const content = block.map((entry) => entry.slice(Math.min(indent, entry.length)));
      fields[key] = blockScalar(content, written.startsWith('>'));
      index = cursor - 1;
      continue;
    }

    if (written === '') {
      let cursor = index + 1;
      while (cursor < lines.length && (lines[cursor].trim() === '' || /^\s/.test(lines[cursor]))) {
        cursor += 1;
      }
      fields[key] = '';
      index = cursor - 1;
      continue;
    }

    fields[key] = parseScalar(written);
  }
  return fields;
}

function parseSkillText(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(text);
  if (match === null) {
    throw new ApiError(400, 'invalid-skill', 'SKILL.md 缺少 YAML frontmatter。');
  }
  const fields = parseFrontmatter(match[1]);
  const name = typeof fields.name === 'string' ? fields.name.trim() : '';
  const description = typeof fields.description === 'string' ? fields.description.trim() : '';
  if (!SKILL_NAME.test(name)) {
    throw new ApiError(400, 'invalid-skill', '技能名必须是小写字母、数字和连字符，例如 my-skill。');
  }
  if (description === '') {
    throw new ApiError(400, 'invalid-skill', '技能必须提供 description。');
  }
  const whenToUse = typeof fields.whenToUse === 'string' && fields.whenToUse.trim() !== ''
    ? fields.whenToUse.trim()
    : undefined;
  return {
    name,
    description,
    ...(whenToUse === undefined ? {} : { whenToUse }),
    modelInvocable: fields['disable-model-invocation'] !== true,
    userInvocable: fields['user-invocable'] !== false,
    instructions: text.slice(match[0].length).trim(),
  };
}

async function pathExists(path) {
  try {
    await lstat(path);
    return true;
  } catch (error) {
    if (error && error.code === 'ENOENT') return false;
    throw error;
  }
}

async function comparableRoot(root) {
  try {
    return await realpath(root);
  } catch (error) {
    if (error && error.code === 'ENOENT') return resolve(root);
    throw error;
  }
}

async function readSkillAt(filePath, entry) {
  let text;
  try {
    text = await readFile(filePath, 'utf8');
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      throw new ApiError(400, 'missing-skill-file', '文件夹里没有 SKILL.md。');
    }
    throw new ApiError(400, 'unreadable-skill', `无法读取 SKILL.md：${error instanceof Error ? error.message : String(error)}`);
  }
  return { ...parseSkillText(text), entry };
}

async function scanUserSkills(root) {
  const skills = [];
  const warnings = [];
  let entries;
  try {
    entries = await readdir(root, { withFileTypes: true });
  } catch (error) {
    if (error && error.code === 'ENOENT') return { skills, warnings };
    throw error;
  }

  for (const dirent of entries) {
    if (dirent.name.startsWith('.')) continue;
    let skillFile;
    let directory;
    let kind;
    if (dirent.isDirectory()) {
      directory = join(root, dirent.name);
      skillFile = join(directory, 'SKILL.md');
      if (!existsSync(skillFile)) continue;
      kind = 'directory';
    } else if (dirent.isFile() && /\.md$/i.test(dirent.name)) {
      directory = root;
      skillFile = join(root, dirent.name);
      kind = 'file';
    } else {
      continue;
    }

    try {
      const parsed = await readSkillAt(skillFile, dirent.name);
      skills.push({
        id: `user:${dirent.name}`,
        source: 'user',
        writable: true,
        kind,
        entry: dirent.name,
        path: skillFile,
        directory,
        ...parsed,
      });
    } catch (error) {
      warnings.push({
        source: 'user',
        entry: dirent.name,
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  skills.sort((left, right) => left.name.localeCompare(right.name) || left.entry.localeCompare(right.entry));
  return { skills, warnings };
}

function appRootCandidates() {
  const starts = [];
  if (process.env.DSH_APP_ROOT) starts.push(process.env.DSH_APP_ROOT);
  if (process.resourcesPath) starts.push(join(process.resourcesPath, 'app'));
  if (process.argv[1]) starts.push(process.argv[1]);
  starts.push(process.cwd());
  if (import.meta.url) starts.push(fileURLToPath(import.meta.url));

  const directories = new Set();
  for (const start of starts) {
    let current = resolve(start);
    try {
      if (existsSync(current) && !statSync(current).isDirectory()) current = dirname(current);
    } catch {
      current = dirname(current);
    }
    for (let depth = 0; depth < 12; depth += 1) {
      directories.add(current);
      const parent = dirname(current);
      if (parent === current) break;
      current = parent;
    }
  }
  return [...directories];
}

function bundledSkillAssetRoots() {
  const results = [];
  const seen = new Set();
  for (const root of appRootCandidates()) {
    const scopeDir = join(root, 'node_modules', '@deepseek-ai');
    let packages;
    try {
      packages = readdirSync(scopeDir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of packages) {
      if (!entry.isDirectory()) continue;
      const assets = join(scopeDir, entry.name, 'assets');
      let children;
      try {
        children = readdirSync(assets, { withFileTypes: true });
      } catch {
        continue;
      }
      const hasSkill = children.some((child) =>
        child.isDirectory() && existsSync(join(assets, child.name, 'SKILL.md')));
      if (!hasSkill) continue;
      const key = assets.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      results.push({ root: assets, packageName: entry.name });
    }
  }
  return results;
}

async function scanBundledSkills() {
  const skills = [];
  const warnings = [];
  for (const { root, packageName } of bundledSkillAssetRoots()) {
    let entries;
    try {
      entries = await readdir(root, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const dirent of entries) {
      if (!dirent.isDirectory()) continue;
      const directory = join(root, dirent.name);
      const skillFile = join(directory, 'SKILL.md');
      if (!existsSync(skillFile)) continue;
      try {
        const parsed = await readSkillAt(skillFile, dirent.name);
        skills.push({
          id: `bundled:${packageName}:${dirent.name}`,
          source: 'bundled',
          writable: false,
          kind: 'directory',
          entry: dirent.name,
          path: skillFile,
          directory,
          ...parsed,
        });
      } catch (error) {
        warnings.push({
          source: 'bundled',
          entry: dirent.name,
          message: error instanceof Error ? error.message : String(error),
        });
      }
    }
  }
  skills.sort((left, right) => left.name.localeCompare(right.name));
  return { skills, warnings };
}

async function inspectFolder(inputPath) {
  if (typeof inputPath !== 'string' || inputPath.trim() === '' || inputPath.length > 4096) {
    throw new ApiError(400, 'invalid-path', '请选择一个技能文件夹。');
  }
  const requested = inputPath.trim();
  if (!isAbsolute(requested)) {
    throw new ApiError(400, 'invalid-path', '技能文件夹必须使用绝对路径。');
  }

  let source;
  try {
    source = await realpath(requested);
  } catch {
    throw new ApiError(404, 'not-found', '找不到这个文件夹。');
  }
  const info = await stat(source).catch(() => undefined);
  if (info === undefined || !info.isDirectory()) {
    throw new ApiError(400, 'not-directory', '选择的路径不是文件夹。');
  }

  const root = userSkillsRoot();
  const realRoot = await comparableRoot(root);
  if (isSameOrInside(source, realRoot) || isSameOrInside(realRoot, source)) {
    throw new ApiError(400, 'unsafe-source', '不能从用户技能目录自身安装技能，请选择另一个文件夹。');
  }

  const parsed = await readSkillAt(join(source, 'SKILL.md'), basename(source));
  const all = await scanUserSkills(root);
  const conflict = all.skills.find((skill) => skill.name === parsed.name) ?? null;
  const target = conflict !== null && conflict.kind === 'directory'
    ? conflict.directory
    : join(root, parsed.name);

  return {
    source,
    skill: parsed,
    target,
    conflict: conflict === null
      ? null
      : { name: conflict.name, entry: conflict.entry, kind: conflict.kind, path: conflict.path },
  };
}

async function installSkill(inputPath, replace) {
  const inspected = await inspectFolder(inputPath);
  if (inspected.conflict !== null && replace !== true) {
    throw new ApiError(409, 'conflict', `已存在同名技能“${inspected.skill.name}”，请确认替换。`);
  }

  const root = userSkillsRoot();
  const stageBase = await mkdtemp(join(dshHome(), '.skill-picker-stage-'));
  let backupBase;
  let keepBackup = false;
  try {
    const staged = join(stageBase, 'skill');
    await cp(inspected.source, staged, {
      recursive: true,
      filter: (source) => {
        const name = basename(source);
        return name !== '.git' && name !== '.DS_Store' && name !== 'Thumbs.db';
      },
    });

    await mkdir(root, { recursive: true });
    if (inspected.conflict !== null) {
      backupBase = await mkdtemp(join(dshHome(), '.skill-picker-backup-'));
      await rename(inspected.conflict.path, join(backupBase, 'entry'));
    } else if (await pathExists(inspected.target)) {
      throw new ApiError(409, 'target-exists', '目标位置已经存在同名文件或文件夹，无法安装。');
    }

    const target = inspected.target;
    if (!isSameOrInside(target, root)) {
      throw new ApiError(400, 'unsafe-target', '目标位置不在用户技能目录中，已取消安装。');
    }

    try {
      await rename(staged, target);
    } catch (error) {
      if (backupBase !== undefined) {
        try {
          await rename(join(backupBase, 'entry'), inspected.conflict.path);
          await rm(backupBase, { recursive: true, force: true });
          backupBase = undefined;
        } catch {
          keepBackup = true;
        }
      }
      throw new ApiError(400, 'install-failed', `安装失败：${error instanceof Error ? error.message : String(error)}`);
    }

    if (backupBase !== undefined) {
      try {
        await rm(backupBase, { recursive: true, force: true });
        backupBase = undefined;
      } catch {
        // A stale hidden backup is harmless; the installed copy is already in place.
      }
    }

    return {
      name: inspected.skill.name,
      target,
      replaced: inspected.conflict !== null,
    };
  } finally {
    await rm(stageBase, { recursive: true, force: true }).catch(() => undefined);
    if (backupBase !== undefined && !keepBackup) {
      await rm(backupBase, { recursive: true, force: true }).catch(() => undefined);
    }
  }
}

async function deleteSkill(entry) {
  if (typeof entry !== 'string' || entry === '' || entry.length > 255
    || entry === '.' || entry === '..' || entry.startsWith('.')
    || entry.includes('/') || entry.includes('\\')) {
    throw new ApiError(400, 'invalid-entry', '技能条目名称无效。');
  }

  const root = userSkillsRoot();
  const all = await scanUserSkills(root);
  const skill = all.skills.find((candidate) => candidate.entry === entry);
  if (skill === undefined) {
    throw new ApiError(404, 'not-found', '没有找到这个用户技能。');
  }

  const target = join(root, entry);
  if (!isSameOrInside(target, root)) {
    throw new ApiError(400, 'unsafe-target', '技能位置不在用户技能目录中。');
  }
  await rm(target, { recursive: true, force: true });
  return { name: skill.name, entry };
}

function sendJson(res, status, payload) {
  if (res.writableEnded) return;
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.setHeader('x-content-type-options', 'nosniff');
  res.end(JSON.stringify(payload));
}

function requireMethod(req, res, method) {
  if (req.method === method) return true;
  res.statusCode = 405;
  res.setHeader('allow', method);
  res.end();
  return false;
}

async function readJson(req) {
  const contentType = String(req.headers['content-type'] ?? '').toLowerCase();
  if (!contentType.startsWith('application/json')) {
    throw new ApiError(415, 'unsupported-media-type', '请求必须使用 application/json。');
  }

  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.byteLength;
    if (total > MAX_BODY_BYTES) {
      throw new ApiError(413, 'payload-too-large', '请求体过大。');
    }
    chunks.push(chunk);
  }
  let parsed;
  try {
    parsed = JSON.parse(Buffer.concat(chunks, total).toString('utf8'));
  } catch {
    throw new ApiError(400, 'invalid-json', '请求体不是有效的 JSON。');
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new ApiError(400, 'invalid-json', '请求体必须是 JSON 对象。');
  }
  return parsed;
}

/**
 * DSH 0.3 authenticates named WebServer routes before dispatch through the
 * route's auth policy. This wrapper only turns handler errors into JSON.
 */
function guard(ctx, handler) {
  return async (req, res, peer) => {
    try {
      await handler(req, res, peer);
    } catch (error) {
      if (res.headersSent) {
        res.destroy();
        return;
      }
      if (error instanceof ApiError) {
        sendJson(res, error.status, { ok: false, code: error.code, message: error.message });
        return;
      }
      ctx.logger?.warn?.(error);
      sendJson(res, 500, { ok: false, code: 'internal', message: '服务器内部错误。' });
    }
  };
}

async function handleList(req, res) {
  if (!requireMethod(req, res, 'GET')) return;
  const root = userSkillsRoot();
  const user = await scanUserSkills(root);
  const bundled = await scanBundledSkills();
  const withoutInstructions = ({ instructions, ...skill }) => skill;
  sendJson(res, 200, {
    ok: true,
    root,
    rootDisplay: displayPath(root),
    skills: [...user.skills, ...bundled.skills].map(withoutInstructions),
    warnings: [...user.warnings, ...bundled.warnings],
  });
}

async function handleHealth(req, res) {
  if (!requireMethod(req, res, 'GET')) return;
  sendJson(res, 200, {
    ok: true,
    plugin: '@local/skill-picker',
    version: PLUGIN_VERSION,
  });
}

async function handleRead(req, res) {
  if (!requireMethod(req, res, 'POST')) return;
  const body = await readJson(req);
  const source = body.source === 'user' || body.source === 'bundled' ? body.source : undefined;
  const entry = typeof body.entry === 'string' ? body.entry : '';
  if (source === undefined || entry === '') {
    throw new ApiError(400, 'invalid-request', '缺少技能标识。');
  }
  const scanned = source === 'user'
    ? await scanUserSkills(userSkillsRoot())
    : await scanBundledSkills();
  const skill = scanned.skills.find((item) => item.entry === entry && item.source === source);
  if (skill === undefined) {
    throw new ApiError(404, 'not-found', '技能不存在。');
  }
  sendJson(res, 200, { ok: true, skill });
}

async function handleInspect(req, res) {
  if (!requireMethod(req, res, 'POST')) return;
  const body = await readJson(req);
  const inspected = await inspectFolder(body.path);
  sendJson(res, 200, {
    ok: true,
    source: inspected.source,
    sourceDisplay: displayPath(inspected.source),
    target: inspected.target,
    targetDisplay: displayPath(inspected.target),
    skill: inspected.skill,
    conflict: inspected.conflict,
  });
}

async function handleInstall(req, res) {
  if (!requireMethod(req, res, 'POST')) return;
  const body = await readJson(req);
  const installed = await installSkill(body.path, body.replace === true);
  sendJson(res, 200, {
    ok: true,
    skill: { name: installed.name },
    target: installed.target,
    targetDisplay: displayPath(installed.target),
    replaced: installed.replaced,
  });
}

async function handleDelete(req, res) {
  if (!requireMethod(req, res, 'POST')) return;
  const body = await readJson(req);
  const removed = await deleteSkill(body.entry);
  sendJson(res, 200, { ok: true, name: removed.name, entry: removed.entry });
}

export const inject = ['webServer'];

export function apply(ctx) {
  ctx.effect(() => {
    const disposers = [
      ctx.webServer.register({
        kind: 'exact',
        path: `${API_BASE}/skills`,
        auth: 'required',
        handler: guard(ctx, handleList),
      }),
      ctx.webServer.register({
        kind: 'exact',
        path: `${API_BASE}/health`,
        auth: 'required',
        handler: guard(ctx, handleHealth),
      }),
      ctx.webServer.register({
        kind: 'exact',
        path: `${API_BASE}/inspect`,
        auth: 'required',
        handler: guard(ctx, handleInspect),
      }),
      ctx.webServer.register({
        kind: 'exact',
        path: `${API_BASE}/read`,
        auth: 'required',
        handler: guard(ctx, handleRead),
      }),
      ctx.webServer.register({
        kind: 'exact',
        path: `${API_BASE}/install`,
        auth: 'required',
        handler: guard(ctx, handleInstall),
      }),
      ctx.webServer.register({
        kind: 'exact',
        path: `${API_BASE}/delete`,
        auth: 'required',
        handler: guard(ctx, handleDelete),
      }),
    ];
    return () => {
      for (const dispose of disposers) dispose?.();
    };
  }, 'skill-picker: skill management API');
}
