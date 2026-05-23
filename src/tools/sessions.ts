import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { extractGlobalOptions } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildSessionListCommand(): string { return 'session list'; }

export function buildStreamEnableCommand(params: Record<string, unknown>): string {
  const parts = ['stream enable'];
  if (params.port) parts.push(`--port ${params.port}`);
  return parts.join(' ');
}

export function buildStreamDisableCommand(): string { return 'stream disable'; }

export function buildStreamStatusCommand(): string { return 'stream status'; }

// ===== Tool 注册 =====

export function registerSessionTools(server: McpServer, executor: CliExecutor): void {
  server.tool('session_list', 'List active browser sessions', { ...GlobalOptionsSchema }, async (args) => {
    const { global } = extractGlobalOptions(args);
    const result = await executor.execute(buildSessionListCommand(), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('stream_enable', 'Start runtime WebSocket streaming', {
    port: z.number().optional().describe('WebSocket streaming port (--port)'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildStreamEnableCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('stream_disable', 'Stop runtime WebSocket streaming', { ...GlobalOptionsSchema }, async (args) => {
    const { global } = extractGlobalOptions(args);
    const result = await executor.execute(buildStreamDisableCommand(), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('stream_status', 'Show streaming status and active port', { ...GlobalOptionsSchema }, async (args) => {
    const { global } = extractGlobalOptions(args);
    const result = await executor.execute(buildStreamStatusCommand(), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });
}
