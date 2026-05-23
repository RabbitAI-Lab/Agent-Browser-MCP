import { spawn, ChildProcess } from 'child_process';
import { buildGlobalArgs, type GlobalOptions } from './utils.js';

export interface CliResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  error?: string;
}

export interface CliExecutorOptions {
  cliPath?: string;
  timeout?: number;
}

const DEFAULT_OPTIONS: Required<CliExecutorOptions> = {
  cliPath: 'agent-browser',
  timeout: 120_000,
};

export class CliExecutor {
  private options: Required<CliExecutorOptions>;
  private activeProcesses = new Set<ChildProcess>();

  constructor(options?: CliExecutorOptions) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  async execute(command: string, globalOptions?: GlobalOptions): Promise<CliResult> {
    const cliPath = this.options.cliPath;
    const timeout = this.options.timeout;

    // 拼接全局选项到命令字符串
    const globalArgs = buildGlobalArgs(globalOptions);
    const fullCommand = globalArgs ? `${command} ${globalArgs}` : command;

    return new Promise((resolve) => {
      const proc = spawn(cliPath, [fullCommand], {
        shell: true,
        env: { ...process.env },
      });

      this.activeProcesses.add(proc);

      let stdout = '';
      let stderr = '';
      let settled = false;

      const finish = (error?: string) => {
        if (settled) return;
        settled = true;
        this.activeProcesses.delete(proc);
        resolve({ stdout, stderr, exitCode: proc.exitCode ?? -1, error });
      };

      proc.stdout?.on('data', (chunk: Buffer) => {
        stdout += chunk.toString();
      });

      proc.stderr?.on('data', (chunk: Buffer) => {
        stderr += chunk.toString();
      });

      proc.on('close', (code) => {
        if (code === 0) {
          finish();
        } else {
          finish(stderr || `Process exited with code ${code}`);
        }
      });

      proc.on('error', (err) => {
        finish(err.message);
      });

      // 超时处理
      setTimeout(() => {
        if (!settled) {
          proc.kill('SIGTERM');
          finish(`Command timed out after ${timeout}ms`);
        }
      }, timeout);
    });
  }

  async close(): Promise<void> {
    for (const proc of this.activeProcesses) {
      proc.kill('SIGTERM');
    }
    this.activeProcesses.clear();
  }
}
