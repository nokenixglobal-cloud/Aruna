//================================================================
// D:\aruna\apps\web\app\(public)\rfq-center\[id]\penawaran\page.tsx
//================================================================

export default function RFQPenawaran() {
  return (
    <div className="bg-white dark:bg-neutral-900 border rounded-2xl p-6 space-y-4">
      <h2 className="text-lg font-bold">Penawaran Supplier</h2>

      <div className="border rounded-xl p-4 flex justify-between items-center">
        <div>
          <p className="font-semibold">PT Visual Media Papua</p>
          <p className="text-xs text-neutral-500">Estimasi 6 Hari</p>
        </div>
        <div className="text-right">
          <p className="font-bold text-emerald-600">Rp 8.500.000</p>
          <button className="mt-1 px-3 py-1 text-xs bg-emerald-600 text-white rounded-lg">
            Pilih
          </button>
        </div>
      </div>
    </div>
  );
}
