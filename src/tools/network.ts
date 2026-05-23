import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shellEscape, extractGlobalOptions } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildNetworkRouteCommand(params: Record<string, unknown>): string {
  const parts = [`network route ${shellEscape(params.url as string)}`];
  if (params.abort) parts.push('--abort');
  if (params.body) parts.push(`--body ${shellEscape(params.body as string)}`);
  return parts.join(' ');
}

export function buildNetworkUnrouteCommand(params: Record<string, unknown>): string {
  if (params.url) return `network unroute ${shellEscape(params.url as string)}`;
  return 'network unroute';
}

export function buildNetworkRequestsCommand(params: Record<string, unknown>): string {
  const parts = ['network requests'];
  if (params.clear) parts.push('--clear');
  if (params.filter) parts.push(`--filter ${shellEscape(params.filter as string)}`);
  return parts.join(' ');
}

export function buildNetworkRequestDetailCommand(params: Record<string, unknown>): string {
  return `network request ${shellEscape(params.requestId as string)}`;
}

export function buildNetworkHarCommand(params: Record<string, unknown>): string {
  const parts = [`network har ${params.action}`];
  if (params.path) parts.push(shellEscape(params.path as string));
  return parts.join(' ');
}

// ===== Tool 注册 =====

export function registerNetworkTools(server: McpServer, executor: CliExecutor): void {
  server.tool('network_route', 'Intercept network requests by URL pattern', {
    url: z.string().describe('URL pattern to intercept'),
    abort: z.boolean().optional().describe('Abort the request'),
    body: z.string().optional().describe('Response body as JSON (--body)'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildNetworkRouteCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('network_unroute', 'Remove a network route', {
    url: z.string().optional().describe('URL pattern to remove (omit to remove all)'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildNetworkUnrouteCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('network_requests', 'List network requests', {
    clear: z.boolean().optional().describe('Clear request log (--clear)'),
    filter: z.string().optional().describe('Filter pattern (--filter)'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildNetworkRequestsCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('network_request_detail', 'Get full details of a network request', {
    requestId: z.string().describe('Request ID from network requests list'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildNetworkRequestDetailCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('network_har', 'Start or stop HAR recording', {
    action: z.enum(['start', 'stop']).describe('Start or stop recording'),
    path: z.string().optional().describe('HAR file output path'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildNetworkHarCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });
}
