//==================================================================
// D:\aruna\apps\web\components\public\product\ProductReviewCard.tsx
//==================================================================

type Review = {
  name?: string;
  rating?: number;
  comment?: string;
  date?: string;
};

type Props = {
  review?: Review;
};

export default function ProductReviewCard({ review }: Props) {
  const data = review || {
    name: "Pelanggan Terverifikasi",
    rating: 5,
    comment: "Produk sangat bagus, kualitas premium, packing rapi, dan pengiriman cepat. Sangat direkomendasikan.",
    date: "April 2026",
  };

  const stars = "⭐".repeat(Number(data.rating || 5));

  return (
    <div className="rounded-3xl border bg-white shadow-sm p-6 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h4 className="font-bold text-base">{data.name}</h4>
          <p className="text-xs text-gray-500 mt-1">Pembelian terverifikasi</p>
        </div>
        <div className="text-xs text-gray-500">{data.date}</div>
      </div>

      <div className="text-sm">{stars}</div>

      <p className="text-sm text-gray-700 leading-7">{data.comment}</p>

      <div className="pt-3 border-t flex items-center justify-between text-xs text-gray-500">
        <span>Membantu calon pembeli</span>
        <button className="font-semibold hover:text-emerald-600 transition">Bermanfaat</button>
      </div>
    </div>
  );
}
