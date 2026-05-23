import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { getServerUrl, uniqueSession } from './setup.js';

describe('E2E: Mouse', () => {
  let client: Client;
  const session = uniqueSession('mouse');

  beforeAll(async () => {
    const serverUrl = await getServerUrl();
    const transport = new StreamableHTTPClientTransport(new URL(serverUrl));
    client = new Client({ name: 'e2e-mouse', version: '1.0.0' });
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

  it('should move mouse to coordinates', async () => {
    const result = await client.callTool({
      name: 'mouse_move',
      arguments: { x: 100, y: 200, session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should press and release mouse button', async () => {
    const downResult = await client.callTool({
      name: 'mouse_down',
      arguments: { session },
    });
    expect(downResult.isError).toBeFalsy();

    const upResult = await client.callTool({
      name: 'mouse_up',
      arguments: { session },
    });
    expect(upResult.isError).toBeFalsy();
  }, 15000);

  it('should scroll with mouse wheel', async () => {
    const result = await client.callTool({
      name: 'mouse_wheel',
      arguments: { deltaY: 200, session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);
});
