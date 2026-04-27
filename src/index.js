import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { spawn } from 'child_process';
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

function getDocsDir() {
  if (process.env.COCOZEN_DOCS_PATH) {
    return process.env.COCOZEN_DOCS_PATH;
  }
  return join(__dirname, '..', 'docs');
}

const DOCS_DIR = getDocsDir();
const COCOINDEX_DIR = dirname(DOCS_DIR);

// All bits-ui docs organized by category
export const DOCS_INDEX = {
  getting_started: {
    title: 'Getting Started',
    pages: {
      'installation': 'getting-started/installation',
      'configuration': 'getting-started/configuration',
      'theming': 'getting-started/theming',
    }
  },
  components: {
    title: 'Components',
    pages: {
      'accordion': 'components/accordion',
      'avatar': 'components/avatar',
      'button': 'components/button',
      'checkbox': 'components/checkbox',
      'collapsible': 'components/collapsible',
      'context-menu': 'components/context-menu',
      'dialog': 'components/dialog',
      'dropdown-menu': 'components/dropdown-menu',
      'hover-card': 'components/hover-card',
      'label': 'components/label',
      'link-preview': 'components/link-preview',
      'menu': 'components/menu',
      'navigation-menu': 'components/navigation-menu',
      'popover': 'components/popover',
      'progress': 'components/progress',
      'radio-group': 'components/radio-group',
      'scroll-area': 'components/scroll-area',
      'select': 'components/select',
      'separator': 'components/separator',
      'sheet': 'components/sheet',
      'skeleton': 'components/skeleton',
      'slider': 'components/slider',
      'switch': 'components/switch',
      'tabs': 'components/tabs',
      'toggle': 'components/toggle',
      'toggle-group': 'components/toggle-group',
      'tooltip': 'components/tooltip',
    }
  },
  guides: {
    title: 'Guides',
    pages: {
      'installation': 'guides/installation',
      'svelte-5': 'guides/svelte-5',
      'theming': 'guides/theming',
      'custom-components': 'guides/custom-components',
      'frameless': 'guides/frameless',
    }
  },
  concepts: {
    title: 'Concepts',
    pages: {
      'overview': 'concepts/overview',
      'component-composition': 'concepts/component-composition',
      'dispatch-events': 'concepts/dispatch-events',
      'render-delegation': 'concepts/render-delegation',
      'polymorphic-components': 'concepts/polymorphic-components',
      'custom-actions': 'concepts/custom-actions',
    }
  }
};

export const TOOLS = [
  {
    name: 'list_components',
    description: 'List all available bits-ui components with brief descriptions',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'get_component_docs',
    description: 'Get complete documentation for a specific bits-ui component',
    inputSchema: {
      type: 'object',
      properties: {
        component: { type: 'string', description: 'Component name (e.g., "accordion", "dialog", "select")' }
      },
      required: ['component']
    }
  },
  {
    name: 'get_guide',
    description: 'Get a specific guide from bits-ui documentation',
    inputSchema: {
      type: 'object',
      properties: {
        guide: { type: 'string', description: 'Guide name (e.g., "installation", "theming", "svelte-5")' }
      },
      required: ['guide']
    }
  },
  {
    name: 'get_concept',
    description: 'Get a specific concept documentation from bits-ui',
    inputSchema: {
      type: 'object',
      properties: {
        concept: { type: 'string', description: 'Concept name (e.g., "render-delegation", "dispatch-events")' }
      },
      required: ['concept']
    }
  },
  {
    name: 'search_docs',
    description: 'Search bits-ui documentation using semantic search (uses cocoindex-code if available, falls back to file search)',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search query' },
        category: {
          type: 'string',
          enum: ['components', 'guides', 'concepts', 'getting_started', 'all'],
          default: 'all',
          description: 'Category to search within'
        },
        limit: { type: 'number', default: 5, description: 'Max results to return' }
      },
      required: ['query']
    }
  },
  {
    name: 'get_installation',
    description: 'Get installation instructions for bits-ui',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'get_theming',
    description: 'Get theming and customization documentation',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'update_docs',
    description: 'Fetch latest bits-ui docs from website and re-index for cocoindex. Use this when docs may have changed.',
    inputSchema: { type: 'object', properties: {} }
  }
];

export function readLocalDoc(relPath) {
  const filePath = join(DOCS_DIR, relPath + '.md');
  if (existsSync(filePath)) {
    return readFileSync(filePath, 'utf-8');
  }
  return null;
}

function cccSearch(query, limit = 5) {
  return new Promise((resolve) => {
    const proc = spawn('ccc', ['search', query, '--limit', String(limit)], {
      cwd: COCOINDEX_DIR,
      env: { ...process.env, COCOINDEX_CODE_HOST_CWD: COCOINDEX_DIR },
      stdio: ['ignore', 'pipe', 'pipe']  // silent stderr
    });

    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', d => stdout += d);
    proc.stderr.on('data', d => stderr += d);
    proc.on('close', code => {
      if (code === 0) resolve(stdout);
      else resolve('');  // silent fallback, no error output
    });
    proc.on('error', () => resolve(''));  // silent fallback
  });
}

async function fetchDoc(url, dest) {
  const { exec } = await import('child_process');
  return new Promise((resolve, reject) => {
    exec(`curl -s "${url}" -o "${dest}"`, (err) => {
      if (err) reject(err);
      else resolve(dest);
    });
  });
}

async function fetchRootDocs() {
  const { exec } = await import('child_process');
  const rootUrl = 'https://bits-ui.com/llms.txt';
  const dest = join(DOCS_DIR, 'root.md');

  return new Promise((resolve, reject) => {
    exec(`curl -s "${rootUrl}" -o "${dest}"`, (err) => {
      if (err) reject(err);
      else resolve(dest);
    });
  });
}

async function updateDocs() {
  const results = { fetched: [], failed: [] };

  // Fetch root llms.txt
  try {
    await fetchRootDocs();
    results.fetched.push('root');
  } catch (e) {
    results.failed.push({ path: 'root', error: e.message });
  }

  // Fetch all doc pages
  for (const [key, catData] of Object.entries(DOCS_INDEX)) {
    for (const [pageName, relPath] of Object.entries(catData.pages)) {
      const url = `https://bits-ui.com/docs/${relPath}/llms.txt`;
      const dest = join(DOCS_DIR, relPath + '.md');

      try {
        await fetchDoc(url, dest);
        results.fetched.push(relPath);
      } catch (e) {
        results.failed.push({ path: relPath, error: e.message });
      }
    }
  }

  // Re-index with ccc (silent - no error output if ccc unavailable)
  const { spawn } = await import('child_process');
  return new Promise((resolve) => {
    const proc = spawn('ccc', ['index'], {
      cwd: COCOINDEX_DIR,
      env: { ...process.env, COCOINDEX_CODE_HOST_CWD: COCOINDEX_DIR },
      stdio: ['ignore', 'pipe', 'pipe']  // silent stderr
    });
    proc.on('close', () => {
      resolve({ ...results, indexed: true });
    });
  });
}

export class BitsUIServer {
  constructor() {
    this.server = new Server(
      { name: 'bits-ui-docs', version: '1.0.0' },
      { capabilities: { tools: {} } }
    );
    this.setupHandlers();
  }

  setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      try {
        switch (name) {
          case 'list_components': return this.listComponents();
          case 'get_component_docs': return this.getComponentDocs(args.component);
          case 'get_guide': return this.getGuide(args.guide);
          case 'get_concept': return this.getConcept(args.concept);
          case 'search_docs': return await this.searchDocs(args.query, args.category, args.limit);
          case 'get_installation': return this.getInstallation();
          case 'get_theming': return this.getTheming();
          case 'update_docs': return await this.updateDocsTool();
          default: return { error: `Unknown tool: ${name}` };
        }
      } catch (error) {
        return { content: [{ type: 'text', text: JSON.stringify({ error: error.message }) }] };
      }
    });
  }

  listComponents() {
    const components = Object.entries(DOCS_INDEX.components.pages).map(([key]) => key);
    return {
      content: [{ type: 'text', text: JSON.stringify({ count: components.length, components }, null, 2) }]
    };
  }

  getComponentDocs(component) {
    const pages = DOCS_INDEX.components.pages;
    const normalized = component.toLowerCase().replace(/\s+/g, '-');

    if (!pages[normalized]) {
      return {
        content: [{
          type: 'text',
          text: JSON.stringify({ error: `Component "${component}" not found`, available: Object.keys(pages) }, null, 2)
        }]
      };
    }

    const localDoc = readLocalDoc(`components/${normalized}`);

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          component: normalized,
          webUrl: `https://bits-ui.com/docs/components/${normalized}`,
          llmUrl: `https://bits-ui.com/docs/components/${normalized}/llms.txt`,
          cached: localDoc !== null,
          content: localDoc ? localDoc.substring(0, 3000) : null
        }, null, 2)
      }]
    };
  }

  getGuide(guide) {
    const pages = DOCS_INDEX.guides.pages;
    const normalized = guide.toLowerCase().replace(/\s+/g, '-');

    if (!pages[normalized]) {
      return { content: [{ type: 'text', text: JSON.stringify({ error: `Guide "${guide}" not found`, available: Object.keys(pages) }, null, 2) }] };
    }

    const localDoc = readLocalDoc(`guides/${normalized}`);
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          guide: normalized,
          localPath: localDoc ? `${DOCS_DIR}/guides/${normalized}.md` : null,
          webUrl: `https://bits-ui.com/docs/guides/${normalized}`,
          llmUrl: `https://bits-ui.com/docs/guides/${normalized}/llms.txt`,
          cached: localDoc !== null,
          preview: localDoc ? localDoc.substring(0, 1000) + '...' : null
        }, null, 2)
      }]
    };
  }

  getConcept(concept) {
    const pages = DOCS_INDEX.concepts.pages;
    const normalized = concept.toLowerCase().replace(/\s+/g, '-');

    if (!pages[normalized]) {
      return { content: [{ type: 'text', text: JSON.stringify({ error: `Concept "${concept}" not found`, available: Object.keys(pages) }, null, 2) }] };
    }

    const localDoc = readLocalDoc(`concepts/${normalized}`);
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          concept: normalized,
          localPath: localDoc ? `${DOCS_DIR}/concepts/${normalized}.md` : null,
          webUrl: `https://bits-ui.com/docs/concepts/${normalized}`,
          llmUrl: `https://bits-ui.com/docs/concepts/${normalized}/llms.txt`,
          cached: localDoc !== null,
          preview: localDoc ? localDoc.substring(0, 1000) + '...' : null
        }, null, 2)
      }]
    };
  }

  async searchDocs(query, category = 'all', limit = 5) {
    try {
      const cccResult = await cccSearch(query, limit);
      if (cccResult && cccResult.trim().length > 0) {
        return {
          content: [{
            type: 'text',
            text: cccResult.substring(0, 8000)
          }]
        };
      }
    } catch (e) {
      // ccc failed or returned empty, fall through to file search
    }

    // File-based search (only if ccc unavailable or returned empty)
    const results = [];
    const queryLower = query.toLowerCase();

    const categories = category === 'all' ? Object.entries(DOCS_INDEX) : [[category, DOCS_INDEX[category]]];

    for (const [catKey] of categories) {
      if (!DOCS_INDEX[catKey]?.pages) continue;
      for (const [pageKey, relPath] of Object.entries(DOCS_INDEX[catKey].pages)) {
        const fullPath = join(DOCS_DIR, relPath + '.md');
        if (existsSync(fullPath)) {
          const content = readFileSync(fullPath, 'utf-8');
          if (content.toLowerCase().includes(queryLower)) {
            results.push({ category: catKey, page: pageKey, path: relPath, url: `https://bits-ui.com/docs/${relPath}` });
          }
        }
      }
    }

    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          source: results.length > 0 ? 'file' : 'none',
          query,
          results
        }, null, 2)
      }]
    };
  }

  getInstallation() {
    const doc = readLocalDoc('getting-started/installation');
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          title: 'Installation',
          webUrl: 'https://bits-ui.com/docs/getting-started/installation',
          cached: doc !== null,
          preview: doc ? doc.substring(0, 1500) + '...' : null
        }, null, 2)
      }]
    };
  }

  getTheming() {
    const doc = readLocalDoc('getting-started/theming');
    return {
      content: [{
        type: 'text',
        text: JSON.stringify({
          title: 'Theming',
          webUrl: 'https://bits-ui.com/docs/getting-started/theming',
          cached: doc !== null,
          preview: doc ? doc.substring(0, 1500) + '...' : null
        }, null, 2)
      }]
    };
  }

  async updateDocsTool() {
    try {
      const result = await updateDocs();
      return {
        content: [{
          type: 'text',
          text: JSON.stringify({
            status: 'success',
            fetched: result.fetched.length,
            failed: result.failed,
            indexed: result.indexed,
            location: DOCS_DIR
          }, null, 2)
        }]
      };
    } catch (e) {
      return {
        content: [{ type: 'text', text: JSON.stringify({ status: 'error', message: e.message }) }]
      };
    }
  }

  async start() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('bits-ui MCP server started');
  }
}

const server = new BitsUIServer();
server.start().catch(console.error);