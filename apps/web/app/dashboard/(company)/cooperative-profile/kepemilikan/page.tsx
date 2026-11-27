//=================================================================
// apps\web\app\dashboard\(company)\cooperative-profile\kepemilikan\page.tsx
//=================================================================

"use client";

import {
  useRouter,
} from "next/navigation";

import {
  useOwnership,
  OwnershipHeader,
  OwnershipTable,
  OwnershipEmptyState,
  OwnershipDeleteModal,
} from "@/shared/base-features/ownership";

/* =====================================================
   PAGE
===================================================== */

export default function CooperativeOwnershipPage() {

  const router =
    useRouter();

  const ownership =
    useOwnership(
      "koperasi",
    );

  const isEmpty =
    !ownership.loading &&
    ownership.data.length === 0;

  return (
    <div
      className="
        px-2
        pb-24
        space-y-6
      "
    >

      <OwnershipHeader
        mode="koperasi"
        onAdd={
          ownership.openCreate
        }
      />

      {/* ==================================================
          CONTENT
      ================================================== */}

      {ownership.loading ? (

        <div
          className="
            rounded-3xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface)]
            p-16
            text-center
            text-sm
            text-[var(--text-soft)]
          "
        >
          Memuat data...
        </div>

      ) : isEmpty ? (

        <OwnershipEmptyState
          mode="koperasi"
          onCreate={
            ownership.openCreate
          }
        />

      ) : (

        <OwnershipTable
          mode="koperasi"
          data={
            ownership.data
          }
          loading={
            ownership.loading
          }
          onDelete={
            ownership.openDelete
          }
          onDetail={
            (id) =>
              router.push(
                `/dashboard/anggota-shu/anggota/${id}`,
              )
          }
        />

      )}

      {/* ==================================================
          DELETE
      ================================================== */}

      <OwnershipDeleteModal
        open={
          !!ownership.targetId
        }
        loading={
          ownership.deleteLoading
        }
        onClose={
          ownership.closeDelete
        }
        onConfirm={
          ownership.remove
        }
      />

    </div>
  );
}