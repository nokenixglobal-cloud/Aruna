//========================================================
// D:\aruna\apps\web\app\(public)\rfq-center\[id]\page.tsx
//========================================================

export default function RFQOverview() {
  return (
    <div className="space-y-6">

      <div className="bg-white dark:bg-neutral-900 border dark:border-neutral-800 rounded-2xl p-6">
        <h2 className="text-lg font-bold">Ringkasan RFQ</h2>
        <p className="text-sm text-neutral-500 mt-2">
          Jasa Revisual Flexy 280 Gsm — Outlet Online Cell
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {["Penawaran Masuk", "Negosiasi", "Status Kontrak", "Progress"].map((x) => (
          <div key={x} className="bg-white dark:bg-neutral-900 border rounded-2xl p-5">
            <p className="text-sm text-neutral-500">{x}</p>
            <p className="text-xl font-bold mt-2">—</p>
          </div>
        ))}
      </div>

    </div>
  );
}
