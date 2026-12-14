"use client";

import type { Ticket } from "@/lib/types";
import {
  CATEGORY_STYLES,
  PRIORITY_STYLES,
  REVIEW_STYLES,
} from "@/lib/constants";

interface TicketCardProps {
  ticket: Ticket;
  onView: (ticket: Ticket) => void;
  onEdit: (ticket: Ticket) => void;
  className?: string;
}

export default function TicketCard({
  ticket,
  onView,
  onEdit,
  className = "",
}: TicketCardProps) {
  return (
    <article
      className={`flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:gap-4 ${className}`}
    >
      <div className="min-w-0 sm:w-44 sm:shrink-0">
        <p className="truncate font-mono text-sm font-semibold text-slate-900">
          {ticket.sourceId}
        </p>
        <p className="text-xs text-slate-400">ID interno #{ticket.id}</p>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={CATEGORY_STYLES[ticket.category] ?? CATEGORY_STYLES.Otro}>
            {ticket.category}
          </span>
          <span className={PRIORITY_STYLES[ticket.priority] ?? PRIORITY_STYLES.Normal}>
            {ticket.priority}
          </span>
          <span className={REVIEW_STYLES[ticket.review ? "true" : "false"]}>
            {ticket.review ? "En revisión" : "Procesado"}
          </span>
        </div>
        <p className="mt-1.5 truncate text-sm text-slate-500" title={ticket.reason}>
          {ticket.reason}
        </p>
      </div>

      <div className="flex shrink-0 gap-2 self-end sm:self-center">
        <button
          type="button"
          onClick={() => onView(ticket)}
          className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
        >
          Ver
        </button>
        <button
          type="button"
          onClick={() => onEdit(ticket)}
          disabled={!ticket.review}
          title={
            ticket.review
              ? "Corregir este ticket"
              : "Solo se pueden editar tickets en revisión"
          }
          className="cursor-pointer rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:font-normal disabled:text-slate-500"
        >
          Editar
        </button>
      </div>
    </article>
  );
}
