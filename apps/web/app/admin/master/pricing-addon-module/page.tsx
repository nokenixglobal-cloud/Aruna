//======================================================
// apps/web/app/admin/master/pricing-addon-module/page.tsx
//======================================================

"use client";

import {
  ArrowLeft,
  DollarSign,
  Layers,
  Puzzle,
  Plus,
  Check,
  X,
} from "lucide-react";

import {
  useMemo,
} from "react";

import { useRouter } from "next/navigation";
import AdminGuard from "../../adminGuard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import StatCard from "@/components/ui/cards/StatCard";
import Drawer from "@/components/Drawer";
import EmptyState from "./components/EmptyState";
import PricingForm from "./components/PricingForm";
import PricingList from "./components/PricingList";
import usePricingAddon from "./hooks/use-pricing-addon";

/* =====================================================
   PAGE
===================================================== */

export default function PricingAddonModulePage() {
  const router = useRouter();
  /* ===================================================
     HOOK
  =================================================== */

  const pricing = usePricingAddon();
  /* ===================================================
     STATS
  =================================================== */

  const totalAddon = pricing.rows.length;

  const totalTahunan =
    useMemo(
      () =>
        pricing.rows.reduce(
          (
            total,
            row,
          ) =>
            total +
            (
              row.hargaTahunan ??
              0
            ),
          0,
        ),
      [
        pricing.rows,
      ],
    );


  const totalBulanan =
    useMemo(
      () =>
        pricing.rows.reduce(
          (
            total,
            row,
          ) =>
            total +
            (
              row.hargaBulanan ??
              0
            ),
          0,
        ),
      [
        pricing.rows,
      ],
    );


  /* ===================================================
     DRAWER
  =================================================== */

  const pricingDrawer = (

    <Drawer
      open={pricing.openForm}
      onClose={pricing.closeForm}
      title={pricing.selectedRow ? "Edit Pricing Add-on" : "Tambah Pricing Add-on"}
      description="
        Tentukan harga langganan
        tahunan dan bulanan untuk
        Add-on Module.
      "
      size="lg"
      footer={
        <div className="grid grid-cols-2 gap-2">
          <ActionButton variant="outline" icon={X} fullWidth onClick={pricing.closeForm} disabled={pricing.loading}>
            Batal
          </ActionButton>
          <ActionButton icon={Check} fullWidth loading={pricing.loading} onClick={pricing.submit} disabled={pricing.loading || !pricing.form.menuId}>
            {pricing.loading ? "Menyimpan..." : "Simpan"}
          </ActionButton>
        </div>
      }
    >

      <PricingForm
        addonMenus={pricing.availableAddonMenus}
        form={pricing.form}
        loading={pricing.loading}
        onChange={pricing.updateField}
        onSubmit={pricing.submit}
        onCancel={pricing.closeForm}
      />
    </Drawer>
  );


  const addPricingAction = (
    <StickyActionCard
      icon={<Puzzle size={18} />}
      title="Tambah Pricing"
      description="Tetapkan harga langganan bulanan dan tahunan untuk Add-on Module."
      action={
        <ActionButton icon={Plus} onClick={pricing.openCreate}>
          Tambah Pricing
        </ActionButton>
      }
    />
  );

  /* ===================================================
     EMPTY
  =================================================== */

  if (
    !pricing.loading &&
    totalAddon === 0 &&
    !pricing.openForm
  ) {

    return (
      <AdminGuard>
        <div
          className="
            space-y-6
            px-2
            pb-24
          "
        >
          <PageHeader
            title="Pricing Add-on Module"
            subtitle="
              Kelola harga langganan
              untuk menu level 4
              yang tersedia sebagai
              Add-on Module.
            "

            icon={Puzzle}
            actions={
              <ActionButton
                variant="outline"
                icon={ArrowLeft}
                onClick={() => router.back()}
              >
                Kembali
              </ActionButton>
            }
          />

          <EmptyState />
          {addPricingAction}
          {pricingDrawer}
        </div>
      </AdminGuard>
    );
  }


  /* ===================================================
     RENDER
  =================================================== */

  return (

    <AdminGuard>

      <div
        className="
          space-y-6
          px-2
          pb-24
        "
      >

        {/* ==========================================
            HEADER
        ========================================== */}

        <PageHeader

          title="
            Pricing Add-on Module
          "

          subtitle="
            Kelola harga langganan
            Bulanan dan Tahunan
            untuk Add-on Module.
          "

          icon={
            Puzzle
          }

          actions={

            <ActionButton

              variant="outline"

              icon={
                ArrowLeft
              }

              onClick={() =>
                router.back()
              }

            >

              Kembali

            </ActionButton>

          }

        />


        {/* ==========================================
            STAT
        ========================================== */}

        <div
          className="
            grid
            grid-cols-1
            gap-5
            md:grid-cols-3
          "
        >

          <StatCard
            title="Total Add-on Module"
            value={totalAddon}
            icon={Layers}
            variant="info"
            note="Menu Level 4"
          />


          <StatCard
            title="Total Harga Tahunan"
            value={
              `Rp ${totalTahunan.toLocaleString(
                "id-ID",
              )}`
            }
            icon={DollarSign}
            variant="success"
            note="Akumulasi Harga"
          />


          <StatCard
            title="Total Harga Bulanan"
            value={
              `Rp ${totalBulanan.toLocaleString(
                "id-ID",
              )}`
            }
            icon={DollarSign}
            variant="warning"
            note="Akumulasi Harga"
          />
        </div>


        {/* ==========================================
            INFO
        ========================================== */}

        <div
          className="
            rounded-2xl
            border
            border-[var(--brand-primary)]/15
            bg-[var(--brand-primary-soft)]/40
            px-5
            py-4
          "
        >

          <div
            className="
              flex
              items-start
              gap-3
            "
          >

            <Puzzle
              size={18}
              className="
                mt-0.5
                shrink-0
                text-[var(--brand-primary)]
              "
            />


            <div>

              <p
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >

                Add-on Module berasal dari
                Menu Level 4

              </p>


              <p
                className="
                  mt-1
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >

                Pilih menu level 4 yang ingin
                dijadikan fitur premium,
                kemudian tentukan harga
                langganan bulanan dan tahunan.

              </p>
            </div>
          </div>
        </div>

        {/* ==========================================
            LIST
        ========================================== */}

        <PricingList
          items={pricing.rows}
          onEdit={pricing.openEdit}
          onDelete={pricing.remove}
        />


        {/* ==========================================
            DRAWER
        ========================================== */}

        {addPricingAction}
        {pricingDrawer}
      </div>
    </AdminGuard>
  );
}