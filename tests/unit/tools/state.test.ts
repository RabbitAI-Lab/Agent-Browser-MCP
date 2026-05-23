import { describe, it, expect } from 'vitest';
import {
  buildStateSaveCommand, buildStateLoadCommand, buildStateListCommand,
  buildStateShowCommand, buildStateRenameCommand, buildStateClearCommand, buildStateCleanCommand,
} from '../../../src/tools/state.js';

describe('state commands', () => {
  it('buildStateSaveCommand', () => {
    expect(buildStateSaveCommand({ path: './auth.json' })).toBe('state save ./auth.json');
  });

  it('buildStateLoadCommand', () => {
    expect(buildStateLoadCommand({ path: './auth.json' })).toBe('state load ./auth.json');
  });

  it('buildStateListCommand', () => {
    expect(buildStateListCommand()).toBe('state list');
  });

  it('buildStateShowCommand', () => {
    expect(buildStateShowCommand({ file: 'my-state' })).toBe('state show my-state');
  });

  it('buildStateRenameCommand', () => {
    expect(buildStateRenameCommand({ oldName: 'old', newName: 'new' })).toBe('state rename old new');
  });

  it('buildStateClearCommand - no args', () => {
    expect(buildStateClearCommand({})).toBe('state clear');
  });

  it('buildStateClearCommand - by name', () => {
    expect(buildStateClearCommand({ name: 'mysession' })).toBe('state clear mysession');
  });

  it('buildStateClearCommand - all', () => {
    expect(buildStateClearCommand({ all: true })).toBe('state clear --all');
  });

  it('buildStateCleanCommand - default', () => {
    expect(buildStateCleanCommand({})).toBe('state clean');
  });

  it('buildStateCleanCommand - with olderThan', () => {
    expect(buildStateCleanCommand({ olderThan: 30 })).toBe('state clean --older-than 30');
  });
});
