import { startServer } from './server.js';

const DEFAULT_PORT = 12347;

function parsePort(): number {
  const args = process.argv.slice(2);
  const portIndex = args.indexOf('--port');
  if (portIndex !== -1 && args[portIndex + 1]) {
    const port = parseInt(args[portIndex + 1], 10);
    if (!isNaN(port) && port > 0 && port < 65536) return port;
    console.error(`Invalid port: ${args[portIndex + 1]}`);
    process.exit(1);
  }
  const envPort = process.env.PORT;
  if (envPort) {
    const port = parseInt(envPort, 10);
    if (!isNaN(port) && port > 0 && port < 65536) return port;
  }
  return DEFAULT_PORT;
}

async function main() {
  const port = parsePort();

  const instance = await startServer(port);

  console.log(`Agent Browser MCP server running on http://localhost:${port}/mcp`);

  // 优雅关闭
  const shutdown = async () => {
    console.log('\nShutting down...');
    await instance.close();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
