//========================================================
// D:\aruna\apps\web\components\company\units\invoice\InvoiceThermal.tsx
//========================================================

import InvoiceBrandHeader from "./InvoiceBrandHeader";

export default function InvoiceThermal({
  data,
  brand,
}: {
  data: any;
  brand: any;
}) {

  return (
    <div
      className="w-[58mm] text-[11px] leading-tight
      font-mono text-black bg-white p-2"
    >
      {/* BRAND */}
      <InvoiceBrandHeader brand={brand} />

      <hr className="my-2 border-dashed" />

      {/* META */}
      <div className="space-y-0.5">
        <Row label="Nota" value={data.invoiceNo} />
        <Row label="Tanggal" value={data.date} />
        <Row label="Pelanggan" value={data.customerName || "-"} />
      </div>

      <hr className="my-2 border-dashed" />

      {/* ITEMS */}
      <div className="space-y-1">
        {data.items.map((i: any) => (
          <div key={i.id}>
            <div className="flex justify-between">
              <span>{i.name}</span>
              <span>
                {(i.qty * i.price).toLocaleString("id-ID")}
              </span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span>
                {i.qty} x {i.price.toLocaleString("id-ID")}
              </span>
            </div>
          </div>
        ))}
      </div>

      <hr className="my-2 border-dashed" />

      {/* TOTAL */}
      <div className="flex justify-between font-bold text-sm">
        <span>TOTAL</span>
        <span>
          Rp {data.total.toLocaleString("id-ID")}
        </span>
      </div>

      <p className="text-center mt-3 text-[10px]">
        Terima kasih 🙏
      </p>
    </div>
  );
}

function Row({ label, value }: any) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
