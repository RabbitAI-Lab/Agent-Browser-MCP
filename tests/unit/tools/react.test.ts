import { describe, it, expect } from 'vitest';
import {
  buildReactTreeCommand, buildReactInspectCommand, buildReactRendersCommand, buildReactSuspenseCommand,
} from '../../../src/tools/react.js';

describe('react commands', () => {
  it('buildReactTreeCommand', () => {
    expect(buildReactTreeCommand()).toBe('react tree');
  });

  it('buildReactInspectCommand', () => {
    expect(buildReactInspectCommand({ fiberId: '42' })).toBe('react inspect 42');
  });

  it('buildReactRendersCommand - start', () => {
    expect(buildReactRendersCommand({ action: 'start' })).toBe('react renders start');
  });

  it('buildReactRendersCommand - stop', () => {
    expect(buildReactRendersCommand({ action: 'stop' })).toBe('react renders stop');
  });

  it('buildReactSuspenseCommand - default', () => {
    expect(buildReactSuspenseCommand({})).toBe('react suspense');
  });

  it('buildReactSuspenseCommand - only dynamic', () => {
    expect(buildReactSuspenseCommand({ onlyDynamic: true })).toBe('react suspense --only-dynamic');
  });
});
