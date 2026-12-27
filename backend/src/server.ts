import app from "./app.js";
import { connectToMongoDB, disconnectFromMongoDB } from "./config/db.js";
import { getBackendPort } from "./config/env.js";

async function startServer() {
  await connectToMongoDB();

  const port = getBackendPort();
  const server = app.listen(port, () => {
    console.log(`Backend listening on port ${port}.`);
  });

  const shutdown = () => {
    void (async () => {
      try {
        await new Promise<void>((resolve, reject) => {
          server.close((error) => (error ? reject(error) : resolve()));
        });
        await disconnectFromMongoDB();
      } catch {
        console.error("Backend shutdown did not complete cleanly.");
        process.exitCode = 1;
      }
    })();
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

void startServer().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Backend startup failed.";
  console.error(`[backend] Startup failed: ${message}`);
  process.exitCode = 1;
});

