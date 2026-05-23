import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { getServerUrl, uniqueSession } from './setup.js';

describe('E2E: Keyboard', () => {
  let client: Client;
  const session = uniqueSession('keyboard');

  beforeAll(async () => {
    const serverUrl = await getServerUrl();
    const transport = new StreamableHTTPClientTransport(new URL(serverUrl));
    client = new Client({ name: 'e2e-keyboard', version: '1.0.0' });
    await client.connect(transport);
    await client.callTool({
      name: 'open',
      arguments: { url: 'https://example.com', session },
    });
    // Inject input via eval (no template literals)
    await client.callTool({
      name: 'eval',
      arguments: {
        script: 'document.body.innerHTML="<input id=kb-input type=text value=>"; "ok"',
        session,
      },
    });
    // Focus the input before keyboard operations
    await client.callTool({
      name: 'click',
      arguments: { selector: '#kb-input', session },
    });
  }, 30000);

  afterAll(async () => {
    if (client) {
      await client.callTool({ name: 'close', arguments: { session } }).catch(() => {});
      await client.close();
    }
  });

  it('should type text with keyboard type', async () => {
    const result = await client.callTool({
      name: 'keyboard_type',
      arguments: { text: 'hello', session },
    });
    expect(result.isError).toBeFalsy();

    const value = await client.callTool({
      name: 'eval',
      arguments: { script: 'document.getElementById("kb-input").value', session },
    });
    expect((value.content[0] as any).text).toContain('hello');
  }, 15000);

  it('should insert text with keyboard insert', async () => {
    // Clear and refocus
    await client.callTool({
      name: 'fill',
      arguments: { selector: '#kb-input', text: '', session },
    });
    await client.callTool({
      name: 'focus',
      arguments: { selector: '#kb-input', session },
    });
    const result = await client.callTool({
      name: 'keyboard_insert',
      arguments: { text: 'inserted', session },
    });
    expect(result.isError).toBeFalsy();

    const value = await client.callTool({
      name: 'eval',
      arguments: { script: 'document.getElementById("kb-input").value', session },
    });
    expect((value.content[0] as any).text).toContain('inserted');
  }, 15000);
});
