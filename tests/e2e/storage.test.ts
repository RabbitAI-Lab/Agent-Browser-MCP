import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { getServerUrl, uniqueSession } from './setup.js';

describe('E2E: Storage', () => {
  let client: Client;
  const session = uniqueSession('storage');

  beforeAll(async () => {
    const serverUrl = await getServerUrl();
    const transport = new StreamableHTTPClientTransport(new URL(serverUrl));
    client = new Client({ name: 'e2e-storage', version: '1.0.0' });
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

  it('should get cookies', async () => {
    const result = await client.callTool({
      name: 'cookies_get',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should set and verify a cookie', async () => {
    const setResult = await client.callTool({
      name: 'cookies_set',
      arguments: { name: 'test_e2e', value: 'cookie_val', session },
    });
    expect(setResult.isError).toBeFalsy();

    const getResult = await client.callTool({
      name: 'cookies_get',
      arguments: { session },
    });
    expect(getResult.isError).toBeFalsy();
    expect((getResult.content[0] as any).text).toContain('test_e2e');
  }, 15000);

  it('should clear cookies', async () => {
    const result = await client.callTool({
      name: 'cookies_clear',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should set and get localStorage', async () => {
    const setResult = await client.callTool({
      name: 'storage_set',
      arguments: { type: 'local', key: 'testKey', value: 'testValue', session },
    });
    expect(setResult.isError).toBeFalsy();

    const getResult = await client.callTool({
      name: 'storage_get',
      arguments: { type: 'local', key: 'testKey', session },
    });
    expect(getResult.isError).toBeFalsy();
    expect((getResult.content[0] as any).text).toContain('testValue');
  }, 15000);

  it('should set and get sessionStorage', async () => {
    const setResult = await client.callTool({
      name: 'storage_set',
      arguments: { type: 'session', key: 'sessKey', value: 'sessValue', session },
    });
    expect(setResult.isError).toBeFalsy();

    const getResult = await client.callTool({
      name: 'storage_get',
      arguments: { type: 'session', key: 'sessKey', session },
    });
    expect(getResult.isError).toBeFalsy();
    expect((getResult.content[0] as any).text).toContain('sessValue');
  }, 30000);

  it('should clear localStorage', async () => {
    const result = await client.callTool({
      name: 'storage_clear',
      arguments: { type: 'local', session },
    });
    expect(result.isError).toBeFalsy();

    // Verify cleared
    const getResult = await client.callTool({
      name: 'storage_get',
      arguments: { type: 'local', session },
    });
    expect(getResult.isError).toBeFalsy();
    expect((getResult.content[0] as any).text).not.toContain('testValue');
  }, 30000);

  it('should clear sessionStorage', async () => {
    const result = await client.callTool({
      name: 'storage_clear',
      arguments: { type: 'session', session },
    });
    expect(result.isError).toBeFalsy();
  }, 30000);
});
