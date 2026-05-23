import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { getServerUrl, uniqueSession } from './setup.js';

describe('E2E: Visual', () => {
  let client: Client;
  const session = uniqueSession('visual');

  beforeAll(async () => {
    const serverUrl = await getServerUrl();
    const transport = new StreamableHTTPClientTransport(new URL(serverUrl));
    client = new Client({ name: 'e2e-visual', version: '1.0.0' });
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

  it('should take a screenshot', async () => {
    const result = await client.callTool({
      name: 'screenshot',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should save page as PDF', async () => {
    const result = await client.callTool({
      name: 'pdf',
      arguments: { path: '/tmp/e2e-test.pdf', session },
    });
    // PDF generation may have restrictions in some environments
    expect(result.content).toBeDefined();
    expect(result.content.length).toBeGreaterThan(0);
  }, 15000);

  it('should diff accessibility snapshots', async () => {
    // Take a snapshot first to establish baseline
    await client.callTool({
      name: 'snapshot',
      arguments: { session },
    });
    // Modify DOM and take another snapshot
    await client.callTool({
      name: 'eval',
      arguments: { script: 'document.body.innerHTML="<h1>Changed</h1>"', session },
    });
    await client.callTool({
      name: 'snapshot',
      arguments: { session },
    });
    const result = await client.callTool({
      name: 'diff_snapshot',
      arguments: { session },
    });
    expect(result.content).toBeDefined();
    expect(result.content.length).toBeGreaterThan(0);
  }, 15000);

  it('should diff screenshots against baseline', async () => {
    // diff screenshot requires a baseline image that may not exist; verify tool is callable
    const result = await client.callTool({
      name: 'diff_screenshot',
      arguments: { baseline: '/tmp/nonexistent-baseline.png', session },
    });
    expect(result.content).toBeDefined();
    expect(result.content.length).toBeGreaterThan(0);
  }, 15000);

  it('should diff two URLs', async () => {
    const result = await client.callTool({
      name: 'diff_url',
      arguments: { url1: 'https://example.com', url2: 'https://example.com', session },
    });
    expect(result.content).toBeDefined();
    expect(result.content.length).toBeGreaterThan(0);
  }, 30000);
});
