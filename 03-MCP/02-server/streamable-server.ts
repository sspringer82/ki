import { createMcpExpressApp } from '@modelcontextprotocol/sdk/server/express.js';

import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { getServer } from './server.ts';

declare const process: {
  exit: (code: number) => never;
  on: (event: 'SIGINT', listener: () => void | Promise<void>) => void;
};

type ExpressRequestLike = {
  body?: unknown;
};

type ExpressResponseLike = {
  headersSent: boolean;
  json: (body: unknown) => ExpressResponseLike;
  on: (event: 'close', listener: () => void) => ExpressResponseLike;
  status: (code: number) => ExpressResponseLike;
  writeHead: (statusCode: number) => ExpressResponseLike;
  end: (chunk?: string) => ExpressResponseLike;
};

const app = createMcpExpressApp();

app.post('/mcp', async (req: ExpressRequestLike, res: ExpressResponseLike) => {
  const server = getServer();
  try {
    const transport: StreamableHTTPServerTransport =
      new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
      });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
    res.on('close', () => {
      console.log('Request closed');
      transport.close();
      server.close();
    });
  } catch (error) {
    console.error('Error handling MCP request:', error);
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: '2.0',
        error: {
          code: -32_603,
          message: 'Internal server error',
        },
        id: null,
      });
    }
  }
});

app.get('/mcp', async (req: ExpressRequestLike, res: ExpressResponseLike) => {
  console.log('Received GET MCP request');
  res.writeHead(405).end(
    JSON.stringify({
      jsonrpc: '2.0',
      error: {
        code: -32_000,
        message: 'Method not allowed.',
      },
      id: null,
    }),
  );
});

app.delete(
  '/mcp',
  async (req: ExpressRequestLike, res: ExpressResponseLike) => {
    console.log('Received DELETE MCP request');
    res.writeHead(405).end(
      JSON.stringify({
        jsonrpc: '2.0',
        error: {
          code: -32_000,
          message: 'Method not allowed.',
        },
        id: null,
      }),
    );
  },
);

// Start the server
const PORT = 3333;
app.listen(PORT, (error?: Error) => {
  if (error) {
    console.error('Failed to start server:', error);
    // eslint-disable-next-line unicorn/no-process-exit
    process.exit(1);
  }
  console.log(`MCP Stateless Streamable HTTP Server listening on port ${PORT}`);
});

// Handle server shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down server...');
  // eslint-disable-next-line unicorn/no-process-exit
  process.exit(0);
});
