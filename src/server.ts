import express from "express";
import path from "path";
import clientsRouter from "./routes/clients";
import invoicesRouter from "./routes/invoices";
import { initDb, seedClients } from "./db";

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(express.static(path.join(process.cwd(), "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/clients", clientsRouter);
app.use("/api/invoices", invoicesRouter);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(500).json({ error: err.message || "Unexpected server error" });
});

const start = async (): Promise<void> => {
  await initDb();
  await seedClients();

  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Server running at http://localhost:${port}`);
  });
};

void start();
