import type { Ticket, UpdateTicketPayload } from "./types";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, init);
  } catch {
    throw new Error("No se pudo conectar con el backend. ¿Está corriendo?");
  }

  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }

  if (!res.ok) {
    const message =
      (body as { message?: string } | null)?.message ??
      `Error ${res.status} al llamar al backend`;
    throw new Error(message);
  }

  return (body as { status: string; data: T } | null)?.data as T;
}

export async function checkHealth(): Promise<boolean> {
  try {
    const res = await fetch("/health");
    return res.ok;
  } catch {
    return false;
  }
}

export function processTicket(id: string, text: string): Promise<Ticket> {
  return request<Ticket>("/api/tickets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, text }),
  });
}

export function processBatch(file: File): Promise<Ticket[]> {
  const form = new FormData();
  form.append("file", file);
  return request<Ticket[]>("/api/tickets/many", { method: "POST", body: form });
}

export function getAllTickets(): Promise<Ticket[]> {
  return request<Ticket[]>("/api/tickets");
}

export function getTicketsByReview(review: boolean): Promise<Ticket[]> {
  return request<Ticket[]>(`/api/tickets/review/${review}`);
}

export function searchTickets(query: string): Promise<Ticket[]> {
  return request<Ticket[]>(`/api/tickets/search/${encodeURIComponent(query)}`);
}

export function updateTicket(
  id: number,
  payload: UpdateTicketPayload,
): Promise<Ticket> {
  return request<Ticket>(`/api/tickets/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
