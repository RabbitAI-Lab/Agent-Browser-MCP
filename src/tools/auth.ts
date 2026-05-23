import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shellEscape, extractGlobalOptions } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildAuthSaveCommand(params: Record<string, unknown>): string {
  const parts = [`auth save ${shellEscape(params.name as string)}`];
  if (params.url) parts.push(`--url ${shellEscape(params.url as string)}`);
  if (params.username) parts.push(`--username ${shellEscape(params.username as string)}`);
  if (params.password) parts.push(`--password ${shellEscape(params.password as string)}`);
  return parts.join(' ');
}

export function buildAuthLoginCommand(params: Record<string, unknown>): string {
  return `auth login ${shellEscape(params.name as string)}`;
}

export function buildAuthListCommand(): string { return 'auth list'; }

export function buildAuthShowCommand(params: Record<string, unknown>): string {
  return `auth show ${shellEscape(params.name as string)}`;
}

export function buildAuthDeleteCommand(params: Record<string, unknown>): string {
  return `auth delete ${shellEscape(params.name as string)}`;
}

// ===== Tool 注册 =====

export function registerAuthTools(server: McpServer, executor: CliExecutor): void {
  server.tool('auth_save', 'Save an authentication profile', {
    name: z.string().describe('Profile name'),
    url: z.string().optional().describe('Login page URL (--url)'),
    username: z.string().optional().describe('Username (--username)'),
    password: z.string().optional().describe('Password (--password)'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildAuthSaveCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('auth_login', 'Login using a saved auth profile', {
    name: z.string().describe('Profile name'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildAuthLoginCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('auth_list', 'List saved auth profiles', { ...GlobalOptionsSchema }, async (args) => {
    const { global } = extractGlobalOptions(args);
    const result = await executor.execute(buildAuthListCommand(), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('auth_show', 'Show auth profile metadata', {
    name: z.string().describe('Profile name'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildAuthShowCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('auth_delete', 'Delete a saved auth profile', {
    name: z.string().describe('Profile name'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildAuthDeleteCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });
}
