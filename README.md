# Bts-UI MCP

Semantic search and documentation access for [bits-ui.com](https://bits-ui.com), a headless Svelte component library.

## Requirements

- Node.js 18+
- Recommended: [cocoindex-code](https://github.com/cocoindex-io/cocoindex-code) CLI (`ccc`) in PATH for fast semantic search
  - Fallsback to local `markdown` files if not installed.
- Docs fetched for MCP use (auto on first run)
- Local Embeddings Indexed _(If using ccc)_


## Install with add-mcp
Install the MCP server for all your coding agents:

```bash
# NPM Local
npm i -g github:jream/bits-ui-mcp

# PNPM Global
pnpm i -g github:jream/bits-ui-mcp

# Bun Global
bun i -g github:jream/bits-ui-mcp
```

### Manual installation

#### Option 1: Via npx (no install)
```json
{
  "mcpServers": {
    "bits-ui-mcp": {
      "command": "npx",
      "args": ["-y", "github:jream/bits-ui-mcp"]
    }
  }
}
```

#### Option 2: Via GitHub install
```bash
npm install github:jream/bits-ui-mcp
```

```json
{
  "mcpServers": {
    "bits-ui-mcp": {
      "command": "bits-ui-mcp"
    }
  }
}
```

#### Option 3: Local development
```json
{
  "mcpServers": {
    "bits-ui-mcp": {
      "command": "node",
      "args": ["./src/index.js"]
    }
  }
}
```

## How It Works

```
User query → MCP Server → ccc search (semantic)
                              ↓ (if ccc unavailable)
                         local .md files (keyword fallback)
```

**Primary:** Uses `ccc search` via cocoindex-code for semantic search across indexed docs.

**Fallback:** File-based keyword matching through cached `.md` files.

## Indexing

On first run or when `update_docs` tool is called:

1. Fetches `https://bits-ui.com/llms.txt` (root doc)
2. Fetches all component/guide/concept pages
3. Runs `ccc index` to build semantic index

To manually trigger re-index:

```bash
ccc index
```

## Tools

| Tool                 | Description                                           |
|----------------------|-------------------------------------------------------|
| `list_components`    | List all available components                         |
| `get_component_docs` | Get docs for specific component                       |
| `get_guide`          | Get guide (installation, theming, svelte-5, etc)      |
| `get_concept`        | Get concept (render-delegation, dispatch-events, etc) |
| `search_docs`        | **Semantic search** — uses ccc, falls back to files   |
| `get_installation`   | Installation instructions                             |
| `get_theming`        | Theming documentation                                 |
| `update_docs`        | Fetch latest from website + re-index                  |

## Components Indexed

accordion, avatar, button, checkbox, collapsible, context-menu, dialog, dropdown-menu, hover-card, label, link-preview, menu, navigation-menu, popover, progress, radio-group, scroll-area, select, separator, sheet, skeleton, slider, switch, tabs, toggle, toggle-group, tooltip


## Docs Path

Server looks for docs in this order:

1. **`COCOZEN_DOCS_PATH`** env var (if set)
2. **`{plugin_install_path}/docs/`** (default)

Plugin install path = directory containing `package.json`.

---

## License

This project is licensed under the [**MIT License**](LICENSE.md).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://jream.com/logo.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://jream.com/logo-dark.svg">
  <img width="20%" alt="JREAM" src="https://jream.com/logo-dark.svg">
</picture>

&copy;2002-2026 Jesse Boyer / [JREAM](https://jream.com)
