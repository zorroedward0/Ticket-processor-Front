"use client";

import { useState } from "react";
import type { Ticket, UpdateTicketPayload } from "@/lib/types";
import {
  CATEGORIES,
  PRIORITIES,
  categoryToRaw,
  priorityToRaw,
} from "@/lib/constants";
import { updateTicket } from "@/lib/api";
import Modal from "./Modal";
import Spinner from "./Spinner";

interface EditModalProps {
  ticket: Ticket;
  onClose: () => void;
  onSaved: (ticket: Ticket) => void;
}

export default function EditModal({ ticket, onClose, onSaved }: EditModalProps) {
  const [category, setCategory] = useState(() => categoryToRaw(ticket.category));
  const [priority, setPriority] = useState(() => priorityToRaw(ticket.priority));
  const [review, setReview] = useState(ticket.review);
  const [reason, setReason] = useState(ticket.reason);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    if (!reason.trim()) {
      setError("La razón no puede estar vacía.");
      return;
    }
    setSaving(true);
    setError(null);
    const payload: UpdateTicketPayload = {
      category: category as UpdateTicketPayload["category"],
      priority: priority as UpdateTicketPayload["priority"],
      review,
      reason: reason.trim(),
    };
    try {
      const updated = await updateTicket(ticket.id, payload);
      onSaved(updated);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setSaving(false);
    }
  }

  const selectClass =
    "mt-1 w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none";

  return (
    <Modal
      title={
        <span>
          Editar <span className="font-mono">{ticket.sourceId}</span>
        </span>
      }
      onClose={onClose}
      wide
    >
      <p className="text-sm text-slate-500">
        Corrección humana del ticket en revisión{" "}
        <span className="font-mono text-slate-700">#{ticket.id}</span>.
      </p>

      <h3 className="mt-4 text-xs font-semibold tracking-wide text-slate-500 uppercase">
        Mensaje original
      </h3>
      <blockquote
        className="mt-1.5 max-h-28 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm whitespace-pre-wrap break-words text-slate-600"
      >
        {ticket.text.trim() === ""
          ? "El ticket fue enviado sin mensaje."
          : ticket.text}
      </blockquote>

      <form onSubmit={handleSave} className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Categoría</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            disabled={saving}
            className={selectClass}
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-700">Prioridad</span>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            disabled={saving}
            className={selectClass}
          >
            {PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block sm:col-span-2">
          <span className="text-sm font-medium text-slate-700">Razón</span>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            disabled={saving}
            className="mt-1 w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none disabled:bg-slate-50"
          />
        </label>

        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:col-span-2">
          <input
            type="checkbox"
            checked={!review}
            onChange={(e) => setReview(!e.target.checked)}
            disabled={saving}
            className="mt-0.5 h-4 w-4 cursor-pointer accent-indigo-600"
          />
          <span className="text-sm">
            <span className="font-medium text-slate-800">
              Marcar como revisado
            </span>
            <span className="mt-0.5 block text-xs text-slate-500">
              Desactiva la bandera de revisión (review=false). El ticket deja
              de ser editable y queda procesado automáticamente.
            </span>
          </span>
        </label>

        {error && (
          <p
            role="alert"
            className="sm:col-span-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 sm:col-span-2">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400"
          >
            {saving ? (
              <>
                <Spinner /> Guardando…
              </>
            ) : (
              "Guardar cambios"
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
