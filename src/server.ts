import { createServer, IncomingMessage, ServerResponse, Server as HttpServer } from 'http';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { randomUUID } from 'crypto';
import { CliExecutor } from './executor.js';
import { getRequestBody } from './utils.js';
import { registerAllTools } from './tools/index.js';

export interface McpServerInstance {
  httpServer: HttpServer;
  executor: CliExecutor;
  close: () => Promise<void>;
}

interface Session {
  transport: StreamableHTTPServerTransport;
  server: McpServer;
}

/**
 * 创建一个注册了所有 tools 的 McpServer
 */
function createMcpServerWithTools(executor: CliExecutor): McpServer {
  const server = new McpServer(
    { name: 'agent-browser', version: '0.1.0' },
    { capabilities: { tools: {} } },
  );
  registerAllTools(server, executor);
  return server;
}

/**
 * 创建 MCP Server（支持依赖注入，用于单元测试的 InMemoryTransport 模式）
 */
export function createMcpServer(executor: CliExecutor): {
  server: McpServer;
  transport: StreamableHTTPServerTransport;
} {
  const server = createMcpServerWithTools(executor);
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: () => randomUUID(),
  });
  return { server, transport };
}

/**
 * 启动完整的 HTTP + MCP Server（有状态 session 模式）
 */
export async function startServer(port: number, executor?: CliExecutor): Promise<McpServerInstance> {
  const cliExecutor = executor ?? new CliExecutor();
  const sessions = new Map<string, Session>();

  const httpServer = createServer(async (req: IncomingMessage, res: ServerResponse) => {
    const url = new URL(req.url ?? '/', `http://localhost:${port}`);

    if (url.pathname !== '/mcp') {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not found. Use POST /mcp for MCP requests.' }));
      return;
    }

    try {
      const sessionId = req.headers['mcp-session-id'] as string | undefined;

      if (sessionId && sessions.has(sessionId)) {
        // 已有 session，路由到对应 transport
        const session = sessions.get(sessionId)!;
        if (req.method === 'POST') {
          const body = await getRequestBody(req);
          await session.transport.handleRequest(req, res, body);
        } else {
          await session.transport.handleRequest(req, res);
        }
      } else if (req.method === 'POST') {
        // 新 session：创建 transport + server
        let newSessionId: string | undefined;

        const transport = new StreamableHTTPServerTransport({
          sessionIdGenerator: () => {
            const id = randomUUID();
            newSessionId = id;
            return id;
          },
        });

        const server = createMcpServerWithTools(cliExecutor);
        await server.connect(transport);

        const body = await getRequestBody(req);
        await transport.handleRequest(req, res, body);

        // 请求处理后保存 session
        if (newSessionId) {
          sessions.set(newSessionId, { transport, server });
        }

        transport.onclose = () => {
          if (newSessionId) {
            sessions.delete(newSessionId);
          }
        };
      } else if (req.method === 'GET') {
        // GET 请求无 session，返回 400
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Valid session ID required for GET requests' }));
      } else if (req.method === 'DELETE') {
        // DELETE 无 session，直接结束
        res.writeHead(200);
        res.end();
      }
    } catch (error) {
      const errMsg = error instanceof Error ? `${error.message}\n${error.stack}` : String(error);
      console.error('[MCP] Request handling error:', errMsg);
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end(errMsg);
      }
    }
  });

  const close = async () => {
    await cliExecutor.close();
    for (const [, session] of sessions) {
      await session.transport.close();
    }
    sessions.clear();
    httpServer.close();
  };

  return new Promise((resolve) => {
    httpServer.listen(port, () => {
      resolve({ httpServer, executor: cliExecutor, close });
    });
  });
}
