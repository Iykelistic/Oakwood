import { initDb, seedClients } from "../db";

const run = async (): Promise<void> => {
  await initDb();
  await seedClients();
  // eslint-disable-next-line no-console
  console.log("Seed complete.");
  process.exit(0);
};

run().catch((error: Error) => {
  // eslint-disable-next-line no-console
  console.error("Seed failed:", error.message);
  process.exit(1);
});
