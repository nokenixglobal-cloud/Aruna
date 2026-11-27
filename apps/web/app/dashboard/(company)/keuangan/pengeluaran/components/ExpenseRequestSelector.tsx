//===================================================================
// apps\web\app\dashboard\(company)\keuangan\pengeluaran\components\ExpenseRequestSelector.tsx
//===================================================================

"use client";

import {
  CheckCircle2,
  FileText,
  Search,
  Wallet,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";

/* =====================================================
   TYPES
===================================================== */

export type ExpenseSourceMode =
  | "request"
  | "direct";

export type ApprovedFundRequest = {
  id: string;

  budget_id?: string | null;
  budget_item_id?: string | null;
  allocation_id?: string | null;

  expense_category_id?: string | null;
  expense_category_name?: string | null;

  expense_type_id?: string | null;
  expense_type_name?: string | null;

  amount: number;
  tax_amount?: number | string | null;
  total_amount?: number | string | null;

  description?: string | null;
  invoice_number?: string | null;

  receiver_name?: string | null;
  receiver_phone?: string | null;

  payment_method?: string | null;

  bank_name?: string | null;
  bank_account?: string | null;
  bank_account_name?: string | null;

  attachment?: string | null;

  status: string;

  needed_date?: string | null;

  created_at?: string | null;
};

type ExpenseRequestSelectorProps = {
  mode: ExpenseSourceMode;

  requests: ApprovedFundRequest[];

  selectedRequestId: string;

  loading?: boolean;

  onModeChange: (
    mode: ExpenseSourceMode,
  ) => void;

  onRequestChange: (
    requestId: string,
  ) => void;
};

/* =====================================================
   HELPERS
===================================================== */

const formatRupiah = (
  value: number,
) =>
  `Rp ${(Number(value) || 0).toLocaleString(
    "id-ID",
  )}`;

/* =====================================================
   COMPONENT
===================================================== */

export default function ExpenseRequestSelector({
  mode,
  requests,
  selectedRequestId,
  loading = false,
  onModeChange,
  onRequestChange,
}: ExpenseRequestSelectorProps) {
  const selectedRequest =
    requests.find(
      (request) =>
        request.id ===
        selectedRequestId,
    ) ?? null;

  const requestOptions =
    requests.map(
      (request) => ({
        value: request.id,

        label:
          `${request.receiver_name || "Tanpa Penerima"} — ${formatRupiah(Number(request.total_amount ?? (Number(request.amount) + Number(request.tax_amount ?? 0))))}`,
      }),
    );

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <GlassCard className="space-y-5">
      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          flex
          items-start
          gap-3
        "
      >
        <div
          className="
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-[var(--brand-primary-soft)]
            text-[var(--primary)]
          "
        >
          {mode === "request" ? (
            <FileText size={18} />
          ) : (
            <Wallet size={18} />
          )}
        </div>

        <div className="min-w-0">
          <p
            className="
              text-[9px]
              font-bold
              uppercase
              tracking-[0.15em]
              text-[var(--primary)]
            "
          >
            Sumber Transaksi
          </p>

          <h2
            className="
              mt-1
              text-base
              font-bold
              text-[var(--fg)]
              sm:text-lg
            "
          >
            Pilih Sumber Pengeluaran
          </h2>

          <p
            className="
              mt-1
              text-xs
              leading-5
              text-[var(--text-soft)]
            "
          >
            Pengeluaran dapat berasal dari
            permintaan dana yang telah disetujui
            atau dicatat langsung oleh admin.
          </p>
        </div>
      </div>

      {/* =================================================
          SOURCE MODE
      ================================================= */}

      <div className="grid gap-3 sm:grid-cols-2">
        {/* REQUEST */}

        <button
          type="button"
          onClick={() =>
            onModeChange("request")
          }
          disabled={loading}
          className={`
            rounded-2xl
            border
            p-4
            text-left
            transition-all
            duration-200
            ${
              mode === "request"
                ? `
                  border-[var(--primary)]/40
                  bg-[var(--brand-primary-soft)]
                  shadow-sm
                `
                : `
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]/40
                  hover:border-[var(--primary)]/20
                `
            }
          `}
        >
          <div className="flex items-start gap-3">
            <div
              className={`
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl
                ${
                  mode === "request"
                    ? "bg-[var(--primary)] text-white"
                    : "bg-[var(--card)] text-[var(--text-soft)]"
                }
              `}
            >
              <FileText size={16} />
            </div>

            <div className="min-w-0">
              <p
                className="
                  text-xs
                  font-bold
                  text-[var(--fg)]
                "
              >
                Permintaan Dana
              </p>

              <p
                className="
                  mt-1
                  text-[10px]
                  leading-4
                  text-[var(--text-soft)]
                "
              >
                Gunakan pengajuan dana yang
                sudah disetujui.
              </p>
            </div>

            {mode === "request" && (
              <CheckCircle2
                size={17}
                className="
                  ml-auto
                  shrink-0
                  text-[var(--primary)]
                "
              />
            )}
          </div>
        </button>

        {/* DIRECT */}

        <button
          type="button"
          onClick={() =>
            onModeChange("direct")
          }
          disabled={loading}
          className={`
            rounded-2xl
            border
            p-4
            text-left
            transition-all
            duration-200
            ${
              mode === "direct"
                ? `
                  border-[var(--primary)]/40
                  bg-[var(--brand-primary-soft)]
                  shadow-sm
                `
                : `
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]/40
                  hover:border-[var(--primary)]/20
                `
            }
          `}
        >
          <div className="flex items-start gap-3">
            <div
              className={`
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl
                ${
                  mode === "direct"
                    ? "bg-[var(--primary)] text-white"
                    : "bg-[var(--card)] text-[var(--text-soft)]"
                }
              `}
            >
              <Wallet size={16} />
            </div>

            <div className="min-w-0">
              <p
                className="
                  text-xs
                  font-bold
                  text-[var(--fg)]
                "
              >
                Pengeluaran Langsung
              </p>

              <p
                className="
                  mt-1
                  text-[10px]
                  leading-4
                  text-[var(--text-soft)]
                "
              >
                Catat pengeluaran tanpa
                permintaan dana.
              </p>
            </div>

            {mode === "direct" && (
              <CheckCircle2
                size={17}
                className="
                  ml-auto
                  shrink-0
                  text-[var(--primary)]
                "
              />
            )}
          </div>
        </button>
      </div>

      {/* =================================================
          REQUEST MODE
      ================================================= */}

      {mode === "request" && (
        <div className="space-y-4">
          <SearchableSelect
            label="Permintaan Dana Disetujui"
            value={
              selectedRequestId
            }
            onChange={(
              nextValue,
            ) => {
              const id =
                Array.isArray(
                  nextValue,
                )
                  ? nextValue[0] ??
                    ""
                  : nextValue;

              onRequestChange(
                String(id ?? ""),
              );
            }}
            options={
              requestOptions
            }
            placeholder={
              loading
                ? "Memuat permintaan dana..."
                : "Pilih permintaan dana"
            }
            disabled={
              loading ||
              requests.length ===
                0
            }
          />

          {/* =================================================
              EMPTY REQUEST
          ================================================= */}

          {!loading &&
            requests.length ===
              0 && (
              <div
                className="
                  flex
                  items-center
                  gap-3
                  rounded-2xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-4
                  py-3
                "
              >
                <Search
                  size={16}
                  className="
                    shrink-0
                    text-[var(--text-soft)]
                  "
                />

                <div>
                  <p
                    className="
                      text-xs
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    Tidak ada permintaan
                    dana yang siap
                    diproses.
                  </p>

                  <p
                    className="
                      mt-0.5
                      text-[10px]
                      text-[var(--text-soft)]
                    "
                  >
                    Hanya permintaan
                    dengan status
                    disetujui yang
                    ditampilkan.
                  </p>
                </div>
              </div>
            )}

          {/* =================================================
              SELECTED REQUEST
          ================================================= */}

          {selectedRequest && (
            <div
              className="
                rounded-2xl
                border
                border-[var(--success)]/20
                bg-[var(--success)]/5
                p-4
              "
            >
              <div
                className="
                  flex
                  items-start
                  gap-3
                "
              >
                <CheckCircle2
                  size={18}
                  className="
                    mt-0.5
                    shrink-0
                    text-[var(--success)]
                  "
                />

                <div className="min-w-0 flex-1">
                  <div
                    className="
                      flex
                      flex-wrap
                      items-center
                      justify-between
                      gap-2
                    "
                  >
                    <p
                      className="
                        text-xs
                        font-bold
                        text-[var(--fg)]
                      "
                    >
                      Pengajuan Disetujui
                    </p>

                    <p
                      className="
                        text-sm
                        font-bold
                        text-[var(--primary)]
                      "
                    >
                      {formatRupiah(
                        Number(selectedRequest.total_amount ?? (Number(selectedRequest.amount) + Number(selectedRequest.tax_amount ?? 0))),
                      )}
                    </p>
                  </div>

                  <div
                    className="
                      mt-3
                      grid
                      gap-3
                      sm:grid-cols-2
                    "
                  >
                    {/* PENERIMA */}

                    <div>
                      <p
                        className="
                          text-[9px]
                          uppercase
                          tracking-[0.1em]
                          text-[var(--text-soft)]
                        "
                      >
                        Penerima
                      </p>

                      <p
                        className="
                          mt-0.5
                          text-xs
                          font-semibold
                          text-[var(--fg)]
                        "
                      >
                        {selectedRequest.receiver_name ||
                          "-"}
                      </p>
                    </div>

                    {/* INVOICE */}

                    <div>
                      <p
                        className="
                          text-[9px]
                          uppercase
                          tracking-[0.1em]
                          text-[var(--text-soft)]
                        "
                      >
                        Invoice /
                        Referensi
                      </p>

                      <p
                        className="
                          mt-0.5
                          text-xs
                          font-semibold
                          text-[var(--fg)]
                        "
                      >
                        {selectedRequest.invoice_number ||
                          "-"}
                      </p>
                    </div>

                    {/* CATEGORY */}

                    <div>
                      <p
                        className="
                          text-[9px]
                          uppercase
                          tracking-[0.1em]
                          text-[var(--text-soft)]
                        "
                      >
                        Kategori
                      </p>

                      <p
                        className="
                          mt-0.5
                          text-xs
                          text-[var(--fg)]
                        "
                      >
                        {selectedRequest.expense_category_name ||
                          "-"}
                      </p>
                    </div>

                    {/* TYPE */}

                    <div>
                      <p
                        className="
                          text-[9px]
                          uppercase
                          tracking-[0.1em]
                          text-[var(--text-soft)]
                        "
                      >
                        Jenis Pengeluaran
                      </p>

                      <p
                        className="
                          mt-0.5
                          text-xs
                          text-[var(--fg)]
                        "
                      >
                        {selectedRequest.expense_type_name ||
                          "-"}
                      </p>
                    </div>

                    {/* NEEDED DATE */}

                    {selectedRequest.needed_date && (
                      <div>
                        <p
                          className="
                            text-[9px]
                            uppercase
                            tracking-[0.1em]
                            text-[var(--text-soft)]
                          "
                        >
                          Dibutuhkan
                        </p>

                        <p
                          className="
                            mt-0.5
                            text-xs
                            text-[var(--fg)]
                          "
                        >
                          {selectedRequest.needed_date}
                        </p>
                      </div>
                    )}

                    {/* PAYMENT METHOD */}

                    {selectedRequest.payment_method && (
                      <div>
                        <p
                          className="
                            text-[9px]
                            uppercase
                            tracking-[0.1em]
                            text-[var(--text-soft)]
                          "
                        >
                          Metode
                          Pembayaran
                        </p>

                        <p
                          className="
                            mt-0.5
                            text-xs
                            text-[var(--fg)]
                          "
                        >
                          {selectedRequest.payment_method}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* DESCRIPTION */}

                  {selectedRequest.description && (
                    <div
                      className="
                        mt-3
                        border-t
                        border-[var(--border-soft)]
                        pt-3
                      "
                    >
                      <p
                        className="
                          text-[9px]
                          uppercase
                          tracking-[0.1em]
                          text-[var(--text-soft)]
                        "
                      >
                        Keterangan
                      </p>

                      <p
                        className="
                          mt-1
                          text-xs
                          leading-5
                          text-[var(--fg)]
                        "
                      >
                        {
                          selectedRequest.description
                        }
                      </p>
                    </div>
                  )}

                  {/* BANK */}

                  {(selectedRequest.bank_name ||
                    selectedRequest.bank_account ||
                    selectedRequest.bank_account_name) && (
                    <div
                      className="
                        mt-3
                        rounded-xl
                        border
                        border-[var(--border-soft)]
                        bg-[var(--card)]
                        px-3
                        py-3
                      "
                    >
                      <p
                        className="
                          text-[9px]
                          font-bold
                          uppercase
                          tracking-[0.1em]
                          text-[var(--text-soft)]
                        "
                      >
                        Rekening Penerima
                      </p>

                      <p
                        className="
                          mt-1
                          text-xs
                          font-semibold
                          text-[var(--fg)]
                        "
                      >
                        {selectedRequest.bank_name ||
                          "-"}
                      </p>

                      <p
                        className="
                          mt-0.5
                          text-xs
                          text-[var(--text-soft)]
                        "
                      >
                        {selectedRequest.bank_account ||
                          "-"}
                        {selectedRequest.bank_account_name
                          ? ` — ${selectedRequest.bank_account_name}`
                          : ""}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================
          DIRECT MODE
      ================================================= */}

      {mode === "direct" && (
        <div
          className="
            flex
            items-start
            gap-3
            rounded-2xl
            border
            border-[var(--primary)]/20
            bg-[var(--brand-primary-soft)]
            px-4
            py-3
          "
        >
          <Wallet
            size={17}
            className="
              mt-0.5
              shrink-0
              text-[var(--primary)]
            "
          />

          <div>
            <p
              className="
                text-xs
                font-bold
                text-[var(--fg)]
              "
            >
              Pengeluaran Langsung
            </p>

            <p
              className="
                mt-1
                text-[10px]
                leading-4
                text-[var(--text-soft)]
              "
            >
              Tidak menggunakan permintaan
              dana. Admin dapat memilih pos
              anggaran, kategori, jenis
              pengeluaran, akun kas, dan nominal
              secara langsung.
            </p>
          </div>
        </div>
      )}
    </GlassCard>
  );
}
