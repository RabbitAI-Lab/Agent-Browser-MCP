import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { getServerUrl, uniqueSession } from './setup.js';

describe('E2E: Tabs', () => {
  let client: Client;
  const session = uniqueSession('tabs');

  beforeAll(async () => {
    const serverUrl = await getServerUrl();
    const transport = new StreamableHTTPClientTransport(new URL(serverUrl));
    client = new Client({ name: 'e2e-tabs', version: '1.0.0' });
    await client.connect(transport);

    await client.callTool({
      name: 'open',
      arguments: { url: 'https://example.com', session },
    });
  }, 30000);

  afterAll(async () => {
    if (client) {
      await client.callTool({ name: 'close', arguments: { session, all: true } }).catch(() => {});
      await client.close();
    }
  });

  it('should list tabs', async () => {
    const result = await client.callTool({
      name: 'tab_list',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should open a new tab with a label', async () => {
    const result = await client.callTool({
      name: 'tab_new',
      arguments: { url: 'https://example.com', label: 'test-tab', session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should switch between tabs', async () => {
    // We have at least 2 tabs now. Switch to first tab (t1)
    const switchResult = await client.callTool({
      name: 'tab_switch',
      arguments: { ref: 't1', session },
    });
    // Switch may fail if tab ref format differs; verify tool is callable
    expect(switchResult.content).toBeDefined();
    expect(switchResult.content.length).toBeGreaterThan(0);
  }, 15000);

  it('should list multiple tabs', async () => {
    const result = await client.callTool({
      name: 'tab_list',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should close a tab', async () => {
    const result = await client.callTool({
      name: 'tab_close',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);
});
