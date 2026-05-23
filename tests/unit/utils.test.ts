import { describe, it, expect } from 'vitest';
import { shellEscape, buildGlobalArgs, extractGlobalOptions, getRequestBody, boolFlag, kvFlag } from '../../src/utils.js';

describe('shellEscape', () => {
  it('should not escape simple alphanumeric strings', () => {
    expect(shellEscape('hello')).toBe('hello');
    expect(shellEscape('test123')).toBe('test123');
    expect(shellEscape('foo-bar')).toBe('foo-bar');
    expect(shellEscape('my_file')).toBe('my_file');
  });

  it('should not escape URLs without query params', () => {
    expect(shellEscape('https://example.com')).toBe('https://example.com');
  });

  it('should escape URLs with query params', () => {
    const result = shellEscape('https://example.com/q?a=1&b=2');
    expect(result).toBe("'https://example.com/q?a=1&b=2'");
  });

  it('should escape strings with spaces', () => {
    expect(shellEscape('hello world')).toBe("'hello world'");
  });

  it('should escape strings with single quotes', () => {
    const result = shellEscape("it's a test");
    expect(result).toBe("'it'\\''s a test'");
  });

  it('should escape empty string', () => {
    expect(shellEscape('')).toBe("''");
  });

  it('should escape strings with special shell chars', () => {
    expect(shellEscape('$HOME')).toBe("'$HOME'");
    expect(shellEscape('`cmd`')).toBe("'`cmd`'");
  });
});

describe('buildGlobalArgs', () => {
  it('should return empty string for no options', () => {
    expect(buildGlobalArgs()).toBe('');
    expect(buildGlobalArgs({})).toBe('');
  });

  it('should build --headed flag', () => {
    expect(buildGlobalArgs({ headed: true })).toBe('--headed');
  });

  it('should build --session flag with value', () => {
    expect(buildGlobalArgs({ session: 'test' })).toBe('--session test');
  });

  it('should build multiple flags', () => {
    const result = buildGlobalArgs({ headed: true, session: 'my-session', debug: true });
    expect(result).toContain('--headed');
    expect(result).toContain('--session my-session');
    expect(result).toContain('--debug');
  });

  it('should escape session value with special chars', () => {
    const result = buildGlobalArgs({ session: 'my session' });
    expect(result).toBe("--session 'my session'");
  });

  it('should build --cdp flag', () => {
    expect(buildGlobalArgs({ cdp: '9222' })).toBe('--cdp 9222');
  });

  it('should build --profile flag', () => {
    expect(buildGlobalArgs({ profile: 'Default' })).toBe('--profile Default');
  });

  it('should build --proxy flag', () => {
    expect(buildGlobalArgs({ proxy: 'http://localhost:8080' })).toBe('--proxy http://localhost:8080');
  });
});

describe('extractGlobalOptions', () => {
  it('should separate global options from rest', () => {
    const { global, rest } = extractGlobalOptions({
      url: 'https://example.com',
      session: 'test',
      headed: true,
      selector: '@e1',
    });

    expect(global).toEqual({ session: 'test', headed: true });
    expect(rest).toEqual({ url: 'https://example.com', selector: '@e1' });
  });

  it('should return empty global when no global options', () => {
    const { global, rest } = extractGlobalOptions({ url: 'test' });
    expect(global).toEqual({});
    expect(rest).toEqual({ url: 'test' });
  });

  it('should return empty rest when only global options', () => {
    const { global, rest } = extractGlobalOptions({ session: 'test', debug: true });
    expect(global).toEqual({ session: 'test', debug: true });
    expect(rest).toEqual({});
  });
});

describe('boolFlag', () => {
  it('should return --name when value is true', () => {
    expect(boolFlag('headed', true)).toBe('--headed');
  });

  it('should return empty string when value is false', () => {
    expect(boolFlag('headed', false)).toBe('');
  });

  it('should return empty string when value is undefined', () => {
    expect(boolFlag('headed', undefined)).toBe('');
  });
});

describe('kvFlag', () => {
  it('should return --name value when value is provided', () => {
    expect(kvFlag('session', 'test')).toBe('--session test');
  });

  it('should return empty string when value is undefined', () => {
    expect(kvFlag('session', undefined)).toBe('');
  });

  it('should handle number values', () => {
    expect(kvFlag('port', 3000)).toBe('--port 3000');
  });
});
