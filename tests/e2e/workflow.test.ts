import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { getServerUrl, stopE2eServer, uniqueSession } from './setup.js';

describe('E2E: Full Workflow', () => {
  let client: Client;
  const session = uniqueSession('workflow');

  beforeAll(async () => {
    const serverUrl = await getServerUrl();
    const transport = new StreamableHTTPClientTransport(new URL(serverUrl));
    client = new Client({ name: 'e2e-workflow', version: '1.0.0' });
    await client.connect(transport);
  }, 30000);

  afterAll(async () => {
    if (client) await client.close();
    await stopE2eServer();
  });

  it('should complete: open → get title → snapshot → get text → eval → close', async () => {
    // 1. Open
    let result = await client.callTool({
      name: 'open',
      arguments: { url: 'https://example.com', session },
    });
    expect(result.isError).toBeFalsy();

    // 2. Get title
    result = await client.callTool({
      name: 'get',
      arguments: { what: 'title', session },
    });
    expect(result.isError).toBeFalsy();
    expect((result.content[0] as any).text).toContain('Example');

    // 3. Snapshot
    result = await client.callTool({
      name: 'snapshot',
      arguments: { interactive: true, compact: true, session },
    });
    expect(result.isError).toBeFalsy();

    // 4. Get text
    result = await client.callTool({
      name: 'get',
      arguments: { what: 'text', selector: 'h1', session },
    });
    expect(result.isError).toBeFalsy();
    expect((result.content[0] as any).text).toContain('Example');

    // 5. Eval
    result = await client.callTool({
      name: 'eval',
      arguments: { script: 'document.querySelectorAll("p").length', session },
    });
    expect(result.isError).toBeFalsy();

    // 6. Close
    result = await client.callTool({
      name: 'close',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
  }, 60000);

  it('should complete: open → cookies → eval → close', async () => {
    // Open
    let result = await client.callTool({
      name: 'open',
      arguments: { url: 'https://example.com', session },
    });
    expect(result.isError).toBeFalsy();

    // Get cookies
    result = await client.callTool({
      name: 'cookies_get',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();

    // Set cookie
    result = await client.callTool({
      name: 'cookies_set',
      arguments: { name: 'test_cookie', value: 'hello', session },
    });
    expect(result.isError).toBeFalsy();

    // Verify cookie
    result = await client.callTool({
      name: 'cookies_get',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();

    // Eval JS
    result = await client.callTool({
      name: 'eval',
      arguments: { script: 'document.cookie', session },
    });
    expect(result.isError).toBeFalsy();

    // Clear cookies
    result = await client.callTool({
      name: 'cookies_clear',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();

    // Close
    result = await client.callTool({
      name: 'close',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
  }, 60000);

  it('should complete: open → scroll → screenshot → close', async () => {
    // Open
    let result = await client.callTool({
      name: 'open',
      arguments: { url: 'https://example.com', session },
    });
    expect(result.isError).toBeFalsy();

    // Scroll
    result = await client.callTool({
      name: 'scroll',
      arguments: { direction: 'down', amount: 100, session },
    });
    expect(result.isError).toBeFalsy();

    // Screenshot
    result = await client.callTool({
      name: 'screenshot',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();

    // Close
    result = await client.callTool({
      name: 'close',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
  }, 60000);
});
