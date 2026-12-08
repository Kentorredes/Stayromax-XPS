/**
 * STAYROMAX API Server
 * Main entry point for the API package.
 */

import { createServer } from './server';

const PORT = process.env.PORT || 3001;

async function main() {
  const server = await createServer();

  server.listen(PORT, () => {
    console.log(`🚀 STAYROMAX API running on http://localhost:${PORT}`);
    console.log(`📚 API Docs: http://localhost:${PORT}/docs`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});