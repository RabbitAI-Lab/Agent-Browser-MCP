import { describe, it, expect } from 'vitest';
import {
  buildSessionListCommand, buildStreamEnableCommand,
  buildStreamDisableCommand, buildStreamStatusCommand,
} from '../../../src/tools/sessions.js';

describe('session commands', () => {
  it('buildSessionListCommand', () => {
    expect(buildSessionListCommand()).toBe('session list');
  });

  it('buildStreamEnableCommand - default', () => {
    expect(buildStreamEnableCommand({})).toBe('stream enable');
  });

  it('buildStreamEnableCommand - with port', () => {
    expect(buildStreamEnableCommand({ port: 8080 })).toBe('stream enable --port 8080');
  });

  it('buildStreamDisableCommand', () => {
    expect(buildStreamDisableCommand()).toBe('stream disable');
  });

  it('buildStreamStatusCommand', () => {
    expect(buildStreamStatusCommand()).toBe('stream status');
  });
});
