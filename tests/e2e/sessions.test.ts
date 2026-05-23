import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { getServerUrl, uniqueSession } from './setup.js';

describe('E2E: Sessions & Streaming', () => {
  let client: Client;
  const session = uniqueSession('sess');

  beforeAll(async () => {
    const serverUrl = await getServerUrl();
    const transport = new StreamableHTTPClientTransport(new URL(serverUrl));
    client = new Client({ name: 'e2e-sessions', version: '1.0.0' });
    await client.connect(transport);
    await client.callTool({
      name: 'open',
      arguments: { url: 'https://example.com', session },
    });
  }, 30000);

  afterAll(async () => {
    if (client) {
      await client.callTool({ name: 'close', arguments: { session } }).catch(() => {});
      await client.close();
    }
  });

  it('should list active sessions', async () => {
    const result = await client.callTool({
      name: 'session_list',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should invoke stream enable (may already be enabled)', async () => {
    // Streaming may already be enabled by default in agent-browser v0.26+.
    // We verify the tool is registered and callable.
    const result = await client.callTool({
      name: 'stream_enable',
      arguments: { session },
    });
    expect(result.content).toBeDefined();
    expect(result.content.length).toBeGreaterThan(0);
  }, 15000);

  it('should check stream status', async () => {
    const result = await client.callTool({
      name: 'stream_status',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should disable streaming', async () => {
    const result = await client.callTool({
      name: 'stream_disable',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);
});
