"use client";

import { useRef, useState } from "react";
import type { Ticket } from "@/lib/types";
import { processBatch, processTicket } from "@/lib/api";
import Spinner from "./Spinner";

interface ProcessPanelProps {
  onProcessed: (tickets: Ticket[]) => void;
}

export default function ProcessPanel({ onProcessed }: ProcessPanelProps) {
  const [id, setId] = useState("");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [savingOne, setSavingOne] = useState(false);
  const [savingMany, setSavingMany] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const processing = savingOne || savingMany;

  function flashDone(msg: string) {
    setDoneMsg(msg);
    window.setTimeout(() => setDoneMsg(null), 3000);
  }

  async function handleIndividual(e: React.FormEvent) {
    e.preventDefault();
    if (!id.trim() || savingOne) return;
    setSavingOne(true);
    setError(null);
    try {
      const ticket = await processTicket(id.trim(), text);
      onProcessed([ticket]);
      setId("");
      setText("");
      flashDone(`Ticket ${ticket.sourceId} procesado (#${ticket.id}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setSavingOne(false);
    }
  }

  function pickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0] ?? null;
    setFile(picked);
    setError(null);
  }

  async function handleBatch(e: React.FormEvent) {
    e.preventDefault();
    if (!file || savingMany) return;
    setSavingMany(true);
    setError(null);
    try {
      const tickets = await processBatch(file);
      onProcessed(tickets);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      flashDone(`${tickets.length} ticket(s) del lote procesados.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setSavingMany(false);
    }
  }

  return (
    <section
      className={`grid gap-6 lg:grid-cols-3 ${processing ? "opacity-95" : ""}`}
      aria-busy={processing || undefined}
    >
      <form
        onSubmit={handleIndividual}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2"
      >
        <h2 className="text-lg font-semibold text-slate-900">Nuevo ticket</h2>
        <p className="mt-1 text-sm text-slate-500">
          Envía un ticket individual para clasificarlo con el API.
        </p>

        <div className="mt-5 grid gap-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              ID <span className="text-slate-400">(sourceId)</span>
            </span>
            <input
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder="TKT-001"
              required
              disabled={savingOne}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono placeholder:font-sans placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none disabled:bg-slate-50"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
              Mensaje <span className="text-slate-400">(text)</span>
            </span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              placeholder="Describe la solicitud del cliente…"
              disabled={savingOne}
              className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none disabled:bg-slate-50"
            />
            <span className="mt-1 block text-xs text-slate-400">
              Si va vacío o con espacios, el ticket queda en revisión sin
              pasar por el clasificador.
            </span>
          </label>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={savingOne}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400"
            >
              {savingOne ? (
                <>
                  <Spinner /> Procesando…
                </>
              ) : (
                "Procesar ticket"
              )}
            </button>
            {savingOne && (
              <span className="text-sm text-slate-500">
                Consultando al clasificador…
              </span>
            )}
          </div>
        </div>
      </form>

      <form
        onSubmit={handleBatch}
        className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="text-lg font-semibold text-slate-900">Lote por archivo</h2>
        <p className="mt-1 text-sm text-slate-500">
          Añade el archivo JSON o Excel con los tickets (columnas{" "}
          <code className="rounded bg-slate-100 px-1 font-mono text-xs">id</code> y{" "}
          <code className="rounded bg-slate-100 px-1 font-mono text-xs">text</code>
          ).
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,.xlsx,.xls,application/json"
          onChange={pickFile}
          disabled={savingMany}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={savingMany}
          className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-600 transition-colors hover:border-indigo-400 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {file ? "Cambiar archivo" : "Añadir archivo"}
        </button>

        <p
          className={`mt-3 truncate rounded-lg px-3 py-2 font-mono text-xs ${
            file
              ? "bg-indigo-50 text-indigo-700"
              : "bg-slate-50 text-slate-400"
          }`}
          title={file?.name}
        >
          {file ? file.name : "Ningún archivo seleccionado"}
        </p>

        <div className="mt-auto pt-5">
          <button
            type="submit"
            disabled={!file || savingMany}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {savingMany ? (
              <>
                <Spinner /> Procesando lote…
              </>
            ) : (
              "Procesar archivo"
            )}
          </button>
          {savingMany && (
            <p className="mt-2 text-center text-xs text-slate-500">
              Procesando los tickets del lote…
            </p>
          )}
        </div>
      </form>

      {error && (
        <p
          role="alert"
          className="lg:col-span-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}
      {doneMsg && !error && (
        <p
          role="status"
          className="lg:col-span-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          {doneMsg}
        </p>
      )}
    </section>
  );
}
