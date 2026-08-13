import { apiFetch } from "./client";

export interface Invoice {
  _id: string;
  id: string;
  description: string;
  amount: number;
  date: string;
  status: "paid" | "pending" | "failed";
}

interface BackendInvoice {
  _id: string;
  id: string;
  description: string;
  amount: number;
  date: string;
  status: "paid" | "pending" | "failed";
}

function toInvoice(doc: BackendInvoice): Invoice {
  return {
    _id: doc._id,
    id: doc.id,
    description: doc.description,
    amount: doc.amount,
    date: doc.date,
    status: doc.status,
  };
}

export async function fetchInvoices(): Promise<Invoice[]> {
  const docs = await apiFetch<BackendInvoice[]>("/api/billing/invoices");
  return docs.map(toInvoice);
}
