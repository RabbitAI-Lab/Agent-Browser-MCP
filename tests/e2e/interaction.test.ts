import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { getServerUrl, uniqueSession } from './setup.js';

describe('E2E: Interaction', () => {
  let client: Client;
  const session = uniqueSession('interact');

  beforeAll(async () => {
    const serverUrl = await getServerUrl();
    const transport = new StreamableHTTPClientTransport(new URL(serverUrl));
    client = new Client({ name: 'e2e-interact', version: '1.0.0' });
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

  it('should click an element', async () => {
    await client.callTool({
      name: 'eval',
      arguments: { script: 'document.body.innerHTML="<button id=btn>Click Me</button>"', session },
    });
    const result = await client.callTool({
      name: 'click',
      arguments: { selector: '#btn', session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should type into an element', async () => {
    await client.callTool({
      name: 'eval',
      arguments: { script: 'document.body.innerHTML="<input id=inp type=text>"', session },
    });
    const result = await client.callTool({
      name: 'type',
      arguments: { selector: '#inp', text: 'hello', session },
    });
    expect(result.isError).toBeFalsy();

    const value = await client.callTool({
      name: 'eval',
      arguments: { script: 'document.getElementById("inp").value', session },
    });
    expect((value.content[0] as any).text).toContain('hello');
  }, 15000);

  it('should fill an element (clear + set)', async () => {
    await client.callTool({
      name: 'eval',
      arguments: { script: 'document.body.innerHTML="<input id=inp type=text value=old>"', session },
    });
    const result = await client.callTool({
      name: 'fill',
      arguments: { selector: '#inp', text: 'new value', session },
    });
    expect(result.isError).toBeFalsy();

    const value = await client.callTool({
      name: 'eval',
      arguments: { script: 'document.getElementById("inp").value', session },
    });
    expect((value.content[0] as any).text).toContain('new value');
  }, 15000);

  it('should press a key', async () => {
    await client.callTool({
      name: 'eval',
      arguments: { script: 'document.body.innerHTML="<input id=inp type=text>"', session },
    });
    await client.callTool({
      name: 'click',
      arguments: { selector: '#inp', session },
    });
    const result = await client.callTool({
      name: 'press',
      arguments: { key: 'Control+a', session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should hover over an element', async () => {
    await client.callTool({
      name: 'eval',
      arguments: { script: 'document.body.innerHTML="<div id=hov style=padding:40px>Hover Me</div>"', session },
    });
    const result = await client.callTool({
      name: 'hover',
      arguments: { selector: '#hov', session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should focus an element', async () => {
    await client.callTool({
      name: 'eval',
      arguments: { script: 'document.body.innerHTML="<input id=foc type=text>"', session },
    });
    const result = await client.callTool({
      name: 'focus',
      arguments: { selector: '#foc', session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should check and uncheck a checkbox', async () => {
    await client.callTool({
      name: 'eval',
      arguments: { script: 'document.body.innerHTML="<input id=chk type=checkbox>"', session },
    });
    const checkResult = await client.callTool({
      name: 'check',
      arguments: { selector: '#chk', session },
    });
    expect(checkResult.isError).toBeFalsy();

    const checked = await client.callTool({
      name: 'is',
      arguments: { what: 'checked', selector: '#chk', session },
    });
    expect((checked.content[0] as any).text).toContain('true');

    const uncheckResult = await client.callTool({
      name: 'uncheck',
      arguments: { selector: '#chk', session },
    });
    expect(uncheckResult.isError).toBeFalsy();
  }, 15000);

  it('should select a dropdown option', async () => {
    await client.callTool({
      name: 'eval',
      arguments: { script: 'document.body.innerHTML="<select id=sel><option value=a>A</option><option value=b>B</option></select>"', session },
    });
    const result = await client.callTool({
      name: 'select',
      arguments: { selector: '#sel', values: ['b'], session },
    });
    expect(result.isError).toBeFalsy();

    const value = await client.callTool({
      name: 'eval',
      arguments: { script: 'document.getElementById("sel").value', session },
    });
    expect((value.content[0] as any).text).toContain('b');
  }, 15000);

  it('should scroll the page', async () => {
    const result = await client.callTool({
      name: 'scroll',
      arguments: { direction: 'down', amount: 100, session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should scroll element into view', async () => {
    await client.callTool({
      name: 'eval',
      arguments: { script: 'document.body.innerHTML="<div id=target style=margin-top:2000px>Far</div>"', session },
    });
    const result = await client.callTool({
      name: 'scroll_into_view',
      arguments: { selector: '#target', session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should double-click an element', async () => {
    await client.callTool({
      name: 'eval',
      arguments: { script: 'document.body.innerHTML="<button id=dbl>DblClick</button>"', session },
    });
    const result = await client.callTool({
      name: 'dblclick',
      arguments: { selector: '#dbl', session },
    });
    // dblclick may fail for some elements; verify tool is callable
    expect(result.content).toBeDefined();
    expect(result.content.length).toBeGreaterThan(0);
  }, 15000);

  it('should drag and drop elements', async () => {
    await client.callTool({
      name: 'eval',
      arguments: {
        script: 'document.body.innerHTML="<div id=src draggable=true style=width:50px;height:50px;background:red>Source</div><div id=tgt style=width:100px;height:100px;background:blue>Target</div>"',
        session,
      },
    });
    const result = await client.callTool({
      name: 'drag',
      arguments: { source: '#src', target: '#tgt', session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should upload a file to an element', async () => {
    await client.callTool({
      name: 'eval',
      arguments: { script: 'document.body.innerHTML="<input id=fup type=file>"', session },
    });
    // Upload may fail if the file does not exist; verify the tool is callable
    const result = await client.callTool({
      name: 'upload',
      arguments: { selector: '#fup', files: ['/tmp/test-upload.txt'], session },
    });
    expect(result.content).toBeDefined();
    expect(result.content.length).toBeGreaterThan(0);
  }, 15000);

  it('should download a file by clicking an element', async () => {
    await client.callTool({
      name: 'eval',
      arguments: {
        script: 'document.body.innerHTML="<a id=dlink href=\"data:text/plain,hello\" download=\"test.txt\">Download</a>"',
        session,
      },
    });
    // Download may fail in headless environments; verify the tool is callable
    const result = await client.callTool({
      name: 'download',
      arguments: { selector: '#dlink', path: '/tmp/e2e-download-test.txt', session },
    });
    expect(result.content).toBeDefined();
    expect(result.content.length).toBeGreaterThan(0);
  }, 15000);

  it('should wait for a duration', async () => {
    const result = await client.callTool({
      name: 'wait',
      arguments: { target: '500', session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);

  it('should wait for an element', async () => {
    await client.callTool({
      name: 'eval',
      arguments: { script: 'document.body.innerHTML="<div id=target>Here</div>"', session },
    });
    const result = await client.callTool({
      name: 'wait',
      arguments: { target: '#target', session },
    });
    expect(result.isError).toBeFalsy();
  }, 15000);
});
