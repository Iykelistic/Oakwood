import { Router } from "express";
import { all } from "../db";

type ClientRow = {
  id: number;
  name: string;
  email: string;
  created_at: string;
};

const clientsRouter = Router();

clientsRouter.get("/", async (_req, res) => {
  try {
    const clients = await all<ClientRow>(
      "SELECT id, name, email, created_at FROM clients ORDER BY id ASC"
    );
    res.json(clients);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("GET /api/clients failed:", error);
    res.status(500).json({ error: "Failed to fetch clients" });
  }
});

export default clientsRouter;
