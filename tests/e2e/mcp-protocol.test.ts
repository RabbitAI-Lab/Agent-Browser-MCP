import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { getServerUrl } from './setup.js';

describe('E2E: MCP Protocol', () => {
  let client: Client;

  beforeAll(async () => {
    const serverUrl = await getServerUrl();
    const transport = new StreamableHTTPClientTransport(new URL(serverUrl));
    client = new Client({ name: 'e2e-test', version: '1.0.0' });
    await client.connect(transport);
  }, 30000);

  afterAll(async () => {
    if (client) await client.close();
  });

  it('should complete MCP handshake', async () => {
    const serverVersion = client.getServerVersion();
    expect(serverVersion).toBeDefined();
    expect(serverVersion?.name).toBe('agent-browser');
  });

  it('should list tools', async () => {
    const { tools } = await client.listTools();
    expect(tools.length).toBeGreaterThanOrEqual(50);

    const names = tools.map((t) => t.name);
    expect(names).toContain('open');
    expect(names).toContain('snapshot');
    expect(names).toContain('click');
    expect(names).toContain('close');
  });

  it('each tool should have a description', async () => {
    const { tools } = await client.listTools();
    for (const tool of tools) {
      expect(tool.description, `Tool ${tool.name} missing description`).toBeTruthy();
    }
  });

  it('each tool should have inputSchema', async () => {
    const { tools } = await client.listTools();
    for (const tool of tools) {
      expect(tool.inputSchema, `Tool ${tool.name} missing inputSchema`).toBeDefined();
    }
  });
});
