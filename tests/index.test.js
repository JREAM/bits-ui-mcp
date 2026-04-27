import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock child_process before importing the module
vi.mock('child_process', () => ({
  spawn: vi.fn(() => ({
    stdout: { on: vi.fn() },
    stderr: { on: vi.fn() },
    on: vi.fn((event, cb) => {
      if (event === 'close') setTimeout(() => cb(0), 10);
      if (event === 'error') vi.fn();
    }),
  })),
  exec: vi.fn((_cmd, cb) => {
    setTimeout(() => cb(null), 10);
  }),
}));

// Import after mocks are set up
import { DOCS_INDEX, TOOLS, BitsUIServer, readLocalDoc } from '../src/index.js';

describe('BitsUI MCP Server', () => {
  describe('DOCS_INDEX structure', () => {
    it('should have all required categories', () => {
      const categories = ['getting_started', 'components', 'guides', 'concepts'];
      for (const cat of categories) {
        expect(DOCS_INDEX).toHaveProperty(cat);
      }
    });

    it('should have expected component count', () => {
      const componentCount = Object.keys(DOCS_INDEX.components.pages).length;
      expect(componentCount).toBe(27);
    });

    it('should have required guides', () => {
      const guides = Object.keys(DOCS_INDEX.guides.pages);
      expect(guides).toContain('installation');
      expect(guides).toContain('theming');
      expect(guides).toContain('svelte-5');
    });

    it('should have required concepts', () => {
      const concepts = Object.keys(DOCS_INDEX.concepts.pages);
      expect(concepts).toContain('render-delegation');
      expect(concepts).toContain('dispatch-events');
    });
  });

  describe('TOOLS array', () => {
    it('should have 8 tools defined', () => {
      expect(TOOLS).toHaveLength(8);
    });

    it('should have required tool properties', () => {
      for (const tool of TOOLS) {
        expect(tool).toHaveProperty('name');
        expect(tool).toHaveProperty('description');
        expect(tool).toHaveProperty('inputSchema');
        expect(tool.inputSchema).toHaveProperty('type', 'object');
      }
    });

    it('should have all expected tool names', () => {
      const toolNames = TOOLS.map(t => t.name);
      expect(toolNames).toContain('list_components');
      expect(toolNames).toContain('get_component_docs');
      expect(toolNames).toContain('get_guide');
      expect(toolNames).toContain('get_concept');
      expect(toolNames).toContain('search_docs');
      expect(toolNames).toContain('get_installation');
      expect(toolNames).toContain('get_theming');
      expect(toolNames).toContain('update_docs');
    });

    it('get_component_docs should require component argument', () => {
      const tool = TOOLS.find(t => t.name === 'get_component_docs');
      expect(tool.inputSchema.required).toContain('component');
    });

    it('search_docs should support category and limit parameters', () => {
      const tool = TOOLS.find(t => t.name === 'search_docs');
      expect(tool.inputSchema.properties).toHaveProperty('category');
      expect(tool.inputSchema.properties).toHaveProperty('limit');
    });
  });

  describe('readLocalDoc', () => {
    it('should return null when file does not exist', () => {
      const { existsSync } = require('fs');
      // We can't easily mock fs module methods in ESM, so we test the actual behavior
      const result = readLocalDoc('nonexistent/doc-that-cannot-possibly-exist-12345');
      // The actual implementation checks existsSync so if file doesn't exist, returns null
      expect(result).toBeNull();
    });
  });

  describe('BitsUIServer', () => {
    let server;

    beforeEach(() => {
      vi.clearAllMocks();
      server = new BitsUIServer();
    });

    describe('listComponents', () => {
      it('should return list of component names', () => {
        const result = server.listComponents();
        const parsed = JSON.parse(result.content[0].text);
        expect(parsed).toHaveProperty('count');
        expect(parsed).toHaveProperty('components');
        expect(Array.isArray(parsed.components)).toBe(true);
      });

      it('should return 27 components', () => {
        const result = server.listComponents();
        const parsed = JSON.parse(result.content[0].text);
        expect(parsed.count).toBe(27);
      });
    });

    describe('getComponentDocs', () => {
      it('should return error for invalid component', () => {
        const result = server.getComponentDocs('nonexistent');
        const parsed = JSON.parse(result.content[0].text);
        expect(parsed).toHaveProperty('error');
        expect(parsed.error).toContain('not found');
      });

      it('should normalize component names with spaces', () => {
        const result = server.getComponentDocs('Radio Group');
        const parsed = JSON.parse(result.content[0].text);
        expect(parsed.component).toBe('radio-group');
      });

      it('should include web and LLM URLs for accordion', () => {
        const result = server.getComponentDocs('accordion');
        const parsed = JSON.parse(result.content[0].text);
        expect(parsed.component).toBe('accordion');
        expect(parsed.webUrl).toContain('bits-ui.com');
        expect(parsed.llmUrl).toContain('llms.txt');
      });
    });

    describe('getGuide', () => {
      it('should return error for invalid guide', () => {
        const result = server.getGuide('nonexistent');
        const parsed = JSON.parse(result.content[0].text);
        expect(parsed).toHaveProperty('error');
      });

      it('should include web and LLM URLs for valid guide', () => {
        const result = server.getGuide('installation');
        const parsed = JSON.parse(result.content[0].text);
        expect(parsed.guide).toBe('installation');
        expect(parsed.webUrl).toContain('bits-ui.com');
        expect(parsed.llmUrl).toContain('llms.txt');
      });
    });

    describe('getConcept', () => {
      it('should return error for invalid concept', () => {
        const result = server.getConcept('nonexistent');
        const parsed = JSON.parse(result.content[0].text);
        expect(parsed).toHaveProperty('error');
      });

      it('should include URLs for render-delegation', () => {
        const result = server.getConcept('render-delegation');
        const parsed = JSON.parse(result.content[0].text);
        expect(parsed.concept).toBe('render-delegation');
        expect(parsed.webUrl).toContain('bits-ui.com');
      });
    });

    describe('getInstallation', () => {
      it('should return installation info with title', () => {
        const result = server.getInstallation();
        const parsed = JSON.parse(result.content[0].text);
        expect(parsed.title).toBe('Installation');
        expect(parsed).toHaveProperty('webUrl');
      });
    });

    describe('getTheming', () => {
      it('should return theming info with title', () => {
        const result = server.getTheming();
        const parsed = JSON.parse(result.content[0].text);
        expect(parsed.title).toBe('Theming');
      });
    });

    describe('searchDocs', () => {
      it('should return structured search results', async () => {
        const result = await server.searchDocs('test query', 'all', 5);
        const parsed = JSON.parse(result.content[0].text);
        expect(parsed).toHaveProperty('source');
        expect(parsed).toHaveProperty('query');
        expect(parsed).toHaveProperty('results');
      });

      it('should search within specific category', async () => {
        const result = await server.searchDocs('accordion', 'components', 5);
        const parsed = JSON.parse(result.content[0].text);
        expect(parsed.query).toBe('accordion');
      });
    });
  });
});