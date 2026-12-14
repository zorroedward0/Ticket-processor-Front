"use client";

import type { Ticket } from "@/lib/types";
import {
  CATEGORY_STYLES,
  PRIORITY_STYLES,
  REVIEW_STYLES,
} from "@/lib/constants";
import Modal from "./Modal";

interface ViewModalProps {
  ticket: Ticket | null;
  onClose: () => void;
}

export default function ViewModal({ ticket, onClose }: ViewModalProps) {
  if (!ticket) return null;

  const emptyText = ticket.text.trim() === "";

  return (
    <Modal
      title={
        <span>
          Ticket <span className="font-mono">{ticket.sourceId}</span>
        </span>
      }
      onClose={onClose}
      wide
    >
      <div className="flex flex-wrap gap-1.5">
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

      <h3 className="mt-5 text-sm font-semibold text-slate-900">
        Mensaje original
      </h3>
      <blockquote
        className={`mt-2 rounded-xl border px-4 py-3 text-sm whitespace-pre-wrap break-words ${
          emptyText
            ? "border-dashed border-slate-300 bg-slate-50 italic text-slate-400"
            : "border-slate-200 bg-slate-50 text-slate-700"
        }`}
      >
        {emptyText
          ? "El ticket fue enviado sin mensaje."
          : ticket.text}
      </blockquote>

      <h3 className="mt-5 text-sm font-semibold text-slate-900">Detalle</h3>
      <dl className="mt-2 grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-slate-500">ID original (sourceId)</dt>
          <dd className="font-mono text-slate-900">{ticket.sourceId}</dd>
        </div>
        <div>
          <dt className="text-slate-500">ID interno</dt>
          <dd className="text-slate-900">#{ticket.id}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Categoría</dt>
          <dd className="text-slate-900">{ticket.category}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Prioridad</dt>
          <dd className="text-slate-900">{ticket.priority}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Revisión</dt>
          <dd className="text-slate-900">
            {ticket.review ? "Pendiente (requiere humano)" : "Ya revisado"}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-slate-500">Razón</dt>
          <dd className="text-slate-900">{ticket.reason}</dd>
        </div>
      </dl>
    </Modal>
  );
}
