import { describe, it, expect } from 'vitest';
import {
  buildAuthSaveCommand, buildAuthLoginCommand, buildAuthListCommand,
  buildAuthShowCommand, buildAuthDeleteCommand,
} from '../../../src/tools/auth.js';

describe('auth commands', () => {
  it('buildAuthSaveCommand - basic', () => {
    expect(buildAuthSaveCommand({ name: 'myauth' })).toBe('auth save myauth');
  });

  it('buildAuthSaveCommand - all options', () => {
    const result = buildAuthSaveCommand({
      name: 'myauth', url: 'https://example.com/login',
      username: 'user', password: 'pass',
    });
    expect(result).toContain('auth save myauth');
    expect(result).toContain('--url https://example.com/login');
    expect(result).toContain('--username user');
    expect(result).toContain('--password pass');
  });

  it('buildAuthLoginCommand', () => {
    expect(buildAuthLoginCommand({ name: 'myauth' })).toBe('auth login myauth');
  });

  it('buildAuthListCommand', () => {
    expect(buildAuthListCommand()).toBe('auth list');
  });

  it('buildAuthShowCommand', () => {
    expect(buildAuthShowCommand({ name: 'myauth' })).toBe('auth show myauth');
  });

  it('buildAuthDeleteCommand', () => {
    expect(buildAuthDeleteCommand({ name: 'myauth' })).toBe('auth delete myauth');
  });
});
