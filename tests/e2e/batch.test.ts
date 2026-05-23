import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { getServerUrl, uniqueSession } from './setup.js';

describe('E2E: Batch', () => {
  let client: Client;
  const session = uniqueSession('batch');

  beforeAll(async () => {
    const serverUrl = await getServerUrl();
    const transport = new StreamableHTTPClientTransport(new URL(serverUrl));
    client = new Client({ name: 'e2e-batch', version: '1.0.0' });
    await client.connect(transport);
  }, 30000);

  afterAll(async () => {
    if (client) {
      await client.callTool({ name: 'close', arguments: { session } }).catch(() => {});
      await client.close();
    }
  });

  it('should execute multiple commands in batch', async () => {
    const result = await client.callTool({
      name: 'batch',
      arguments: {
        commands: ['open https://example.com', 'get title', 'eval document.title'],
        session,
      },
    });
    expect(result.isError).toBeFalsy();
    expect((result.content[0] as any).text).toContain('Example');
  }, 30000);

  it('should execute batch with bail option', async () => {
    const result = await client.callTool({
      name: 'batch',
      arguments: {
        commands: ['get title', 'snapshot -i'],
        bail: true,
        session,
      },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);
});
