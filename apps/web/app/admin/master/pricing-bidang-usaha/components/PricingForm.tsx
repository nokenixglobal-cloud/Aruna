//======================================================
// apps/web/app/admin/master/pricing/components/PricingForm.tsx
//======================================================

"use client";

import { CalendarDays, CreditCard, Info } from "lucide-react";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import type { BusinessFieldType, PricingFormData } from "../types/pricing.types";

/* =====================================================
   PROPS
===================================================== */

interface PricingFormProps {
  bidangUsaha: BusinessFieldType[];
  form: PricingFormData;
  loading?: boolean;
  onChange:
    <
      K extends keyof
      PricingFormData
    >(
      field: K,
      value: PricingFormData[K],
    ) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

/* =====================================================
   UTIL
===================================================== */

function rupiah(
  value: number,
) {

  if (!value) {
    return "";
  }
  return value.toLocaleString(
    "id-ID",
  );
}
function parse(
  value: string,
) {
  return Number(
    value.replace(
      /\D/g,
      "",
    ),
  );
}

/* =====================================================
   COMPONENT
===================================================== */

export default function PricingForm({
  bidangUsaha,
  form,
  loading = false,
  onChange,
}: PricingFormProps) {
  return (
    <div
      className="
        space-y-6
      "
    >

      {/* ==========================================
          BIDANG USAHA
      ========================================== */}

      <div
        className="
          space-y-2
        "
      >

        <SearchableSelect
          label="Bidang Usaha"
          value={form.bidangUsahaId}
          options={bidangUsaha.map(
              (item) => ({
                label: item.nama,
                value: item.id,
              }),
            )
          }
          onChange={(value) =>
            onChange(
              "bidangUsahaId",
              String(value),
            )
          }
        />

        <div
          className="
            flex
            items-start
            gap-2
            px-1
            text-xs
            leading-5
            text-[var(--text-soft)]
          "
        >

          <Info
            size={14}
            className="
              mt-0.5
              shrink-0
              text-[var(--brand-primary)]
            "
          />

          <span>
            Pilih Bidang Usaha yang akan
            memiliki konfigurasi harga.
          </span>
        </div>
      </div>

      {/* ==========================================
          HARGA
      ========================================== */}

      <div
        className="
          space-y-4
        "
      >

        {/* ========================================
            TAHUNAN
        ======================================== */}

        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-5
            space-y-4
            transition-all
            duration-200
            hover:border-[var(--brand-primary)]/30
          "
        >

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
                text-[var(--brand-primary)]
              "
            >

              <CalendarDays
                size={20}
              />

            </div>

            <div
              className="
                min-w-0
                flex-1
              "
            >

              <div
                className="
                  font-semibold
                "
              >

                Harga Tahunan

              </div>

              <p
                className="
                  mt-1
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >

                Harga berlangganan untuk
                periode 1 tahun.

              </p>
            </div>
          </div>

          <TextInput
            label="Nominal Harga Tahunan"
            placeholder="Contoh: 12.000.000"
            value={
              rupiah(
                form.hargaTahunan,
              )
            }
            onChange={(value) =>
              onChange(
                "hargaTahunan",
                parse(
                  String(value),
                ),
              )
            }
          />
          <div
            className="
              flex
              items-center
              gap-2
              rounded-xl
              border
              border-[var(--border-soft)]
              px-3
              py-2.5
              text-xs
              text-[var(--text-soft)]
            "
          >

            <CreditCard
              size={14}
              className="
                shrink-0
                text-[var(--brand-primary)]
              "
            />

            <span>
              Contoh harga: Rp 12.000.000
              per tahun.
            </span>
          </div>
        </div>

        {/* ========================================
            BULANAN
        ======================================== */}

        <div
          className="
            rounded-2xl
            border
            border-emerald-500/20
            bg-emerald-500/5
            p-5
            space-y-4
            transition-all
            duration-200
            hover:border-emerald-500/40
          "
        >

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
                bg-emerald-500/10
                text-emerald-600
              "
            >

              <CalendarDays
                size={20}
              />

            </div>

            <div
              className="
                min-w-0
                flex-1
              "
            >

              <div
                className="
                  font-semibold
                "
              >

                Harga Bulanan

              </div>

              <p
                className="
                  mt-1
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >

                Harga berlangganan untuk
                periode 1 bulan.
              </p>
            </div>
          </div>

          <TextInput
            label="Nominal Harga Bulanan"
            placeholder="Contoh: 1.200.000"
            value={
              rupiah(
                form.hargaBulanan,
              )
            }
            onChange={(value) =>
              onChange(
                "hargaBulanan",
                parse(
                  String(value),
                ),
              )
            }
          />

          <div
            className="
              flex
              items-center
              gap-2
              rounded-xl
              border
              border-emerald-500/15
              bg-emerald-500/5
              px-3
              py-2.5
              text-xs
              text-[var(--text-soft)]
            "
          >

            <CreditCard
              size={14}
              className="
                shrink-0
                text-emerald-600
              "
            />

            <span>
              Contoh harga: Rp 1.200.000
              per bulan.
            </span>

          </div>

        </div>

      </div>

      {/* ==========================================
          INFO
      ========================================== */}

      <div
        className="
          flex
          items-start
          gap-3
          rounded-2xl
          border
          border-[var(--brand-primary)]/15
          bg-[var(--brand-primary-soft)]/40
          p-4
        "
      >

        <Info
          size={17}
          className="
            mt-0.5
            shrink-0
            text-[var(--brand-primary)]
          "
        />

        <p
          className="
            text-xs
            leading-5
            text-[var(--text-soft)]
          "
        >

          Isi nominal harga sesuai periode
          langganan. Harga akan digunakan
          sebagai referensi konfigurasi
          berlangganan untuk Bidang Usaha
          yang dipilih.

        </p>

      </div>

    </div>

  );

}