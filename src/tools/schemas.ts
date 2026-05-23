import { z } from 'zod';

/**
 * 全局选项 — 每个 tool 都可用的 CLI flags
 */
export const GlobalOptionsSchema = {
  session: z.string().optional().describe('Isolated browser session name (--session)'),
  headed: z.boolean().optional().describe('Show browser window, not headless (--headed)'),
  cdp: z.string().optional().describe('Connect via Chrome DevTools Protocol port or URL (--cdp)'),
  profile: z.string().optional().describe('Chrome profile name or directory path (--profile)'),
  proxy: z.string().optional().describe('Proxy server URL (--proxy)'),
  json: z.boolean().optional().describe('JSON output (--json)'),
  debug: z.boolean().optional().describe('Debug output (--debug)'),
};

/**
 * 通用选择器 schema
 */
export const SelectorSchema = z.string().describe('CSS selector, XPath, or @ref from snapshot (e.g., @e1)');

/**
 * 方向 enum
 */
export const DirectionSchema = z.enum(['up', 'down', 'left', 'right']);
