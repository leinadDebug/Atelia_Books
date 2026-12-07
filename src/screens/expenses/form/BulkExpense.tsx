import { useId } from "react";
import { Icon } from "../../../components/Icon";
import { formatMoney } from "../../../lib/motion";
import { BULK_DEFAULTS, BULK_DUPES, BULK_RULES, type BulkRow, type ExpenseForm } from "../../../data/expenses";
import type { Errors } from "./SingleExpense";
import { F, Pill, Select, SectionHead, btnSoft, section } from "./ui";

interface Props {
  f: ExpenseForm;
  set: <K extends keyof ExpenseForm>(k: K, v: ExpenseForm[K]) => void;
  errors: Errors;
  files: string[];
  onFiles: (names: string[]) => void;
  rows: BulkRow[];
  picked: Set<string>;
  onToggle: (id: string) => void;
  onToggleAll: (on: boolean) => void;
  onSample: () => void;
}

export function BulkSections({ f, set, errors, files, onFiles, rows, picked, onToggle, onToggleAll, onSample }: Props) {
  const inputId = useId();
  const allOn = rows.length > 0 && rows.every((r) => picked.has(r.id));
  const total = rows.filter((r) => picked.has(r.id)).reduce((s, r) => s + r.amount, 0);
  return (
    <>
      <section className={section}>
        <SectionHead
          icon="folder_zip"
          title="Batch expense & statement ingestion"
          aside={
            <button type="button" onClick={onSample} className="t-cap text-focus-ring hover:underline inline-flex items-center gap-1 font-medium min-h-8">
              <Icon name="download" className="text-[15px]" />
              Sample CSV template
            </button>
          }
        />
        <label
          htmlFor={inputId}
          className="rounded-xl border-2 border-dashed border-border-hairline hover:border-focus-ring/60 transition-colors bg-surface-container-low/40 p-6 sm:p-8 text-center flex flex-col items-center gap-2 cursor-pointer"
        >
          <span className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-text-subtle">
            <Icon name="cloud_upload" className="text-[24px]" />
          </span>
          <span className="t-label text-text-primary">Drop CSV, OFX, QIF or ZIP receipts here</span>
          <span className="t-cap text-text-muted max-w-md">
            Corporate card statements, receipt archives up to 50MB and tabular ledger imports.
          </span>
          <span className={`${btnSoft} mt-2 bg-white border border-border-hairline`}>Browse local files</span>
        </label>
        <input
          id={inputId}
          type="file"
          multiple
          className="sr-only"
          onChange={(e) => {
            const names = Array.from(e.target.files ?? []).map((x) => x.name);
            e.target.value = "";
            if (names.length) onFiles(names);
          }}
        />
        {files.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {files.map((n) => (
              <li key={n} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-low t-cap">
                <Icon name="description" className="text-[14px] text-text-muted" />
                <span className="truncate max-w-[200px]">{n}</span>
              </li>
            ))}
          </ul>
        )}
        {errors.bulk && (
          <p role="alert" className="mt-2 t-meta text-error">
            {errors.bulk}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">
          <F label="Default payment account">
            <Select value={f.defaultAccount} onChange={(v) => set("defaultAccount", v)} options={BULK_DEFAULTS} />
          </F>
          <F label="Auto-categorization rules">
            <Select value={f.rules} onChange={(v) => set("rules", v)} options={BULK_RULES} />
          </F>
          <F label="Duplicate detection">
            <Select value={f.dupes} onChange={(v) => set("dupes", v)} options={BULK_DUPES} />
          </F>
        </div>
      </section>

      <section className="p-4 sm:p-6 lg:p-8">
        <SectionHead
          icon="table_chart"
          title={`Pending batch queue (${rows.length})`}
          aside={<Pill>Batch total {formatMoney(total)}</Pill>}
        />
        <div className="hidden sm:block overflow-x-auto rounded-lg border border-border-hairline">
          <table className="w-full min-w-[640px] text-left t-cap">
            <thead className="bg-surface-container-low text-text-subtle uppercase tracking-wider t-meta">
              <tr>
                <th className="py-2.5 pl-4 pr-2 w-10">
                  <input type="checkbox" aria-label="Select all" checked={allOn} onChange={(e) => onToggleAll(e.target.checked)} className="w-4 h-4 accent-[#0A0A0B]" />
                </th>
                <th className="py-2.5 px-3 font-medium">Date</th>
                <th className="py-2.5 px-3 font-medium">Vendor</th>
                <th className="py-2.5 px-3 font-medium">Suggested category</th>
                <th className="py-2.5 px-3 font-medium">Tax code</th>
                <th className="py-2.5 px-3 font-medium text-right">Amount</th>
                <th className="py-2.5 px-3 font-medium text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-hairline text-text-primary">
              {rows.map((r) => (
                <tr key={r.id} className={picked.has(r.id) ? "" : "opacity-50"}>
                  <td className="py-3 pl-4 pr-2">
                    <input type="checkbox" aria-label={`Include ${r.vendor}`} checked={picked.has(r.id)} onChange={() => onToggle(r.id)} className="w-4 h-4 accent-[#0A0A0B]" />
                  </td>
                  <td className="py-3 px-3">{r.date}</td>
                  <td className="py-3 px-3 font-medium">{r.vendor}</td>
                  <td className="py-3 px-3 text-text-muted">{r.category}</td>
                  <td className="py-3 px-3 text-text-muted">{r.tax}</td>
                  <td className="py-3 px-3 text-right font-semibold tabular-nums">{formatMoney(r.amount)}</td>
                  <td className="py-3 px-3 text-center"><Pill tone="ok">Matched</Pill></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="sm:hidden flex flex-col gap-2">
          {rows.map((r) => (
            <li key={r.id} className={`p-3 rounded-lg bg-surface-container-low flex items-start gap-3 ${picked.has(r.id) ? "" : "opacity-50"}`}>
              <input type="checkbox" aria-label={`Include ${r.vendor}`} checked={picked.has(r.id)} onChange={() => onToggle(r.id)} className="mt-1 w-5 h-5 accent-[#0A0A0B] shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-2">
                  <b className="t-label truncate">{r.vendor}</b>
                  <b className="t-label tabular-nums shrink-0">{formatMoney(r.amount)}</b>
                </div>
                <p className="t-cap text-text-muted">{r.date} · {r.category}</p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <span className="t-meta text-text-subtle">{r.tax}</span>
                  <Pill tone="ok">Matched</Pill>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
