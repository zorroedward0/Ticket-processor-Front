"use client";

import type { Ticket } from "@/lib/types";
import TicketCard from "./TicketCard";

interface TicketListProps {
  tickets: Ticket[];
  loading?: boolean;
  emptyMessage: string;
  onView: (ticket: Ticket) => void;
  onEdit: (ticket: Ticket) => void;
  animateEnter?: boolean;
}

export default function TicketList({
  tickets,
  loading = false,
  emptyMessage,
  onView,
  onEdit,
  animateEnter = false,
}: TicketListProps) {
  if (loading) {
    return (
      <div className="space-y-3" aria-live="polite" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
              <div className="h-3 w-64 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-8 text-center text-sm text-slate-500">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tickets.map((ticket) => (
        <TicketCard
          key={ticket.id}
          ticket={ticket}
          onView={onView}
          onEdit={onEdit}
          className={animateEnter ? "card-enter" : ""}
        />
      ))}
    </div>
  );
}
