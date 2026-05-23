import { describe, it, expect } from 'vitest';
import {
  buildMouseMoveCommand, buildMouseDownCommand, buildMouseUpCommand, buildMouseWheelCommand,
} from '../../../src/tools/mouse.js';

describe('mouse commands', () => {
  it('buildMouseMoveCommand', () => {
    expect(buildMouseMoveCommand({ x: 100, y: 200 })).toBe('mouse move 100 200');
  });

  it('buildMouseDownCommand - default', () => {
    expect(buildMouseDownCommand({})).toBe('mouse down');
  });

  it('buildMouseDownCommand - right button', () => {
    expect(buildMouseDownCommand({ button: 'right' })).toBe('mouse down right');
  });

  it('buildMouseUpCommand - default', () => {
    expect(buildMouseUpCommand({})).toBe('mouse up');
  });

  it('buildMouseUpCommand - middle button', () => {
    expect(buildMouseUpCommand({ button: 'middle' })).toBe('mouse up middle');
  });

  it('buildMouseWheelCommand - vertical only', () => {
    expect(buildMouseWheelCommand({ deltaY: 100 })).toBe('mouse wheel 100');
  });

  it('buildMouseWheelCommand - vertical and horizontal', () => {
    expect(buildMouseWheelCommand({ deltaY: 100, deltaX: 50 })).toBe('mouse wheel 100 50');
  });
});
