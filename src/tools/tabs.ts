import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shellEscape, extractGlobalOptions } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildTabListCommand(): string { return 'tab list'; }

export function buildTabNewCommand(params: Record<string, unknown>): string {
  const parts = ['tab new'];
  if (params.url) parts.push(shellEscape(params.url as string));
  if (params.label) parts.push(`--label ${shellEscape(params.label as string)}`);
  return parts.join(' ');
}

export function buildTabCloseCommand(params: Record<string, unknown>): string {
  if (params.ref) return `tab close ${shellEscape(params.ref as string)}`;
  return 'tab close';
}

export function buildTabSwitchCommand(params: Record<string, unknown>): string {
  return `tab ${shellEscape(params.ref as string)}`;
}

export function buildFrameCommand(params: Record<string, unknown>): string {
  return `frame ${shellEscape(params.target as string)}`;
}

export function buildWindowNewCommand(): string { return 'window new'; }

// ===== Tool 注册 =====

export function registerTabTools(server: McpServer, executor: CliExecutor): void {
  server.tool('tab_list', 'List all browser tabs', { ...GlobalOptionsSchema }, async (args) => {
    const { global } = extractGlobalOptions(args);
    const result = await executor.execute(buildTabListCommand(), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('tab_new', 'Open a new tab', {
    url: z.string().optional().describe('URL to open in new tab'),
    label: z.string().optional().describe('Tab label (--label)'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildTabNewCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('tab_close', 'Close a tab', {
    ref: z.string().optional().describe('Tab reference or label (omit to close current)'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildTabCloseCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('tab_switch', 'Switch to a tab by reference or label', {
    ref: z.string().describe('Tab reference (e.g., t1) or label'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildTabSwitchCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('frame', 'Switch frame context (iframe or main)', {
    target: z.string().describe('CSS selector, @ref for iframe, or "main" to return to top-level frame'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildFrameCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('window_new', 'Open a new browser window', { ...GlobalOptionsSchema }, async (args) => {
    const { global } = extractGlobalOptions(args);
    const result = await executor.execute(buildWindowNewCommand(), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });
}
