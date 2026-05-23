import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shellEscape, extractGlobalOptions } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildKeyboardTypeCommand(params: Record<string, unknown>): string {
  return `keyboard type ${shellEscape(params.text as string)}`;
}

export function buildKeyboardInsertCommand(params: Record<string, unknown>): string {
  return `keyboard inserttext ${shellEscape(params.text as string)}`;
}

export function buildKeydownCommand(params: Record<string, unknown>): string {
  return `keydown ${shellEscape(params.key as string)}`;
}

export function buildKeyupCommand(params: Record<string, unknown>): string {
  return `keyup ${shellEscape(params.key as string)}`;
}

// ===== Tool 注册 =====

export function registerKeyboardTools(server: McpServer, executor: CliExecutor): void {
  server.tool(
    'keyboard_type',
    'Type text with real keystrokes (no selector needed)',
    {
      text: z.string().describe('Text to type'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildKeyboardTypeCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'keyboard_insert',
    'Insert text without key events (no selector needed)',
    {
      text: z.string().describe('Text to insert'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildKeyboardInsertCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'keydown',
    'Press and hold a key (without releasing)',
    {
      key: z.string().describe('Key to hold down (e.g., Shift, Control, Alt)'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildKeydownCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'keyup',
    'Release a previously held key',
    {
      key: z.string().describe('Key to release (e.g., Shift, Control, Alt)'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildKeyupCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );
}
