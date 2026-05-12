const clientSelect = document.getElementById("client_id");
const invoiceForm = document.getElementById("invoice-form");
const invoiceBody = document.getElementById("invoice-body");
const message = document.getElementById("message");

const setMessage = (text, isError = false) => {
  message.textContent = text;
  message.style.color = isError ? "#c53030" : "#334e68";
};

const formatMoney = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

const fetchClients = async () => {
  const response = await fetch("/api/clients");
  if (!response.ok) throw new Error("Could not load clients.");
  return response.json();
};

const fetchSummary = async () => {
  const response = await fetch("/api/invoices/summary");
  if (!response.ok) throw new Error("Could not load invoice summary.");
  return response.json();
};

const markAsPaid = async (invoiceId) => {
  const response = await fetch(`/api/invoices/${invoiceId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: "Paid" }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Failed to mark invoice as paid.");
};

const renderClients = (clients) => {
  clientSelect.innerHTML = "";
  clients.forEach((client) => {
    const option = document.createElement("option");
    option.value = String(client.id);
    option.textContent = `${client.name} (${client.email})`;
    clientSelect.appendChild(option);
  });
};

const renderSummary = (invoices) => {
  invoiceBody.innerHTML = "";
  if (invoices.length === 0) {
    const row = document.createElement("tr");
    row.innerHTML = `<td colspan="5">No invoices yet.</td>`;
    invoiceBody.appendChild(row);
    return;
  }

  invoices.forEach((invoice) => {
    const row = document.createElement("tr");
    const actionButton =
      invoice.status === "Unpaid"
        ? `<button class="secondary" data-id="${invoice.invoice_id}">Mark as Paid</button>`
        : "";

    row.innerHTML = `
      <td>${invoice.client_name}</td>
      <td>${formatMoney(invoice.amount)}</td>
      <td>${formatMoney(invoice.tax_owed)}</td>
      <td>${invoice.status}</td>
      <td>${actionButton}</td>
    `;
    invoiceBody.appendChild(row);
  });
};

const refreshSummary = async () => {
  const invoices = await fetchSummary();
  renderSummary(invoices);
};

invoiceForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setMessage("Saving invoice...");

  const formData = new FormData(invoiceForm);
  const payload = {
    client_id: Number(formData.get("client_id")),
    amount: Number(formData.get("amount")),
    tax_rate: Number(formData.get("tax_rate")),
    status: "Unpaid",
  };

  try {
    const response = await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Failed to create invoice.");

    invoiceForm.reset();
    await refreshSummary();
    setMessage("Invoice created successfully.");
  } catch (error) {
    setMessage(error.message, true);
  }
});

invoiceBody.addEventListener("click", async (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) return;
  const id = target.dataset.id;
  if (!id) return;

  target.disabled = true;
  try {
    await markAsPaid(Number(id));
    await refreshSummary();
    setMessage("Invoice marked as paid.");
  } catch (error) {
    setMessage(error.message, true);
  } finally {
    target.disabled = false;
  }
});

const init = async () => {
  try {
    setMessage("Loading dashboard...");
    const clients = await fetchClients();
    renderClients(clients);
    await refreshSummary();
    setMessage("Ready.");
  } catch (error) {
    setMessage(error.message, true);
  }
};

void init();
