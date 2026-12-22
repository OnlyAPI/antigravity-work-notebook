# Work Notebook

English | [中文](README.zh.md)

A minimal, local-first Markdown notebook plugin for **Google Antigravity**.

It mounts directly into the **left sidebar** and **right auxiliary pane**, stores everything as plain `.md` files on disk, and exposes clean MCP tools so any Agent or custom Skill can read and write notes to your folders.

![Work Notebook Screenshot](assets/screenshot.png)

## Features

- **Left Sidebar & Side Pane**: Full-page entry in the left sidebar plus a companion tab in the right auxiliary pane (with one-click **Send to Chat** / **Attach as Context**).
- **Local-First Plain Markdown**: Stored directly on disk (default `~/Documents/Antigravity-Notes`, customizable in Settings) with zero auto-created folders — compatible with Obsidian, VS Code, Typora, and Git.
- **Clean 2-Level Folder Tree**: Create, expand/collapse, safely rename (with Windows busy-file retry protection), and delete empty folders. Max 2 levels to keep navigation uncluttered.
- **Editor & Preview**: Preview-by-default for existing notes, instant one-click new note creation with timestamp name, auto-save, split view, one-click code copy, and interactive task checkboxes.
- **Minimal Settings**: Only **Interface Language** (`中文 / English`) and **Notes Storage Directory**. Both UI and server error messages are bilingual.
- **Decoupled from Workflows**: Zero built-in workflow opinions or personal configuration. Pair it with your own global Skills (daily reports, meeting notes, runbooks, etc.) via MCP tools.

## Requirements

- **Google Antigravity** (Desktop App)
- **Node.js** 18+ (no npm install required to run the plugin)

## Installation

### Option 1: Git Clone (Recommended)

**macOS / Linux:**

```bash
git clone https://github.com/OnlyAPI/antigravity-work-notebook.git ~/.gemini/config/plugins/work-notebook
```

**Windows (PowerShell):**

```powershell
git clone https://github.com/OnlyAPI/antigravity-work-notebook.git "$env:USERPROFILE\.gemini\config\plugins\work-notebook"
```

### Option 2: CLI

```bash
agy plugin install https://github.com/OnlyAPI/antigravity-work-notebook
```

After installing, refresh or restart Antigravity once if **Work Notebook** does not immediately appear in the left sidebar.

## Settings

Click the gear icon at the bottom-left of the notebook sidebar:

- **Interface Language**: Switch between `中文` and `English` instantly.
- **Notes Storage Directory**: Defaults to `~/Documents/Antigravity-Notes` (dynamically resolved per user). Change it to any absolute local path and leave it blank to reset to default.

## MCP Tools

Agents and custom Skills can interact with your notebook via these tools:

| Tool | Description |
| --- | --- |
| `open_notebook` | Open the Work Notebook UI (optional `path` or `folder`). |
| `list_notes` | List folders and Markdown notes (optional `folder` filter). |
| `read_note` | Read the full content of a note by relative `path`. |
| `save_note` | Create or overwrite a note (parent directories are created automatically). |
| `append_note` | Append Markdown content to an existing or new note. |
| `search_notes` | Full-text search across note paths, titles, and content. |
| `create_folder` | Create a folder (up to 2 levels deep). |
| `rename_note` | Rename or move a note. |
| `rename_folder` | Safely rename a folder with retry on Windows busy-file locks. |
| `delete_note` | Delete a note or an **empty** folder. |
| `get_settings` | Read current language and storage directory. |
| `save_settings` | Update language and storage directory. |

## Development

The prebuilt UI bundle is already committed at `ui/app.html`, so regular users do not need to build anything.

To modify and rebuild the UI:

```bash
cd ui-src
npm install
node build.mjs
```

`build.mjs` compiles `ui-src/src/app.js` and `ui-src/src/styles.css` into a single self-contained `ui/app.html`.

## License

[MIT](LICENSE)
