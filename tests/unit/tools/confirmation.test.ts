import { describe, it, expect } from 'vitest';
import {
  buildConfirmCommand, buildDenyCommand,
} from '../../../src/tools/confirmation.js';

describe('confirmation commands', () => {
  it('buildConfirmCommand', () => {
    expect(buildConfirmCommand({ id: 'abc123' })).toBe('confirm abc123');
  });

  it('buildDenyCommand', () => {
    expect(buildDenyCommand({ id: 'xyz789' })).toBe('deny xyz789');
  });
});
