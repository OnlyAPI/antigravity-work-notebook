import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';

const app = new App({ name: 'Work Notebook', version: '1.0.0' }, {});
const MAX_FOLDER_DEPTH = 2;

const I18N = {
  zh: {
    appTitle: '工作本',
    searchPlaceholder: '搜索...',
    allNotes: '全部',
    rootFolder: '根目录',
    newNote: '新建笔记',
    newFolder: '新建目录',
    newSubfolder: '新建子目录',
    rename: '重命名',
    parentFolderLabel: '上级目录',
    deleteFolder: '删除目录',
    folderNotEmpty: '目录非空',
    todayReport: '今日日报',
    refresh: '刷新',
    settings: '设置',
    toggleSidebar: '收起/展开',
    edit: '编辑',
    split: '分屏',
    preview: '预览',
    copy: '复制',
    copied: '已复制',
    copyCode: '复制',
    sendChat: '发给对话',
    attachContext: '附为上下文',
    moreActions: '更多操作',
    delete: '删除',
    confirmDelete: '确认删除？',
    saving: '保存中…',
    unsaved: '未保存',
    saved: '已保存',
    emptySearch: '无匹配结果',
    emptyNotes: '暂无笔记',
    emptyDoc: '空笔记',
    editorPlaceholder: 'Markdown...',
    titlePlaceholder: '标题',
    fmtBold: '粗体',
    fmtCode: '代码',
    fmtCodeBlock: '代码块',
    fmtList: '列表',
    fmtTodo: '待办',
    fmtQuote: '引用',
    fmtDate: '日期',
    folderLabel: '目录',
    nameLabel: '名称',
    noteNamePlaceholder: '笔记名称',
    folderNamePlaceholder: '目录名称',
    untitledPrefix: '未命名',
    cancel: '取消',
    confirm: '确定',
    save: '保存',
    add: '添加',
    remove: '移除',
    settingsTitle: '设置',
    langLabel: '界面语言',
    notesDirLabel: '文档保存目录',
    notesDirPlaceholder: '默认 ~/Documents/Antigravity-Notes',
    justNow: '刚刚',
    minsAgo: (n) => `${n}分钟前`,
    todayAt: (t) => `今天 ${t}`,
    toastSaved: '已保存',
    toastMoved: '已更新',
    toastDeleted: '已删除',
    toastCopied: '已复制',
    toastPathCopied: '已复制路径',
    toastSent: '已发送',
    toastAttached: '已附为上下文',
    toastCopyFail: '复制失败',
    toastFail: (msg) => `失败: ${msg}`,
    reportHeading: (d) => `# ${d} 工作日报\n\n## 今日完成\n- \n\n## 待跟进\n- [ ] \n`,
    sendPrefix: (p) => `参考笔记「${p}」：\n\n`,
    contextLabel: (n) => `工作本: ${n}`,
  },
  en: {
    appTitle: 'Work Notebook',
    searchPlaceholder: 'Search...',
    allNotes: 'All',
    rootFolder: 'Root',
    newNote: 'New Note',
    newFolder: 'New Folder',
    newSubfolder: 'New Subfolder',
    rename: 'Rename',
    parentFolderLabel: 'Parent Folder',
    deleteFolder: 'Delete Folder',
    folderNotEmpty: 'Not empty',
    todayReport: 'Daily Note',
    refresh: 'Refresh',
    settings: 'Settings',
    toggleSidebar: 'Toggle sidebar',
    edit: 'Edit',
    split: 'Split',
    preview: 'Preview',
    copy: 'Copy',
    copied: 'Copied',
    copyCode: 'Copy',
    sendChat: 'Send',
    attachContext: 'Attach',
    moreActions: 'More',
    delete: 'Delete',
    confirmDelete: 'Confirm?',
    saving: 'Saving…',
    unsaved: 'Unsaved',
    saved: 'Saved',
    emptySearch: 'No matches',
    emptyNotes: 'No notes',
    emptyDoc: 'Empty note',
    editorPlaceholder: 'Markdown...',
    titlePlaceholder: 'Title',
    fmtBold: 'Bold',
    fmtCode: 'Code',
    fmtCodeBlock: 'Block',
    fmtList: 'List',
    fmtTodo: 'Todo',
    fmtQuote: 'Quote',
    fmtDate: 'Date',
    folderLabel: 'Folder',
    nameLabel: 'Name',
    noteNamePlaceholder: 'Note title',
    folderNamePlaceholder: 'Folder name',
    untitledPrefix: 'Untitled',
    cancel: 'Cancel',
    confirm: 'OK',
    save: 'Save',
    add: 'Add',
    remove: 'Remove',
    settingsTitle: 'Settings',
    langLabel: 'Interface Language',
    notesDirLabel: 'Notes Storage Directory',
    notesDirPlaceholder: 'Default ~/Documents/Antigravity-Notes',
    justNow: 'Just now',
    minsAgo: (n) => `${n}m ago`,
    todayAt: (t) => t,
    toastSaved: 'Saved',
    toastMoved: 'Updated',
    toastDeleted: 'Deleted',
    toastCopied: 'Copied',
    toastPathCopied: 'Path copied',
    toastSent: 'Sent to chat',
    toastAttached: 'Attached',
    toastCopyFail: 'Copy failed',
    toastFail: (msg) => `Error: ${msg}`,
    reportHeading: (d) => `# ${d} Daily Report\n\n## Done\n- \n\n## Next\n- [ ] \n`,
    sendPrefix: (p) => `From note "${p}":\n\n`,
    contextLabel: (n) => `Note: ${n}`,
  },
};

const state = {
  lang: 'zh',
  rootDir: '',
  folders: [],
  notes: [],
  filteredNotes: null,
  selectedFolder: '',
  searchQuery: '',
  activeNote: null,
  dirty: false,
  saving: false,
  viewMode: 'preview',
  sidebarCollapsed: false,
  collapsedFolders: new Set(),
  menuTargetType: null, // 'note' | 'folder'
  menuTargetPath: null,
  menuDeleteArmed: false,
  capabilities: {
    message: false,
    updateModelContext: false,
    openLinks: false,
  },
  settings: {
    language: 'zh',
    notesDir: '',
  },
  draftSettings: null,
};

let saveTimer = null;
let searchTimer = null;
let toastTimer = null;
let deleteConfirmTimer = null;
let currentModalAction = null;
let modalRenameFolder = null;

function t(key, ...args) {
  const dict = I18N[state.lang] || I18N.zh;
  const val = dict[key];
  return typeof val === 'function' ? val(...args) : val ?? key;
}

// --- DOM refs ---
const el = {
  sidebar: document.getElementById('sidebar'),
  toggleSidebarBtn: document.getElementById('toggleSidebarBtn'),
  toggleSidebarEmptyBtn: document.getElementById('toggleSidebarEmptyBtn'),
  newNoteBtn: document.getElementById('newNoteBtn'),
  newFolderBtn: document.getElementById('newFolderBtn'),
  refreshBtn: document.getElementById('refreshBtn'),
  settingsBtn: document.getElementById('settingsBtn'),
  searchInput: document.getElementById('searchInput'),
  searchClear: document.getElementById('searchClear'),
  folderList: document.getElementById('folderList'),
  notesList: document.getElementById('notesList'),
  emptyState: document.getElementById('emptyState'),
  emptyTitle: document.getElementById('emptyTitle'),
  emptyNewNoteBtn: document.getElementById('emptyNewNoteBtn'),
  editorShell: document.getElementById('editorShell'),
  folderSelect: document.getElementById('folderSelect'),
  titleInput: document.getElementById('titleInput'),
  saveStatus: document.getElementById('saveStatus'),
  modeEditBtn: document.getElementById('modeEditBtn'),
  modeSplitBtn: document.getElementById('modeSplitBtn'),
  modePreviewBtn: document.getElementById('modePreviewBtn'),
  copyNoteBtn: document.getElementById('copyNoteBtn'),
  sendChatBtn: document.getElementById('sendChatBtn'),
  attachContextBtn: document.getElementById('attachContextBtn'),
  noteContextMenu: document.getElementById('noteContextMenu'),
  menuNewNoteBtn: document.getElementById('menuNewNoteBtn'),
  menuNewSubfolderBtn: document.getElementById('menuNewSubfolderBtn'),
  menuRenameFolderBtn: document.getElementById('menuRenameFolderBtn'),
  menuSep: document.getElementById('menuSep'),
  menuDeleteBtn: document.getElementById('menuDeleteBtn'),
  formatBar: document.getElementById('formatBar'),
  workspaceBody: document.getElementById('workspaceBody'),
  editorPane: document.getElementById('editorPane'),
  previewPane: document.getElementById('previewPane'),
  editorTextarea: document.getElementById('editorTextarea'),
  mdPreview: document.getElementById('mdPreview'),
  modalBackdrop: document.getElementById('modalBackdrop'),
  modalTitle: document.getElementById('modalTitle'),
  modalFolderField: document.getElementById('modalFolderField'),
  modalFolderLabel: document.getElementById('modalFolderLabel'),
  modalFolderSelect: document.getElementById('modalFolderSelect'),
  modalInputLabel: document.getElementById('modalInputLabel'),
  modalInput: document.getElementById('modalInput'),
  modalCancelBtn: document.getElementById('modalCancelBtn'),
  modalConfirmBtn: document.getElementById('modalConfirmBtn'),
  settingsBackdrop: document.getElementById('settingsBackdrop'),
  settingsTitle: document.getElementById('settingsTitle'),
  settingsCloseBtn: document.getElementById('settingsCloseBtn'),
  settingsCancelBtn: document.getElementById('settingsCancelBtn'),
  settingsSaveBtn: document.getElementById('settingsSaveBtn'),
  langLabel: document.getElementById('langLabel'),
  langZhBtn: document.getElementById('langZhBtn'),
  langEnBtn: document.getElementById('langEnBtn'),
  notesDirLabel: document.getElementById('notesDirLabel'),
  notesDirInput: document.getElementById('notesDirInput'),
  toast: document.getElementById('toast'),
};

function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2000);
}

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDateTimeStamp() {
  const now = new Date();
  const y = now.getFullYear();
  const mo = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const h = String(now.getHours()).padStart(2, '0');
  const mi = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  return `${y}${mo}${d}-${h}${mi}${s}`;
}

function formatRelativeTime(iso) {
  if (!iso) return '';
  const dt = new Date(iso);
  const diffSec = Math.floor((Date.now() - dt.getTime()) / 1000);
  if (diffSec < 60) return t('justNow');
  if (diffSec < 3600) return t('minsAgo', Math.floor(diffSec / 60));
  const today = new Date();
  const isToday =
    dt.getFullYear() === today.getFullYear() &&
    dt.getMonth() === today.getMonth() &&
    dt.getDate() === today.getDate();
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  if (isToday) return t('todayAt', `${hh}:${mm}`);
  const mon = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${mon}-${day}`;
}

async function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderInlineMarkdown(text) {
  let out = escapeHtml(text);
  const codeSpans = [];
  out = out.replace(/`([^`]+)`/g, (_, code) => {
    const idx = codeSpans.length;
    codeSpans.push(`<code>${code}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, label, url) => {
    return `<a href="${url}" data-ext-url="${url}">${label}</a>`;
  });
  out = out.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  out = out.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/~~(.+?)~~/g, '<del>$1</del>');
  out = out.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<em>$1</em>');
  out = out.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeSpans[Number(idx)]);
  return out;
}

function renderMarkdown(md = '') {
  const lines = String(md).replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    const fenceMatch = line.match(/^```([\w-]*)\s*$/);
    if (fenceMatch) {
      const lang = fenceMatch[1] || 'text';
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].match(/^```\s*$/)) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      const rawCode = codeLines.join('\n');
      const encoded = encodeURIComponent(rawCode);
      html.push(
        `<div class="md-code-block"><div class="md-code-header"><span>${escapeHtml(
          lang
        )}</span><button type="button" class="md-code-copy" data-copy-code="${encoded}">${escapeHtml(
          t('copyCode')
        )}</button></div><pre><code>${escapeHtml(rawCode)}</code></pre></div>`
      );
      continue;
    }

    if (!line.trim()) {
      i++;
      continue;
    }

    if (/^\s*(?:---+|___+|\*\*\*+)\s*$/.test(line)) {
      html.push('<hr />');
      i++;
      continue;
    }

    const hMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      html.push(`<h${level}>${renderInlineMarkdown(hMatch[2])}</h${level}>`);
      i++;
      continue;
    }

    if (line.startsWith('>')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].startsWith('>')) {
        quoteLines.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      html.push(`<blockquote>${quoteLines.map(renderInlineMarkdown).join('<br />')}</blockquote>`);
      continue;
    }

    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])
    ) {
      const parseRow = (row) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      const thead = `<thead><tr>${headers
        .map((h) => `<th>${renderInlineMarkdown(h)}</th>`)
        .join('')}</tr></thead>`;
      const tbody = `<tbody>${rows
        .map(
          (r) =>
            `<tr>${headers
              .map((_, idx) => `<td>${renderInlineMarkdown(r[idx] || '')}</td>`)
              .join('')}</tr>`
        )
        .join('')}</tbody>`;
      html.push(`<table>${thead}${tbody}</table>`);
      continue;
    }

    if (/^\s*[-*+]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        const lineIdx = i;
        const taskMatch = lines[i].match(/^\s*[-*+]\s+\[([ xX])\]\s+(.*)$/);
        if (taskMatch) {
          const checked = taskMatch[1].toLowerCase() === 'x';
          items.push(
            `<li class="task-item ${checked ? 'done' : ''}"><input type="checkbox" data-task-line="${lineIdx}" ${
              checked ? 'checked' : ''
            } /><span>${renderInlineMarkdown(taskMatch[2])}</span></li>`
          );
        } else {
          items.push(`<li>${renderInlineMarkdown(lines[i].replace(/^\s*[-*+]\s+/, ''))}</li>`);
        }
        i++;
      }
      html.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${renderInlineMarkdown(lines[i].replace(/^\s*\d+\.\s+/, ''))}</li>`);
        i++;
      }
      html.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4}\s+|```|>|\s*[-*+]\s+|\s*\d+\.\s+|\s*(?:---+|___+|\*\*\*+)\s*$)/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    html.push(`<p>${paraLines.map(renderInlineMarkdown).join('<br />')}</p>`);
  }

  return html.join('\n') || `<p style="color:var(--text-3)">${escapeHtml(t('emptyDoc'))}</p>`;
}

// --- Static text i18n update ---
function applyLanguageTexts() {
  document.documentElement.lang = state.lang === 'en' ? 'en' : 'zh-CN';
  document.title = t('appTitle');
  el.searchInput.placeholder = t('searchPlaceholder');
  el.newNoteBtn.title = t('newNote');
  el.newFolderBtn.title = t('newFolder');
  el.refreshBtn.title = t('refresh');
  el.settingsBtn.title = t('settings');
  el.toggleSidebarBtn.title = t('toggleSidebar');
  el.toggleSidebarEmptyBtn.title = t('toggleSidebar');
  el.emptyTitle.textContent = t('appTitle');
  el.emptyNewNoteBtn.textContent = t('newNote');
  el.titleInput.placeholder = t('titlePlaceholder');
  el.editorTextarea.placeholder = t('editorPlaceholder');
  el.modeEditBtn.textContent = t('edit');
  el.modeSplitBtn.textContent = t('split');
  el.modePreviewBtn.textContent = t('preview');
  el.copyNoteBtn.textContent = t('copy');
  el.sendChatBtn.textContent = t('sendChat');
  el.attachContextBtn.textContent = t('attachContext');
  el.menuNewNoteBtn.textContent = t('newNote');
  el.menuNewSubfolderBtn.textContent = t('newSubfolder');
  el.menuRenameFolderBtn.textContent = t('rename');
  if (!state.menuDeleteArmed) {
    el.menuDeleteBtn.textContent =
      state.menuTargetType === 'folder' ? t('deleteFolder') : t('delete');
  }
  el.modalFolderLabel.textContent = t('parentFolderLabel');
  el.modalCancelBtn.textContent = t('cancel');
  el.modalConfirmBtn.textContent = t('confirm');

  // Format bar labels
  const fmtMap = {
    bold: 'fmtBold',
    code: 'fmtCode',
    codeblock: 'fmtCodeBlock',
    list: 'fmtList',
    todo: 'fmtTodo',
    quote: 'fmtQuote',
    date: 'fmtDate',
  };
  el.formatBar.querySelectorAll('[data-fmt]').forEach((btn) => {
    const key = fmtMap[btn.dataset.fmt];
    if (key) btn.textContent = t(key);
  });

  // Settings modal labels
  el.settingsTitle.textContent = t('settingsTitle');
  el.langLabel.textContent = t('langLabel');
  el.notesDirLabel.textContent = t('notesDirLabel');
  el.notesDirInput.placeholder = t('notesDirPlaceholder');
  el.settingsCancelBtn.textContent = t('cancel');
  el.settingsSaveBtn.textContent = t('save');

  // Re-sync save status text
  if (state.saving) setSaveStatus('saving');
  else if (state.dirty) setSaveStatus('dirty');
  else if (state.activeNote) setSaveStatus('saved');
}

// --- Server calls ---
async function callTool(name, args = {}) {
  const res = await app.callServerTool({ name, arguments: args });
  if (res?.isError) {
    const errText = res.content?.[0]?.text || 'Error';
    throw new Error(errText);
  }
  return res?.structuredContent;
}

function applyWorkspaceData(ws) {
  if (!ws) return;
  if (ws.rootDir !== undefined) state.rootDir = ws.rootDir;
  if (Array.isArray(ws.folders)) state.folders = ws.folders;
  if (Array.isArray(ws.notes)) state.notes = ws.notes;
}

function applySettingsData(s) {
  if (!s) return;
  state.settings = s;
  state.lang = s.language === 'en' ? 'en' : 'zh';
}

function getVisibleNotes() {
  if (state.searchQuery.trim() && Array.isArray(state.filteredNotes)) {
    return state.filteredNotes;
  }
  if (!state.selectedFolder) return state.notes;
  return state.notes.filter(
    (n) =>
      n.folder === state.selectedFolder ||
      n.folder.startsWith(`${state.selectedFolder}/`)
  );
}

function setSaveStatus(status) {
  el.saveStatus.className = 'save-status';
  if (status === 'saving') {
    el.saveStatus.textContent = t('saving');
  } else if (status === 'dirty') {
    el.saveStatus.textContent = t('unsaved');
    el.saveStatus.classList.add('dirty');
  } else if (status === 'saved') {
    el.saveStatus.textContent = t('saved');
    el.saveStatus.classList.add('saved');
  } else {
    el.saveStatus.textContent = '';
  }
}

function isFolderEmpty(folder) {
  const hasSubfolder = state.folders.some((f) => f.startsWith(`${folder}/`));
  if (hasSubfolder) return false;
  const hasNote = state.notes.some(
    (n) => n.folder === folder || n.folder.startsWith(`${folder}/`)
  );
  return !hasNote;
}

function isFolderHiddenByAncestor(folder) {
  const parts = folder.split('/');
  let acc = '';
  for (let i = 0; i < parts.length - 1; i++) {
    acc = acc ? `${acc}/${parts[i]}` : parts[i];
    if (state.collapsedFolders.has(acc)) return true;
  }
  return false;
}

function renderFolders() {
  const allCount = state.notes.length;
  const folderCounts = new Map();
  for (const n of state.notes) {
    if (!n.folder) continue;
    const parts = n.folder.split('/');
    let acc = '';
    for (const p of parts) {
      acc = acc ? `${acc}/${p}` : p;
      folderCounts.set(acc, (folderCounts.get(acc) || 0) + 1);
    }
  }

  const parentSet = new Set();
  for (const f of state.folders) {
    const idx = f.lastIndexOf('/');
    if (idx !== -1) parentSet.add(f.slice(0, idx));
  }

  const rows = [
    `<div class="folder-item ${!state.selectedFolder ? 'active' : ''}" data-folder="">
      <div class="folder-left">
        <span class="folder-toggle-spacer"></span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
        <span class="folder-name">${escapeHtml(t('allNotes'))}</span>
      </div>
      <div class="folder-right"><span class="count-num">${allCount}</span></div>
    </div>`,
  ];

  for (const folder of state.folders) {
    if (isFolderHiddenByAncestor(folder)) continue;
    const count = folderCounts.get(folder) || 0;
    const isActive = state.selectedFolder === folder;
    const isMenuOpen = state.menuTargetType === 'folder' && state.menuTargetPath === folder;
    const depth = folder.split('/').length - 1;
    const label = folder.split('/').pop();
    const hasChildren = parentSet.has(folder);
    const isCollapsed = state.collapsedFolders.has(folder);

    const toggleHtml = hasChildren
      ? `<button type="button" class="folder-toggle-btn ${isCollapsed ? 'collapsed' : ''}" data-toggle-folder="${escapeHtml(
          folder
        )}"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg></button>`
      : `<span class="folder-toggle-spacer"></span>`;

    rows.push(
      `<div class="folder-item ${isActive ? 'active' : ''} ${isMenuOpen ? 'menu-open' : ''}" data-folder="${escapeHtml(
        folder
      )}" style="padding-left:${6 + depth * 14}px">
        <div class="folder-left">
          ${toggleHtml}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
          <span class="folder-name" title="${escapeHtml(folder)}">${escapeHtml(label)}</span>
        </div>
        <div class="folder-right">
          <button type="button" class="folder-more-btn" data-folder-more="${escapeHtml(
            folder
          )}" title="${escapeHtml(t('moreActions'))}" aria-label="${escapeHtml(t('moreActions'))}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>
          </button>
          <span class="count-num">${count}</span>
        </div>
      </div>`
    );
  }

  el.folderList.innerHTML = rows.join('');

  const folderOptions = [`<option value="">${escapeHtml(t('rootFolder'))}</option>`].concat(
    state.folders.map((f) => `<option value="${escapeHtml(f)}">${escapeHtml(f)}</option>`)
  );
  el.folderSelect.innerHTML = folderOptions.join('');
  if (state.activeNote) {
    el.folderSelect.value = state.activeNote.folder || '';
  }
}

function renderNotesList() {
  const list = getVisibleNotes();
  if (list.length === 0) {
    el.notesList.innerHTML = `<div class="list-empty">${escapeHtml(
      state.searchQuery.trim() ? t('emptySearch') : t('emptyNotes')
    )}</div>`;
    return;
  }

  const activePath = state.activeNote?.path || '';
  el.notesList.innerHTML = list
    .map((n) => {
      const active = n.path === activePath ? 'active' : '';
      const menuOpen = state.menuTargetType === 'note' && n.path === state.menuTargetPath ? 'menu-open' : '';
      const metaParts = [];
      if (!state.selectedFolder && n.folder) metaParts.push(n.folder);
      const timeStr = formatRelativeTime(n.updatedAt);
      if (timeStr) metaParts.push(timeStr);
      return `<div class="note-card ${active} ${menuOpen}" data-note-path="${escapeHtml(n.path)}">
        <div class="note-card-main">
          <div class="note-card-title">${escapeHtml(n.name || n.title)}</div>
          <div class="note-card-meta">${escapeHtml(metaParts.join(' · '))}</div>
        </div>
        <button type="button" class="note-more-btn" data-note-more="${escapeHtml(
          n.path
        )}" title="${escapeHtml(t('moreActions'))}" aria-label="${escapeHtml(t('moreActions'))}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>
        </button>
      </div>`;
    })
    .join('');
}

function renderEditor() {
  el.sendChatBtn.classList.toggle('hidden', !state.capabilities.message);
  el.attachContextBtn.classList.toggle('hidden', !state.capabilities.updateModelContext);

  if (!state.activeNote) {
    el.emptyState.classList.remove('hidden');
    el.editorShell.classList.add('hidden');
    return;
  }

  el.emptyState.classList.add('hidden');
  el.editorShell.classList.remove('hidden');

  el.folderSelect.value = state.activeNote.folder || '';
  if (document.activeElement !== el.titleInput) {
    el.titleInput.value = state.activeNote.name || '';
  }
  if (document.activeElement !== el.editorTextarea) {
    el.editorTextarea.value = state.activeNote.content || '';
  }

  renderPreview();
  applyViewMode();
}

function renderPreview() {
  if (!state.activeNote) return;
  el.mdPreview.innerHTML = renderMarkdown(el.editorTextarea.value);
}

function applyViewMode() {
  const mode = state.viewMode;
  el.modeEditBtn.classList.toggle('active', mode === 'edit');
  el.modeSplitBtn.classList.toggle('active', mode === 'split');
  el.modePreviewBtn.classList.toggle('active', mode === 'preview');

  el.workspaceBody.classList.toggle('split', mode === 'split');
  el.editorPane.classList.toggle('hidden', mode === 'preview');
  el.previewPane.classList.toggle('hidden', mode === 'edit');
  el.formatBar.classList.toggle('hidden', mode === 'preview');

  if (mode !== 'edit') {
    renderPreview();
  }
}

function renderAll() {
  el.sidebar.classList.toggle('collapsed', state.sidebarCollapsed);
  applyLanguageTexts();
  renderFolders();
  renderNotesList();
  renderEditor();
}

// --- Actions ---
async function refreshWorkspace(keepActive = true) {
  try {
    const data = await callTool('list_notes', {});
    applyWorkspaceData(data);
    if (keepActive && state.activeNote) {
      const stillExists = state.notes.some((n) => n.path === state.activeNote.path);
      if (stillExists && !state.dirty) {
        const fresh = await callTool('read_note', { path: state.activeNote.path });
        if (fresh?.note) state.activeNote = fresh.note;
      } else if (!stillExists) {
        state.activeNote = null;
      }
    }
    if (state.searchQuery.trim()) {
      await runSearch(state.searchQuery);
    }
    renderAll();
  } catch (err) {
    showToast(t('toastFail', err.message));
  }
}

async function selectNote(notePath) {
  if (state.dirty && state.activeNote) {
    await saveActiveNoteNow();
  }
  closeContextMenu();
  try {
    const res = await callTool('read_note', { path: notePath });
    if (res?.note) {
      state.activeNote = res.note;
      state.viewMode = 'preview';
      state.dirty = false;
      setSaveStatus('saved');
      renderNotesList();
      renderEditor();
    }
  } catch (err) {
    showToast(t('toastFail', err.message));
  }
}

async function saveActiveNoteNow() {
  clearTimeout(saveTimer);
  if (!state.activeNote) return;
  const content = el.editorTextarea.value;
  state.saving = true;
  setSaveStatus('saving');
  try {
    const res = await callTool('save_note', {
      path: state.activeNote.path,
      content,
    });
    if (res?.note) state.activeNote = res.note;
    if (res?.workspace) applyWorkspaceData(res.workspace);
    state.dirty = false;
    state.saving = false;
    setSaveStatus('saved');
    renderFolders();
    renderNotesList();
  } catch (err) {
    state.saving = false;
    setSaveStatus('dirty');
    showToast(t('toastFail', err.message));
  }
}

function scheduleAutoSave() {
  if (!state.activeNote) return;
  state.dirty = true;
  state.activeNote.content = el.editorTextarea.value;
  setSaveStatus('dirty');
  if (state.viewMode !== 'edit') {
    renderPreview();
  }
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveActiveNoteNow();
  }, 550);
}

async function renameOrMoveActiveNote(newFolder, newName) {
  if (!state.activeNote) return;
  const cleanName = String(newName || '').trim().replace(/[\\/:*?"<>|]/g, '-');
  if (!cleanName) {
    el.titleInput.value = state.activeNote.name;
    return;
  }
  const targetPath = newFolder ? `${newFolder}/${cleanName}.md` : `${cleanName}.md`;
  if (targetPath === state.activeNote.path) return;

  if (state.dirty) {
    await saveActiveNoteNow();
  }
  try {
    const res = await callTool('rename_note', {
      oldPath: state.activeNote.path,
      newPath: targetPath,
    });
    if (res?.note) state.activeNote = res.note;
    if (res?.workspace) applyWorkspaceData(res.workspace);
    renderAll();
    showToast(t('toastMoved'));
  } catch (err) {
    el.titleInput.value = state.activeNote.name;
    el.folderSelect.value = state.activeNote.folder || '';
    showToast(err.message);
  }
}

async function openOrCreateTodayReport() {
  if (state.dirty && state.activeNote) {
    await saveActiveNoteNow();
  }
  const today = getTodayStr();
  const folderName = state.settings?.folders?.workDaily || '工作日报';
  const reportPath = `${folderName}/${today}.md`;
  const exists = state.notes.some((n) => n.path === reportPath);
  state.selectedFolder = folderName;
  state.searchQuery = '';
  el.searchInput.value = '';
  el.searchClear.classList.remove('visible');
  state.filteredNotes = null;

  if (exists) {
    await selectNote(reportPath);
    renderFolders();
    return;
  }

  try {
    const res = await callTool('save_note', {
      path: reportPath,
      content: t('reportHeading', today),
    });
    if (res?.note) state.activeNote = res.note;
    if (res?.workspace) applyWorkspaceData(res.workspace);
    state.dirty = false;
    setSaveStatus('saved');
    renderAll();
    el.editorTextarea.focus();
  } catch (err) {
    showToast(t('toastFail', err.message));
  }
}

async function runSearch(query) {
  const q = String(query || '').trim();
  if (!q) {
    state.filteredNotes = null;
    renderNotesList();
    return;
  }
  try {
    const res = await callTool('search_notes', {
      query: q,
      folder: state.selectedFolder || '',
    });
    state.filteredNotes = res?.matches || [];
    renderNotesList();
  } catch {
    const lower = q.toLowerCase();
    state.filteredNotes = state.notes.filter(
      (n) =>
        n.name.toLowerCase().includes(lower) ||
        n.title.toLowerCase().includes(lower)
    );
    renderNotesList();
  }
}

function closeContextMenu() {
  state.menuTargetType = null;
  state.menuTargetPath = null;
  state.menuDeleteArmed = false;
  clearTimeout(deleteConfirmTimer);
  el.noteContextMenu.classList.remove('open');
  el.menuDeleteBtn.classList.remove('danger-confirm');
  el.menuDeleteBtn.disabled = false;
  el.menuDeleteBtn.title = '';
  el.menuDeleteBtn.textContent = t('delete');
  document.querySelectorAll('.menu-open').forEach((node) => {
    node.classList.remove('menu-open');
  });
}

function positionContextMenu(anchorBtn) {
  el.noteContextMenu.classList.add('open');
  const rect = anchorBtn.getBoundingClientRect();
  const menuRect = el.noteContextMenu.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  let left = rect.right - menuRect.width;
  if (left < 8) left = rect.left;
  if (left + menuRect.width > vw - 8) left = vw - menuRect.width - 8;

  let top = rect.bottom + 4;
  if (top + menuRect.height > vh - 8) {
    top = Math.max(8, rect.top - menuRect.height - 4);
  }

  el.noteContextMenu.style.left = `${left}px`;
  el.noteContextMenu.style.top = `${top}px`;
}

function openContextMenu(type, targetPath, anchorBtn) {
  if (
    state.menuTargetType === type &&
    state.menuTargetPath === targetPath &&
    el.noteContextMenu.classList.contains('open')
  ) {
    closeContextMenu();
    return;
  }
  closeContextMenu();
  state.menuTargetType = type;
  state.menuTargetPath = targetPath;

  const isFolder = type === 'folder';
  const canCreateSubfolder = isFolder && targetPath.split('/').length < MAX_FOLDER_DEPTH;
  el.menuNewNoteBtn.classList.toggle('hidden', !isFolder);
  el.menuNewSubfolderBtn.classList.toggle('hidden', !canCreateSubfolder);
  el.menuRenameFolderBtn.classList.toggle('hidden', !isFolder);
  el.menuSep.classList.toggle('hidden', !isFolder);

  if (isFolder) {
    const empty = isFolderEmpty(targetPath);
    el.menuNewNoteBtn.textContent = t('newNote');
    el.menuNewSubfolderBtn.textContent = t('newSubfolder');
    el.menuRenameFolderBtn.textContent = t('rename');
    el.menuDeleteBtn.textContent = t('deleteFolder');
    el.menuDeleteBtn.disabled = !empty;
    el.menuDeleteBtn.title = empty ? '' : t('folderNotEmpty');
    const row = anchorBtn.closest('.folder-item');
    if (row) row.classList.add('menu-open');
  } else {
    el.menuDeleteBtn.textContent = t('delete');
    el.menuDeleteBtn.disabled = false;
    el.menuDeleteBtn.title = '';
    const card = anchorBtn.closest('.note-card');
    if (card) card.classList.add('menu-open');
  }

  positionContextMenu(anchorBtn);
}

async function handleMenuDeleteClick() {
  const type = state.menuTargetType;
  const target = state.menuTargetPath;
  if (!type || !target || el.menuDeleteBtn.disabled) return;
  if (!state.menuDeleteArmed) {
    state.menuDeleteArmed = true;
    el.menuDeleteBtn.classList.add('danger-confirm');
    el.menuDeleteBtn.textContent = t('confirmDelete');
    deleteConfirmTimer = setTimeout(() => {
      state.menuDeleteArmed = false;
      el.menuDeleteBtn.classList.remove('danger-confirm');
      el.menuDeleteBtn.textContent = type === 'folder' ? t('deleteFolder') : t('delete');
    }, 3500);
    return;
  }
  closeContextMenu();
  try {
    const res = await callTool('delete_note', { path: target });
    if (res?.workspace) applyWorkspaceData(res.workspace);
    if (type === 'note' && state.activeNote?.path === target) {
      state.activeNote = null;
      state.dirty = false;
      setSaveStatus('');
    }
    if (type === 'folder' && (state.selectedFolder === target || state.selectedFolder.startsWith(`${target}/`))) {
      const parent = target.includes('/') ? target.slice(0, target.lastIndexOf('/')) : '';
      state.selectedFolder = parent;
    }
    if (state.searchQuery.trim()) {
      await runSearch(state.searchQuery);
    }
    renderAll();
    showToast(t('toastDeleted'));
  } catch (err) {
    showToast(t('toastFail', err.message));
  }
}

// --- Settings modal ---
function renderSettingsModal() {
  const s = state.draftSettings;
  if (!s) return;
  el.langZhBtn.classList.toggle('active', s.language !== 'en');
  el.langEnBtn.classList.toggle('active', s.language === 'en');
  el.notesDirInput.value = s.notesDir || state.rootDir || '';
}

async function openSettingsModal() {
  try {
    const res = await callTool('get_settings', {});
    if (res?.settings) applySettingsData(res.settings);
  } catch {
    // Use cached settings
  }
  state.draftSettings = {
    language: state.settings.language === 'en' ? 'en' : 'zh',
    notesDir: state.settings.notesDir || state.rootDir || '',
  };
  renderSettingsModal();
  el.settingsBackdrop.classList.add('open');
}

function closeSettingsModal(revertLang = true) {
  if (revertLang && state.settings) {
    state.lang = state.settings.language === 'en' ? 'en' : 'zh';
    renderAll();
  }
  el.settingsBackdrop.classList.remove('open');
  state.draftSettings = null;
}

async function saveSettingsModal() {
  if (!state.draftSettings) return;
  const prevRoot = state.rootDir;
  const payload = {
    language: state.draftSettings.language,
    notesDir: el.notesDirInput.value.trim(),
  };
  if (state.dirty && state.activeNote) {
    await saveActiveNoteNow();
  }
  try {
    const res = await callTool('save_settings', payload);
    if (res?.settings) applySettingsData(res.settings);
    if (res?.workspace) applyWorkspaceData(res.workspace);
    if (prevRoot && state.rootDir !== prevRoot) {
      state.selectedFolder = '';
      state.activeNote = null;
      state.searchQuery = '';
      state.filteredNotes = null;
      el.searchInput.value = '';
      el.searchClear.classList.remove('visible');
      state.dirty = false;
      setSaveStatus('');
    }
    closeSettingsModal(false);
    renderAll();
    showToast(t('toastSaved'));
  } catch (err) {
    showToast(t('toastFail', err.message));
  }
}

// --- Quick Create Note & Create Folder Modal ---
async function quickCreateNote(targetFolder = null) {
  if (state.dirty && state.activeNote) {
    await saveActiveNoteNow();
  }
  closeContextMenu();
  const folder = targetFolder !== null ? targetFolder : (state.selectedFolder || '');
  const baseTitle = `${t('untitledPrefix')}-${getDateTimeStamp()}`;
  try {
    const res = await callTool('save_note', {
      folder,
      title: baseTitle,
      content: '',
    });
    if (res?.note) state.activeNote = res.note;
    if (res?.workspace) applyWorkspaceData(res.workspace);
    if (targetFolder !== null) state.selectedFolder = targetFolder;
    state.searchQuery = '';
    el.searchInput.value = '';
    el.searchClear.classList.remove('visible');
    state.filteredNotes = null;
    if (state.viewMode !== 'edit') {
      state.viewMode = 'edit';
    }
    state.dirty = false;
    setSaveStatus('saved');
    renderAll();
    el.editorTextarea.focus();
  } catch (err) {
    showToast(t('toastFail', err.message));
  }
}

function openCreateFolderModal(parentFolder = null) {
  closeContextMenu();
  currentModalAction = 'folder';
  modalRenameFolder = null;
  el.modalTitle.textContent = parentFolder ? t('newSubfolder') : t('newFolder');
  el.modalFolderField.classList.remove('hidden');
  el.modalFolderLabel.textContent = t('parentFolderLabel');
  el.modalInputLabel.textContent = t('nameLabel');
  el.modalInput.placeholder = t('folderNamePlaceholder');
  el.modalInput.value = '';

  const eligibleParents = state.folders.filter((f) => f.split('/').length < MAX_FOLDER_DEPTH);
  const opts = [`<option value="">${escapeHtml(t('rootFolder'))}</option>`].concat(
    eligibleParents.map((f) => `<option value="${escapeHtml(f)}">${escapeHtml(f)}</option>`)
  );
  el.modalFolderSelect.innerHTML = opts.join('');
  const preferredParent = parentFolder !== null ? parentFolder : (state.selectedFolder || '');
  el.modalFolderSelect.value = eligibleParents.includes(preferredParent) ? preferredParent : '';

  el.modalBackdrop.classList.add('open');
  setTimeout(() => el.modalInput.focus(), 30);
}

function openRenameFolderModal(folderPath) {
  closeContextMenu();
  currentModalAction = 'rename-folder';
  modalRenameFolder = folderPath;
  const currentName = folderPath.includes('/') ? folderPath.split('/').pop() : folderPath;
  el.modalTitle.textContent = t('rename');
  el.modalFolderField.classList.add('hidden');
  el.modalInputLabel.textContent = t('nameLabel');
  el.modalInput.placeholder = t('folderNamePlaceholder');
  el.modalInput.value = currentName;
  el.modalBackdrop.classList.add('open');
  setTimeout(() => {
    el.modalInput.focus();
    el.modalInput.select();
  }, 30);
}

function closeModal() {
  el.modalBackdrop.classList.remove('open');
  currentModalAction = null;
  modalRenameFolder = null;
}

function replaceFolderPrefix(p, oldFolder, newFolder) {
  if (!p) return p;
  if (p === oldFolder) return newFolder;
  if (p.startsWith(`${oldFolder}/`)) return `${newFolder}${p.slice(oldFolder.length)}`;
  return p;
}

async function submitModal() {
  const value = el.modalInput.value.trim().replace(/^\/+|\/+$/g, '');
  if (!value) {
    el.modalInput.focus();
    return;
  }
  if (currentModalAction === 'folder') {
    const parent = el.modalFolderSelect.value;
    const fullFolder = parent ? `${parent}/${value}` : value;
    closeModal();
    try {
      const res = await callTool('create_folder', { folder: fullFolder });
      if (res?.workspace) applyWorkspaceData(res.workspace);
      if (parent) {
        const parts = parent.split('/');
        let acc = '';
        for (const p of parts) {
          acc = acc ? `${acc}/${p}` : p;
          state.collapsedFolders.delete(acc);
        }
      }
      state.selectedFolder = res?.folder || fullFolder;
      renderAll();
    } catch (err) {
      showToast(t('toastFail', err.message));
    }
  } else if (currentModalAction === 'rename-folder' && modalRenameFolder) {
    const oldFolder = modalRenameFolder;
    const cleanName = value.replace(/[\\/:*?"<>|]/g, '-');
    if (!cleanName) {
      el.modalInput.focus();
      return;
    }
    const parent = oldFolder.includes('/') ? oldFolder.slice(0, oldFolder.lastIndexOf('/')) : '';
    const newFolder = parent ? `${parent}/${cleanName}` : cleanName;
    closeModal();
    if (newFolder === oldFolder) return;

    if (state.dirty && state.activeNote) {
      await saveActiveNoteNow();
    }
    try {
      const res = await callTool('rename_folder', { oldFolder, newFolder });
      if (res?.workspace) applyWorkspaceData(res.workspace);

      state.selectedFolder = replaceFolderPrefix(state.selectedFolder, oldFolder, newFolder);
      if (state.activeNote) {
        state.activeNote.path = replaceFolderPrefix(state.activeNote.path, oldFolder, newFolder);
        state.activeNote.folder = replaceFolderPrefix(state.activeNote.folder, oldFolder, newFolder);
      }
      const nextCollapsed = new Set();
      for (const f of state.collapsedFolders) {
        nextCollapsed.add(replaceFolderPrefix(f, oldFolder, newFolder));
      }
      state.collapsedFolders = nextCollapsed;

      if (state.searchQuery.trim()) {
        await runSearch(state.searchQuery);
      }
      renderAll();
      showToast(t('toastMoved'));
    } catch (err) {
      showToast(t('toastFail', err.message));
    }
  }
}

// --- Formatting helpers ---
function insertSnippet(before, after = '', placeholder = '') {
  const ta = el.editorTextarea;
  const start = ta.selectionStart;
  const end = ta.selectionEnd;
  const selected = ta.value.slice(start, end) || placeholder;
  const next = ta.value.slice(0, start) + before + selected + after + ta.value.slice(end);
  ta.value = next;
  const cursorStart = start + before.length;
  const cursorEnd = cursorStart + selected.length;
  ta.focus();
  ta.setSelectionRange(cursorStart, cursorEnd);
  scheduleAutoSave();
}

// --- Event bindings ---
el.toggleSidebarBtn.addEventListener('click', () => {
  state.sidebarCollapsed = !state.sidebarCollapsed;
  el.sidebar.classList.toggle('collapsed', state.sidebarCollapsed);
});
el.toggleSidebarEmptyBtn.addEventListener('click', () => {
  state.sidebarCollapsed = !state.sidebarCollapsed;
  el.sidebar.classList.toggle('collapsed', state.sidebarCollapsed);
});

el.newNoteBtn.addEventListener('click', () => quickCreateNote());
el.newFolderBtn.addEventListener('click', () => openCreateFolderModal());
el.refreshBtn.addEventListener('click', () => refreshWorkspace(true));
el.settingsBtn.addEventListener('click', () => openSettingsModal());
el.emptyNewNoteBtn.addEventListener('click', () => quickCreateNote());

// Settings modal events
el.settingsCloseBtn.addEventListener('click', () => closeSettingsModal(true));
el.settingsCancelBtn.addEventListener('click', () => closeSettingsModal(true));
el.settingsSaveBtn.addEventListener('click', saveSettingsModal);
el.settingsBackdrop.addEventListener('click', (e) => {
  if (e.target === el.settingsBackdrop) closeSettingsModal(true);
});
function switchDraftLanguage(nextLang) {
  if (!state.draftSettings) return;
  state.draftSettings.notesDir = el.notesDirInput.value;
  state.draftSettings.language = nextLang;
  state.lang = nextLang;
  renderAll();
  renderSettingsModal();
}

el.langZhBtn.addEventListener('click', () => switchDraftLanguage('zh'));
el.langEnBtn.addEventListener('click', () => switchDraftLanguage('en'));

el.searchInput.addEventListener('input', () => {
  const q = el.searchInput.value;
  state.searchQuery = q;
  el.searchClear.classList.toggle('visible', q.length > 0);
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => runSearch(q), 200);
});

el.searchClear.addEventListener('click', () => {
  el.searchInput.value = '';
  state.searchQuery = '';
  state.filteredNotes = null;
  el.searchClear.classList.remove('visible');
  renderNotesList();
});

el.folderList.addEventListener('click', (e) => {
  const toggleBtn = e.target.closest('[data-toggle-folder]');
  if (toggleBtn) {
    e.stopPropagation();
    const f = toggleBtn.dataset.toggleFolder;
    if (state.collapsedFolders.has(f)) state.collapsedFolders.delete(f);
    else state.collapsedFolders.add(f);
    renderFolders();
    return;
  }
  const moreBtn = e.target.closest('[data-folder-more]');
  if (moreBtn) {
    e.stopPropagation();
    openContextMenu('folder', moreBtn.dataset.folderMore, moreBtn);
    return;
  }
  const item = e.target.closest('[data-folder]');
  if (!item) return;
  state.selectedFolder = item.dataset.folder;
  if (state.searchQuery.trim()) {
    runSearch(state.searchQuery);
  }
  renderFolders();
  renderNotesList();
});

el.notesList.addEventListener('click', (e) => {
  const moreBtn = e.target.closest('[data-note-more]');
  if (moreBtn) {
    e.stopPropagation();
    openContextMenu('note', moreBtn.dataset.noteMore, moreBtn);
    return;
  }
  const card = e.target.closest('[data-note-path]');
  if (!card) return;
  selectNote(card.dataset.notePath);
});

el.menuNewNoteBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const folder = state.menuTargetPath;
  if (state.menuTargetType === 'folder' && folder) {
    quickCreateNote(folder);
  }
});

el.menuNewSubfolderBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const folder = state.menuTargetPath;
  if (state.menuTargetType === 'folder' && folder) {
    openCreateFolderModal(folder);
  }
});

el.menuRenameFolderBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const folder = state.menuTargetPath;
  if (state.menuTargetType === 'folder' && folder) {
    openRenameFolderModal(folder);
  }
});

el.menuDeleteBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  handleMenuDeleteClick();
});

document.addEventListener('click', (e) => {
  if (!el.noteContextMenu.classList.contains('open')) return;
  if (
    !e.target.closest('#noteContextMenu') &&
    !e.target.closest('[data-note-more]') &&
    !e.target.closest('[data-folder-more]')
  ) {
    closeContextMenu();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && el.noteContextMenu.classList.contains('open')) {
    closeContextMenu();
  }
});

el.notesList.addEventListener('scroll', () => {
  if (el.noteContextMenu.classList.contains('open')) {
    closeContextMenu();
  }
});

el.folderList.addEventListener('scroll', () => {
  if (el.noteContextMenu.classList.contains('open')) {
    closeContextMenu();
  }
});

el.folderSelect.addEventListener('change', () => {
  renameOrMoveActiveNote(el.folderSelect.value, el.titleInput.value);
});

el.titleInput.addEventListener('blur', () => {
  renameOrMoveActiveNote(el.folderSelect.value, el.titleInput.value);
});
el.titleInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    el.titleInput.blur();
  }
});

el.modeEditBtn.addEventListener('click', () => {
  state.viewMode = 'edit';
  applyViewMode();
});
el.modeSplitBtn.addEventListener('click', () => {
  state.viewMode = 'split';
  applyViewMode();
});
el.modePreviewBtn.addEventListener('click', () => {
  state.viewMode = 'preview';
  applyViewMode();
});

el.editorTextarea.addEventListener('input', scheduleAutoSave);
el.editorTextarea.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    e.preventDefault();
    saveActiveNoteNow();
    return;
  }
  if (e.key === 'Tab') {
    e.preventDefault();
    insertSnippet('  ');
  }
});

el.formatBar.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-fmt]');
  if (!btn) return;
  switch (btn.dataset.fmt) {
    case 'h2':
      insertSnippet('## ', '', '');
      break;
    case 'h3':
      insertSnippet('### ', '', '');
      break;
    case 'bold':
      insertSnippet('**', '**', '');
      break;
    case 'code':
      insertSnippet('`', '`', '');
      break;
    case 'codeblock':
      insertSnippet('```bash\n', '\n```\n', '');
      break;
    case 'list':
      insertSnippet('- ', '', '');
      break;
    case 'todo':
      insertSnippet('- [ ] ', '', '');
      break;
    case 'quote':
      insertSnippet('> ', '', '');
      break;
    case 'date':
      insertSnippet(getTodayStr());
      break;
  }
});

el.copyNoteBtn.addEventListener('click', async () => {
  if (!state.activeNote) return;
  const ok = await copyText(el.editorTextarea.value);
  showToast(ok ? t('toastCopied') : t('toastCopyFail'));
});

el.sendChatBtn.addEventListener('click', async () => {
  if (!state.activeNote || !state.capabilities.message) return;
  try {
    await app.sendMessage({
      role: 'user',
      content: [
        {
          type: 'text',
          text: `${t('sendPrefix', state.activeNote.path)}${el.editorTextarea.value}`,
        },
      ],
    });
    showToast(t('toastSent'));
  } catch (err) {
    showToast(t('toastFail', err.message));
  }
});

el.attachContextBtn.addEventListener('click', async () => {
  if (!state.activeNote || !state.capabilities.updateModelContext) return;
  try {
    await app.updateModelContext({
      content: [
        {
          type: 'text',
          text: `# ${state.activeNote.path}\n\n${el.editorTextarea.value}`,
          _meta: {
            'com.google.antigravity/ui': {
              label: t('contextLabel', state.activeNote.name),
            },
          },
        },
      ],
    });
    showToast(t('toastAttached'));
  } catch (err) {
    showToast(t('toastFail', err.message));
  }
});

el.mdPreview.addEventListener('click', async (e) => {
  const copyBtn = e.target.closest('[data-copy-code]');
  if (copyBtn) {
    const code = decodeURIComponent(copyBtn.dataset.copyCode);
    const ok = await copyText(code);
    copyBtn.textContent = ok ? t('copied') : t('copyCode');
    setTimeout(() => {
      copyBtn.textContent = t('copyCode');
    }, 1200);
    return;
  }

  const link = e.target.closest('a[data-ext-url]');
  if (link) {
    e.preventDefault();
    const url = link.dataset.extUrl;
    if (state.capabilities.openLinks) {
      app.openLink({ url }).catch(() => {});
    }
  }
});

el.mdPreview.addEventListener('change', (e) => {
  const checkbox = e.target.closest('input[data-task-line]');
  if (!checkbox || !state.activeNote) return;
  const lineIdx = Number(checkbox.dataset.taskLine);
  const lines = el.editorTextarea.value.replace(/\r\n/g, '\n').split('\n');
  if (lineIdx >= 0 && lineIdx < lines.length) {
    lines[lineIdx] = lines[lineIdx].replace(
      /^(\s*[-*+]\s+\[)[ xX](\])/,
      `$1${checkbox.checked ? 'x' : ' '}$2`
    );
    el.editorTextarea.value = lines.join('\n');
    scheduleAutoSave();
    renderPreview();
  }
});

// Create modal events
el.modalCancelBtn.addEventListener('click', closeModal);
el.modalConfirmBtn.addEventListener('click', submitModal);
el.modalBackdrop.addEventListener('click', (e) => {
  if (e.target === el.modalBackdrop) closeModal();
});
el.modalInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    submitModal();
  } else if (e.key === 'Escape') {
    closeModal();
  }
});

// --- MCP App lifecycle ---
function applyHostContext(ctx) {
  if (!ctx) return;
  if (ctx.theme) {
    applyDocumentTheme(ctx.theme);
    document.documentElement.dataset.theme = ctx.theme;
  }
  if (ctx.styles?.variables) {
    applyHostStyleVariables(ctx.styles.variables);
  }
}

app.ontoolresult = (result) => {
  const sc = result?.structuredContent;
  if (!sc) return;
  applyWorkspaceData(sc);
  if (sc.settings) applySettingsData(sc.settings);
  if (sc.selectedFolder !== undefined) {
    state.selectedFolder = sc.selectedFolder;
  }
  if (sc.activeNote) {
    state.activeNote = sc.activeNote;
    state.dirty = false;
    setSaveStatus('saved');
  }
  renderAll();
};

app.onhostcontextchanged = (ctx) => {
  applyHostContext(ctx);
};

async function init() {
  try {
    await app.connect();
    applyHostContext(app.getHostContext());
    const caps = app.getHostCapabilities() || {};
    state.capabilities.message = Boolean(caps.message);
    state.capabilities.updateModelContext = Boolean(caps.updateModelContext);
    state.capabilities.openLinks = Boolean(caps.openLinks);

    if (!state.rootDir) {
      const [wsRes, setRes] = await Promise.all([
        callTool('list_notes', {}),
        callTool('get_settings', {}).catch(() => null),
      ]);
      applyWorkspaceData(wsRes);
      if (setRes?.settings) applySettingsData(setRes.settings);
      if (!state.activeNote && state.notes.length > 0) {
        await selectNote(state.notes[0].path);
      } else {
        renderAll();
      }
    } else {
      renderAll();
    }
  } catch (err) {
    showToast(t('toastFail', err?.message || err));
  }
}

init();
