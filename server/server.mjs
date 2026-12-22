#!/usr/bin/env node
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const UI_HTML_PATH = process.env.WORK_NOTEBOOK_HTML || path.join(PLUGIN_ROOT, 'ui', 'app.html');
const DEFAULT_NOTES_ROOT = path.resolve(
  process.env.WORK_NOTEBOOK_DIR || path.join(os.homedir(), 'Documents', 'Antigravity-Notes')
);

function parseDataDirArg() {
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith('--data_dir=')) {
      const val = arg.slice('--data_dir='.length).trim();
      if (val && !val.includes('${PLUGIN_DATA}')) return path.resolve(val);
    }
  }
  if (process.env.WORK_NOTEBOOK_DATA_DIR) {
    return path.resolve(process.env.WORK_NOTEBOOK_DATA_DIR);
  }
  return path.join(os.homedir(), '.gemini', 'config', 'plugin-data', 'work-notebook');
}

const DATA_DIR = parseDataDirArg();
const SETTINGS_PATH = path.join(DATA_DIR, 'settings.json');
const LEGACY_SETTINGS_PATH = path.join(DEFAULT_NOTES_ROOT, '.work-notebook.json');

const DEFAULT_SETTINGS = {
  version: 2,
  language: 'zh',
  notesDir: DEFAULT_NOTES_ROOT,
};

let currentLang = 'zh';

const MESSAGES = {
  zh: {
    invalidSegment: (p) => `非法路径片段: "${p}"`,
    invalidChars: (p) => `名称包含不支持的字符: "${p}"`,
    notesDirAbsolute: '文档保存目录必须是绝对路径',
    pathTraversal: '路径越界，拒绝访问工作本目录之外的文件',
    noteTitleEmpty: '笔记标题不能为空',
    folderNameEmpty: '文件夹名称不能为空',
    folderMaxDepth: (n) => `目录最多支持 ${n} 级`,
    cannotDeleteRoot: '不能删除根目录',
    folderNotEmpty: '该目录非空，请先清空或移走其中的笔记后再删除',
    fileBusy: '目录或文件正被其他程序占用，请关闭占用的终端或编辑器后重试',
    targetNoteExists: (p) => `目标笔记已存在: ${p}`,
    targetFolderExists: (p) => `目标目录已存在: ${p}`,
    cannotMoveIntoSelf: '不能将目录移动到自身子目录下',
    notValidFolder: (p) => `不是有效目录: ${p}`,
    unknownTool: (name) => `未知工具: ${name}`,
    execFailed: (msg) => `执行失败: ${msg}`,
  },
  en: {
    invalidSegment: (p) => `Invalid path segment: "${p}"`,
    invalidChars: (p) => `Name contains unsupported characters: "${p}"`,
    notesDirAbsolute: 'Notes storage directory must be an absolute path',
    pathTraversal: 'Path escapes the notes directory',
    noteTitleEmpty: 'Note title cannot be empty',
    folderNameEmpty: 'Folder name cannot be empty',
    folderMaxDepth: (n) => `Folders support up to ${n} levels`,
    cannotDeleteRoot: 'Cannot delete the root directory',
    folderNotEmpty: 'Folder is not empty. Move or delete its contents first.',
    fileBusy: 'Directory or file is in use by another program. Close it and try again.',
    targetNoteExists: (p) => `Target note already exists: ${p}`,
    targetFolderExists: (p) => `Target folder already exists: ${p}`,
    cannotMoveIntoSelf: 'Cannot move a folder into its own subfolder',
    notValidFolder: (p) => `Not a valid folder: ${p}`,
    unknownTool: (name) => `Unknown tool: ${name}`,
    execFailed: (msg) => `Error: ${msg}`,
  },
};

function msg(key, ...args) {
  const dict = MESSAGES[currentLang] || MESSAGES.zh;
  const val = dict[key];
  return typeof val === 'function' ? val(...args) : val ?? key;
}

const APP_URI = 'ui://work-notebook/app.html';
const SERVER_INFO = { name: 'work-notebook', version: '1.0.0' };
const MAX_FOLDER_DEPTH = 2;
const INVALID_SEGMENT_RE = /[<>:"|?*\x00-\x1f]/;

function normalizeRelPath(input = '') {
  const cleaned = String(input || '')
    .replace(/\\/g, '/')
    .replace(/^\/+|\/+$/g, '')
    .replace(/\/+/g, '/');
  if (!cleaned) return '';
  const parts = cleaned.split('/');
  for (const part of parts) {
    if (!part || part === '.' || part === '..') {
      throw new Error(msg('invalidSegment', part));
    }
    if (INVALID_SEGMENT_RE.test(part)) {
      throw new Error(msg('invalidChars', part));
    }
  }
  return parts.join('/');
}

function sanitizeFileName(name) {
  return String(name || '')
    .trim()
    .replace(/[\\/:*?"<>|\x00-\x1f]/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/^\.+|\.+$/g, '');
}

function ensureMdExtension(relPath) {
  return relPath.toLowerCase().endsWith('.md') ? relPath : `${relPath}.md`;
}

function normalizeFsPath(p = '') {
  const cleaned = String(p || '')
    .trim()
    .replace(/^["']|["']$/g, '');
  if (!cleaned) return '';
  if (cleaned === '~') return os.homedir();
  if (cleaned.startsWith('~/') || cleaned.startsWith('~\\')) {
    return path.resolve(os.homedir(), cleaned.slice(2));
  }
  return cleaned.replace(/[\\/]+/g, path.sep).replace(/[\\/]+$/, '');
}

function normalizeNotesDir(p = '') {
  const norm = normalizeFsPath(p);
  if (!norm) return DEFAULT_NOTES_ROOT;
  if (!path.isAbsolute(norm)) {
    throw new Error(msg('notesDirAbsolute'));
  }
  return path.resolve(norm);
}

function sanitizeSettings(raw = {}, strictNotesDir = false) {
  const lang = raw?.language === 'en' ? 'en' : 'zh';
  let notesDir = DEFAULT_NOTES_ROOT;
  if (raw?.notesDir !== undefined && String(raw.notesDir).trim()) {
    if (strictNotesDir) {
      notesDir = normalizeNotesDir(raw.notesDir);
    } else {
      try {
        notesDir = normalizeNotesDir(raw.notesDir);
      } catch {
        notesDir = DEFAULT_NOTES_ROOT;
      }
    }
  }
  return {
    version: 2,
    language: lang,
    notesDir,
  };
}

function enrichSettings(settings) {
  return {
    ...settings,
    defaultNotesDir: DEFAULT_NOTES_ROOT,
    settingsFile: SETTINGS_PATH,
  };
}

async function loadSettings() {
  try {
    const text = await fs.readFile(SETTINGS_PATH, 'utf8');
    const loaded = sanitizeSettings(JSON.parse(text), false);
    currentLang = loaded.language;
    return loaded;
  } catch {
    const def = sanitizeSettings(DEFAULT_SETTINGS, false);
    currentLang = def.language;
    return def;
  }
}

async function persistSettings(partial = {}) {
  const current = await loadSettings();
  const nextLang = partial?.language === 'en' ? 'en' : partial?.language === 'zh' ? 'zh' : current.language;
  currentLang = nextLang;

  const merged = sanitizeSettings(
    {
      ...current,
      ...partial,
      language: nextLang,
    },
    true
  );
  await fs.mkdir(merged.notesDir, { recursive: true });
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(SETTINGS_PATH, JSON.stringify(merged, null, 2) + '\n', 'utf8');
  return merged;
}

async function getNotesRoot() {
  const settings = await loadSettings();
  const root = settings.notesDir || DEFAULT_NOTES_ROOT;
  await fs.mkdir(root, { recursive: true });
  return root;
}

function resolveInsideRoot(notesRoot, relPath) {
  const norm = normalizeRelPath(relPath);
  const full = path.resolve(notesRoot, norm);
  const rootWithSep = notesRoot.endsWith(path.sep) ? notesRoot : notesRoot + path.sep;
  if (full !== notesRoot && !full.startsWith(rootWithSep)) {
    throw new Error(msg('pathTraversal'));
  }
  return { norm, full };
}

function extractTitle(relPath, content = '') {
  const match = String(content).match(/^\s*#\s+(.+?)\s*$/m);
  if (match && match[1]) return match[1].trim();
  const base = path.posix.basename(relPath);
  return base.replace(/\.md$/i, '');
}

function extractSnippet(content = '') {
  const lines = String(content)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && !l.startsWith('```') && !l.startsWith('---'));
  const text = lines.slice(0, 2).join(' ').replace(/[*_`>#\[\]]/g, '');
  return text.length > 90 ? `${text.slice(0, 90)}…` : text;
}

async function scanDirectory(notesRoot, relDir = '', folders = [], notes = []) {
  const { full } = resolveInsideRoot(notesRoot, relDir);
  let entries;
  try {
    entries = await fs.readdir(full, { withFileTypes: true });
  } catch {
    return { folders, notes };
  }

  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const childRel = relDir ? `${relDir}/${entry.name}` : entry.name;
    const childFull = path.join(full, entry.name);
    if (entry.isDirectory()) {
      folders.push(childRel);
      await scanDirectory(notesRoot, childRel, folders, notes);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      try {
        const [stat, content] = await Promise.all([
          fs.stat(childFull),
          fs.readFile(childFull, 'utf8'),
        ]);
        notes.push({
          path: childRel,
          name: entry.name.replace(/\.md$/i, ''),
          title: extractTitle(childRel, content),
          folder: relDir,
          updatedAt: stat.mtime.toISOString(),
          size: stat.size,
          snippet: extractSnippet(content),
        });
      } catch {
        // Ignore unreadable files
      }
    }
  }
  return { folders, notes };
}

async function getWorkspaceData(folderFilter = '') {
  const notesRoot = await getNotesRoot();
  const { folders, notes } = await scanDirectory(notesRoot, '');

  folders.sort((a, b) => {
    const pa = a.split('/');
    const pb = b.split('/');
    const len = Math.min(pa.length, pb.length);
    for (let i = 0; i < len; i++) {
      if (pa[i] !== pb[i]) return pa[i].localeCompare(pb[i], 'zh-CN');
    }
    return pa.length - pb.length;
  });
  notes.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  let filteredNotes = notes;
  if (folderFilter) {
    const normFolder = normalizeRelPath(folderFilter);
    filteredNotes = notes.filter(
      (n) => n.folder === normFolder || n.folder.startsWith(`${normFolder}/`)
    );
  }

  return {
    rootDir: notesRoot,
    folders,
    notes: filteredNotes,
    totalCount: notes.length,
  };
}

async function readNoteFile(relPath) {
  const notesRoot = await getNotesRoot();
  const norm = ensureMdExtension(normalizeRelPath(relPath));
  const { full } = resolveInsideRoot(notesRoot, norm);
  const [stat, content] = await Promise.all([
    fs.stat(full),
    fs.readFile(full, 'utf8'),
  ]);
  const folder = path.posix.dirname(norm) === '.' ? '' : path.posix.dirname(norm);
  return {
    path: norm,
    name: path.posix.basename(norm).replace(/\.md$/i, ''),
    title: extractTitle(norm, content),
    folder,
    content,
    updatedAt: stat.mtime.toISOString(),
    size: stat.size,
  };
}

async function saveNoteFile({ path: rawPath, folder, title, content = '' }) {
  const notesRoot = await getNotesRoot();
  let targetRel = '';
  if (rawPath) {
    targetRel = ensureMdExtension(normalizeRelPath(rawPath));
  } else {
    const safeTitle = sanitizeFileName(title || (currentLang === 'en' ? 'Untitled' : '未命名笔记'));
    if (!safeTitle) throw new Error(msg('noteTitleEmpty'));
    const normFolder = folder ? normalizeRelPath(folder) : '';
    targetRel = ensureMdExtension(normFolder ? `${normFolder}/${safeTitle}` : safeTitle);
  }

  const { full } = resolveInsideRoot(notesRoot, targetRel);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, String(content), 'utf8');
  return { note: await readNoteFile(targetRel), fullPath: full };
}

async function appendNoteFile({ path: rawPath, folder, title, content = '' }) {
  const notesRoot = await getNotesRoot();
  let targetRel = '';
  if (rawPath) {
    targetRel = ensureMdExtension(normalizeRelPath(rawPath));
  } else {
    const safeTitle = sanitizeFileName(title || (currentLang === 'en' ? 'Untitled' : '未命名笔记'));
    if (!safeTitle) throw new Error(msg('noteTitleEmpty'));
    const normFolder = folder ? normalizeRelPath(folder) : '';
    targetRel = ensureMdExtension(normFolder ? `${normFolder}/${safeTitle}` : safeTitle);
  }
  const { full } = resolveInsideRoot(notesRoot, targetRel);
  await fs.mkdir(path.dirname(full), { recursive: true });
  let existing = '';
  try {
    existing = await fs.readFile(full, 'utf8');
  } catch {
    existing = '';
  }
  const separator = existing && !existing.endsWith('\n') ? '\n\n' : existing ? '\n' : '';
  const merged = `${existing}${separator}${String(content)}`;
  await fs.writeFile(full, merged, 'utf8');
  return { note: await readNoteFile(targetRel), fullPath: full };
}

async function searchNoteFiles(query, folderFilter = '') {
  const q = String(query || '').trim().toLowerCase();
  const data = await getWorkspaceData(folderFilter);
  if (!q) {
    return { query: '', matches: data.notes };
  }
  const matches = [];
  for (const note of data.notes) {
    const { full } = resolveInsideRoot(data.rootDir, note.path);
    let content = '';
    try {
      content = await fs.readFile(full, 'utf8');
    } catch {
      continue;
    }
    const haystack = `${note.path}\n${note.title}\n${content}`.toLowerCase();
    const idx = haystack.indexOf(q);
    if (idx !== -1) {
      const contentLower = content.toLowerCase();
      const cIdx = contentLower.indexOf(q);
      let matchSnippet = note.snippet;
      if (cIdx !== -1) {
        const start = Math.max(0, cIdx - 35);
        const end = Math.min(content.length, cIdx + q.length + 70);
        matchSnippet =
          (start > 0 ? '…' : '') +
          content.slice(start, end).replace(/\r?\n+/g, ' ') +
          (end < content.length ? '…' : '');
      }
      matches.push({ ...note, snippet: matchSnippet });
    }
  }
  return { query, matches };
}

async function createFolderDir(folderPath) {
  const notesRoot = await getNotesRoot();
  const norm = normalizeRelPath(folderPath);
  if (!norm) throw new Error(msg('folderNameEmpty'));
  if (norm.split('/').length > MAX_FOLDER_DEPTH) {
    throw new Error(msg('folderMaxDepth', MAX_FOLDER_DEPTH));
  }
  const { full } = resolveInsideRoot(notesRoot, norm);
  await fs.mkdir(full, { recursive: true });
  return { folder: norm };
}

async function deleteEntry(relPath) {
  const notesRoot = await getNotesRoot();
  const norm = normalizeRelPath(relPath);
  if (!norm) throw new Error(msg('cannotDeleteRoot'));
  const { full } = resolveInsideRoot(notesRoot, norm);
  const stat = await fs.stat(full);
  if (stat.isDirectory()) {
    const children = await fs.readdir(full);
    if (children.length > 0) {
      throw new Error(msg('folderNotEmpty'));
    }
    await fs.rmdir(full);
    return { deleted: norm, type: 'folder' };
  }
  await fs.unlink(full);
  return { deleted: norm, type: 'note' };
}

async function renameWithRetry(src, dest, retries = 3) {
  let lastErr;
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      await fs.rename(src, dest);
      return;
    } catch (err) {
      lastErr = err;
      if (err && (err.code === 'EBUSY' || err.code === 'EPERM' || err.code === 'EACCES')) {
        await new Promise((r) => setTimeout(r, 100 * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }
  if (lastErr && (lastErr.code === 'EBUSY' || lastErr.code === 'EPERM' || lastErr.code === 'EACCES')) {
    throw new Error(msg('fileBusy'));
  }
  throw lastErr;
}

async function renameNoteFile(oldPath, newPath) {
  const notesRoot = await getNotesRoot();
  const normOld = ensureMdExtension(normalizeRelPath(oldPath));
  const normNew = ensureMdExtension(normalizeRelPath(newPath));
  if (normOld === normNew) {
    return readNoteFile(normOld);
  }
  const { full: fullOld } = resolveInsideRoot(notesRoot, normOld);
  const { full: fullNew } = resolveInsideRoot(notesRoot, normNew);
  const isCaseOnly = normOld.toLowerCase() === normNew.toLowerCase();
  if (!isCaseOnly) {
    try {
      await fs.access(fullNew);
      throw new Error(msg('targetNoteExists', normNew));
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }
  }
  await fs.mkdir(path.dirname(fullNew), { recursive: true });
  if (isCaseOnly) {
    const tmpFull = `${fullOld}.__renaming_${Date.now()}`;
    await renameWithRetry(fullOld, tmpFull);
    await renameWithRetry(tmpFull, fullNew);
  } else {
    await renameWithRetry(fullOld, fullNew);
  }
  return readNoteFile(normNew);
}

async function renameFolderDir(oldFolder, newFolder) {
  const notesRoot = await getNotesRoot();
  const normOld = normalizeRelPath(oldFolder);
  const normNew = normalizeRelPath(newFolder);
  if (!normOld || !normNew) {
    throw new Error(msg('folderNameEmpty'));
  }
  if (normOld === normNew) {
    return { oldFolder: normOld, newFolder: normNew };
  }
  if (normNew.toLowerCase().startsWith(`${normOld.toLowerCase()}/`)) {
    throw new Error(msg('cannotMoveIntoSelf'));
  }
  if (normNew.split('/').length > MAX_FOLDER_DEPTH) {
    throw new Error(msg('folderMaxDepth', MAX_FOLDER_DEPTH));
  }
  const { full: fullOld } = resolveInsideRoot(notesRoot, normOld);
  const { full: fullNew } = resolveInsideRoot(notesRoot, normNew);
  const stat = await fs.stat(fullOld);
  if (!stat.isDirectory()) {
    throw new Error(msg('notValidFolder', normOld));
  }
  const isCaseOnlyRename = normOld.toLowerCase() === normNew.toLowerCase();
  if (!isCaseOnlyRename) {
    try {
      await fs.access(fullNew);
      throw new Error(msg('targetFolderExists', normNew));
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
    }
  }
  await fs.mkdir(path.dirname(fullNew), { recursive: true });
  if (isCaseOnlyRename) {
    const tmpFull = `${fullOld}.__renaming_${Date.now()}`;
    await renameWithRetry(fullOld, tmpFull);
    await renameWithRetry(tmpFull, fullNew);
  } else {
    await renameWithRetry(fullOld, fullNew);
  }
  return { oldFolder: normOld, newFolder: normNew };
}

const TOOLS = [
  {
    name: 'open_notebook',
    title: 'Work Notebook',
    description:
      '打开本地 Markdown 工作本界面（可在左侧菜单栏或右侧辅助面板打开），可选指定要定位的笔记路径或文件夹。',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: '可选：打开后默认选中的笔记相对路径。',
        },
        folder: {
          type: 'string',
          description: '可选：打开后默认筛选的目录。',
        },
      },
    },
    _meta: {
      ui: { resourceUri: APP_URI },
      'com.google.antigravity/ui': {
        entrypoints: [
          { type: 'global', title: 'Work Notebook' },
          { type: 'aux_pane', title: 'Work Notebook' },
        ],
      },
    },
  },
  {
    name: 'list_notes',
    title: '列出笔记',
    description: '列出「工作本」中的所有文件夹与 Markdown 笔记（可按目录过滤）。',
    inputSchema: {
      type: 'object',
      properties: {
        folder: {
          type: 'string',
          description: '可选：只列出某个目录下的笔记。',
        },
      },
    },
  },
  {
    name: 'read_note',
    title: '读取笔记',
    description: '读取指定相对路径的 Markdown 笔记完整内容。',
    inputSchema: {
      type: 'object',
      required: ['path'],
      properties: {
        path: {
          type: 'string',
          description: '笔记相对路径。',
        },
      },
    },
  },
  {
    name: 'save_note',
    title: '保存笔记',
    description:
      '新建或更新一篇 Markdown 笔记到「工作本」指定目录。可直接传 path，或传 folder + title。目录不存在时会自动创建。',
    inputSchema: {
      type: 'object',
      required: ['content'],
      properties: {
        path: {
          type: 'string',
          description: '笔记相对路径（优先使用）。',
        },
        folder: {
          type: 'string',
          description: '未传 path 时使用的目录名。',
        },
        title: {
          type: 'string',
          description: '未传 path 时使用的笔记文件名（不含 .md 后缀）。',
        },
        content: {
          type: 'string',
          description: '笔记的 Markdown 正文内容。',
        },
      },
    },
  },
  {
    name: 'append_note',
    title: '追加笔记内容',
    description: '向已有笔记末尾追加 Markdown 内容；若笔记不存在则自动创建。',
    inputSchema: {
      type: 'object',
      required: ['content'],
      properties: {
        path: { type: 'string', description: '笔记相对路径。' },
        folder: { type: 'string', description: '未传 path 时使用的目录名。' },
        title: { type: 'string', description: '未传 path 时使用的笔记名。' },
        content: { type: 'string', description: '要追加的 Markdown 内容。' },
      },
    },
  },
  {
    name: 'search_notes',
    title: '搜索笔记',
    description: '按关键词全文搜索「工作本」中的笔记标题、路径与正文内容。',
    inputSchema: {
      type: 'object',
      required: ['query'],
      properties: {
        query: { type: 'string', description: '搜索关键词。' },
        folder: { type: 'string', description: '可选：限定搜索范围的目录名。' },
      },
    },
  },
  {
    name: 'create_folder',
    title: '新建目录',
    description: '在「工作本」中创建新目录（支持嵌套路径）。',
    inputSchema: {
      type: 'object',
      required: ['folder'],
      properties: {
        folder: { type: 'string', description: '目录相对路径。' },
      },
    },
  },
  {
    name: 'rename_note',
    title: '重命名或移动笔记',
    description: '重命名一篇笔记或将其移动到另一个目录。',
    inputSchema: {
      type: 'object',
      required: ['oldPath', 'newPath'],
      properties: {
        oldPath: { type: 'string', description: '原笔记相对路径。' },
        newPath: { type: 'string', description: '新笔记相对路径（可含新目录）。' },
      },
    },
  },
  {
    name: 'rename_folder',
    title: '重命名目录',
    description: '重命名指定目录（支持含文件或子目录的目录；若被外部程序占用会安全报错）。',
    inputSchema: {
      type: 'object',
      required: ['oldFolder', 'newFolder'],
      properties: {
        oldFolder: { type: 'string', description: '原目录相对路径。' },
        newFolder: { type: 'string', description: '新目录相对路径。' },
      },
    },
  },
  {
    name: 'delete_note',
    title: '删除笔记或空目录',
    description: '删除指定路径的笔记文件（或空目录）。',
    inputSchema: {
      type: 'object',
      required: ['path'],
      properties: {
        path: { type: 'string', description: '要删除的笔记或空目录相对路径。' },
      },
    },
  },
  {
    name: 'get_settings',
    title: '读取工作本设置',
    description: '读取本地「工作本」配置（界面语言与文档保存目录）。',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'save_settings',
    title: '保存工作本设置',
    description: '更新并持久化本地「工作本」配置（界面语言与文档保存目录）。',
    inputSchema: {
      type: 'object',
      properties: {
        language: {
          type: 'string',
          enum: ['zh', 'en'],
          description: '界面语言：zh（中文）或 en（English）。',
        },
        notesDir: {
          type: 'string',
          description: '本地文档保存根目录（绝对路径，留空恢复默认 ~/Documents/Antigravity-Notes）。',
        },
      },
    },
  },
];

async function handleToolCall(name, args = {}) {
  switch (name) {
    case 'open_notebook': {
      const [workspace, settings] = await Promise.all([getWorkspaceData(''), loadSettings()]);
      let activeNote = null;
      if (args?.path) {
        try {
          activeNote = await readNoteFile(args.path);
        } catch {
          activeNote = null;
        }
      }
      if (!activeNote && workspace.notes.length > 0) {
        const candidate = args?.folder
          ? workspace.notes.find(
              (n) => n.folder === normalizeRelPath(args.folder)
            ) || workspace.notes[0]
          : workspace.notes[0];
        if (candidate) {
          try {
            activeNote = await readNoteFile(candidate.path);
          } catch {
            activeNote = null;
          }
        }
      }
      const structured = {
        ...workspace,
        selectedFolder: args?.folder ? normalizeRelPath(args.folder) : '',
        activeNote,
        settings: enrichSettings(settings),
      };
      return {
        content: [
          {
            type: 'text',
            text: `已打开工作本（目录: ${workspace.rootDir}，共 ${workspace.totalCount} 篇笔记，文件夹: ${workspace.folders.join('、') || '无'}）。${
              activeNote ? `当前选中: ${activeNote.path}` : ''
            }`,
          },
        ],
        structuredContent: structured,
      };
    }

    case 'list_notes': {
      const data = await getWorkspaceData(args?.folder || '');
      const summaryLines =
        data.notes.length === 0
          ? ['（当前暂无笔记）']
          : data.notes.map((n) => `- ${n.path}（${n.title}，更新于 ${n.updatedAt.slice(0, 16).replace('T', ' ')}）`);
      return {
        content: [
          {
            type: 'text',
            text: `工作本路径: ${data.rootDir}\n目录: ${data.folders.join(', ') || '无'}\n笔记列表 (${data.notes.length}):\n${summaryLines.join('\n')}`,
          },
        ],
        structuredContent: data,
      };
    }

    case 'read_note': {
      const note = await readNoteFile(args.path);
      return {
        content: [{ type: 'text', text: `# ${note.path}\n\n${note.content}` }],
        structuredContent: { note },
      };
    }

    case 'save_note': {
      const { note, fullPath } = await saveNoteFile(args);
      const workspace = await getWorkspaceData('');
      return {
        content: [{ type: 'text', text: `已保存笔记: ${note.path}（完整路径: ${fullPath}）` }],
        structuredContent: { note, workspace },
      };
    }

    case 'append_note': {
      const { note, fullPath } = await appendNoteFile(args);
      const workspace = await getWorkspaceData('');
      return {
        content: [{ type: 'text', text: `已追加内容到笔记: ${note.path}（完整路径: ${fullPath}）` }],
        structuredContent: { note, workspace },
      };
    }

    case 'search_notes': {
      const result = await searchNoteFiles(args.query, args.folder || '');
      const lines =
        result.matches.length === 0
          ? [`未找到包含 "${result.query}" 的笔记。`]
          : result.matches.map((m) => `- ${m.path}: ${m.snippet}`);
      return {
        content: [{ type: 'text', text: lines.join('\n') }],
        structuredContent: result,
      };
    }

    case 'create_folder': {
      const created = await createFolderDir(args.folder);
      const workspace = await getWorkspaceData('');
      return {
        content: [{ type: 'text', text: `已创建目录: ${created.folder}` }],
        structuredContent: { ...created, workspace },
      };
    }

    case 'rename_note': {
      const note = await renameNoteFile(args.oldPath, args.newPath);
      const workspace = await getWorkspaceData('');
      return {
        content: [{ type: 'text', text: `已将笔记移动到: ${note.path}` }],
        structuredContent: { note, workspace },
      };
    }

    case 'rename_folder': {
      const renamed = await renameFolderDir(args.oldFolder, args.newFolder);
      const workspace = await getWorkspaceData('');
      return {
        content: [{ type: 'text', text: `已将目录重命名为: ${renamed.newFolder}` }],
        structuredContent: { ...renamed, workspace },
      };
    }

    case 'delete_note': {
      const deleted = await deleteEntry(args.path);
      const workspace = await getWorkspaceData('');
      return {
        content: [{ type: 'text', text: `已删除: ${deleted.deleted}` }],
        structuredContent: { ...deleted, workspace },
      };
    }

    case 'get_settings': {
      const settings = enrichSettings(await loadSettings());
      const lines = [
        `文档保存目录: ${settings.notesDir}`,
        `界面语言: ${settings.language}`,
        `配置文件: ${settings.settingsFile}`,
      ];
      return {
        content: [{ type: 'text', text: lines.join('\n') }],
        structuredContent: { settings },
      };
    }

    case 'save_settings': {
      const saved = enrichSettings(await persistSettings(args || {}));
      const workspace = await getWorkspaceData('');
      return {
        content: [{ type: 'text', text: `已保存工作本设置（笔记目录: ${saved.notesDir}）` }],
        structuredContent: { settings: saved, workspace },
      };
    }

    default:
      throw new Error(msg('unknownTool', name));
  }
}

function send(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

function sendResult(id, result) {
  send({ jsonrpc: '2.0', id, result });
}

function sendError(id, code, message) {
  send({ jsonrpc: '2.0', id, error: { code, message } });
}

async function handleMessage(rpcMsg) {
  if (!rpcMsg || typeof rpcMsg !== 'object') return;
  const { id, method, params } = rpcMsg;
  const isNotification = id === undefined || id === null;

  try {
    if (method === 'initialize') {
      const protocolVersion = params?.protocolVersion || '2025-03-26';
      sendResult(id, {
        protocolVersion,
        capabilities: {
          tools: {},
          resources: {},
        },
        serverInfo: SERVER_INFO,
      });
      return;
    }

    if (method === 'notifications/initialized' || method === 'notifications/cancelled') {
      return;
    }

    if (method === 'ping') {
      if (!isNotification) sendResult(id, {});
      return;
    }

    if (method === 'tools/list') {
      sendResult(id, { tools: TOOLS });
      return;
    }

    if (method === 'tools/call') {
      const toolName = params?.name;
      const toolArgs = params?.arguments || {};
      try {
        const result = await handleToolCall(toolName, toolArgs);
        sendResult(id, result);
      } catch (err) {
        sendResult(id, {
          isError: true,
          content: [{ type: 'text', text: msg('execFailed', err?.message || String(err)) }],
        });
      }
      return;
    }

    if (method === 'resources/list') {
      sendResult(id, {
        resources: [
          {
            uri: APP_URI,
            name: 'Work Notebook',
            description: 'Local Markdown notebook UI',
            mimeType: 'text/html;profile=mcp-app',
            _meta: { ui: { prefersBorder: false } },
          },
        ],
      });
      return;
    }

    if (method === 'resources/read') {
      const uri = params?.uri;
      if (uri !== APP_URI) {
        sendError(id, -32602, `未知资源 URI: ${uri}`);
        return;
      }
      if (!fsSync.existsSync(UI_HTML_PATH)) {
        sendError(id, -32603, `未找到界面文件: ${UI_HTML_PATH}`);
        return;
      }
      const html = await fs.readFile(UI_HTML_PATH, 'utf8');
      sendResult(id, {
        contents: [
          {
            uri: APP_URI,
            mimeType: 'text/html;profile=mcp-app',
            text: html,
            _meta: { ui: { prefersBorder: false } },
          },
        ],
      });
      return;
    }

    if (!isNotification) {
      sendError(id, -32601, `Method not found: ${method}`);
    }
  } catch (err) {
    if (!isNotification) {
      sendError(id, -32603, err?.message || String(err));
    }
  }
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch (err) {
    process.stderr.write(`[work-notebook] JSON parse error: ${err.message}\n`);
    return;
  }
  handleMessage(parsed).catch((err) => {
    process.stderr.write(`[work-notebook] Unhandled error: ${err?.stack || err}\n`);
  });
});

rl.on('close', () => {
  process.exit(0);
});
