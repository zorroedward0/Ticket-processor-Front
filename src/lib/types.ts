export interface Ticket {
  id: number;
  category: string;
  priority: string;
  review: boolean;
  reason: string;
  text: string;
  sourceId: string;
}

export interface UpdateTicketPayload {
  category: "ACCESO" | "FACTURACION" | "FALLA_TECNICA" | "OTRO";
  priority: "ALTA" | "NORMAL";
  review: boolean;
  reason: string;
}
