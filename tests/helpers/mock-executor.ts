import { buildGlobalArgs, type GlobalOptions } from '../../src/utils.js';

/**
 * Mock Executor 用于单元测试
 * 模拟真实 CliExecutor 的行为：拼接全局选项到命令字符串中
 */
export class MockExecutor {
  private commands: string[] = [];
  private mockOutput = '';
  private mockError = '';
  private mockExitCode = 0;

  /** 设置 mock 返回的 stdout */
  setMockOutput(output: string): this {
    this.mockOutput = output;
    return this;
  }

  /** 设置 mock 返回的 error */
  setMockError(error: string, exitCode = 1): this {
    this.mockError = error;
    this.mockExitCode = exitCode;
    return this;
  }

  /** 获取最后一次执行的命令（含全局选项） */
  getLastCommand(): string {
    return this.commands[this.commands.length - 1] || '';
  }

  /** 获取所有执行的命令 */
  getAllCommands(): string[] {
    return [...this.commands];
  }

  /** 重置状态 */
  reset(): void {
    this.commands = [];
    this.mockOutput = '';
    this.mockError = '';
    this.mockExitCode = 0;
  }

  async execute(command: string, globalOptions?: GlobalOptions) {
    // 模拟真实 executor：拼接全局选项
    const globalArgs = buildGlobalArgs(globalOptions);
    const fullCommand = globalArgs ? `${command} ${globalArgs}` : command;
    this.commands.push(fullCommand);

    return {
      stdout: this.mockOutput,
      stderr: this.mockError,
      exitCode: this.mockExitCode,
      error: this.mockExitCode !== 0 ? this.mockError : undefined,
    };
  }

  async close(): Promise<void> {}
}
