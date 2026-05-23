import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shellEscape, extractGlobalOptions } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildStateSaveCommand(params: Record<string, unknown>): string {
  return `state save ${shellEscape(params.path as string)}`;
}

export function buildStateLoadCommand(params: Record<string, unknown>): string {
  return `state load ${shellEscape(params.path as string)}`;
}

export function buildStateListCommand(): string { return 'state list'; }

export function buildStateShowCommand(params: Record<string, unknown>): string {
  return `state show ${shellEscape(params.file as string)}`;
}

export function buildStateRenameCommand(params: Record<string, unknown>): string {
  return `state rename ${shellEscape(params.oldName as string)} ${shellEscape(params.newName as string)}`;
}

export function buildStateClearCommand(params: Record<string, unknown>): string {
  if (params.all) return 'state clear --all';
  if (params.name) return `state clear ${shellEscape(params.name as string)}`;
  return 'state clear';
}

export function buildStateCleanCommand(params: Record<string, unknown>): string {
  const parts = ['state clean'];
  if (params.olderThan) parts.push(`--older-than ${params.olderThan}`);
  return parts.join(' ');
}

// ===== Tool 注册 =====

export function registerStateTools(server: McpServer, executor: CliExecutor): void {
  server.tool('state_save', 'Save browser auth state (cookies + storage) to a file', {
    path: z.string().describe('Output file path for saved state'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildStateSaveCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('state_load', 'Load browser auth state from a file', {
    path: z.string().describe('State file path to load'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildStateLoadCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('state_list', 'List saved state files', { ...GlobalOptionsSchema }, async (args) => {
    const { global } = extractGlobalOptions(args);
    const result = await executor.execute(buildStateListCommand(), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('state_show', 'Show state file summary', {
    file: z.string().describe('State file to inspect'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildStateShowCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('state_rename', 'Rename a state file', {
    oldName: z.string().describe('Current state file name'),
    newName: z.string().describe('New state file name'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildStateRenameCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('state_clear', 'Clear saved states', {
    name: z.string().optional().describe('Session name to clear (omit for current session)'),
    all: z.boolean().optional().describe('Clear all saved states (--all)'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildStateClearCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('state_clean', 'Delete old state files', {
    olderThan: z.number().optional().describe('Delete states older than N days (--older-than)'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildStateCleanCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });
}
