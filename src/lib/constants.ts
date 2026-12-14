export const CATEGORIES = [
  { label: "Acceso", value: "ACCESO" },
  { label: "Facturación", value: "FACTURACION" },
  { label: "Falla técnica", value: "FALLA_TECNICA" },
  { label: "Otro", value: "OTRO" },
] as const;

export const PRIORITIES = [
  { label: "Alta", value: "ALTA" },
  { label: "Normal", value: "NORMAL" },
] as const;

export function categoryToRaw(label: string): string {
  return CATEGORIES.find((c) => c.label === label)?.value ?? "OTRO";
}

export function priorityToRaw(label: string): string {
  return PRIORITIES.find((p) => p.label === label)?.value ?? "NORMAL";
}

const badgeBase =
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium";

export const CATEGORY_STYLES: Record<string, string> = {
  Acceso: `${badgeBase} border-sky-200 bg-sky-50 text-sky-700`,
  "Facturación": `${badgeBase} border-amber-200 bg-amber-50 text-amber-700`,
  "Falla técnica": `${badgeBase} border-violet-200 bg-violet-50 text-violet-700`,
  Otro: `${badgeBase} border-slate-200 bg-slate-100 text-slate-600`,
};

export const PRIORITY_STYLES: Record<string, string> = {
  Alta: `${badgeBase} border-red-200 bg-red-50 text-red-700`,
  Normal: `${badgeBase} border-emerald-200 bg-emerald-50 text-emerald-700`,
};

export const REVIEW_STYLES = {
  true: `${badgeBase} border-amber-200 bg-amber-50 text-amber-700`,
  false: `${badgeBase} border-emerald-200 bg-emerald-50 text-emerald-700`,
} as const;

export const CATEGORY_BADGE_FALLBACK = `${badgeBase} border-slate-200 bg-slate-100 text-slate-600`;
