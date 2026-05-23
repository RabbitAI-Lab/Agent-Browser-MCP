import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { extractGlobalOptions } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildDashboardStartCommand(params: Record<string, unknown>): string {
  const parts = ['dashboard start'];
  if (params.port) parts.push(`--port ${params.port}`);
  return parts.join(' ');
}

export function buildDashboardStopCommand(): string { return 'dashboard stop'; }

// ===== Tool 注册 =====

export function registerDashboardTools(server: McpServer, executor: CliExecutor): void {
  server.tool('dashboard_start', 'Start the observability dashboard server', {
    port: z.number().optional().describe('Dashboard port (default: 4848) (--port)'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildDashboardStartCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('dashboard_stop', 'Stop the dashboard server', { ...GlobalOptionsSchema }, async (args) => {
    const { global } = extractGlobalOptions(args);
    const result = await executor.execute(buildDashboardStopCommand(), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });
}
