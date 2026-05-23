import { IncomingMessage } from 'http';

/**
 * Shell 转义：对包含特殊字符的字符串加单引号包裹
 */
export function shellEscape(str: string): string {
  if (!str) return "''";
  // 纯字母数字、点、斜杠、冒号、@、下划线、短横线不需要转义
  if (/^[a-zA-Z0-9./:@_\-+%*=~]+$/.test(str)) return str;
  // 用单引号包裹，内部单引号替换为 '\''
  return "'" + str.replace(/'/g, "'\\''") + "'";
}

/**
 * 从 HTTP 请求中读取 JSON body
 */
export function getRequestBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf-8');
      if (!raw) {
        resolve(undefined);
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (e) {
        reject(new Error(`Invalid JSON body: ${(e as Error).message}`));
      }
    });
    req.on('error', reject);
  });
}

/**
 * 从全局选项对象构建 CLI flags 字符串数组
 */
export interface GlobalOptions {
  session?: string;
  headed?: boolean;
  cdp?: string;
  profile?: string;
  proxy?: string;
  json?: boolean;
  debug?: boolean;
}

export function buildGlobalArgs(options?: GlobalOptions): string {
  if (!options) return '';
  const args: string[] = [];

  if (options.session) args.push(`--session ${shellEscape(options.session)}`);
  if (options.headed) args.push('--headed');
  if (options.cdp) args.push(`--cdp ${shellEscape(options.cdp)}`);
  if (options.profile) args.push(`--profile ${shellEscape(options.profile)}`);
  if (options.proxy) args.push(`--proxy ${shellEscape(options.proxy)}`);
  if (options.json) args.push('--json');
  if (options.debug) args.push('--debug');

  return args.join(' ');
}

/**
 * 构建 boolean flag 字符串
 */
export function boolFlag(name: string, value: boolean | undefined): string {
  return value ? `--${name}` : '';
}

/**
 * 构建 key-value flag 字符串
 */
export function kvFlag(name: string, value: string | number | undefined): string {
  if (value === undefined) return '';
  return `--${name} ${shellEscape(String(value))}`;
}

/**
 * 从参数对象中分离全局选项
 */
export function extractGlobalOptions(args: Record<string, unknown>): { global: GlobalOptions; rest: Record<string, unknown> } {
  const globalKeys = new Set(['session', 'headed', 'cdp', 'profile', 'proxy', 'json', 'debug']);
  const global: GlobalOptions = {};
  const rest: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(args)) {
    if (globalKeys.has(key)) {
      (global as Record<string, unknown>)[key] = value;
    } else {
      rest[key] = value;
    }
  }

  return { global, rest };
}
