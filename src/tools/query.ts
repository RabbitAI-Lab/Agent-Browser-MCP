import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shellEscape, extractGlobalOptions, boolFlag } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema, SelectorSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildSnapshotCommand(params: Record<string, unknown>): string {
  const parts = ['snapshot'];
  if (params.interactive) parts.push('-i');
  if (params.compact) parts.push('-c');
  if (params.depth) parts.push(`-d ${params.depth}`);
  if (params.selector) parts.push(`-s ${shellEscape(params.selector as string)}`);
  return parts.join(' ');
}

export function buildGetCommand(params: Record<string, unknown>): string {
  const what = params.what as string;
  const parts = [`get ${what}`];
  if (params.selector) parts.push(shellEscape(params.selector as string));
  if (what === 'attr' && params.attribute) parts.push(shellEscape(params.attribute as string));
  return parts.join(' ');
}

export function buildIsCommand(params: Record<string, unknown>): string {
  return `is ${params.what} ${shellEscape(params.selector as string)}`;
}

export function buildFindCommand(params: Record<string, unknown>): string {
  const parts = [`find ${params.locator} ${shellEscape(params.value as string)}`];
  if (params.action) parts.push(params.action as string);
  if (params.actionText) parts.push(shellEscape(params.actionText as string));
  if (params.name) parts.push(`--name ${shellEscape(params.name as string)}`);
  if (params.exact) parts.push('--exact');
  return parts.join(' ');
}

export function buildEvalCommand(params: Record<string, unknown>): string {
  return `eval ${shellEscape(params.script as string)}`;
}

// ===== Tool 注册 =====

export function registerQueryTools(server: McpServer, executor: CliExecutor): void {
  server.tool(
    'snapshot',
    'Capture accessibility tree with element refs (for AI agents)',
    {
      interactive: z.boolean().optional().describe('Only interactive elements (-i)'),
      compact: z.boolean().optional().describe('Remove empty structural elements (-c)'),
      depth: z.number().optional().describe('Limit tree depth (-d)'),
      selector: z.string().optional().describe('Scope to CSS selector (-s)'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildSnapshotCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'get',
    'Get element information (text, html, value, attribute, title, URL, etc.)',
    {
      what: z.enum(['text', 'html', 'value', 'attr', 'title', 'url', 'count', 'box', 'styles', 'cdp-url']).describe('What to get'),
      selector: z.string().optional().describe('Element selector or @ref (required for most properties)'),
      attribute: z.string().optional().describe('Attribute name (required when what=attr)'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildGetCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'is',
    'Check element state (visible, enabled, checked)',
    {
      what: z.enum(['visible', 'enabled', 'checked']).describe('State to check'),
      selector: SelectorSchema,
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildIsCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'find',
    'Find elements by locator and perform an action',
    {
      locator: z.enum(['role', 'text', 'label', 'placeholder', 'alt', 'title', 'testid', 'first', 'last', 'nth']).describe('Locator strategy'),
      value: z.string().describe('Locator value to search for'),
      action: z.enum(['click', 'fill', 'type', 'hover', 'focus', 'check', 'uncheck']).optional().describe('Action to perform on found element'),
      actionText: z.string().optional().describe('Text for fill/type actions'),
      name: z.string().optional().describe('Name filter (for role locator)'),
      exact: z.boolean().optional().describe('Exact match'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildFindCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'eval',
    'Run JavaScript in the browser page',
    {
      script: z.string().describe('JavaScript expression to evaluate'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildEvalCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );
}
