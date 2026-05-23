import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { extractGlobalOptions } from '../utils.js';
import { CliExecutor } from '../executor.js';
import { GlobalOptionsSchema } from './schemas.js';

// ===== 命令构建纯函数 =====

export function buildMouseMoveCommand(params: Record<string, unknown>): string {
  return `mouse move ${params.x} ${params.y}`;
}

export function buildMouseDownCommand(params: Record<string, unknown>): string {
  const btn = params.button ? ` ${params.button}` : '';
  return `mouse down${btn}`;
}

export function buildMouseUpCommand(params: Record<string, unknown>): string {
  const btn = params.button ? ` ${params.button}` : '';
  return `mouse up${btn}`;
}

export function buildMouseWheelCommand(params: Record<string, unknown>): string {
  const dx = params.deltaX ? ` ${params.deltaX}` : '';
  return `mouse wheel ${params.deltaY}${dx}`;
}

// ===== Tool 注册 =====

export function registerMouseTools(server: McpServer, executor: CliExecutor): void {
  server.tool(
    'mouse_move',
    'Move mouse to coordinates',
    {
      x: z.number().describe('X coordinate'),
      y: z.number().describe('Y coordinate'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildMouseMoveCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'mouse_down',
    'Press a mouse button',
    {
      button: z.enum(['left', 'right', 'middle']).optional().describe('Mouse button (default: left)'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildMouseDownCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'mouse_up',
    'Release a mouse button',
    {
      button: z.enum(['left', 'right', 'middle']).optional().describe('Mouse button (default: left)'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildMouseUpCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );

  server.tool(
    'mouse_wheel',
    'Scroll the mouse wheel',
    {
      deltaY: z.number().describe('Vertical scroll amount'),
      deltaX: z.number().optional().describe('Horizontal scroll amount'),
      ...GlobalOptionsSchema,
    },
    async (args) => {
      const { global, rest } = extractGlobalOptions(args);
      const result = await executor.execute(buildMouseWheelCommand(rest), global);
      return { content: [{ type: 'text' as const, text: result.stdout || 'OK' }], ...(result.error ? { isError: true } : {}) };
    },
  );
}
