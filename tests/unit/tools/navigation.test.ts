import { describe, it, expect } from 'vitest';
import {
  buildOpenCommand, buildCloseCommand, buildConnectCommand,
  buildBackCommand, buildForwardCommand, buildReloadCommand,
} from '../../../src/tools/navigation.js';

describe('navigation commands', () => {
  describe('buildOpenCommand', () => {
    it('should build basic open command', () => {
      expect(buildOpenCommand({ url: 'https://example.com' })).toBe('open https://example.com');
    });

    it('should escape URL with special characters', () => {
      expect(buildOpenCommand({ url: 'https://example.com/q?a=1&b=2' })).toBe("open 'https://example.com/q?a=1&b=2'");
    });

    it('should include --headers flag', () => {
      expect(buildOpenCommand({ url: 'https://example.com', headers: '{"Auth":"Bearer x"}' }))
        .toBe("open https://example.com --headers '{\"Auth\":\"Bearer x\"}'");
    });
  });

  describe('buildCloseCommand', () => {
    it('should build close without flags', () => {
      expect(buildCloseCommand({})).toBe('close');
    });

    it('should build close --all', () => {
      expect(buildCloseCommand({ all: true })).toBe('close --all');
    });
  });

  describe('buildConnectCommand', () => {
    it('should build connect with port', () => {
      expect(buildConnectCommand({ target: '9222' })).toBe('connect 9222');
    });

    it('should build connect with URL', () => {
      expect(buildConnectCommand({ target: 'ws://localhost:9222' })).toBe('connect ws://localhost:9222');
    });
  });

  it('buildBackCommand', () => {
    expect(buildBackCommand()).toBe('back');
  });

  it('buildForwardCommand', () => {
    expect(buildForwardCommand()).toBe('forward');
  });

  it('buildReloadCommand', () => {
    expect(buildReloadCommand()).toBe('reload');
  });
});
