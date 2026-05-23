import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { getServerUrl, uniqueSession } from './setup.js';

describe('E2E: Query', () => {
  let client: Client;
  const session = uniqueSession('query');

  beforeAll(async () => {
    const serverUrl = await getServerUrl();
    const transport = new StreamableHTTPClientTransport(new URL(serverUrl));
    client = new Client({ name: 'e2e-query', version: '1.0.0' });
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

  it('should take compact snapshot', async () => {
    const result = await client.callTool({
      name: 'snapshot',
      arguments: { compact: true, session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should get page HTML', async () => {
    const result = await client.callTool({
      name: 'get',
      arguments: { what: 'html', selector: 'h1', session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should get element text', async () => {
    const result = await client.callTool({
      name: 'get',
      arguments: { what: 'text', selector: 'h1', session },
    });
    expect(result.isError).toBeFalsy();
    expect((result.content[0] as any).text).toContain('Example');
  }, 15000);

  it('should find an element by text', async () => {
    const result = await client.callTool({
      name: 'find',
      arguments: { locator: 'text', value: 'Example', session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should find an element by role and perform action', async () => {
    const result = await client.callTool({
      name: 'find',
      arguments: { locator: 'role', value: 'heading', action: 'hover', session },
    });
    expect(result.content).toBeDefined();
    expect(result.content.length).toBeGreaterThan(0);
  }, 15000);
});
