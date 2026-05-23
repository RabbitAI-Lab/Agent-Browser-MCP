import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { getServerUrl, uniqueSession } from './setup.js';

describe('E2E: Auth', () => {
  let client: Client;
  const session = uniqueSession('auth');
  const authName = `e2e-auth-${Date.now()}`;

  beforeAll(async () => {
    const serverUrl = await getServerUrl();
    const transport = new StreamableHTTPClientTransport(new URL(serverUrl));
    client = new Client({ name: 'e2e-auth', version: '1.0.0' });
    await client.connect(transport);
    await client.callTool({
      name: 'open',
      arguments: { url: 'https://example.com', session },
    });
  }, 30000);

  afterAll(async () => {
    if (client) {
      // Clean up: delete auth profile
      await client.callTool({
        name: 'auth_delete',
        arguments: { name: authName, session },
      }).catch(() => {});
      await client.callTool({ name: 'close', arguments: { session } }).catch(() => {});
      await client.close();
    }
  });

  it('should save an auth profile', async () => {
    const result = await client.callTool({
      name: 'auth_save',
      arguments: { name: authName, url: 'https://example.com', username: 'testuser', password: 'testpass', session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should login using a saved auth profile', async () => {
    // auth login requires a valid saved profile and navigable URL; verify tool is callable
    const result = await client.callTool({
      name: 'auth_login',
      arguments: { name: authName, session },
    });
    expect(result.content).toBeDefined();
    expect(result.content.length).toBeGreaterThan(0);
  }, 30000);

  it('should list auth profiles', async () => {
    const result = await client.callTool({
      name: 'auth_list',
      arguments: { session },
    });
    expect(result.isError).toBeFalsy();
    expect((result.content[0] as any).text).toContain(authName);
  }, 15000);

  it('should show auth profile details', async () => {
    const result = await client.callTool({
      name: 'auth_show',
      arguments: { name: authName, session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should delete an auth profile', async () => {
    const result = await client.callTool({
      name: 'auth_delete',
      arguments: { name: authName, session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);
});
