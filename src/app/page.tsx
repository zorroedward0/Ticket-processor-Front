"use client";

import { useCallback, useEffect, useState } from "react";
import type { Ticket } from "@/lib/types";
import {
  checkHealth,
  getAllTickets,
  getTicketsByReview,
  searchTickets,
} from "@/lib/api";
import ProcessPanel from "@/components/ProcessPanel";
import TicketList from "@/components/TicketList";
import QueryBar, { type QueryKind } from "@/components/QueryBar";
import ViewModal from "@/components/ViewModal";
import EditModal from "@/components/EditModal";

export default function Home() {
  const [recent, setRecent] = useState<Ticket[]>([]);
  const [results, setResults] = useState<Ticket[]>([]);
  const [resultsLoading, setResultsLoading] = useState(false);
  const [resultsError, setResultsError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<QueryKind>("all");
  const [hasQueried, setHasQueried] = useState(false);

  const [health, setHealth] = useState<boolean | null>(null);

  const [viewing, setViewing] = useState<Ticket | null>(null);
  const [editing, setEditing] = useState<Ticket | null>(null);

  const [toast, setToast] = useState<string | null>(null);

  const flashToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    checkHealth().then(setHealth);
    runQuery("all");
  }, []);

  async function runQuery(kind: QueryKind, value?: string) {
    setResultsLoading(true);
    setResultsError(null);
    try {
      let data: Ticket[];
      if (kind === "search" && value !== undefined) {
        data = await searchTickets(value);
      } else if (kind === "review") {
        data = await getTicketsByReview(true);
      } else if (kind === "processed") {
        data = await getTicketsByReview(false);
      } else {
        data = await getAllTickets();
      }
      setResults(data);
      setHasQueried(true);
      if (kind !== "search") setActiveFilter(kind);
    } catch (err) {
      setResults([]);
      setResultsError(
        err instanceof Error ? err.message : "Error al consultar tickets",
      );
    } finally {
      setResultsLoading(false);
    }
  }

  function handleProcessed(tickets: Ticket[]) {
    setRecent((prev) => [...tickets, ...prev]);
    if (hasQueried && !resultsLoading) {
      runQuery(activeFilter);
    }
  }

  function handleUpdated(updated: Ticket) {
    setRecent((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    setResults((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    flashToast(
      `Ticket ${updated.sourceId} (#${updated.id}) actualizado — ${
        updated.review ? "sigue en revisión" : "marcado como procesado"
      }`,
    );
  }

  const healthBadge =
    health === null ? (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-500">
        <span className="h-2 w-2 animate-pulse rounded-full bg-slate-400" />
        Verificando backend…
      </span>
    ) : health ? (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        Backend en línea
      </span>
    ) : (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
        <span className="h-2 w-2 rounded-full bg-red-500" />
        Backend sin conexión
      </span>
    );

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
      <header className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Ticket Processor
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Panel de clasificación de tickets de soporte — consumo del API{" "}
            <code className="rounded bg-slate-100 px-1 font-mono text-xs">
              /api/tickets
            </code>
          </p>
        </div>
        {healthBadge}
      </header>

      <ProcessPanel onProcessed={handleProcessed} />

      <section className="mt-10" aria-label="Recién procesados">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Recién procesados
          </h2>
          {recent.length > 0 && (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
              {recent.length} en esta sesión
            </span>
          )}
        </div>
        <TicketList
          tickets={recent}
          emptyMessage="Aún no hay tickets procesados en esta sesión. Procesa uno individual o sube un archivo JSON/Excel para empezar."
          onView={setViewing}
          onEdit={setEditing}
          animateEnter
        />
      </section>

      <section className="mt-10" aria-label="Consulta de tickets">
        <QueryBar onQuery={runQuery} loading={resultsLoading} active={activeFilter} />

        <div className="mt-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-700">
              Resultados
              {hasQueried && !resultsLoading && (
                <span className="ml-2 font-normal text-slate-400">
                  {results.length} ticket(s)
                </span>
              )}
            </h3>
            <button
              type="button"
              onClick={() => runQuery(activeFilter)}
              disabled={resultsLoading}
              title="Volver a consultar"
              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-60"
            >
              Actualizar
            </button>
          </div>

          {resultsError ? (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {resultsError}
            </p>
          ) : (
            <TicketList
              tickets={results}
              loading={resultsLoading}
              emptyMessage={
                hasQueried
                  ? "Sin resultados para esta consulta."
                  : "Consulta los tickets con los filtros o la búsqueda."
              }
              onView={setViewing}
              onEdit={setEditing}
            />
          )}
        </div>
      </section>

      <footer className="mt-12 border-t border-slate-200 pt-4 text-center text-xs text-slate-400">
        Frontend consumidor del backend{" "}
        <a
          href="https://github.com/zorroedward0/Ticket-processor.git"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-slate-500 hover:text-indigo-600"
        >
          Ticket-processor
        </a>
      </footer>

      <ViewModal ticket={viewing} onClose={() => setViewing(null)} />
      {editing && (
        <EditModal
          key={editing.id}
          ticket={editing}
          onClose={() => setEditing(null)}
          onSaved={handleUpdated}
        />
      )}

      {toast && (
        <div
          role="status"
          className="card-enter fixed right-4 bottom-4 z-50 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-medium text-emerald-700 shadow-lg"
        >
          {toast}
        </div>
      )}
    </main>
  );
}
