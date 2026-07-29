//================================================================
// D:\aruna\apps\web\app\(public)\rfq-center\[id]\pelaksanaan\page.tsx
//================================================================

export default function RFQPelaksanaan() {
  return (
    <div className="space-y-6">

      <div className="bg-white dark:bg-neutral-900 border rounded-2xl p-6">
        <h2 className="text-lg font-bold">Progress Pekerjaan</h2>
        <div className="mt-3 w-full bg-neutral-200 dark:bg-neutral-800 h-3 rounded-full">
          <div className="bg-emerald-500 h-3 rounded-full w-1/2"></div>
        </div>
      </div>

      <div className="bg-white dark:bg-neutral-900 border rounded-2xl p-6">
        <h2 className="font-bold">Upload Laporan</h2>
        <input type="file" />
      </div>

    </div>
  );
}
