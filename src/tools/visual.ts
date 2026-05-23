import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shellEscape, extractGlobalOptions, boolFlag } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema, SelectorSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildScreenshotCommand(params: Record<string, unknown>): string {
  const parts = ['screenshot'];
  if (params.full) parts.push('--full');
  if (params.annotate) parts.push('--annotate');
  if (params.selector) parts.push(shellEscape(params.selector as string));
  if (params.path) parts.push(shellEscape(params.path as string));
  if (params.format) parts.push(`--screenshot-format ${params.format}`);
  if (params.quality !== undefined) parts.push(`--screenshot-quality ${params.quality}`);
  return parts.join(' ');
}

export function buildPdfCommand(params: Record<string, unknown>): string {
  return `pdf ${shellEscape(params.path as string)}`;
}

export function buildDiffSnapshotCommand(params: Record<string, unknown>): string {
  return 'diff snapshot';
}

export function buildDiffScreenshotCommand(params: Record<string, unknown>): string {
  const parts = ['diff screenshot'];
  if (params.baseline) parts.push(`--baseline ${shellEscape(params.baseline as string)}`);
  return parts.join(' ');
}

export function buildDiffUrlCommand(params: Record<string, unknown>): string {
  return `diff url ${shellEscape(params.url1 as string)} ${shellEscape(params.url2 as string)}`;
}

export function buildHighlightCommand(params: Record<string, unknown>): string {
  return `highlight ${shellEscape(params.selector as string)}`;
}

// ===== Tool 注册 =====

export function registerVisualTools(server: McpServer, executor: CliExecutor): void {
  server.tool(
    'screenshot',
    'Take a screenshot of the current page',
    {
      selector: z.string().optional().describe('Element selector to screenshot'),
      path: z.string().optional().describe('Output file path'),
      full: z.boolean().optional().describe('Full page screenshot (--full)'),
      annotate: z.boolean().optional().describe('Annotated screenshot with numbered labels (--annotate)'),
      format: z.enum(['png', 'jpeg']).optional().describe('Screenshot format'),
      quality: z.number().optional().describe('JPEG quality 0-100'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildScreenshotCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'pdf',
    'Save the current page as PDF',
    {
      path: z.string().describe('Output PDF file path'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildPdfCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'diff_snapshot',
    'Compare current accessibility snapshot vs last snapshot',
    { ...GlobalOptionsSchema },
    async (args) => {
      const { global } = extractGlobalOptions(args);
      const result = await executor.execute(buildDiffSnapshotCommand({}), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'diff_screenshot',
    'Compare current screenshot vs baseline image',
    {
      baseline: z.string().describe('Path to baseline image'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildDiffScreenshotCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'diff_url',
    'Compare two URLs side by side',
    {
      url1: z.string().describe('First URL'),
      url2: z.string().describe('Second URL'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildDiffUrlCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'highlight',
    'Highlight an element on the page (for debugging)',
    {
      selector: SelectorSchema,
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildHighlightCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );
}
