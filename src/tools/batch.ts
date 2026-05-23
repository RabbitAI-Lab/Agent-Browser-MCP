import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shellEscape, extractGlobalOptions } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildBatchCommand(params: Record<string, unknown>): string {
  const commands = (params.commands as string[]).map((c: string) => `"${c}"`).join(' ');
  const parts = [`batch ${commands}`];
  if (params.bail) parts.push('--bail');
  return parts.join(' ');
}

// ===== Tool 注册 =====

export function registerBatchTools(server: McpServer, executor: CliExecutor): void {
  server.tool('batch', 'Execute multiple browser commands sequentially', {
    commands: z.array(z.string()).describe('Array of agent-browser commands to execute'),
    bail: z.boolean().optional().describe('Stop on first error (--bail)'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildBatchCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });
}
