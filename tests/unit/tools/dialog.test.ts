import { describe, it, expect } from 'vitest';
import {
  buildDialogAcceptCommand, buildDialogDismissCommand, buildDialogStatusCommand,
} from '../../../src/tools/dialog.js';

describe('dialog commands', () => {
  it('buildDialogAcceptCommand - no text', () => {
    expect(buildDialogAcceptCommand({})).toBe('dialog accept');
  });

  it('buildDialogAcceptCommand - with text', () => {
    expect(buildDialogAcceptCommand({ text: 'yes' })).toBe('dialog accept yes');
  });

  it('buildDialogDismissCommand', () => {
    expect(buildDialogDismissCommand()).toBe('dialog dismiss');
  });

  it('buildDialogStatusCommand', () => {
    expect(buildDialogStatusCommand()).toBe('dialog status');
  });
});
