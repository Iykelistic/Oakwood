import { initDb, seedClients } from "../db";

const run = async (): Promise<void> => {
  await initDb();
  await seedClients();
  // eslint-disable-next-line no-console
  console.log("Database setup complete.");
  process.exit(0);
};

run().catch((error: Error) => {
  // eslint-disable-next-line no-console
  console.error("Database setup failed:", error.message);
  process.exit(1);
});
