//======================================================
// apps\web\app\admin\konfigurasi\konfigurasi-bidang-usaha\MenusPage.tsx
//======================================================

"use client";

import {
  useState,
} from "react";

import {
  useRouter,
} from "next/navigation";

import {
  ArrowLeft,
  Briefcase,
  CirclePlus,
  FolderTree,
  Plus,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";

import ActionButton from "@/components/ui/buttons/ActionButton";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import EmptyState from "@/components/ui/common/EmptyState";

import BidangUsahaCard from "./components/BidangUsahaCard";
import BidangUsahaConfirmModal from "./components/BidangUsahaConfirmModal";
import KonfigurasiForm from "./components/KonfigurasiForm";

import useMenus from "./hooks/useMenus";

/* =====================================================
   COMPONENT
===================================================== */

export default function MenusPage() {

  const router =
    useRouter();

  const menus =
    useMenus();

  const [

    showForm,

    setShowForm,

  ] = useState(false);

  return (

    <div
      className="
        px-6
        pb-24
        space-y-6
      "
    >

      <PageHeader
        title="Konfigurasi Menu Bidang Usaha"
        subtitle="Menentukan struktur menu yang digunakan oleh setiap Bidang Usaha."
        icon={FolderTree}
        actions={
          <ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard
          icon={<Briefcase size={21} />}
          title="Sudah Dikonfigurasi"
          value={menus.configs.length}
          description="Bidang usaha dengan konfigurasi menu"
          tone="success"
          variant="glass"
        />
        <SummaryCard
          icon={<CirclePlus size={21} />}
          title="Belum Dikonfigurasi"
          value={menus.availableBidangUsaha.length}
          description="Bidang usaha yang bisa dikonfigurasi"
          tone="warning"
          variant="glass"
        />
        <SummaryCard
          icon={<FolderTree size={21} />}
          title="Master Menu"
          value={menus.masterMenus.length}
          description="Jumlah menu dalam katalog Master Menu"
          tone="info"
          variant="glass"
        />
      </div>

      {
        menus.configs.length > 0 && (

          <div className="space-y-4">

            {
              [...menus.configs]
                .sort((a, b) => {

                  const bidangA =
                    menus.bidangUsaha.find(
                      (item) =>
                        item.id ===
                        a.bidang_usaha_id,
                    );

                  const bidangB =
                    menus.bidangUsaha.find(
                      (item) =>
                        item.id ===
                        b.bidang_usaha_id,
                    );

                  return (
                    (bidangA?.sort_order ?? 0) -
                    (bidangB?.sort_order ?? 0)
                  );

                })
                .map((config) => {

                  const bidang =
                    menus.bidangUsaha.find(
                      (item) =>
                        item.id ===
                        config.bidang_usaha_id,
                    );

                  if (!bidang) {
                    return null;
                  }

                  return (
                    <BidangUsahaCard
                      key={bidang.id}
                      bidang={bidang}
                      menus={menus}
                    />
                  );

                })
            }

          </div>

        )
      }

      {
        menus.configs.length === 0 &&

        !showForm && (

          <EmptyState

            title="Belum Ada Konfigurasi"

            description="Klik tombol 'Tambah Konfigurasi' untuk membuat konfigurasi."

          />

        )
      }

      <StickyActionCard
        icon={<Briefcase size={18} />}
        title="Konfigurasi Bidang Usaha"
        description="Pilih bidang usaha dan tentukan menu utama yang akan digunakan."
        action={
          <ActionButton
            icon={Plus}
            aria-expanded={showForm}
            onClick={() => setShowForm(true)}
          >
            Tambah Konfigurasi
          </ActionButton>
        }
      />

      {showForm && (
        <KonfigurasiForm menus={menus} onClose={() => setShowForm(false)} />
      )}

      <BidangUsahaConfirmModal

        open={
          menus.confirmOpen
        }

        onClose={
          menus.cancelConfirm
        }

        loading={
          menus.saving
        }

        actionType={
          menus.confirmAction
        }

        onConfirm={
          menus.confirmActionHandler
        }

      />

    </div>

  );

}