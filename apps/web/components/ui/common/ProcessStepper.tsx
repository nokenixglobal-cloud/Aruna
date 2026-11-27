//================================================
//apps\web\components\ui\common\ProcessStepper.tsx
//================================================

"use client";

// apps/web/components/ui/navigation/ProcessStepper.tsx
import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { Check, ChevronDown, CircleAlert, Clock3, X } from "lucide-react";
import clsx from "clsx";

export type ProcessStepStatus = "completed" | "current" | "pending" | "blocked" | "cancelled";

export interface ProcessStep {
  /** Must be unique and stable within this process. */
  id: string;
  label: string;
  status: ProcessStepStatus;
  description?: string;
  /** Preformatted text avoids server/client locale differences. */
  date?: string;
  icon?: ReactNode;
  detail?: ReactNode;
  /** For example: "Diterima sebagian · 8 dari 12 unit". */
  note?: string;
  disabled?: boolean;
}

export interface ProcessStepperProps {
  steps: ProcessStep[];
  title?: string;
  description?: string;
  /** Flat mode removes the card shell while keeping the same step layout. */
  variant?: "card" | "flat";
  /** Compact mode renders a low-profile horizontal progress header. */
  compact?: boolean;
  /** Auto responds to the card's width, including inside narrow drawers. */
  orientation?: "auto" | "horizontal" | "vertical";
  className?: string;
  showProgress?: boolean;
  /** Notification only; selecting a step never changes its business status. */
  onStepClick?: (step: ProcessStep, index: number) => void;
}

const labels: Record<ProcessStepStatus, string> = {
  completed: "Selesai",
  current: "Dalam proses",
  pending: "Belum dimulai",
  blocked: "Terkendala",
  cancelled: "Dibatalkan",
};

const colors: Record<ProcessStepStatus, string> = {
  completed: "var(--success)",
  current: "var(--brand-primary)",
  pending: "var(--text-soft)",
  blocked: "var(--warning)",
  cancelled: "var(--danger)",
};

export default function ProcessStepper({
  steps,
  title = "Proses Pembelian",
  description,
  variant = "card",
  compact = false,
  orientation = "auto",
  className,
  showProgress = true,
  onStepClick,
}: ProcessStepperProps) {
  const uid = useId();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const completed = steps.filter((step) => step.status === "completed").length;
  const progress = steps.length ? Math.round((completed / steps.length) * 100) : 0;
  const currentIndex = steps.findIndex((step) => step.status === "current");
  const issue = steps.find((step) => step.status === "blocked" || step.status === "cancelled");
  const allDone = steps.length > 0 && completed === steps.length;
  const summary = issue
    ? `${issue.label} · ${labels[issue.status]}`
    : allDone
      ? "Seluruh tahapan selesai"
      : currentIndex >= 0
        ? `Tahap ${currentIndex + 1} dari ${steps.length} · ${steps[currentIndex].label}`
        : "Menunggu proses berikutnya";
  const expandedIndex = steps.findIndex((step) => step.id === expandedId && !step.disabled);
  const expanded = steps[expandedIndex];
  const horizontal = orientation === "horizontal";

  if (compact) {
    return (
      <section
        aria-labelledby={`${uid}-compact-title`}
        className={clsx("w-full min-w-0", className)}
      >
        <h2 id={`${uid}-compact-title`} className="sr-only">
          {title || "Tahapan proses"}
        </h2>
        <ol
          aria-label="Tahapan proses"
          className="m-0 flex w-full list-none items-start p-0"
        >
          {steps.map((step, index) => {
            const complete = step.status === "completed";
            const current = step.status === "current";
            const lineComplete = index > 0 && steps[index - 1]?.status === "completed";

            return (
              <li
                key={step.id}
                className="flex min-w-0 flex-1 flex-col items-center"
                aria-current={current ? "step" : undefined}
                title={step.label}
              >
                <div className="flex w-full items-center">
                  <span
                    aria-hidden="true"
                    className={clsx(
                      "h-px flex-1",
                      index === 0 && "invisible",
                      lineComplete ? "bg-[var(--primary)]" : "bg-[var(--border-soft)]",
                    )}
                  />
                  <span
                    className={clsx(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold transition-colors",
                      complete && "border-[var(--primary)] bg-[var(--primary)] text-white",
                      current && "border-[var(--primary)] bg-[var(--brand-primary-soft)] text-[var(--primary)]",
                      !complete && !current && "border-[var(--border-soft)] bg-[var(--surface)] text-[var(--text-muted)]",
                    )}
                  >
                    {complete ? <Check size={14} strokeWidth={2.5} /> : index + 1}
                  </span>
                  <span
                    aria-hidden="true"
                    className={clsx(
                      "h-px flex-1",
                      index === steps.length - 1 && "invisible",
                      complete ? "bg-[var(--primary)]" : "bg-[var(--border-soft)]",
                    )}
                  />
                </div>
                <span
                  className={clsx(
                    "mt-2 hidden max-w-full break-words text-center text-[10px] font-semibold leading-4 sm:block",
                    current ? "text-[var(--primary)]" : complete ? "text-[var(--text-soft)]" : "text-[var(--text-muted)]",
                  )}
                >
                  {step.label}
                </span>
              </li>
            );
          })}
        </ol>
        {steps[currentIndex] && (
          <p className="mt-2 text-center text-[11px] font-semibold text-[var(--primary)] sm:hidden" aria-live="polite">
            {steps[currentIndex].label}
          </p>
        )}
      </section>
    );
  }

  return (
    <section
      aria-labelledby={`${uid}-title`}
      className={clsx("process-stepper w-full min-w-0", className)}
      data-orientation={orientation}
      style={{ containerType: "inline-size" }}
    >
      <div className={clsx(
        "relative isolate overflow-hidden text-[var(--fg)]",
        variant === "card" && "rounded-[24px] border border-[var(--border-soft)] bg-[var(--card)] shadow-[0_12px_40px_rgba(15,23,42,0.06)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.18)]",
      )}>
        {variant === "card" && <>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-px" style={{ background: "linear-gradient(90deg, transparent, var(--brand-primary), transparent)" }} />
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[var(--brand-primary-soft)] blur-3xl" />
        </>}

        <header className={clsx(
          "relative space-y-4",
          variant === "card"
            ? "border-b border-[var(--border-soft)] p-5 sm:p-6"
            : "pb-5",
        )}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--text-soft)]">Alur proses</p>
              <h2 id={`${uid}-title`} className="break-words text-base font-semibold tracking-tight sm:text-lg">{title}</h2>
              <p className="mt-1.5 break-words text-sm text-[var(--text-soft)]" aria-live="polite">{steps.length ? summary : "Belum ada tahapan"}</p>
              {description && <p className="mt-2 break-words text-xs leading-5 text-[var(--text-soft)]">{description}</p>}
            </div>
            {showProgress && steps.length > 0 && (
              <span className="shrink-0 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-2 text-sm font-semibold tabular-nums">
                {completed}<span className="font-normal text-[var(--text-soft)]"> / {steps.length} selesai</span>
              </span>
            )}
          </div>
          {showProgress && steps.length > 0 && (
            <div role="progressbar" aria-label="Tahapan selesai" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={completed} aria-valuetext={`${completed} dari ${steps.length} tahapan selesai`} className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-soft)]">
              <div className="h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${progress}%`, background: "linear-gradient(90deg, var(--brand-primary), var(--accent))" }} />
            </div>
          )}
        </header>

        <div className={clsx(
          "relative",
          variant === "card" ? "p-5 sm:p-6" : "p-0",
          horizontal && "overflow-x-auto",
        )}>
          <ol aria-label="Tahapan proses" className={clsx("ps-list m-0 list-none p-0", horizontal && "ps-horizontal")}>
            {steps.map((step, index) => {
              const selected = expanded?.id === step.id;
              const hasDetail = Boolean(step.detail || step.description || step.note || step.date);
              const interactive = hasDetail || Boolean(onStepClick);
              const content = (
                <>
                  <span aria-hidden="true" className="ps-node relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border bg-[var(--card)] text-sm font-semibold" style={{ color: colors[step.status], borderColor: step.status === "pending" ? "var(--border-soft)" : colors[step.status], boxShadow: step.status === "current" ? "0 0 0 5px var(--brand-primary-soft)" : undefined }}>
                    {step.status === "completed" ? <Check size={19} strokeWidth={2.5} /> : step.status === "blocked" ? <CircleAlert size={19} /> : step.status === "cancelled" ? <X size={19} /> : step.icon || (step.status === "current" ? <Clock3 size={19} /> : String(index + 1).padStart(2, "0"))}
                  </span>
                  <span className="ps-copy block min-w-0 flex-1">
                    <span className="flex items-start gap-2">
                      <span className="break-words text-sm font-semibold leading-5">{step.label}</span>
                      {hasDetail && <ChevronDown aria-hidden="true" size={14} className={clsx("mt-1 shrink-0 text-[var(--text-soft)] transition-transform motion-reduce:transition-none", selected && "rotate-180")} />}
                    </span>
                    <span className="mt-1 block text-xs" style={{ color: colors[step.status] }}>{labels[step.status]}</span>
                    {step.date && <span className="mt-1.5 block break-words text-[11px] leading-4 text-[var(--text-soft)]">{step.date}</span>}
                    {step.note && <span className="mt-2 block break-words text-xs leading-5 text-[var(--text-soft)]">{step.note}</span>}
                  </span>
                </>
              );
              return (
                <li key={step.id} className="ps-item relative min-w-0" aria-current={step.status === "current" ? "step" : undefined} style={{ "--ps-line": step.status === "completed" ? "var(--success)" : "var(--border-soft)" } as CSSProperties}>
                  {interactive ? (
                    <button id={`${uid}-step-${index}`} type="button" disabled={step.disabled} aria-expanded={hasDetail ? selected : undefined} aria-controls={hasDetail && selected ? `${uid}-detail` : undefined} onClick={() => { if (hasDetail) setExpandedId(selected ? null : step.id); onStepClick?.(step, index); }} className={clsx("ps-trigger flex w-full min-w-0 items-start gap-4 rounded-2xl p-2 text-left transition-colors hover:bg-[var(--surface-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)] disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none", selected && "bg-[var(--surface-soft)]")}>
                      {content}
                    </button>
                  ) : <div className="ps-trigger flex min-w-0 items-start gap-4 rounded-2xl p-2">{content}</div>}
                </li>
              );
            })}
          </ol>
          {steps.length === 0 && <p className="py-4 text-center text-sm text-[var(--text-soft)]">Tahapan akan muncul setelah proses dibuat.</p>}
        </div>

        {expanded && (
          <section id={`${uid}-detail`} aria-labelledby={`${uid}-detail-title`} className={clsx(
            "relative rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4 sm:p-5",
            variant === "card" ? "mx-5 mb-5 sm:mx-6 sm:mb-6" : "mt-4",
          )}>
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-soft)]">Detail tahap {expandedIndex + 1}</p>
                <h3 id={`${uid}-detail-title`} className="mt-1 break-words text-sm font-semibold">{expanded.label}</h3>
              </div>
              <button type="button" aria-label="Tutup detail tahapan" onClick={() => { setExpandedId(null); document.getElementById(`${uid}-step-${expandedIndex}`)?.focus(); }} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--card)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"><X size={15} /></button>
            </div>
            {expanded.description && <p className="mb-3 break-words text-sm leading-6 text-[var(--text-soft)]">{expanded.description}</p>}
            {expanded.date && <p className="mb-2 text-xs text-[var(--text-soft)]">{expanded.date}</p>}
            {expanded.note && <p className="mb-3 text-xs leading-5 text-[var(--text-soft)]">{expanded.note}</p>}
            {expanded.detail && <div className="min-w-0 break-words text-sm leading-6">{expanded.detail}</div>}
          </section>
        )}
      </div>

      <style jsx>{`
        .ps-item:not(:last-child) { padding-bottom: 20px; }
        .ps-item:not(:last-child)::before { content: ""; position: absolute; left: 29px; top: 54px; bottom: 0; width: 2px; background: var(--ps-line); border-radius: 999px; }
        .ps-horizontal { display: flex; min-width: max-content; }
        .ps-horizontal .ps-item { flex: 1 0 148px; width: 148px; padding-bottom: 0; }
        .ps-horizontal .ps-trigger { flex-direction: column; align-items: center; gap: 12px; height: 100%; }
        .ps-horizontal .ps-copy { width: 100%; text-align: center; }
        .ps-horizontal .ps-copy > span:first-child { align-items: center; justify-content: center; }
        .ps-horizontal .ps-copy > span:first-child > span:first-child { text-align: center; }
        .ps-horizontal .ps-copy > span:not(:first-child) { text-align: center; }
        .ps-horizontal .ps-item:not(:last-child)::before { left: calc(50% + 22px); right: calc(22px - 50%); top: 29px; bottom: auto; width: auto; height: 2px; }
        @container (min-width: 800px) {
          [data-orientation="auto"] .ps-list { display: flex; }
          [data-orientation="auto"] .ps-item { flex: 1 1 0; padding-bottom: 0; }
          [data-orientation="auto"] .ps-trigger { flex-direction: column; align-items: center; gap: 12px; height: 100%; }
          [data-orientation="auto"] .ps-copy { width: 100%; text-align: center; }
          [data-orientation="auto"] .ps-copy > span:first-child { align-items: center; justify-content: center; }
          [data-orientation="auto"] .ps-copy > span:first-child > span:first-child { text-align: center; }
          [data-orientation="auto"] .ps-copy > span:not(:first-child) { text-align: center; }
          [data-orientation="auto"] .ps-item:not(:last-child)::before { left: calc(50% + 22px); right: calc(22px - 50%); top: 29px; bottom: auto; width: auto; height: 2px; }
        }
      `}</style>
    </section>
  );
}

