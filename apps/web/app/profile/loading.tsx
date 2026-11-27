//================================
//apps\web\app\profile\loading.tsx
//================================
export default function ProfileLoading() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--surface-soft)] text-[var(--fg)]" role="status" aria-label="Memuat halaman profil">
      <div className="mx-auto w-full max-w-[1536px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
        <div className="animate-pulse rounded-3xl border border-[var(--border-soft)] bg-[var(--card)] p-5 sm:p-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 shrink-0 rounded-2xl bg-[var(--surface-soft)]" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-5 w-40 rounded-md bg-[var(--surface-soft)]" />
              <div className="h-3 w-64 max-w-[70vw] rounded-md bg-[var(--surface-soft)]" />
            </div>
          </div>
        </div>

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-7 xl:grid-cols-[300px_minmax(0,1fr)]">
          <div className="hidden animate-pulse space-y-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] p-3 lg:block" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((item) => <div key={item} className="h-14 rounded-xl bg-[var(--surface-soft)]" />)}
          </div>
          <div className="animate-pulse space-y-4" aria-hidden="true">
            <div className="h-36 rounded-3xl border border-[var(--border-soft)] bg-[var(--card)]" />
            <div className="h-64 rounded-3xl border border-[var(--border-soft)] bg-[var(--card)]" />
          </div>
        </div>
        <span className="sr-only">Memuat akun dan halaman profil.</span>
      </div>
    </div>
  );
}
