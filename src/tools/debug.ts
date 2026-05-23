import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shellEscape, extractGlobalOptions } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildConsoleCommand(params: Record<string, unknown>): string {
  const parts = ['console'];
  if (params.clear) parts.push('--clear');
  return parts.join(' ');
}

export function buildErrorsCommand(params: Record<string, unknown>): string {
  const parts = ['errors'];
  if (params.clear) parts.push('--clear');
  return parts.join(' ');
}

export function buildTraceCommand(params: Record<string, unknown>): string {
  const parts = [`trace ${params.action}`];
  if (params.path) parts.push(shellEscape(params.path as string));
  return parts.join(' ');
}

export function buildProfilerCommand(params: Record<string, unknown>): string {
  const parts = [`profiler ${params.action}`];
  if (params.path) parts.push(shellEscape(params.path as string));
  return parts.join(' ');
}

export function buildRecordCommand(params: Record<string, unknown>): string {
  if (params.action === 'stop') return 'record stop';
  if (params.action === 'restart') return `record restart ${shellEscape(params.path as string)}`;
  const parts = [`record start ${shellEscape(params.path as string)}`];
  if (params.url) parts.push(shellEscape(params.url as string));
  return parts.join(' ');
}

export function buildClipboardCommand(params: Record<string, unknown>): string {
  const parts = [`clipboard ${params.operation}`];
  if (params.text) parts.push(shellEscape(params.text as string));
  return parts.join(' ');
}

export function buildInspectCommand(): string { return 'inspect'; }

// ===== Tool 注册 =====

export function registerDebugTools(server: McpServer, executor: CliExecutor): void {
  server.tool('console', 'View console logs', {
    clear: z.boolean().optional().describe('Clear console log'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildConsoleCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('errors', 'View page errors', {
    clear: z.boolean().optional().describe('Clear errors'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildErrorsCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('trace', 'Record Chrome DevTools trace', {
    action: z.enum(['start', 'stop']).describe('Start or stop tracing'),
    path: z.string().optional().describe('Output trace file path'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildTraceCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('profiler', 'Record Chrome DevTools profile', {
    action: z.enum(['start', 'stop']).describe('Start or stop profiling'),
    path: z.string().optional().describe('Output profile file path'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildProfilerCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('record', 'Record browser session as video (WebM)', {
    action: z.enum(['start', 'stop', 'restart']).describe('Start, stop, or restart recording'),
    path: z.string().optional().describe('Output video file path (required for start)'),
    url: z.string().optional().describe('URL to open when recording starts'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildRecordCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('clipboard', 'Read or write the clipboard', {
    operation: z.enum(['read', 'write', 'copy', 'paste']).describe('Clipboard operation'),
    text: z.string().optional().describe('Text for write operation'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildClipboardCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('inspect', 'Open Chrome DevTools for the active page', { ...GlobalOptionsSchema }, async (args) => {
    const { global } = extractGlobalOptions(args);
    const result = await executor.execute(buildInspectCommand(), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });
}
