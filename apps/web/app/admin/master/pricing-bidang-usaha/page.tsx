//======================================================
// apps/web/app/admin/master/pricing/page.tsx
//======================================================

"use client";

import {
  ArrowLeft,
  Wallet,
  Plus,
  Check,
  X,
  Layers,
  DollarSign,
} from "lucide-react";

import { useRouter } from "next/navigation";

import {
  useEffect,
  useState,
} from "react";

import AdminGuard from "../../adminGuard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import StatCard from "@/components/ui/cards/StatCard";
import EmptyState from "./components/EmptyState";
import PricingForm from "./components/PricingForm";
import PricingList from "./components/PricingList";
import usePricing from "./hooks/usePricing";
import Drawer from "@/components/Drawer";
import type { BusinessFieldType } from "./types/pricing.types";

/* =====================================================
   PAGE
===================================================== */

export default function PricingPage() {
  const router = useRouter();

  /* =====================================================
     BIDANG USAHA
  ===================================================== */

  const [
    bidangUsaha,
    setBidangUsaha,
  ] = useState<
    BusinessFieldType[]
  >([]);

  useEffect(() => {

    async function load() {
      try {
        const res =
          await fetch(
            "/api/master/business-fields",
            {
              credentials: "include",
              cache: "no-store",
            },
          );

        if (!res.ok) {
          return;
        }

        const json = await res.json();
        setBidangUsaha(
          Array.isArray(json)
            ? json
            : [],
        );

      } catch (error) {
        console.error(
          "Gagal memuat Bidang Usaha:",
          error,
        );
      }
    }
    void load();
  }, []);

  /* =====================================================
     HOOK
  ===================================================== */

  const pricing = usePricing(bidangUsaha);
  /* =====================================================
     STATS
  ===================================================== */

  const totalBidang = pricing.rows.length;
  const totalTahunan = pricing.rows.reduce(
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
    );

  /* =====================================================
     DRAWER
  ===================================================== */

  const pricingDrawer = (

    <Drawer
      open={pricing.openForm}
      onClose={pricing.closeForm}
      title={
        pricing.selectedRow
          ? "Edit Pricing"
          : "Tambah Pricing"
      }

      description="
        Tentukan harga langganan
        tahunan dan bulanan
        untuk Bidang Usaha.
      "
      size="lg"
      footer={
        <div className="grid grid-cols-2 gap-2">
          <ActionButton variant="outline" icon={X} fullWidth onClick={pricing.closeForm} disabled={pricing.loading}>
            Batal
          </ActionButton>
          <ActionButton icon={Check} fullWidth loading={pricing.loading} onClick={pricing.submit} disabled={pricing.loading}>
            {pricing.loading ? "Menyimpan..." : "Simpan"}
          </ActionButton>
        </div>
      }
    >

      <PricingForm
        bidangUsaha={pricing.availableBidang}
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
      icon={<Wallet size={18} />}
      title="Tambah Pricing"
      description="Tetapkan harga langganan bulanan dan tahunan untuk bidang usaha."
      action={
        <ActionButton icon={Plus} onClick={pricing.openCreate}>
          Tambah Pricing
        </ActionButton>
      }
    />
  );

  /* =====================================================
     EMPTY
  ===================================================== */

  if (
    !pricing.loading &&
    totalBidang === 0 &&
    !pricing.openForm
  ) {

    return (
      <AdminGuard>
        <div
          className="
            px-2
            pb-24
            space-y-6
          "
        >
          <PageHeader
            title="Pricing"
            subtitle="
              Kelola harga langganan
              berdasarkan Bidang Usaha.
            "
            icon={Wallet}
            actions={
              <ActionButton
                variant="outline"
                icon={ArrowLeft}
                onClick={() =>
                  router.back()
                }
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

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <AdminGuard>
      <div
        className="
          px-2
          pb-24
          space-y-6
        "
      >
        <PageHeader
          title="Pricing"
          subtitle="
            Kelola harga langganan
            Bulanan dan Tahunan.
          "
          icon={Wallet}
          actions={
            <ActionButton
              variant="outline"
              icon={ArrowLeft}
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
            md:grid-cols-3
            gap-5
          "
        >

          <StatCard
            title="Total Bidang Usaha"
            value={
              totalBidang
            }
            icon={Layers}
            variant="info"
            note="Master Bidang Usaha"
          />

          <StatCard
            title="Total Harga Tahunan"
            value={`Rp ${
              totalTahunan.toLocaleString(
                "id-ID",
              )
            }`}
            icon={DollarSign}
            variant="success"
            note="Akumulasi Harga"
          />

          <StatCard
            title="Status"
            value="Pricing Aktif"
            icon={Wallet}
            variant="warning"
            note="Konfigurasi Sistem"
          />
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