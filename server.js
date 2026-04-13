import http from 'node:http';
import { fileURLToPath } from 'node:url';

const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'GET' && req.url === '/ping') {
    res.writeHead(200);
    res.end(JSON.stringify({ status: 200, msg: 'PONG' }));
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ status: 404, msg: 'Not Found' }));
});

// Only auto-listen when run directly (not imported by tests)
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const PORT = 8080;
  server.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
}

export { server };
