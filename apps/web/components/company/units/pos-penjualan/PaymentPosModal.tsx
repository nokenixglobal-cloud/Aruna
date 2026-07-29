//=============================================================================
// D:\aruna\apps\web\components\company\units\pos-penjualan\PaymentPosModal.tsx
//=============================================================================

"use client";

import { useState, useEffect } from "react";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import IconAction from "@/components/ui/buttons/IconAction";
import QuickAction from "@/components/ui/buttons/QuickAction";
import { ArrowLeft } from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
  total: number;
  dpInitial?: number;

  // 🔥 OPTIONAL (untuk future integration)
  onSubmit?: (data: {
    method: string;
    payMode: "full" | "dp";
    paid: number;
    total: number;
    remaining: number;
  }) => void;
};

export default function PaymentPosModal({
  open,
  onClose,
  total,
  dpInitial = 0,
  onSubmit,
}: Props) {
  const [method, setMethod] = useState<string | null>(null);
  const [payMode, setPayMode] = useState<"full" | "dp">("full");
  const [cash, setCash] = useState<number>(0);
  const [dp, setDp] = useState<number>(0);

  useEffect(() => {
    if (open) {
      setDp(Number(dpInitial || 0));
    }
  }, [dpInitial, open]);
  const rupiah = (n: number) =>
    `Rp ${Number(n || 0).toLocaleString("id-ID")}`;
  const payable = payMode === "full" ? total : dp;
  const remaining = total - dp;
  const change = cash - payable;
  const handleSubmit = () => {
    if (total <= 0) return;
    if (payMode === "dp" && dp <= 0) return;
    if (!method) return;
    const paid = payMode === "full" ? total : dp;
    onSubmit?.({
      method,
      payMode,
      paid,
      total,
      remaining,
    });

    onClose();
  };

  return (
    <BaseModal open={open} onClose={onClose}>
      
      {/* ================= HEADER ================= */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-xs text-gray-500">Total Pembayaran</div>
          <div className="text-3xl font-bold">
            {rupiah(total)}
          </div>
        </div>

        <IconAction variant="close" onClick={onClose} />
      </div>

      {/* ================= SELECT METHOD ================= */}
      {!method && (
        <div className="grid grid-cols-2 gap-3 mt-4">

          <QuickAction
            label="QRIS"
            onClick={() => setMethod("qris")}
          />

          <QuickAction
            label="Cash"
            onClick={() => setMethod("cash")}
          />

          <QuickAction
            label="Transfer Bank"
            onClick={() => setMethod("transfer")}
            className="col-span-2"
          />

        </div>
      )}

      {/* ================= PAYMENT MODE ================= */}
      {method && (
        <div className="grid grid-cols-2 gap-3 mt-4">
          <QuickAction
            label="Bayar Lunas"
            onClick={() => setPayMode("full")}
          />
          <QuickAction
            label="DP / Uang Muka"
            onClick={() => setPayMode("dp")}
          />
        </div>
      )}

      {/* ================= QRIS ================= */}
      {method === "qris" && (
        <div className="flex flex-col items-center gap-4 mt-6">

          <div className="text-sm text-gray-500">
            Scan QR untuk pembayaran
          </div>

          <div className="w-48 h-48 bg-zinc-200 rounded-xl flex items-center justify-center">
            QR CODE
          </div>

          <ActionButton className="w-full" onClick={handleSubmit}>
            Cek Status Pembayaran
          </ActionButton>
        </div>
      )}

      {/* ================= CASH ================= */}
      {method === "cash" && (
        <div className="flex flex-col gap-4 mt-6">

          {/* MODE INFO */}
          <div className="text-sm text-gray-500">
            {payMode === "full"
              ? "Pembayaran penuh"
              : "Masukkan uang muka"}
          </div>

          {/* INPUT DP */}
          {payMode === "dp" && (
            <input
              type="text"
              inputMode="numeric"
              placeholder="Masukkan DP"
              value={dp ? dp.toLocaleString("id-ID") : ""}
              onChange={(e) => {
                const raw = e.target.value.replace(/\D/g, "");
                setDp(Number(raw));
              }}
              className="
                h-[64px] px-4 rounded-xl border
                text-2xl font-semibold text-right
                outline-none
                focus:ring-2 focus:ring-indigo-500
              "
            />
          )}

          {/* INPUT CASH */}
          <input
            type="text"
            inputMode="numeric"
            placeholder="Uang diterima"
            value={cash ? cash.toLocaleString("id-ID") : ""}
            onChange={(e) => {
              const raw = e.target.value.replace(/\D/g, "");
              setCash(Number(raw));
            }}
            className="
              h-[80px] px-4 rounded-xl border
              text-4xl font-bold text-right
              outline-none
              focus:ring-2 focus:ring-indigo-500
            "
          />

          {/* INFO */}
          <div className="space-y-1 text-lg">

            {payMode === "dp" && (
              <div className="flex justify-between">
                <span>Total Pesanan</span>
                <span>{rupiah(total)}</span>
              </div>
            )}

            {payMode === "dp" && (
              <div className="flex justify-between text-orange-600 font-semibold">
                <span>Sisa</span>
                <span>{rupiah(remaining)}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span>Kembalian</span>
              <span
                className={`text-2xl font-bold ${
                  change < 0 ? "text-red-500" : "text-green-600"
                }`}
              >
                {rupiah(change > 0 ? change : 0)}
              </span>
            </div>

          </div>

          {/* BUTTON */}
          <ActionButton
            disabled={cash < payable}
            className="h-[52px] text-lg font-bold"
            onClick={handleSubmit}
          >
            {payMode === "full" ? "Bayar Lunas" : "Simpan DP"}
          </ActionButton>

        </div>
      )}

      {/* ================= TRANSFER ================= */}
      {method === "transfer" && (
        <div className="flex flex-col gap-3 mt-6">

          {["BCA", "BNI", "BRI", "Mandiri"].map((b) => (
            <div
              key={b}
              className="
                border rounded-xl p-4
                flex justify-between items-center
                hover:bg-zinc-50 cursor-pointer
              "
            >
              <div>
                <div className="font-semibold">{b}</div>
                <div className="text-xs text-gray-500">
                  1234567890 a.n Perusahaan
                </div>
              </div>

              <ActionButton variant="ghost">
                Copy
              </ActionButton>
            </div>
          ))}

          {payMode === "dp" && (
            <div className="text-sm text-gray-500 mt-2">
              Total: {rupiah(total)} <br />
              Sisa: {rupiah(remaining)}
            </div>
          )}

          <ActionButton className="mt-4" onClick={handleSubmit}>
            {payMode === "full"
              ? "Konfirmasi Pembayaran"
              : "Simpan DP"}
          </ActionButton>
        </div>
      )}

      {/* ================= BACK ================= */}
      {method && (
        <div className="mt-6">
          <ActionButton
            variant="ghost"
            className="flex items-center gap-2"
            onClick={() => setMethod(null)}
          >
            <ArrowLeft size={16} />
            Kembali
          </ActionButton>
        </div>
      )}
    </BaseModal>
  );
}