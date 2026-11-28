import { config } from './config/env.mts';
import mongodb from "./database/index.mts";
import app from "./app.ts";

const startServer = async (): Promise<void> => {
  await mongodb.initDb();

  const server = app.listen(config.port, () => {
    console.log(`Server is listening on port ${config.port}...`);
  });

  let shuttingDown = false;
  const shutdown = (signal: NodeJS.Signals): void => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    console.log(`${signal} received; shutting down gracefully.`);

    server.close((error) => {
      if (error) {
        console.error('Error closing HTTP server:', error);
        process.exitCode = 1;
      }

      void mongodb.closeDb().catch((dbError: unknown) => {
        console.error('Error closing MongoDB connection:', dbError);
        process.exitCode = 1;
      });
    });
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
};

startServer().catch((error: unknown) => {
  console.error('Failed to start server:', error);
  process.exitCode = 1;
});
