//=================================================
// apps\web\shared\unit-features\pesanan\Orders.tsx
//=================================================
"use client";

import {
  useContext,
  useMemo,
  useState,
} from "react";

import {
  ArrowLeft,
  ShoppingCart,
} from "lucide-react";

import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

import {
  DashboardContext,
} from "@/app/dashboard/_core/DashboardContext";

import OrderList from "./components/OrderList";
import OrderSendKasirModal from "./components/OrderSendKasirModal";
import OrderConfirmModal from "./components/OrderConfirmModal";

import {
  useOrders,
} from "./hooks/Orders.hooks";

import type {
  Order,
  OrdersProps,
  OrderPeriod,
} from "./types/Orders.types";
//==================================================================
// COMPONENT
//==================================================================

export default function Orders({
  mode,
  showHeader = true,
  entityLabel,
  entityId,
  fetchUrl,
  saveUrl,
  basePath,
  backUrl,
  itemLabel = "Pesanan",
}: OrdersProps) {
  const router = useRouter();

  const {
    activeUnit,
    tenant,
  } = useContext(
    DashboardContext,
  );

  //================================================================
  // CONTEXT LABEL
  //================================================================

  const resolvedEntityLabel =
    mode === "UNIT"
      ? activeUnit?.nama_unit ||
        entityLabel
      : entityLabel;

  //================================================================
  // HOOK
  //================================================================

  const {
    data,
    filtered,
    summary,

    filter,
    setFilter,

    viewMode,
    setViewMode,

    loading,
    errorMessage,

    sendId,
    setSendId,

    deleteId,
    setDeleteId,

    expandedRows,

    sendToKasir,
    remove,

    toggleExpanded,

    clearError,
  } = useOrders({
    mode,
    entityId,
    fetchUrl,
    saveUrl,
  });

  //================================================================
  // LOCAL UI STATE
  //================================================================

  const [
    openSendModal,
    setOpenSendModal,
  ] = useState(false);

  const [
    openDeleteModal,
    setOpenDeleteModal,
  ] = useState(false);

  //================================================================
  // SELECTED ORDER
  //================================================================

  const selectedSendOrder =
    useMemo(
      () =>
        data.find(
          (order) =>
            order.id ===
            sendId,
        ),
      [data, sendId],
    );

  const selectedDeleteOrder =
    useMemo(
      () =>
        data.find(
          (order) =>
            order.id ===
            deleteId,
        ),
      [data, deleteId],
    );

  //================================================================
  // CREATE
  //================================================================

  const handleCreate =
    () => {
      clearError();

      router.push(
        `${basePath}/create`,
      );
    };

  //================================================================
  // EDIT
  //================================================================

  const handleEdit = (
    order: Order,
  ) => {
    clearError();

    router.push(
      `${basePath}/${order.id}/edit`,
    );
  };

  //================================================================
  // PREVIEW
  //================================================================

  const handlePreview =
    (order: Order) => {
      router.push(
        `${basePath}/${order.id}/preview`,
      );
    };

  //================================================================
  // SEND TO KASIR
  //================================================================

  const openSendConfirm =
    (id: string) => {
      clearError();

      setSendId(id);
      setOpenSendModal(true);
    };

  const closeSendConfirm =
    () => {
      setOpenSendModal(false);
      setSendId(null);
    };

  const handleSendToKasir =
    async () => {
      if (!sendId) {
        return;
      }

      const success =
        await sendToKasir(
          sendId,
        );

      if (success) {
        closeSendConfirm();
      }
    };

  //================================================================
  // DELETE
  //================================================================

  const openDeleteConfirm =
    (id: string) => {
      clearError();

      setDeleteId(id);
      setOpenDeleteModal(true);
    };

  const closeDeleteConfirm =
    () => {
      setOpenDeleteModal(false);
      setDeleteId(null);
    };

  const handleDelete =
    async () => {
      if (!deleteId) {
        return;
      }

      const success =
        await remove(
          deleteId,
        );

      if (success) {
        closeDeleteConfirm();
      }
    };

  //================================================================
  // BACK
  //================================================================

  const handleBack =
    () => {
      if (backUrl) {
        router.push(
          backUrl,
        );

        return;
      }

      router.back();
    };

  //================================================================
  // RENDER
  //================================================================

  return (
    <div
      className="
        min-h-screen
        space-y-6
        px-3
        pb-32
        text-[var(--fg)]
        sm:px-4
      "
    >
      {/* ==========================================================
          HEADER
      ========================================================== */}

      {showHeader && (
        <PageHeader
          title={`${itemLabel} Management`}
          subtitle={`Kelola ${itemLabel.toLowerCase()} untuk ${resolvedEntityLabel}`}
          icon={
            <ShoppingCart
              size={20}
            />
          }
          gradient
          className="mt-6"
          actions={
            <ActionButton
              variant="secondary"
              icon={
                <ArrowLeft
                  size={16}
                />
              }
              onClick={
                handleBack
              }
            >
              Kembali
            </ActionButton>
          }
        />
      )}

      {/* ==========================================================
          ERROR
      ========================================================== */}

      {errorMessage && (
        <GlassCard
          className="
            border
            border-red-500/20
            bg-red-500/5
            p-4
          "
        >
          <div
            className="
              flex
              items-center
              justify-between
              gap-3
            "
          >
            <div
              className="
                text-sm
                text-red-500
              "
            >
              {errorMessage}
            </div>

            <button
              type="button"
              onClick={
                clearError
              }
              className="
                text-xs
                font-medium
                text-red-500
                hover:underline
              "
            >
              Tutup
            </button>
          </div>
        </GlassCard>
      )}

      {/* ==========================================================
          LIST
      ========================================================== */}

      <OrderList
        mode={mode}
        data={filtered}
        summary={summary}
        loading={loading}
        viewMode={viewMode}
        search={filter.search}
        status={filter.status}
        paymentStatus={
          filter.payment_status
        }
        productionStatus={
          filter.production_status
        }
        period={filter.period}
        dateFrom={filter.dateFrom}
        dateTo={filter.dateTo}
        expandedRows={
          expandedRows
        }
        listTitle={`Daftar ${itemLabel}`}
        entityLabel={
          resolvedEntityLabel
        }
        emptyTitle={`Belum ada ${itemLabel.toLowerCase()}`}
        emptyDescription={`Belum ada data ${itemLabel.toLowerCase()} untuk ${resolvedEntityLabel}.`}
        onSearchChange={(
          value,
        ) =>
          setFilter(
            (current) => ({
              ...current,
              search: value,
            }),
          )
        }
        onStatusChange={(
          value,
        ) =>
          setFilter(
            (current) => ({
              ...current,
              status: value,
            }),
          )
        }
        onPaymentStatusChange={(
          value,
        ) =>
          setFilter(
            (current) => ({
              ...current,
              payment_status:
                value,
            }),
          )
        }
        onProductionStatusChange={(
          value,
        ) =>
          setFilter(
            (current) => ({
              ...current,
              production_status:
                value,
            }),
          )
        }
        onPeriodChange={(period: OrderPeriod) =>
          setFilter((current) => ({ ...current, period }))
        }
        onDateFromChange={(dateFrom) =>
          setFilter((current) => ({ ...current, dateFrom }))
        }
        onDateToChange={(dateTo) =>
          setFilter((current) => ({ ...current, dateTo }))
        }
        onViewModeChange={
          setViewMode
        }
        onToggleRow={
          toggleExpanded
        }
        onAdd={
          handleCreate
        }
        onPreview={
          handlePreview
        }
        onEdit={
          handleEdit
        }
        onDelete={
          openDeleteConfirm
        }
        onSendToKasir={
          openSendConfirm
        }
      />

      {/* ==========================================================
          SEND TO KASIR
      ========================================================== */}

      <OrderSendKasirModal
        open={
          openSendModal
        }
        loading={loading}
        orderNumber={
          selectedSendOrder?.order_number
        }
        onClose={
          closeSendConfirm
        }
        onConfirm={
          handleSendToKasir
        }
      />

      {/* ==========================================================
          DELETE
      ========================================================== */}

      <OrderConfirmModal
        open={
          openDeleteModal
        }
        loading={loading}
        orderNumber={
          selectedDeleteOrder?.order_number
        }
        onClose={
          closeDeleteConfirm
        }
        onConfirm={
          handleDelete
        }
      />
    </div>
  );
}
