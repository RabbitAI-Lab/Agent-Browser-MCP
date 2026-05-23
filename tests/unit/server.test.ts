import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createMcpServer } from '../../src/server.js';
import { MockExecutor } from '../helpers/mock-executor.js';

describe('MCP Server Protocol (InMemoryTransport)', () => {
  let client: Client;
  let mockExecutor: MockExecutor;

  beforeAll(async () => {
    mockExecutor = new MockExecutor();
    const instance = createMcpServer(mockExecutor);

    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await instance.server.connect(serverTransport);

    client = new Client({ name: 'test-client', version: '1.0.0' });
    await client.connect(clientTransport);
  });

  afterAll(async () => {
    await client.close();
  });

  it('should list all expected tools', async () => {
    const { tools } = await client.listTools();

    // 验证数量 — 我们注册了约 55 个工具
    expect(tools.length).toBeGreaterThanOrEqual(50);

    const toolNames = tools.map((t) => t.name);

    // 导航
    expect(toolNames).toContain('open');
    expect(toolNames).toContain('back');
    expect(toolNames).toContain('forward');
    expect(toolNames).toContain('reload');
    expect(toolNames).toContain('close');
    expect(toolNames).toContain('connect');

    // 交互
    expect(toolNames).toContain('click');
    expect(toolNames).toContain('type');
    expect(toolNames).toContain('fill');
    expect(toolNames).toContain('press');
    expect(toolNames).toContain('hover');

    // 查询
    expect(toolNames).toContain('snapshot');
    expect(toolNames).toContain('get');
    expect(toolNames).toContain('is');
    expect(toolNames).toContain('find');
    expect(toolNames).toContain('eval');

    // 视觉
    expect(toolNames).toContain('screenshot');
    expect(toolNames).toContain('pdf');

    // 鼠标/键盘
    expect(toolNames).toContain('mouse_move');
    expect(toolNames).toContain('keyboard_type');

    // 设置
    expect(toolNames).toContain('set_viewport');

    // 网络/存储
    expect(toolNames).toContain('network_route');
    expect(toolNames).toContain('cookies_get');

    // 标签
    expect(toolNames).toContain('tab_list');

    // 调试/认证/批量/会话
    expect(toolNames).toContain('console');
    expect(toolNames).toContain('auth_save');
    expect(toolNames).toContain('batch');
    expect(toolNames).toContain('stream_enable');
  });

  it('should call browser_open and return result', async () => {
    mockExecutor.setMockOutput('Navigated to https://example.com');

    const result = await client.callTool({
      name: 'open',
      arguments: { url: 'https://example.com' },
    });

    expect(result.content).toBeDefined();
    expect(result.content[0]).toHaveProperty('type', 'text');
    expect((result.content[0] as any).text).toBe('Navigated to https://example.com');
    expect(mockExecutor.getLastCommand()).toBe('open https://example.com');
  });

  it('should call browser_snapshot with flags', async () => {
    mockExecutor.setMockOutput('[snapshot output]');

    await client.callTool({
      name: 'snapshot',
      arguments: { interactive: true, compact: true },
    });

    const cmd = mockExecutor.getLastCommand();
    expect(cmd).toBe('snapshot -i -c');
  });

  it('should call browser_click with selector', async () => {
    mockExecutor.setMockOutput('');

    await client.callTool({
      name: 'click',
      arguments: { selector: '@e3' },
    });

    expect(mockExecutor.getLastCommand()).toBe('click @e3');
  });

  it('should pass global options correctly', async () => {
    mockExecutor.setMockOutput('ok');

    await client.callTool({
      name: 'open',
      arguments: { url: 'https://example.com', session: 'test', headed: true },
    });

    const cmd = mockExecutor.getLastCommand();
    expect(cmd).toContain('open https://example.com');
    expect(cmd).toContain('--session test');
    expect(cmd).toContain('--headed');
  });

  it('should call browser_get with what and selector', async () => {
    mockExecutor.setMockOutput('Example Domain');

    await client.callTool({
      name: 'get',
      arguments: { what: 'text', selector: 'h1' },
    });

    expect(mockExecutor.getLastCommand()).toBe('get text h1');
  });

  it('should call browser_fill with selector and text', async () => {
    mockExecutor.setMockOutput('');

    await client.callTool({
      name: 'fill',
      arguments: { selector: '@e1', text: 'test@example.com' },
    });

    expect(mockExecutor.getLastCommand()).toBe('fill @e1 test@example.com');
  });

  it('should call browser_batch with commands', async () => {
    mockExecutor.setMockOutput('');

    await client.callTool({
      name: 'batch',
      arguments: { commands: ['open https://example.com', 'snapshot -i'] },
    });

    const cmd = mockExecutor.getLastCommand();
    expect(cmd).toContain('"open https://example.com"');
    expect(cmd).toContain('"snapshot -i"');
  });
});
