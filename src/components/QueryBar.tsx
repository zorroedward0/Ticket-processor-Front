"use client";

import { useState } from "react";
import Spinner from "./Spinner";

export type QueryKind = "all" | "review" | "processed" | "search";

interface QueryBarProps {
  onQuery: (kind: QueryKind, value?: string) => void;
  loading: boolean;
  active: QueryKind;
}

export default function QueryBar({ onQuery, loading, active }: QueryBarProps) {
  const [query, setQuery] = useState("");

  const filterButton = (
    kind: QueryKind,
    label: string,
    endpoint: string,
  ) => {
    const isActive = loading ? false : active === kind && kind !== "search";
    return (
      <button
        type="button"
        disabled={loading}
        onClick={() => onQuery(kind)}
        title={endpoint}
        className={`cursor-pointer rounded-lg border px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
          isActive
            ? "border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700"
            : "border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50"
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Consultar tickets
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Búsqueda por texto, id original o razón + filtro por revisión.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {filterButton("all", "Todos", "GET /api/tickets")}
          {filterButton("review", "En revisión", "GET /api/tickets/review/true")}
          {filterButton(
            "processed",
            "Procesados",
            "GET /api/tickets/review/false",
          )}
        </div>
      </div>

      <form
        className="mt-4 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (query.trim()) onQuery("search", query.trim());
        }}
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por texto, id original o razón…"
          disabled={loading}
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none disabled:bg-slate-50"
        />
        <button
          type="submit"
          disabled={!query.trim() || loading}
          title="GET /api/tickets/search/:query"
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {loading ? <Spinner /> : null}
          Buscar
        </button>
      </form>
    </section>
  );
}
