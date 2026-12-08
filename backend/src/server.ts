import { createApp } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";
import { seedCatalogIfNeeded } from "./services/seedService.js";

async function startServer() {
  const connected = await connectDatabase();
  if (connected) {
    await seedCatalogIfNeeded();
  }

  const app = createApp();
  app.listen(env.port, () => {
    console.log(
      `[${env.storeName}] API listening on http://localhost:${env.port}${env.apiPrefix} (${env.nodeEnv})`
    );
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
