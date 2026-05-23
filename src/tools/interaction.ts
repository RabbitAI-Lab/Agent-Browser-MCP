import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shellEscape, extractGlobalOptions, boolFlag } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema, SelectorSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildClickCommand(params: Record<string, unknown>): string {
  const parts = [`click ${shellEscape(params.selector as string)}`];
  if (params.newTab) parts.push('--new-tab');
  return parts.join(' ');
}

export function buildDblclickCommand(params: Record<string, unknown>): string {
  return `dblclick ${shellEscape(params.selector as string)}`;
}

export function buildTypeCommand(params: Record<string, unknown>): string {
  return `type ${shellEscape(params.selector as string)} ${shellEscape(params.text as string)}`;
}

export function buildFillCommand(params: Record<string, unknown>): string {
  return `fill ${shellEscape(params.selector as string)} ${shellEscape(params.text as string)}`;
}

export function buildPressCommand(params: Record<string, unknown>): string {
  return `press ${shellEscape(params.key as string)}`;
}

export function buildHoverCommand(params: Record<string, unknown>): string {
  return `hover ${shellEscape(params.selector as string)}`;
}

export function buildFocusCommand(params: Record<string, unknown>): string {
  return `focus ${shellEscape(params.selector as string)}`;
}

export function buildCheckCommand(params: Record<string, unknown>): string {
  return `check ${shellEscape(params.selector as string)}`;
}

export function buildUncheckCommand(params: Record<string, unknown>): string {
  return `uncheck ${shellEscape(params.selector as string)}`;
}

export function buildSelectCommand(params: Record<string, unknown>): string {
  const values = (params.values as string[]).map((v: string) => shellEscape(v)).join(' ');
  return `select ${shellEscape(params.selector as string)} ${values}`;
}

export function buildDragCommand(params: Record<string, unknown>): string {
  return `drag ${shellEscape(params.source as string)} ${shellEscape(params.target as string)}`;
}

export function buildUploadCommand(params: Record<string, unknown>): string {
  const files = (params.files as string[]).map((f: string) => shellEscape(f)).join(' ');
  return `upload ${shellEscape(params.selector as string)} ${files}`;
}

export function buildDownloadCommand(params: Record<string, unknown>): string {
  return `download ${shellEscape(params.selector as string)} ${shellEscape(params.path as string)}`;
}

export function buildScrollCommand(params: Record<string, unknown>): string {
  const dir = (params.direction as string) || 'down';
  const amount = (params.amount as number) || 300;
  let cmd = `scroll ${dir} ${amount}`;
  if (params.selector) cmd += ` -s ${shellEscape(params.selector as string)}`;
  return cmd;
}

export function buildScrollIntoViewCommand(params: Record<string, unknown>): string {
  return `scrollintoview ${shellEscape(params.selector as string)}`;
}

export function buildWaitCommand(params: Record<string, unknown>): string {
  const target = params.target as string;
  // If target is a number string, treat as milliseconds
  if (/^\d+$/.test(target)) return `wait ${target}`;
  // Otherwise treat as selector
  return `wait ${shellEscape(target)}`;
}

// ===== Tool 注册 =====

export function registerInteractionTools(server: McpServer, executor: CliExecutor): void {
  server.tool(
    'click',
    'Click an element by selector or @ref',
    {
      selector: SelectorSchema,
      newTab: z.boolean().optional().describe('Open link in new tab'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildClickCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'dblclick',
    'Double-click an element',
    {
      selector: SelectorSchema,
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildDblclickCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'type',
    'Type text into an element (appends to existing content)',
    {
      selector: SelectorSchema,
      text: z.string().describe('Text to type'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildTypeCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'fill',
    'Clear and fill an element with text',
    {
      selector: SelectorSchema,
      text: z.string().describe('Text to fill'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildFillCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'press',
    'Press a keyboard key (e.g., Enter, Tab, Control+a)',
    {
      key: z.string().describe('Key to press (e.g., Enter, Tab, Control+a)'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildPressCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'hover',
    'Hover over an element',
    {
      selector: SelectorSchema,
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildHoverCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'focus',
    'Focus an element',
    {
      selector: SelectorSchema,
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildFocusCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'check',
    'Check a checkbox',
    {
      selector: SelectorSchema,
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildCheckCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'uncheck',
    'Uncheck a checkbox',
    {
      selector: SelectorSchema,
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildUncheckCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'select',
    'Select dropdown option(s)',
    {
      selector: SelectorSchema,
      values: z.array(z.string()).describe('Option value(s) to select'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildSelectCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'drag',
    'Drag and drop from source to target element',
    {
      source: z.string().describe('Source element selector or @ref'),
      target: z.string().describe('Target element selector or @ref'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildDragCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'upload',
    'Upload file(s) to an element',
    {
      selector: SelectorSchema,
      files: z.array(z.string()).describe('File path(s) to upload'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildUploadCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'download',
    'Download a file by clicking an element',
    {
      selector: SelectorSchema,
      path: z.string().describe('Download destination path'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildDownloadCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'scroll',
    'Scroll the page or a scrollable container',
    {
      direction: z.enum(['up', 'down', 'left', 'right']).optional().describe('Scroll direction (default: down)'),
      amount: z.number().optional().describe('Pixels to scroll (default: 300)'),
      selector: z.string().optional().describe('Scrollable container selector'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildScrollCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'scroll_into_view',
    'Scroll an element into view',
    {
      selector: SelectorSchema,
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildScrollIntoViewCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'wait',
    'Wait for an element, timeout, or condition',
    {
      target: z.string().describe('CSS selector, @ref, or milliseconds to wait'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildWaitCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );
}
