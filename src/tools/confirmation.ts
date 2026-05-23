import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shellEscape, extractGlobalOptions } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildConfirmCommand(params: Record<string, unknown>): string {
  return `confirm ${shellEscape(params.id as string)}`;
}

export function buildDenyCommand(params: Record<string, unknown>): string {
  return `deny ${shellEscape(params.id as string)}`;
}

// ===== Tool 注册 =====

export function registerConfirmationTools(server: McpServer, executor: CliExecutor): void {
  server.tool('confirm', 'Approve a pending confirmation action', {
    id: z.string().describe('Confirmation ID to approve'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildConfirmCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('deny', 'Deny a pending confirmation action', {
    id: z.string().describe('Confirmation ID to deny'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildDenyCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });
}
