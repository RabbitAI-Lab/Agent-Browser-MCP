import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shellEscape, extractGlobalOptions } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildCookiesGetCommand(): string { return 'cookies get'; }

export function buildCookiesSetCommand(params: Record<string, unknown>): string {
  const parts = [`cookies set ${shellEscape(params.name as string)} ${shellEscape(params.value as string)}`];
  if (params.url) parts.push(`--url ${shellEscape(params.url as string)}`);
  if (params.domain) parts.push(`--domain ${shellEscape(params.domain as string)}`);
  if (params.path) parts.push(`--path ${shellEscape(params.path as string)}`);
  if (params.httpOnly) parts.push('--httpOnly');
  if (params.secure) parts.push('--secure');
  if (params.sameSite) parts.push(`--sameSite ${params.sameSite}`);
  if (params.expires !== undefined) parts.push(`--expires ${params.expires}`);
  return parts.join(' ');
}

export function buildCookiesClearCommand(): string { return 'cookies clear'; }

export function buildStorageGetCommand(params: Record<string, unknown>): string {
  const parts = [`storage ${params.type} get`];
  if (params.key) parts.push(shellEscape(params.key as string));
  return parts.join(' ');
}

export function buildStorageSetCommand(params: Record<string, unknown>): string {
  return `storage ${params.type} set ${shellEscape(params.key as string)} ${shellEscape(params.value as string)}`;
}

export function buildStorageClearCommand(params: Record<string, unknown>): string {
  return `storage ${params.type} clear`;
}

// ===== Tool 注册 =====

export function registerStorageTools(server: McpServer, executor: CliExecutor): void {
  server.tool('cookies_get', 'Get all cookies', { ...GlobalOptionsSchema }, async (args) => {
    const { global } = extractGlobalOptions(args);
    const result = await executor.execute(buildCookiesGetCommand(), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('cookies_set', 'Set a cookie', {
    name: z.string().describe('Cookie name'),
    value: z.string().describe('Cookie value'),
    url: z.string().optional().describe('Cookie URL'),
    domain: z.string().optional().describe('Cookie domain'),
    path: z.string().optional().describe('Cookie path'),
    httpOnly: z.boolean().optional().describe('HTTP only'),
    secure: z.boolean().optional().describe('Secure only'),
    sameSite: z.enum(['Strict', 'Lax', 'None']).optional().describe('SameSite policy'),
    expires: z.number().optional().describe('Expiration timestamp'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildCookiesSetCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('cookies_clear', 'Clear all cookies', { ...GlobalOptionsSchema }, async (args) => {
    const { global } = extractGlobalOptions(args);
    const result = await executor.execute(buildCookiesClearCommand(), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('storage_get', 'Get web storage value(s)', {
    type: z.enum(['local', 'session']).describe('Storage type'),
    key: z.string().optional().describe('Key to get (omit to get all)'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildStorageGetCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('storage_set', 'Set a web storage value', {
    type: z.enum(['local', 'session']).describe('Storage type'),
    key: z.string().describe('Storage key'),
    value: z.string().describe('Storage value'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildStorageSetCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('storage_clear', 'Clear web storage', {
    type: z.enum(['local', 'session']).describe('Storage type'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildStorageClearCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });
}
