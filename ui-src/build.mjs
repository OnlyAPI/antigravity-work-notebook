import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outHtmlPath = path.resolve(__dirname, '..', 'ui', 'app.html');

const bundled = await esbuild.build({
  entryPoints: [path.join(__dirname, 'src', 'app.js')],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2022'],
  write: false,
});

const jsCode = bundled.outputFiles[0].text;
const cssCode = await fs.readFile(path.join(__dirname, 'src', 'styles.css'), 'utf8');

const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Work Notebook</title>
  <style>${cssCode}</style>
</head>
<body>
  <div class="app-shell">
    <aside id="sidebar" class="sidebar">
      <div class="sidebar-inner">
        <div class="sidebar-top">
          <div class="search-box">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input id="searchInput" class="search-input" type="text" placeholder="搜索..." />
            <button type="button" id="searchClear" class="search-clear">×</button>
          </div>
          <div class="sidebar-actions">
            <button type="button" id="newNoteBtn" class="icon-btn primary" title="新建笔记">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </button>
            <button type="button" id="newFolderBtn" class="icon-btn" title="新建目录">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/></svg>
            </button>
          </div>
        </div>

        <div id="folderList" class="folder-list"></div>
        <div id="notesList" class="notes-list"></div>

        <div class="sidebar-bottom">
          <button type="button" id="settingsBtn" class="icon-btn" title="设置">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          </button>
          <button type="button" id="refreshBtn" class="icon-btn" title="刷新">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
          </button>
        </div>
      </div>
    </aside>

    <main class="main">
      <div id="emptyState" class="empty-state">
        <div class="empty-topbar">
          <button type="button" id="toggleSidebarEmptyBtn" class="icon-btn" title="收起/展开">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
          </button>
        </div>
        <div class="empty-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
        </div>
        <h2 id="emptyTitle">Work Notebook</h2>
        <div class="empty-actions">
          <button type="button" id="emptyNewNoteBtn" class="action-card">新建笔记</button>
        </div>
      </div>

      <div id="editorShell" class="main hidden">
        <header class="editor-header">
          <div class="header-left">
            <button type="button" id="toggleSidebarBtn" class="icon-btn" title="收起/展开">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
            </button>
            <select id="folderSelect" class="folder-select"></select>
            <input id="titleInput" class="title-input" type="text" placeholder="标题" />
          </div>
          <div class="header-right">
            <span id="saveStatus" class="save-status"></span>
            <div class="segmented">
              <button type="button" id="modeEditBtn" class="active">编辑</button>
              <button type="button" id="modeSplitBtn">分屏</button>
              <button type="button" id="modePreviewBtn">预览</button>
            </div>
            <button type="button" id="copyNoteBtn" class="icon-btn">复制</button>
            <button type="button" id="sendChatBtn" class="icon-btn primary hidden">发给对话</button>
            <button type="button" id="attachContextBtn" class="icon-btn hidden">附为上下文</button>
          </div>
        </header>

        <div id="formatBar" class="format-bar">
          <button type="button" class="fmt-btn" data-fmt="h2">H2</button>
          <button type="button" class="fmt-btn" data-fmt="h3">H3</button>
          <button type="button" class="fmt-btn" data-fmt="bold">粗体</button>
          <span class="fmt-sep"></span>
          <button type="button" class="fmt-btn" data-fmt="code">代码</button>
          <button type="button" class="fmt-btn" data-fmt="codeblock">代码块</button>
          <span class="fmt-sep"></span>
          <button type="button" class="fmt-btn" data-fmt="list">列表</button>
          <button type="button" class="fmt-btn" data-fmt="todo">待办</button>
          <button type="button" class="fmt-btn" data-fmt="quote">引用</button>
          <span class="fmt-sep"></span>
          <button type="button" class="fmt-btn" data-fmt="date">日期</button>
        </div>

        <div id="workspaceBody" class="workspace-body">
          <div id="editorPane" class="editor-pane">
            <textarea id="editorTextarea" class="editor-textarea" placeholder="Markdown..."></textarea>
          </div>
          <div id="previewPane" class="preview-pane hidden">
            <article id="mdPreview" class="md-body"></article>
          </div>
        </div>
      </div>
    </main>
  </div>

  <div id="modalBackdrop" class="modal-backdrop">
    <div class="modal-card">
      <h3 id="modalTitle" class="modal-title">新建笔记</h3>
      <div id="modalFolderField" class="field">
        <label id="modalFolderLabel" for="modalFolderSelect">目录</label>
        <select id="modalFolderSelect"></select>
      </div>
      <div class="field">
        <label id="modalInputLabel" for="modalInput">名称</label>
        <input id="modalInput" type="text" />
      </div>
      <div class="modal-actions">
        <button type="button" id="modalCancelBtn" class="btn">取消</button>
        <button type="button" id="modalConfirmBtn" class="btn primary">确定</button>
      </div>
    </div>
  </div>

  <div id="settingsBackdrop" class="modal-backdrop">
    <div class="modal-card settings-card">
      <div class="settings-head">
        <h3 id="settingsTitle" class="modal-title">设置</h3>
        <button type="button" id="settingsCloseBtn" class="icon-btn">×</button>
      </div>
      <div class="settings-body">
        <div class="settings-row-inline">
          <span id="langLabel" class="settings-label">界面语言</span>
          <div class="segmented">
            <button type="button" id="langZhBtn" class="active">中文</button>
            <button type="button" id="langEnBtn">English</button>
          </div>
        </div>

        <div class="settings-section">
          <span id="notesDirLabel" class="settings-label">文档保存目录</span>
          <input id="notesDirInput" class="style-input" style="font-family:var(--font-mono);font-size:12px" type="text" placeholder="默认 ~/Documents/Antigravity-Notes" />
        </div>
      </div>
      <div class="settings-foot">
        <button type="button" id="settingsCancelBtn" class="btn">取消</button>
        <button type="button" id="settingsSaveBtn" class="btn primary">保存</button>
      </div>
    </div>
  </div>

  <div id="noteContextMenu" class="context-menu" role="menu">
    <button type="button" id="menuNewNoteBtn" class="context-menu-item hidden" role="menuitem">新建笔记</button>
    <button type="button" id="menuNewSubfolderBtn" class="context-menu-item hidden" role="menuitem">新建子目录</button>
    <button type="button" id="menuRenameFolderBtn" class="context-menu-item hidden" role="menuitem">重命名</button>
    <div id="menuSep" class="context-menu-sep hidden"></div>
    <button type="button" id="menuDeleteBtn" class="context-menu-item danger" role="menuitem">删除</button>
  </div>

  <div id="toast" class="toast"></div>
  <script>${jsCode}</script>
</body>
</html>`;

await fs.mkdir(path.dirname(outHtmlPath), { recursive: true });
await fs.writeFile(outHtmlPath, html, 'utf8');
console.log(`Built ${outHtmlPath} (${(Buffer.byteLength(html, 'utf8') / 1024).toFixed(1)} KB)`);
