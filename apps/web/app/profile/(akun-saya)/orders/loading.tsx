//===================================================
//apps\web\app\profile\(akun-saya)\orders\loading.tsx
//===================================================
export default function OrdersLoading() {
  return (
    <div className="w-full space-y-5 pb-8" role="status" aria-label="Memuat pesanan">
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 shrink-0 animate-pulse rounded-2xl bg-[var(--brand-primary-soft)]" />
        <div className="space-y-2 pt-1">
          <div className="h-5 w-36 animate-pulse rounded-md bg-[var(--border-soft)]" />
          <div className="h-3 w-64 max-w-[70vw] animate-pulse rounded-md bg-[var(--border-soft)]" />
        </div>
      </div>

      <div className="space-y-4" aria-hidden="true">
        {[0, 1].map((item) => (
          <div key={item} className="animate-pulse rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-[var(--surface-soft)]" />
                <div className="space-y-2">
                  <div className="h-3 w-24 rounded bg-[var(--surface-soft)]" />
                  <div className="h-4 w-40 rounded bg-[var(--surface-soft)]" />
                </div>
              </div>
              <div className="h-12 w-28 rounded-2xl bg-[var(--surface-soft)]" />
            </div>
            <div className="mt-5 h-28 rounded-2xl bg-[var(--surface-soft)]" />
          </div>
        ))}
      </div>
      <span className="sr-only">Memuat daftar pesanan.</span>
    </div>
  );
}
