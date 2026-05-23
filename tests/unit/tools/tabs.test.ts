import { describe, it, expect } from 'vitest';
import {
  buildTabListCommand, buildTabNewCommand, buildTabCloseCommand, buildTabSwitchCommand,
  buildFrameCommand, buildWindowNewCommand,
} from '../../../src/tools/tabs.js';

describe('tabs commands', () => {
  it('buildTabListCommand', () => {
    expect(buildTabListCommand()).toBe('tab list');
  });

  it('buildTabNewCommand - empty', () => {
    expect(buildTabNewCommand({})).toBe('tab new');
  });

  it('buildTabNewCommand - with url', () => {
    expect(buildTabNewCommand({ url: 'https://example.com' })).toBe('tab new https://example.com');
  });

  it('buildTabNewCommand - with label', () => {
    expect(buildTabNewCommand({ label: 'my-tab' })).toBe('tab new --label my-tab');
  });

  it('buildTabNewCommand - with url and label', () => {
    expect(buildTabNewCommand({ url: 'https://example.com', label: 'my-tab' })).toBe('tab new https://example.com --label my-tab');
  });

  it('buildTabCloseCommand - current', () => {
    expect(buildTabCloseCommand({})).toBe('tab close');
  });

  it('buildTabCloseCommand - by ref', () => {
    expect(buildTabCloseCommand({ ref: 't1' })).toBe('tab close t1');
  });

  it('buildTabSwitchCommand', () => {
    expect(buildTabSwitchCommand({ ref: 't2' })).toBe('tab t2');
  });

  it('buildFrameCommand - by selector', () => {
    expect(buildFrameCommand({ target: '#my-iframe' })).toBe("frame '#my-iframe'");
  });

  it('buildFrameCommand - main', () => {
    expect(buildFrameCommand({ target: 'main' })).toBe('frame main');
  });

  it('buildWindowNewCommand', () => {
    expect(buildWindowNewCommand()).toBe('window new');
  });
});
