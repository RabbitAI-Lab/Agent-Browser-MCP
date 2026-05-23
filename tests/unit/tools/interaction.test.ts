import { describe, it, expect } from 'vitest';
import {
  buildClickCommand, buildDblclickCommand, buildTypeCommand, buildFillCommand,
  buildPressCommand, buildHoverCommand, buildFocusCommand, buildCheckCommand,
  buildUncheckCommand, buildSelectCommand, buildDragCommand, buildUploadCommand,
  buildDownloadCommand, buildScrollCommand, buildScrollIntoViewCommand, buildWaitCommand,
} from '../../../src/tools/interaction.js';

describe('interaction commands', () => {
  it('buildClickCommand - basic', () => {
    expect(buildClickCommand({ selector: '@e1' })).toBe('click @e1');
  });

  it('buildClickCommand - with newTab', () => {
    expect(buildClickCommand({ selector: '@e1', newTab: true })).toBe('click @e1 --new-tab');
  });

  it('buildDblclickCommand', () => {
    expect(buildDblclickCommand({ selector: '@e1' })).toBe('dblclick @e1');
  });

  it('buildTypeCommand', () => {
    expect(buildTypeCommand({ selector: '@e1', text: 'hello' })).toBe('type @e1 hello');
  });

  it('buildTypeCommand - escape special text', () => {
    expect(buildTypeCommand({ selector: '@e1', text: 'hello world' })).toBe("type @e1 'hello world'");
  });

  it('buildFillCommand', () => {
    expect(buildFillCommand({ selector: '@e1', text: 'test@example.com' })).toBe('fill @e1 test@example.com');
  });

  it('buildPressCommand', () => {
    expect(buildPressCommand({ key: 'Enter' })).toBe('press Enter');
  });

  it('buildPressCommand - combo key', () => {
    expect(buildPressCommand({ key: 'Control+a' })).toBe('press Control+a');
  });

  it('buildHoverCommand', () => {
    expect(buildHoverCommand({ selector: '@e1' })).toBe('hover @e1');
  });

  it('buildFocusCommand', () => {
    expect(buildFocusCommand({ selector: '@e1' })).toBe('focus @e1');
  });

  it('buildCheckCommand', () => {
    expect(buildCheckCommand({ selector: '@e1' })).toBe('check @e1');
  });

  it('buildUncheckCommand', () => {
    expect(buildUncheckCommand({ selector: '@e1' })).toBe('uncheck @e1');
  });

  it('buildSelectCommand', () => {
    expect(buildSelectCommand({ selector: '@e1', values: ['opt1'] })).toBe('select @e1 opt1');
  });

  it('buildSelectCommand - multiple values', () => {
    expect(buildSelectCommand({ selector: '@e1', values: ['opt1', 'opt2'] })).toBe('select @e1 opt1 opt2');
  });

  it('buildDragCommand', () => {
    expect(buildDragCommand({ source: '@e1', target: '@e2' })).toBe('drag @e1 @e2');
  });

  it('buildUploadCommand', () => {
    expect(buildUploadCommand({ selector: '@e1', files: ['/path/to/file'] })).toBe('upload @e1 /path/to/file');
  });

  it('buildUploadCommand - multiple files', () => {
    expect(buildUploadCommand({ selector: '@e1', files: ['/a.txt', '/b.txt'] })).toBe('upload @e1 /a.txt /b.txt');
  });

  it('buildDownloadCommand', () => {
    expect(buildDownloadCommand({ selector: '@e1', path: '/tmp/file.pdf' })).toBe('download @e1 /tmp/file.pdf');
  });

  it('buildScrollCommand - defaults', () => {
    expect(buildScrollCommand({})).toBe('scroll down 300');
  });

  it('buildScrollCommand - custom direction and amount', () => {
    expect(buildScrollCommand({ direction: 'up', amount: 500 })).toBe('scroll up 500');
  });

  it('buildScrollCommand - with selector', () => {
    expect(buildScrollCommand({ direction: 'down', amount: 300, selector: '.container' })).toBe('scroll down 300 -s .container');
  });

  it('buildScrollIntoViewCommand', () => {
    expect(buildScrollIntoViewCommand({ selector: '@e1' })).toBe('scrollintoview @e1');
  });

  it('buildWaitCommand - milliseconds', () => {
    expect(buildWaitCommand({ target: '2000' })).toBe('wait 2000');
  });

  it('buildWaitCommand - selector', () => {
    expect(buildWaitCommand({ target: '.loading' })).toBe('wait .loading');
  });

  it('buildWaitCommand - ref selector', () => {
    expect(buildWaitCommand({ target: '@e5' })).toBe('wait @e5');
  });
});
