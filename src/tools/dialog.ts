import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shellEscape, extractGlobalOptions } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildDialogAcceptCommand(params: Record<string, unknown>): string {
  if (params.text) return `dialog accept ${shellEscape(params.text as string)}`;
  return 'dialog accept';
}

export function buildDialogDismissCommand(): string { return 'dialog dismiss'; }
export function buildDialogStatusCommand(): string { return 'dialog status'; }

// ===== Tool 注册 =====

export function registerDialogTools(server: McpServer, executor: CliExecutor): void {
  server.tool('dialog_accept', 'Accept a dialog (alert/confirm/prompt)', {
    text: z.string().optional().describe('Response text for prompt dialogs'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildDialogAcceptCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('dialog_dismiss', 'Dismiss a dialog', { ...GlobalOptionsSchema }, async (args) => {
    const { global } = extractGlobalOptions(args);
    const result = await executor.execute(buildDialogDismissCommand(), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('dialog_status', 'Check if a dialog is currently open', { ...GlobalOptionsSchema }, async (args) => {
    const { global } = extractGlobalOptions(args);
    const result = await executor.execute(buildDialogStatusCommand(), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });
}
