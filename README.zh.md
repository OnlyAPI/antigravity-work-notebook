# Work Notebook（工作本）

[English](README.md) | 中文

专为 **Google Antigravity** 打造的极简本地 Markdown 笔记本插件。

直接挂载在 **左侧菜单栏** 和 **右侧辅助面板**，所有内容以纯 `.md` 文件保存在本地磁盘，并提供简洁的 MCP 工具，方便任意 Agent 或自定义 Skill 读写笔记。

![Work Notebook 界面截图](assets/screenshot.png)

## 功能特点

- **左侧菜单栏 & 右侧辅助面板双入口**：左侧栏全屏查看与编辑，对话右侧栏随时打开，并支持一键「发给对话 / 附为上下文」。
- **纯本地 Markdown 存储**：默认保存在 `~/Documents/Antigravity-Notes`（按每个用户的系统主目录动态生成，可在设置中修改），不自动建冗余目录，与 Obsidian / VS Code / Typora 完全兼容。
- **清爽的 2 级目录树**：支持创建、折叠/展开、安全重命名（内置 Windows 文件占用重试）及仅删除空目录，最多 2 级，保持侧边栏干净。
- **编辑与预览体验**：点击已有笔记默认进入预览模式；点击 `+` 一键创建带时间戳的空白笔记并直接编辑；支持自动保存、分屏预览、代码块一键复制与待办勾选。
- **极简设置**：仅保留 **界面语言**（`中文 / English`）和 **文档保存目录** 两项，界面与后端报错均支持中英文。
- **与具体工作流解耦**：插件本身不内置日报/周报等私有规则，也不读取任何第三方软件目录。你可以用自己的全局 Skill 调用本插件的 MCP 工具实现日报、周报、会议纪要等任意工作流。

## 环境要求

- **Google Antigravity** 桌面端
- **Node.js** 18+（运行插件无需 `npm install`）

## 安装方式

### 方式一：Git Clone（推荐）

**Windows (PowerShell)：**

```powershell
git clone https://github.com/OnlyAPI/antigravity-work-notebook.git "$env:USERPROFILE\.gemini\config\plugins\work-notebook"
```

**macOS / Linux：**

```bash
git clone https://github.com/OnlyAPI/antigravity-work-notebook.git ~/.gemini/config/plugins/work-notebook
```

### 方式二：CLI 安装

```bash
agy plugin install https://github.com/OnlyAPI/antigravity-work-notebook
```

安装完成后，如果左侧菜单栏尚未显示 **Work Notebook**，刷新界面或重启一次客户端即可。

## 设置

点击笔记本目录栏左下角的齿轮图标：

- **界面语言**：一键实时切换 `中文` / `English`。
- **文档保存目录**：默认 `~/Documents/Antigravity-Notes`，可改为任意本地绝对路径（留空恢复默认）。

## MCP 工具列表

| 工具名 | 说明 |
| --- | --- |
| `open_notebook` | 打开 Work Notebook 界面（可选 `path` 或 `folder`）。 |
| `list_notes` | 列出目录与 Markdown 笔记（支持按目录过滤）。 |
| `read_note` | 按相对路径读取笔记完整内容。 |
| `save_note` | 新建或覆盖保存笔记（目标目录不存在时自动创建）。 |
| `append_note` | 向已有笔记末尾追加 Markdown 内容。 |
| `search_notes` | 全文搜索笔记路径、标题与正文。 |
| `create_folder` | 新建目录（最多 2 级）。 |
| `rename_note` | 重命名或移动笔记。 |
| `rename_folder` | 安全重命名目录（遇到 Windows 文件占用自动重试）。 |
| `delete_note` | 删除笔记或**空目录**。 |
| `get_settings` | 读取界面语言与文档保存目录。 |
| `save_settings` | 更新界面语言与文档保存目录。 |

## 本地开发与重新打包

仓库已包含构建好的 `ui/app.html`，普通用户安装即用，无需构建。

如需修改前端界面：

```bash
cd ui-src
npm install
node build.mjs
```

执行后会自动将 `ui-src/src/app.js` 与 `ui-src/src/styles.css` 重新打包输出到 `ui/app.html`。

## 开源协议

[MIT](LICENSE)
