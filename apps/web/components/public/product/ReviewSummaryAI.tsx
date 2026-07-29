//========================================================
// D:\aruna\apps\web\components\public\product\ReviewSummaryAI.tsx
//========================================================

"use client";

type Props = {
  rating?: number;
  totalReviews?: number;
};

export default function ReviewSummaryAI({
  rating = 4.9,
  totalReviews = 284,
}: Props) {
  const positives = [
    "Kualitas produk sangat baik",
    "Pengiriman cepat & aman",
    "Sesuai deskripsi",
    "Seller responsif",
  ];

  const concerns = [
    "Stok cepat habis saat promo",
    "Warna tertentu terbatas",
  ];

  return (
    <div className="rounded-3xl border bg-white shadow-sm p-6 space-y-5">
      <div>
        <h3 className="text-lg font-bold">
          Ringkasan Review AI
        </h3>
        <p className="text-sm text-gray-500 mt-1">
          Dirangkum otomatis dari ulasan pembeli
        </p>
      </div>

      <div className="rounded-2xl bg-emerald-50 p-5 text-center">
        <p className="text-sm text-emerald-700">
          Rating Keseluruhan
        </p>
        <p className="text-4xl font-bold text-emerald-600 mt-1">
          {rating}
        </p>
        <p className="text-sm mt-2">
          dari {totalReviews.toLocaleString("id-ID")} ulasan
        </p>
      </div>

      <div className="space-y-3">
        <div>
          <p className="font-semibold text-sm mb-2">
            👍 Hal yang Disukai Pembeli
          </p>

          <div className="space-y-2">
            {positives.map((item, i) => (
              <div
                key={i}
                className="rounded-2xl border p-3 text-sm"
              >
                {item}
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="font-semibold text-sm mb-2">
            ⚠ Perlu Diperhatikan
          </p>

          <div className="space-y-2">
            {concerns.map((item, i) => (
              <div
                key={i}
                className="rounded-2xl bg-gray-50 border p-3 text-sm text-gray-600"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-gray-50 border p-4 text-sm text-gray-600">
        AI menganalisa pola komentar untuk
        membantu Anda membeli lebih yakin.
      </div>
    </div>
  );
}