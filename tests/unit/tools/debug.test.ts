import { describe, it, expect } from 'vitest';
import {
  buildConsoleCommand, buildErrorsCommand, buildTraceCommand,
  buildProfilerCommand, buildRecordCommand, buildClipboardCommand, buildInspectCommand,
} from '../../../src/tools/debug.js';

describe('debug commands', () => {
  it('buildConsoleCommand - basic', () => {
    expect(buildConsoleCommand({})).toBe('console');
  });

  it('buildConsoleCommand - clear', () => {
    expect(buildConsoleCommand({ clear: true })).toBe('console --clear');
  });

  it('buildErrorsCommand - basic', () => {
    expect(buildErrorsCommand({})).toBe('errors');
  });

  it('buildErrorsCommand - clear', () => {
    expect(buildErrorsCommand({ clear: true })).toBe('errors --clear');
  });

  it('buildTraceCommand - start', () => {
    expect(buildTraceCommand({ action: 'start' })).toBe('trace start');
  });

  it('buildTraceCommand - stop with path', () => {
    expect(buildTraceCommand({ action: 'stop', path: '/tmp/trace.json' })).toBe('trace stop /tmp/trace.json');
  });

  it('buildProfilerCommand - start', () => {
    expect(buildProfilerCommand({ action: 'start' })).toBe('profiler start');
  });

  it('buildRecordCommand - start', () => {
    expect(buildRecordCommand({ action: 'start', path: '/tmp/video.webm' })).toBe('record start /tmp/video.webm');
  });

  it('buildRecordCommand - start with url', () => {
    expect(buildRecordCommand({ action: 'start', path: '/tmp/video.webm', url: 'https://example.com' })).toBe('record start /tmp/video.webm https://example.com');
  });

  it('buildRecordCommand - stop', () => {
    expect(buildRecordCommand({ action: 'stop' })).toBe('record stop');
  });

  it('buildRecordCommand - restart', () => {
    expect(buildRecordCommand({ action: 'restart', path: '/tmp/video2.webm' })).toBe('record restart /tmp/video2.webm');
  });

  it('buildClipboardCommand - read', () => {
    expect(buildClipboardCommand({ operation: 'read' })).toBe('clipboard read');
  });

  it('buildClipboardCommand - write', () => {
    expect(buildClipboardCommand({ operation: 'write', text: 'hello' })).toBe('clipboard write hello');
  });

  it('buildInspectCommand', () => {
    expect(buildInspectCommand()).toBe('inspect');
  });
});
