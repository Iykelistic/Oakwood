import { Router } from "express";
import { all, get, run } from "../db";

type ClientExists = { id: number };
type InvoiceSummaryRow = {
  invoice_id: number;
  client_id: number;
  client_name: string;
  amount: number;
  tax_rate: number;
  status: "Paid" | "Unpaid";
  created_at: string;
};

const invoicesRouter = Router();

const isNonNegativeNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;

invoicesRouter.post("/", async (req, res) => {
  try {
    const { client_id: clientId, amount, tax_rate: taxRate, status } = req.body as {
      client_id?: unknown;
      amount?: unknown;
      tax_rate?: unknown;
      status?: unknown;
    };

    if (!Number.isInteger(clientId) || !isNonNegativeNumber(amount) || !isNonNegativeNumber(taxRate)) {
      res.status(400).json({ error: "Invalid input. client_id must be an integer and amount/tax_rate must be non-negative numbers." });
      return;
    }

    const normalizedStatus = status === undefined ? "Unpaid" : status;
    if (normalizedStatus !== "Paid" && normalizedStatus !== "Unpaid") {
      res.status(400).json({ error: "Status must be either 'Paid' or 'Unpaid'." });
      return;
    }

    const clientIdValue = clientId as number;
    const amountValue = amount as number;
    const taxRateValue = taxRate as number;
    const statusValue = normalizedStatus as "Paid" | "Unpaid";

    const client = await get<ClientExists>("SELECT id FROM clients WHERE id = ?", [clientIdValue]);
    if (!client) {
      res.status(400).json({ error: "Client does not exist." });
      return;
    }

    const result = await run(
      "INSERT INTO invoices (client_id, amount, tax_rate, status) VALUES (?, ?, ?, ?)",
      [clientIdValue, amountValue, taxRateValue, statusValue]
    );

    res.status(201).json({
      id: result.lastID,
      client_id: clientIdValue,
      amount: amountValue,
      tax_rate: taxRateValue,
      status: statusValue
    });
  } catch (_error) {
    res.status(500).json({ error: "Failed to create invoice" });
  }
});

invoicesRouter.get("/summary", async (_req, res) => {
  try {
    const rows = await all<InvoiceSummaryRow>(
      `
        SELECT
          invoices.id AS invoice_id,
          invoices.client_id AS client_id,
          clients.name AS client_name,
          invoices.amount AS amount,
          invoices.tax_rate AS tax_rate,
          invoices.status AS status,
          invoices.created_at AS created_at
        FROM invoices
        INNER JOIN clients ON clients.id = invoices.client_id
        ORDER BY invoices.id DESC
      `
    );

    const summary = rows.map((row) => ({
      ...row,
      tax_owed: Number((row.amount * (row.tax_rate / 100)).toFixed(2))
    }));

    res.json(summary);
  } catch (_error) {
    res.status(500).json({ error: "Failed to fetch invoice summary" });
  }
});

invoicesRouter.patch("/:id/status", async (req, res) => {
  try {
    const invoiceId = Number(req.params.id);
    const { status } = req.body as { status?: unknown };

    if (!Number.isInteger(invoiceId) || invoiceId <= 0) {
      res.status(400).json({ error: "Invoice id must be a positive integer." });
      return;
    }

    if (status !== "Paid" && status !== "Unpaid") {
      res.status(400).json({ error: "Status must be either 'Paid' or 'Unpaid'." });
      return;
    }

    const result = await run("UPDATE invoices SET status = ? WHERE id = ?", [status, invoiceId]);
    if (result.changes === 0) {
      res.status(404).json({ error: "Invoice not found." });
      return;
    }

    res.json({ id: invoiceId, status });
  } catch (_error) {
    res.status(500).json({ error: "Failed to update invoice status" });
  }
});

export default invoicesRouter;
