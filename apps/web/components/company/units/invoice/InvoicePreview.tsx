//========================================================
// D:\aruna\apps\web\components\company\units\invoice\InvoicePreview.tsx
//========================================================

"use client";

import React, { useEffect, useState } from "react";
import InvoiceBrandHeader from "@/components/company/units/invoice/InvoiceBrandHeader";
import { getInvoiceBrand } from "@/app/utils/invoiceBrandAdapter";

/* ========================================================================= */
/* TYPES                                                                     */
/* ========================================================================= */

export type InvoiceItem = {
  name: string;
  qty: number;
  price: number;
};

export type InvoiceData = {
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

export default function InvoicePreview({ data }: { data: InvoiceData }) {
  // ================= BRAND (MASTER) =================
  const [brand, setBrand] = useState<any>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    getInvoiceBrand()
      .then((b) => {
        if (mounted) {
          setBrand(b);
          setReady(true);
        }
      })
      .catch(() => {
        if (mounted) {
          setBrand(null);
          setReady(true);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  if (!ready) return null;

  return (
    <div className="w-full bg-white text-black p-10 text-sm">
      {/* ================= BRAND HEADER ================= */}
      {brand && <InvoiceBrandHeader brand={brand} />}

      {/* ================= INVOICE META ================= */}
      <div className="flex justify-between items-start mb-8 mt-4">
        <div>
          <h1 className="text-2xl font-bold">INVOICE</h1>
          <p className="text-xs text-gray-500">No: {data.invoiceNo}</p>
          <p className="text-xs text-gray-500">Tanggal: {data.date}</p>
        </div>
      </div>

      {/* ================= CUSTOMER ================= */}
      <div className="mb-6">
        <p className="font-semibold">Ditagihkan Kepada:</p>
        <p>{data.customerName}</p>
        <p className="text-xs text-gray-600">{data.customerAddress}</p>
      </div>

      {/* ================= TABLE ================= */}
      <table className="w-full border-collapse mb-6">
        <thead>
          <tr className="border-b border-gray-300">
            <th className="py-2 text-left">Deskripsi</th>
            <th className="py-2 text-center w-16">Qty</th>
            <th className="py-2 text-right w-32">Harga</th>
            <th className="py-2 text-right w-32">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, i) => (
            <tr key={i} className="border-b border-gray-200">
              <td className="py-2">{item.name}</td>
              <td className="py-2 text-center">{item.qty}</td>
              <td className="py-2 text-right">
                Rp {item.price.toLocaleString("id-ID")}
              </td>
              <td className="py-2 text-right">
                Rp {(item.qty * item.price).toLocaleString("id-ID")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ================= TOTAL ================= */}
      <div className="flex justify-end mb-10">
        <div className="w-64">
          <div className="flex justify-between font-bold text-base border-t pt-3">
            <span>Total</span>
            <span>Rp {data.total.toLocaleString("id-ID")}</span>
          </div>
        </div>
      </div>

      {/* ================= FOOTER ================= */}
      <div className="text-xs text-gray-500">
        <p>Terima kasih telah mempercayakan kebutuhan Anda kepada kami.</p>
        <p>Invoice ini sah tanpa tanda tangan.</p>
      </div>
    </div>
  );
}
