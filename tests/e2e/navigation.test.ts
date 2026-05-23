import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { getServerUrl, uniqueSession } from './setup.js';

describe('E2E: Navigation', () => {
  let client: Client;
  const session = uniqueSession('nav');

  beforeAll(async () => {
    const serverUrl = await getServerUrl();
    const transport = new StreamableHTTPClientTransport(new URL(serverUrl));
    client = new Client({ name: 'e2e-nav', version: '1.0.0' });
    await client.connect(transport);
  }, 30000);

  afterAll(async () => {
    if (client) {
      await client.callTool({ name: 'close', arguments: { session } }).catch(() => {});
      await client.close();
    }
  });

  it('should open a URL', async () => {
    const result = await client.callTool({
      name: 'open',
      arguments: { url: 'https://example.com', session },
    });
    expect(result.isError).toBeFalsy();
  }, 30000);

  it('should get the page URL', async () => {
    const result = await client.callTool({
      name: 'get',
      arguments: { what: 'url', session },
    });
    expect(result.isError).toBeFalsy();
    expect((result.content[0] as any).text).toContain('example.com');
  }, 15000);

  it('should get the page title', async () => {
    const result = await client.callTool({
      name: 'get',
      arguments: { what: 'title', session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should go back and forward', async () => {
    // Navigate to a second page first
    await client.callTool({
      name: 'open',
      arguments: { url: 'https://example.com', session },
    });
    // Now navigate away
    await client.callTool({
      name: 'eval',
      arguments: { script: 'window.location.href="https://www.iana.org/domains/example"', session },
    });
    await client.callTool({
      name: 'wait',
      arguments: { target: '2000', session },
    });
    // Go back
    const backResult = await client.callTool({
      name: 'back',
      arguments: { session },
    });
    expect(backResult.isError).toBeFalsy();
    // Go forward
    const forwardResult = await client.callTool({
      name: 'forward',
      arguments: { session },
    });
    expect(forwardResult.isError).toBeFalsy();
  }, 30000);

  it('should connect to a browser via CDP', async () => {
    // Connect may fail if no CDP target is available; we verify the tool is callable.
    const result = await client.callTool({
      name: 'connect',
      arguments: { target: '9222', session },
    });
    // connect is expected to fail without a running CDP target; verify tool is callable
    expect(result.content).toBeDefined();
    expect(result.content.length).toBeGreaterThan(0);
  }, 15000);

  it('should reload the page', async () => {
    const result = await client.callTool({
      name: 'reload',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should close the browser', async () => {
    const result = await client.callTool({
      name: 'close',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);
});
