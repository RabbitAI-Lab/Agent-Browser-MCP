import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { shellEscape, extractGlobalOptions } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildDoctorCommand(params: Record<string, unknown>): string {
  const parts = ['doctor'];
  if (params.fix) parts.push('--fix');
  return parts.join(' ');
}

export function buildChatCommand(params: Record<string, unknown>): string {
  const parts = ['chat'];
  if (params.message) parts.push(shellEscape(params.message as string));
  if (params.model) parts.push(`--model ${shellEscape(params.model as string)}`);
  return parts.join(' ');
}

export function buildPushstateCommand(params: Record<string, unknown>): string {
  return `pushstate ${shellEscape(params.url as string)}`;
}

export function buildProfilesCommand(): string { return 'profiles'; }

export function buildSessionCommand(): string { return 'session'; }

export function buildVitalsCommand(params: Record<string, unknown>): string {
  const parts = ['vitals'];
  if (params.url) parts.push(shellEscape(params.url as string));
  return parts.join(' ');
}

export function buildAddinitscriptCommand(params: Record<string, unknown>): string {
  return `addinitscript ${shellEscape(params.script as string)}`;
}

export function buildRemoveinitscriptCommand(params: Record<string, unknown>): string {
  return `removeinitscript ${shellEscape(params.identifier as string)}`;
}

// ===== Tool 注册 =====

export function registerMiscTools(server: McpServer, executor: CliExecutor): void {
  server.tool('doctor', 'Diagnose agent-browser installation and configuration', {
    fix: z.boolean().optional().describe('Auto-fix issues (--fix)'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildDoctorCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('chat', 'Send a natural language instruction to the AI agent', {
    message: z.string().describe('Natural language instruction'),
    model: z.string().optional().describe('AI model name (--model)'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildChatCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('pushstate', 'SPA client-side navigation via history.pushState', {
    url: z.string().describe('URL to push to browser history'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildPushstateCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('profiles', 'List available Chrome profiles', { ...GlobalOptionsSchema }, async (args) => {
    const { global } = extractGlobalOptions(args);
    const result = await executor.execute(buildProfilesCommand(), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('session', 'Show current session name', { ...GlobalOptionsSchema }, async (args) => {
    const { global } = extractGlobalOptions(args);
    const result = await executor.execute(buildSessionCommand(), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('vitals', 'Measure Web Vitals (LCP/CLS/TTFB/FCP/INP)', {
    url: z.string().optional().describe('URL to measure (optional, uses current page)'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildVitalsCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('addinitscript', 'Register an init script at runtime', {
    script: z.string().describe('JavaScript code for the init script'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildAddinitscriptCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });

  server.tool('removeinitscript', 'Remove a previously registered init script', {
    identifier: z.string().describe('Init script identifier to remove'),
    ...GlobalOptionsSchema,
  }, async (args) => {
    const { global, rest } = extractGlobalOptions(args);
    const result = await executor.execute(buildRemoveinitscriptCommand(rest), global);
    return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
  });
}
