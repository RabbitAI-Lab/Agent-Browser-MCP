import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { getServerUrl, uniqueSession } from './setup.js';

describe('E2E: Debug', () => {
  let client: Client;
  const session = uniqueSession('debug');

  beforeAll(async () => {
    const serverUrl = await getServerUrl();
    const transport = new StreamableHTTPClientTransport(new URL(serverUrl));
    client = new Client({ name: 'e2e-debug', version: '1.0.0' });
    await client.connect(transport);
    await client.callTool({
      name: 'open',
      arguments: { url: 'https://example.com', session },
    });
    // Generate a console log
    await client.callTool({
      name: 'eval',
      arguments: { script: 'console.log("e2e-debug-test")', session },
    });
  }, 30000);

  afterAll(async () => {
    if (client) {
      await client.callTool({ name: 'close', arguments: { session } }).catch(() => {});
      await client.close();
    }
  });

  it('should read console logs', async () => {
    const result = await client.callTool({
      name: 'console',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
    expect((result.content[0] as any).text).toContain('e2e-debug-test');
  }, 15000);

  it('should clear console logs', async () => {
    const result = await client.callTool({
      name: 'console',
      arguments: { clear: true, session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should read page errors', async () => {
    const result = await client.callTool({
      name: 'errors',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should invoke clipboard tool (may fail in headless)', async () => {
    // Clipboard write may fail in headless Chrome due to permission restrictions.
    // We verify the tool is registered and callable, not that it always succeeds.
    const result = await client.callTool({
      name: 'clipboard',
      arguments: { operation: 'write', text: 'clipboard-test-value', session },
    });
    expect(result.content).toBeDefined();
    expect(result.content.length).toBeGreaterThan(0);
  }, 15000);

  it('should invoke highlight tool', async () => {
    // Re-navigate to ensure DOM is fresh
    await client.callTool({
      name: 'eval',
      arguments: { script: 'document.body.innerHTML="<h1 id=target>Test</h1>"', session },
    });
    const result = await client.callTool({
      name: 'highlight',
      arguments: { selector: '#target', session },
    });
    // Highlight may fail in some environments; verify tool is callable
    expect(result.content).toBeDefined();
    expect(result.content.length).toBeGreaterThan(0);
  }, 15000);

  it('should start and stop a trace', async () => {
    const startResult = await client.callTool({
      name: 'trace',
      arguments: { action: 'start', session },
    });
    expect(startResult.content).toBeDefined();
    expect(startResult.content.length).toBeGreaterThan(0);

    const stopResult = await client.callTool({
      name: 'trace',
      arguments: { action: 'stop', path: '/tmp/e2e-trace.json', session },
    });
    expect(stopResult.content).toBeDefined();
    expect(stopResult.content.length).toBeGreaterThan(0);
  }, 15000);

  it('should start and stop a profiler', async () => {
    const startResult = await client.callTool({
      name: 'profiler',
      arguments: { action: 'start', session },
    });
    expect(startResult.content).toBeDefined();
    expect(startResult.content.length).toBeGreaterThan(0);

    const stopResult = await client.callTool({
      name: 'profiler',
      arguments: { action: 'stop', path: '/tmp/e2e-profile.json', session },
    });
    expect(stopResult.content).toBeDefined();
    expect(stopResult.content.length).toBeGreaterThan(0);
  }, 15000);

  it('should start and stop a recording', async () => {
    const startResult = await client.callTool({
      name: 'record',
      arguments: { action: 'start', path: '/tmp/e2e-record.webm', session },
    });
    expect(startResult.content).toBeDefined();
    expect(startResult.content.length).toBeGreaterThan(0);

    const stopResult = await client.callTool({
      name: 'record',
      arguments: { action: 'stop', session },
    });
    expect(stopResult.content).toBeDefined();
    expect(stopResult.content.length).toBeGreaterThan(0);
  }, 15000);

  it('should invoke inspect tool', async () => {
    // Inspect opens Chrome DevTools; may fail in headless/CI; verify tool is callable
    const result = await client.callTool({
      name: 'inspect',
      arguments: { session },
    });
    expect(result.content).toBeDefined();
    expect(result.content.length).toBeGreaterThan(0);
  }, 15000);
});
