import { describe, it, expect } from 'vitest';
import {
  buildCookiesGetCommand, buildCookiesSetCommand, buildCookiesClearCommand,
  buildStorageGetCommand, buildStorageSetCommand, buildStorageClearCommand,
} from '../../../src/tools/storage.js';

describe('storage commands', () => {
  it('buildCookiesGetCommand', () => {
    expect(buildCookiesGetCommand()).toBe('cookies get');
  });

  it('buildCookiesSetCommand - basic', () => {
    expect(buildCookiesSetCommand({ name: 'token', value: 'abc' })).toBe('cookies set token abc');
  });

  it('buildCookiesSetCommand - all options', () => {
    const result = buildCookiesSetCommand({
      name: 'token', value: 'abc', domain: '.example.com', path: '/',
      httpOnly: true, secure: true, sameSite: 'Strict',
    });
    expect(result).toContain('cookies set token abc');
    expect(result).toContain('--domain .example.com');
    expect(result).toContain('--httpOnly');
    expect(result).toContain('--secure');
    expect(result).toContain('--sameSite Strict');
  });

  it('buildCookiesClearCommand', () => {
    expect(buildCookiesClearCommand()).toBe('cookies clear');
  });

  it('buildStorageGetCommand - all keys', () => {
    expect(buildStorageGetCommand({ type: 'local' })).toBe('storage local get');
  });

  it('buildStorageGetCommand - specific key', () => {
    expect(buildStorageGetCommand({ type: 'session', key: 'token' })).toBe('storage session get token');
  });

  it('buildStorageSetCommand', () => {
    expect(buildStorageSetCommand({ type: 'local', key: 'token', value: 'abc' })).toBe('storage local set token abc');
  });

  it('buildStorageClearCommand', () => {
    expect(buildStorageClearCommand({ type: 'session' })).toBe('storage session clear');
  });
});
