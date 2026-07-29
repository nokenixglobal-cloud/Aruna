//===================================================
// D:\aruna\apps\web\components\company\units\invoice\InvoiceA4.tsx
//===================================================

"use client";

import InvoiceBrandHeader from "./InvoiceBrandHeader";

/* ========================================================================= */
/* TYPES                                                                     */
/* ========================================================================= */

type InvoiceItem = {
  id: string;
  name: string;
  qty: number;
  price: number;
};

type InvoiceData = {
  invoiceNo: string;
  date: string;
  customerName: string;
  customerAddress: string;
  items: InvoiceItem[];
  total: number;
};

/* ========================================================================= */
/* COMPONENT                                                                 */
/* ========================================================================= */

export default function InvoiceA4({
  data,
  brand,
}: {
  data: InvoiceData;
  brand: any;
}) {

  return (
    <div className="p-8 text-sm text-black bg-white min-h-[297mm]">
      {/* ================= BRANDING HEADER ================= */}
      <InvoiceBrandHeader brand={brand} />

      <hr className="my-4 border-gray-300" />

      {/* ================= META INVOICE ================= */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <Meta label="No Nota" value={data.invoiceNo} />
        <Meta label="Tanggal" value={data.date} />
        <Meta label="Pelanggan" value={data.customerName || "-"} />
        <Meta label="Alamat" value={data.customerAddress || "-"} />
      </div>

      {/* ================= TABLE ITEM ================= */}
      <table className="w-full border border-gray-400 border-collapse text-sm">
        <thead className="bg-gray-100">
          <tr>
            <Th>Item</Th>
            <Th className="w-[80px] text-center">Qty</Th>
            <Th className="w-[140px] text-right">Harga</Th>
            <Th className="w-[160px] text-right">Subtotal</Th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((i, idx) => (
            <tr key={i.id || idx}>
              <Td>{i.name}</Td>
              <Td className="text-center">{i.qty}</Td>
              <Td className="text-right">
                Rp {i.price.toLocaleString("id-ID")}
              </Td>
              <Td className="text-right font-medium">
                Rp {(i.qty * i.price).toLocaleString("id-ID")}
              </Td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ================= TOTAL ================= */}
      <div className="flex justify-end mt-6">
        <div className="w-[260px] border border-gray-400 p-4">
          <div className="flex justify-between font-bold text-base">
            <span>Total</span>
            <span>Rp {data.total.toLocaleString("id-ID")}</span>
          </div>
        </div>
      </div>

      {/* ================= FOOTER ================= */}
      <div className="mt-12 text-xs text-gray-500">
        <p>
          Invoice ini sah dan diproses secara sistem.
        </p>
        <p className="mt-2">
          Terima kasih telah mempercayakan kebutuhan Anda kepada kami 🙏
        </p>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* SUB COMPONENT                                                             */
/* ========================================================================= */

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="font-medium text-gray-900">{value}</p>
    </div>
  );
}

function Th({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <th
      className={`border border-gray-400 p-2 font-semibold text-left ${className}`}
    >
      {children}
    </th>
  );
}

function Td({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <td className={`border border-gray-400 p-2 ${className}`}>
      {children}
    </td>
  );
}
