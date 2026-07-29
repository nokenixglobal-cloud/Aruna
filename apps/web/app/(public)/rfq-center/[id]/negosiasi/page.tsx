//================================================================
// D:\aruna\apps\web\app\(public)\rfq-center\[id]\negosiasi\page.tsx
//================================================================

export default function RFQNegosiasi() {
  return (
    <div className="bg-white dark:bg-neutral-900 border rounded-2xl p-6 space-y-4">
      <h2 className="text-lg font-bold">Negosiasi Harga</h2>
      <textarea
        placeholder="Tulis pesan negosiasi..."
        className="w-full border rounded-xl px-4 py-2 bg-transparent"
        rows={4}
      />
      <button className="bg-indigo-600 text-white px-4 py-2 rounded-xl">
        Kirim Pesan
      </button>
    </div>
  );
}
