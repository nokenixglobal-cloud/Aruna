//=============================================================
// apps\web\components\company\units\invoice\InvoicePreviewModal.tsx
//=============================================================

"use client";

import React, { forwardRef, useEffect, useState } from "react";
import {
  X,
  Printer,
  MessageCircle,
  FileText,
  Receipt,
} from "lucide-react";

import html2canvas from "html2canvas";
import jsPDF from "jspdf";

import InvoiceA4 from "./InvoiceA4";
import InvoiceThermal from "./InvoiceThermal";

import { getInvoiceBrand } from "@/app/utils/invoiceBrandAdapter";
import { buildInvoiceWAMessage } from "@/app/utils/invoiceWhatsAppFormatter";

/* ========================================================================= */
/* TYPES                                                                     */
/* ========================================================================= */

type CartItem = {
  id: string;
  name: string;
  price: number;
  qty: number;
};

export type InvoiceData = {
  invoiceNo: string;
  date: string;
  customerName: string;
  customerAddress: string;
  items: CartItem[];
  total: number;
  source?: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onPrint: () => void;
  onSendWA?: () => void;
  user?: any;
  data: InvoiceData;
};

/* ========================================================================= */
/* COMPONENT                                                                 */
/* ========================================================================= */

const InvoicePreviewModal = forwardRef<HTMLDivElement, Props>(
  ({ open, onClose, onPrint, onSendWA, user, data }, ref) => {
    const [mode, setMode] = useState<"a4" | "thermal">("a4");

    // ================= BRAND (MASTER) =================
    const [brand, setBrand] = useState<any>(null);

    useEffect(() => {
      getInvoiceBrand().then(setBrand);
    }, []);

    if (!open) return null;

    // ================= KIRIM WA (PAKAI FORMATTER) =================
    const handleSendWA = () => {
      const message = buildInvoiceWAMessage(data);

      // TODO: ambil dari customer / setting
      const phone = "628XXXXXXXXX";

      window.open(
        `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
        "_blank"
      );
    };

    // ================= KIRIM PDF =================
    const handleSendPDF = async () => {
      if (!ref || !("current" in ref) || !ref.current) return;

      const canvas = await html2canvas(ref.current, {
        scale: 2,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

      // ===== convert ke Blob =====
      const pdfBlob = pdf.output("blob");
      const fileName = `${data.invoiceNo}.pdf`;
      const file = new File([pdfBlob], fileName, {
        type: "application/pdf",
      });

      // ===== SHARE jika didukung =====
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            title: "Invoice",
            text: `Invoice ${data.invoiceNo}`,
            files: [file],
          });
          return;
        } catch (err) {
          // user cancel → lanjut download
        }
      }

      // ===== FALLBACK: DOWNLOAD =====
      pdf.save(fileName);
    };

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        {/* ================= BACKDROP ================= */}
        <div
          onClick={onClose}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        />

        {/* ================= MODAL ================= */}
        <div
          className="relative w-full max-w-4xl mx-4 rounded-3xl
          bg-white/80 dark:bg-zinc-900/80
          backdrop-blur-2xl
          border border-teal-300/30 dark:border-white/10
          shadow-[0_30px_80px_rgba(0,0,0,0.35)]
          flex flex-col max-h-[90vh]"
        >
          {/* ================= HEADER ================= */}
          <div className="flex items-center justify-between p-5 border-b border-gray-200/40 dark:border-white/10">
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2">
                <FileText size={18} />
                Preview Nota / Invoice
              </h2>
              <p className="text-xs text-gray-500">
                {data.invoiceNo} • {data.date}
              </p>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10"
            >
              <X size={18} />
            </button>
          </div>

          {/* ================= MODE SWITCH ================= */}
          <div className="px-6 pt-4">
            <div className="inline-flex rounded-xl bg-gray-100 dark:bg-white/10 p-1 gap-1">
              <ModeButton
                active={mode === "a4"}
                icon={<FileText size={14} />}
                label="Invoice A4"
                onClick={() => setMode("a4")}
              />
              <ModeButton
                active={mode === "thermal"}
                icon={<Receipt size={14} />}
                label="Nota Thermal"
                onClick={() => setMode("thermal")}
              />
            </div>
          </div>

          {/* ================= CONTENT ================= */}
          <div className="overflow-y-auto p-6">
            <div
              ref={ref}
              className={`mx-auto ${
                mode === "thermal" ? "w-[58mm]" : "max-w-[800px]"
              }`}
            >
              {mode === "thermal" ? (
                <InvoiceThermal data={data} brand={brand} />
              ) : (
                <InvoiceA4 data={data} brand={brand} />
              )}
            </div>
          </div>

          {/* ================= FOOTER ================= */}
          <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-3 border-t border-gray-200/40 dark:border-white/10">
            <ActionButton
              icon={<Printer size={16} />}
              label={mode === "thermal" ? "Print Thermal" : "Print A4"}
              onClick={onPrint}
            />

            <ActionButton
              icon={<MessageCircle size={16} />}
              label="Kirim WA"
              onClick={handleSendWA}
            />

            <ActionButton
              icon={<FileText size={16} />}
              label="Kirim PDF"
              onClick={handleSendPDF}
            />

            <ActionButton
              icon={<X size={16} />}
              label="Tutup"
              onClick={onClose}
              danger
            />
          </div>
        </div>
      </div>
    );
  }
);

export default InvoicePreviewModal;

/* ========================================================================= */
/* SUB COMPONENT                                                             */
/* ========================================================================= */

function ModeButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-semibold transition
      ${
        active
          ? "bg-gradient-to-r from-teal-600 to-cyan-500 text-white shadow"
          : "text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function ActionButton({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center gap-2
      px-4 py-2 rounded-xl font-semibold text-sm transition
      ${
        danger
          ? "bg-red-500/10 text-red-600 hover:bg-red-500/20"
          : "bg-gradient-to-r from-teal-600 to-cyan-500 text-white shadow-lg"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
