import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EventEmitter } from 'events';

// Mock child_process.spawn
function createMockProcess(exitCode = 0, stdout = '', stderr = '') {
  const proc = new EventEmitter() as any;
  proc.stdout = new EventEmitter();
  proc.stderr = new EventEmitter();
  proc.exitCode = exitCode;

  // Delayed emission to simulate async process
  process.nextTick(() => {
    if (stdout) proc.stdout.emit('data', Buffer.from(stdout));
    if (stderr) proc.stderr.emit('data', Buffer.from(stderr));
    proc.emit('close', exitCode);
  });

  proc.kill = vi.fn();
  return proc;
}

vi.mock('child_process', () => ({
  spawn: vi.fn(),
}));

import { spawn } from 'child_process';
import { CliExecutor } from '../../src/executor.js';

describe('CliExecutor', () => {
  let executor: CliExecutor;

  beforeEach(() => {
    executor = new CliExecutor({ timeout: 5000 });
    vi.clearAllMocks();
  });

  it('should execute a command and return stdout', async () => {
    const mockProc = createMockProcess(0, 'page loaded');
    (spawn as any).mockReturnValue(mockProc);

    const result = await executor.execute('open https://example.com');

    expect(result.stdout).toBe('page loaded');
    expect(result.exitCode).toBe(0);
    expect(result.error).toBeUndefined();
    expect(spawn).toHaveBeenCalledWith('agent-browser', ['open https://example.com'], {
      shell: true,
      env: process.env,
    });
  });

  it('should return error on non-zero exit code', async () => {
    const mockProc = createMockProcess(1, '', 'element not found');
    (spawn as any).mockReturnValue(mockProc);

    const result = await executor.execute('click @e99');

    expect(result.exitCode).toBe(1);
    expect(result.error).toBe('element not found');
  });

  it('should append global options to command', async () => {
    const mockProc = createMockProcess(0, 'ok');
    (spawn as any).mockReturnValue(mockProc);

    await executor.execute('snapshot -i', { session: 'test', headed: true });

    const calledWith = (spawn as any).mock.calls[0][1][0];
    expect(calledWith).toBe('snapshot -i --session test --headed');
  });

  it('should handle spawn errors', async () => {
    // 创建不自动发射 close 的进程
    const mockProc = new EventEmitter() as any;
    mockProc.stdout = new EventEmitter();
    mockProc.stderr = new EventEmitter();
    mockProc.kill = vi.fn();
    (spawn as any).mockReturnValue(mockProc);

    // 只发射 error，不发射 close
    process.nextTick(() => mockProc.emit('error', new Error('CLI not found')));

    const result = await executor.execute('open https://example.com');

    expect(result.error).toBe('CLI not found');
  });

  it('should use custom cliPath', async () => {
    const customExecutor = new CliExecutor({ cliPath: '/usr/local/bin/agent-browser' });
    const mockProc = createMockProcess(0, 'ok');
    (spawn as any).mockReturnValue(mockProc);

    await customExecutor.execute('open https://example.com');

    expect(spawn).toHaveBeenCalledWith('/usr/local/bin/agent-browser', expect.any(Array), expect.any(Object));
  });
});
