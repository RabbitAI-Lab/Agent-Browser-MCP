import { randomUUID } from 'crypto';
import { startServer, type McpServerInstance } from '../../src/server.js';

let instance: McpServerInstance | null = null;
let baseUrl = '';

/**
 * 获取或创建 MCP server 实例
 * 使用锁机制确保只启动一次
 */
let initPromise: Promise<string> | null = null;

export async function getServerUrl(): Promise<string> {
  if (instance && baseUrl) return baseUrl;

  if (!initPromise) {
    initPromise = startE2eServer();
  }
  return initPromise;
}

async function startE2eServer(): Promise<string> {
  instance = await startServer(0);
  const address = instance.httpServer.address();
  const port = typeof address === 'object' && address ? address.port : 12347;
  baseUrl = `http://localhost:${port}/mcp`;
  console.log(`[E2E] MCP server started at ${baseUrl}`);
  return baseUrl;
}

export async function stopE2eServer(): Promise<void> {
  if (instance) {
    await instance.close();
    console.log('[E2E] MCP server stopped');
    instance = null;
    baseUrl = '';
    initPromise = null;
  }
}

/**
 * 生成唯一的 session 名称，避免并行测试之间共享浏览器状态
 */
export function uniqueSession(prefix: string): string {
  return `${prefix}-${randomUUID().slice(0, 8)}`;
}
