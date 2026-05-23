import { describe, it, expect } from 'vitest';
import {
  buildKeyboardTypeCommand, buildKeyboardInsertCommand,
  buildKeydownCommand, buildKeyupCommand,
} from '../../../src/tools/keyboard.js';

describe('keyboard commands', () => {
  it('buildKeyboardTypeCommand', () => {
    expect(buildKeyboardTypeCommand({ text: 'hello' })).toBe('keyboard type hello');
  });

  it('buildKeyboardTypeCommand - escape special', () => {
    expect(buildKeyboardTypeCommand({ text: 'hello world' })).toBe("keyboard type 'hello world'");
  });

  it('buildKeyboardInsertCommand', () => {
    expect(buildKeyboardInsertCommand({ text: 'test' })).toBe('keyboard inserttext test');
  });

  it('buildKeydownCommand', () => {
    expect(buildKeydownCommand({ key: 'Shift' })).toBe('keydown Shift');
  });

  it('buildKeyupCommand', () => {
    expect(buildKeyupCommand({ key: 'Control' })).toBe('keyup Control');
  });
});
