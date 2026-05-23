import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shellEscape, extractGlobalOptions, boolFlag, kvFlag } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema, SelectorSchema } from './schemas.js';

// ===== 命令构建纯函数（用于单元测试）=====

export function buildOpenCommand(params: Record<string, unknown>): string {
  const parts = [`open ${shellEscape(params.url as string)}`];
  if (params.headers) parts.push(`--headers ${shellEscape(params.headers as string)}`);
  return parts.join(' ');
}

export function buildConnectCommand(params: Record<string, unknown>): string {
  return `connect ${shellEscape(params.target as string)}`;
}

export function buildCloseCommand(params: Record<string, unknown>): string {
  const parts = ['close'];
  if (params.all) parts.push('--all');
  return parts.join(' ');
}

export function buildBackCommand(): string { return 'back'; }
export function buildForwardCommand(): string { return 'forward'; }
export function buildReloadCommand(): string { return 'reload'; }

// ===== Tool 注册 =====

export function registerNavigationTools(server: McpServer, executor: CliExecutor): void {
  server.tool(
    'open',
    'Navigate to a URL',
    {
      url: z.string().describe('URL to navigate to'),
      headers: z.string().optional().describe('HTTP headers as JSON string'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const cmd = buildOpenCommand(rest);
      const result = await executor.execute(cmd, global);
      return {
        content: [{ type: 'text' as const, text: result.stdout || 'OK' }],
        ...(result.error ? { isError: true } : {}),
      };
    },
  );

  server.tool(
    'back',
    'Go back to the previous page',
    { ...GlobalOptionsSchema },
    async (args) => {
      const { global } = extractGlobalOptions(args);
      const result = await executor.execute(buildBackCommand(), global);
      return {
        content: [{ type: 'text' as const, text: result.stdout || 'OK' }],
        ...(result.error ? { isError: true } : {}),
      };
    },
  );

  server.tool(
    'forward',
    'Go forward to the next page',
    { ...GlobalOptionsSchema },
    async (args) => {
      const { global } = extractGlobalOptions(args);
      const result = await executor.execute(buildForwardCommand(), global);
      return {
        content: [{ type: 'text' as const, text: result.stdout || 'OK' }],
        ...(result.error ? { isError: true } : {}),
      };
    },
  );

  server.tool(
    'reload',
    'Reload the current page',
    { ...GlobalOptionsSchema },
    async (args) => {
      const { global } = extractGlobalOptions(args);
      const result = await executor.execute(buildReloadCommand(), global);
      return {
        content: [{ type: 'text' as const, text: result.stdout || 'OK' }],
        ...(result.error ? { isError: true } : {}),
      };
    },
  );

  server.tool(
    'close',
    'Close the browser session',
    {
      all: z.boolean().optional().describe('Close every browser session'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const cmd = buildCloseCommand(rest);
      const result = await executor.execute(cmd, global);
      return {
        content: [{ type: 'text' as const, text: result.stdout || 'OK' }],
        ...(result.error ? { isError: true } : {}),
      };
    },
  );

  server.tool(
    'connect',
    'Connect to a browser via CDP (Chrome DevTools Protocol)',
    {
      target: z.string().describe('CDP port number or URL to connect to'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const cmd = buildConnectCommand(rest);
      const result = await executor.execute(cmd, global);
      return {
        content: [{ type: 'text' as const, text: result.stdout || 'OK' }],
        ...(result.error ? { isError: true } : {}),
      };
    },
  );
}
