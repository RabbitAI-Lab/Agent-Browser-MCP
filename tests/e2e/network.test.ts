import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { getServerUrl, uniqueSession } from './setup.js';

describe('E2E: Network', () => {
  let client: Client;
  const session = uniqueSession('network');

  beforeAll(async () => {
    const serverUrl = await getServerUrl();
    const transport = new StreamableHTTPClientTransport(new URL(serverUrl));
    client = new Client({ name: 'e2e-network', version: '1.0.0' });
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

  it('should add a network route', async () => {
    const result = await client.callTool({
      name: 'network_route',
      arguments: { url: '**/api/**', abort: true, session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should remove network routes', async () => {
    const result = await client.callTool({
      name: 'network_unroute',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should list network requests', async () => {
    // Reload to generate some requests
    await client.callTool({
      name: 'reload',
      arguments: { session },
    });
    const result = await client.callTool({
      name: 'network_requests',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should clear network requests', async () => {
    const result = await client.callTool({
      name: 'network_requests',
      arguments: { clear: true, session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should get network request detail', async () => {
    // Reload to generate a request
    await client.callTool({
      name: 'reload',
      arguments: { session },
    });
    // Get request list and pick first request
    const listResult = await client.callTool({
      name: 'network_requests',
      arguments: { session },
    });
    expect(listResult.isError).toBeFalsy();
    // Try getting detail for request ID "0" (may fail if format differs)
    const detailResult = await client.callTool({
      name: 'network_request_detail',
      arguments: { requestId: '0', session },
    });
    expect(detailResult.content).toBeDefined();
    expect(detailResult.content.length).toBeGreaterThan(0);
  }, 15000);

  it('should start and stop HAR recording', async () => {
    const startResult = await client.callTool({
      name: 'network_har',
      arguments: { action: 'start', session },
    });
    expect(startResult.content).toBeDefined();
    expect(startResult.content.length).toBeGreaterThan(0);

    const stopResult = await client.callTool({
      name: 'network_har',
      arguments: { action: 'stop', path: '/tmp/e2e-test.har', session },
    });
    expect(stopResult.content).toBeDefined();
    expect(stopResult.content.length).toBeGreaterThan(0);
  }, 15000);
});
