//========================================================
// D:\aruna\apps\web\components\public\product\TrustScoreCard.tsx
//========================================================

"use client";

type Props = {
  score?: number;
  responseRate?: number;
  onTimeShip?: number;
  repeatBuyer?: number;
};

export default function TrustScoreCard({
  score = 96,
  responseRate = 98,
  onTimeShip = 97,
  repeatBuyer = 84,
}: Props) {
  const level =
    score >= 95
      ? "Elite Seller"
      : score >= 85
      ? "Trusted Seller"
      : "Verified Seller";

  return (
    <div className="rounded-3xl border bg-white shadow-sm p-6 space-y-5">
      <div>
        <h3 className="text-lg font-bold">
          Seller Trust Score
        </h3>
        <p className="text-sm text-gray-500 mt-1">
          Reputasi berdasarkan performa toko
        </p>
      </div>

      <div className="rounded-2xl bg-emerald-50 p-5 text-center">
        <p className="text-sm text-emerald-700">
          Tingkat Kepercayaan
        </p>
        <p className="text-4xl font-bold text-emerald-600 mt-1">
          {score}%
        </p>
        <p className="text-sm font-semibold mt-2">
          {level}
        </p>
      </div>

      <div className="space-y-3">
        <MetricRow
          label="Respon Chat"
          value={responseRate}
        />
        <MetricRow
          label="Kirim Tepat Waktu"
          value={onTimeShip}
        />
        <MetricRow
          label="Pembeli Kembali"
          value={repeatBuyer}
        />
      </div>

      <div className="rounded-2xl bg-gray-50 border p-4 text-sm text-gray-600">
        ✔ Penjual aktif dan terpercaya  
        <br />
        ✔ Riwayat transaksi baik  
        <br />
        ✔ Aman untuk pembelian besar
      </div>
    </div>
  );
}

function MetricRow({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span>{label}</span>
        <span className="font-semibold">
          {value}%
        </span>
      </div>

      <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
        <div
          className="h-full bg-emerald-500 rounded-full"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}