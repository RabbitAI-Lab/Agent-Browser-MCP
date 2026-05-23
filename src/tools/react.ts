import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shellEscape, extractGlobalOptions } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildReactTreeCommand(): string { return 'react tree'; }

export function buildReactInspectCommand(params: Record<string, unknown>): string {
  return `react inspect ${shellEscape(params.fiberId as string)}`;
}

export function buildReactRendersCommand(params: Record<string, unknown>): string {
  return `react renders ${params.action}`;
}

export function buildReactSuspenseCommand(params: Record<string, unknown>): string {
  const parts = ['react suspense'];
  if (params.onlyDynamic) parts.push('--only-dynamic');
  return parts.join(' ');
}

// ===== Tool 注册 =====

export function registerReactTools(server: McpServer, executor: CliExecutor): void {
  server.tool('react_tree', 'Show full React component tree (requires --enable react-devtools)', { ...GlobalOptionsSchema }, async (args) => {
    const { global } = extractGlobalOptions(args);
    const result = await executor.execute(buildReactTreeCommand(), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('react_inspect', 'Inspect a single React component by fiber ID', {
    fiberId: z.string().describe('React fiber ID to inspect'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildReactInspectCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('react_renders', 'Start or stop React fiber render recording', {
    action: z.enum(['start', 'stop']).describe('Start or stop render recording'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildReactRendersCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('react_suspense', 'List React Suspense boundaries', {
    onlyDynamic: z.boolean().optional().describe('Hide static boundaries (--only-dynamic)'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildReactSuspenseCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });
}
