import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shellEscape, extractGlobalOptions } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildSetViewportCommand(params: Record<string, unknown>): string {
  return `set viewport ${params.width} ${params.height}`;
}

export function buildSetDeviceCommand(params: Record<string, unknown>): string {
  return `set device ${shellEscape(params.device as string)}`;
}

export function buildSetGeolocationCommand(params: Record<string, unknown>): string {
  return `set geo ${params.latitude} ${params.longitude}`;
}

export function buildSetOfflineCommand(params: Record<string, unknown>): string {
  const enabled = params.enabled !== false;
  return `set offline ${enabled ? 'on' : 'off'}`;
}

export function buildSetHeadersCommand(params: Record<string, unknown>): string {
  return `set headers ${shellEscape(params.headers as string)}`;
}

export function buildSetCredentialsCommand(params: Record<string, unknown>): string {
  return `set credentials ${shellEscape(params.username as string)} ${shellEscape(params.password as string)}`;
}

export function buildSetColorSchemeCommand(params: Record<string, unknown>): string {
  const parts = ['set media'];
  if (params.scheme) parts.push(params.scheme as string);
  return parts.join(' ');
}

// ===== Tool 注册 =====

export function registerBrowserSettingsTools(server: McpServer, executor: CliExecutor): void {
  server.tool('set_viewport', 'Set browser viewport size', {
    width: z.number().describe('Viewport width'),
    height: z.number().describe('Viewport height'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildSetViewportCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('set_device', 'Emulate a device', {
    device: z.string().describe('Device name (e.g., "iPhone 15 Pro")'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildSetDeviceCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('set_geolocation', 'Set geolocation', {
    latitude: z.number().describe('Latitude'),
    longitude: z.number().describe('Longitude'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildSetGeolocationCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('set_offline', 'Toggle offline mode', {
    enabled: z.boolean().optional().describe('Enable offline mode (default: true)'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildSetOfflineCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('set_headers', 'Set HTTP headers', {
    headers: z.string().describe('Headers as JSON string'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildSetHeadersCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('set_credentials', 'Set HTTP authentication credentials', {
    username: z.string().describe('Username'),
    password: z.string().describe('Password'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildSetCredentialsCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('set_color_scheme', 'Set color scheme preference', {
    scheme: z.enum(['dark', 'light']).optional().describe('Color scheme'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildSetColorSchemeCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });
}
