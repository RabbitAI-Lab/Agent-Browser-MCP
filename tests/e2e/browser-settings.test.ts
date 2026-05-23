import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { getServerUrl, uniqueSession } from './setup.js';

describe('E2E: Browser Settings', () => {
  let client: Client;
  const session = uniqueSession('settings');

  beforeAll(async () => {
    const serverUrl = await getServerUrl();
    const transport = new StreamableHTTPClientTransport(new URL(serverUrl));
    client = new Client({ name: 'e2e-settings', version: '1.0.0' });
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

  it('should set viewport size', async () => {
    const result = await client.callTool({
      name: 'set_viewport',
      arguments: { width: 1280, height: 720, session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should set geolocation', async () => {
    const result = await client.callTool({
      name: 'set_geolocation',
      arguments: { latitude: 37.7749, longitude: -122.4194, session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should set custom headers', async () => {
    const result = await client.callTool({
      name: 'set_headers',
      arguments: { headers: '{"X-Test":"e2e"}', session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should set credentials', async () => {
    const result = await client.callTool({
      name: 'set_credentials',
      arguments: { username: 'user', password: 'pass', session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should toggle offline mode', async () => {
    const onResult = await client.callTool({
      name: 'set_offline',
      arguments: { enabled: true, session },
    });
    expect(onResult.isError).toBeFalsy();

    const offResult = await client.callTool({
      name: 'set_offline',
      arguments: { enabled: false, session },
    });
    expect(offResult.isError).toBeFalsy();
  }, 15000);

  it('should set color scheme', async () => {
    const result = await client.callTool({
      name: 'set_color_scheme',
      arguments: { scheme: 'dark', session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should set device emulation', async () => {
    const result = await client.callTool({
      name: 'set_device',
      arguments: { device: 'iPhone 15 Pro', session },
    });
    expect(result.content).toBeDefined();
    expect(result.content.length).toBeGreaterThan(0);
  }, 15000);
});
