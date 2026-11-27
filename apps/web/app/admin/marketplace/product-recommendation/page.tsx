// ======================================================
// apps\web\app\admin\marketplace\product-recommendation\page.tsx
// ======================================================

"use client";

import {
  useState,
} from "react";

import {
  ArrowLeft,
} from "lucide-react";
import { useRouter } from "next/navigation";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";

import ProductRecommendationList from "./components/ProductRecommendationList";
import ProductRecommendationForm from "./components/ProductRecommendationForm";
import ProductRecommendationConfirmModal from "./components/ProductRecommendationConfirmModal";

import {
  useProductRecommendations,
} from "./hooks/ProductRecommendation.hooks";

import type {
  ProductRecommendation,
  ProductRecommendationActionType,
  ProductRecommendationType,
} from "./types/ProductRecommendation.types";

// =====================================================
// PAGE
// =====================================================

export default function ProductRecommendationPage() {
  const {
    data,
    loading,
    errorMessage,
    save,
    remove,
    toggle,
    clearError,
  } = useProductRecommendations();

  // ===================================================
  // STATE
  // ===================================================
  const router = useRouter();
  const [openList, setOpenList] = useState(true);
  const [openDrawer, setOpenDrawer] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [recommendationType, setRecommendationType] =
    useState<ProductRecommendationType>(
      "SIMILAR",
    );

  const [itemLimit, setItemLimit] = useState(8);
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [actionType, setActionType] = useState<ProductRecommendationActionType | null>(null);
  const [openModal, setOpenModal] = useState(false);

  // ===================================================
  // RESET FORM
  // ===================================================

  const resetForm = () => {
    setName("");
    setCode("");
    setRecommendationType("SIMILAR");
    setItemLimit(8);
    setSortOrder(0);
    setIsActive(true);
    setEditId(null);
  };

  // ===================================================
  // CREATE
  // ===================================================

  const handleCreate = () => {
    if (loading) {
      return;
    }

    resetForm();
    clearError();
    setOpenDrawer(true);
  };

  // ===================================================
  // EDIT
  // ===================================================

  const handleEdit = (
    item: ProductRecommendation,
  ) => {
    if (loading) {
      return;
    }

    setEditId(item.id);
    setName(item.name ?? "");
    setCode(item.code ?? "");
    setRecommendationType(item.recommendation_type);
    setItemLimit(item.item_limit ?? 8);
    setSortOrder(item.sort_order ?? 0);
    setIsActive(item.is_active !== false);
    clearError();
    setOpenDrawer(true);
  };

  // ===================================================
  // CLOSE DRAWER
  // ===================================================

  const handleCloseDrawer = () => {
    if (loading) {
      return;
    }

    resetForm();
    setOpenDrawer(false);
  };

  // ===================================================
  // SAVE
  // ===================================================

  const handleSave = async () => {
    if (
      loading ||
      !name.trim() ||
      !code.trim()
    ) {
      return;
    }

    try {
      await save(
        {
          name: name.trim(),
          code: code.trim(),
          recommendation_type:
            recommendationType,
          item_limit: itemLimit,
          sort_order: sortOrder,
          is_active: isActive,
          config: {},
        },
        editId,
      );

      resetForm();
      setOpenDrawer(false);
    } catch {
      // Error ditangani oleh hook.
    }
  };

  // ===================================================
  // OPEN CONFIRM
  // ===================================================

  const handleOpenConfirm = (
    id: string,
    type: ProductRecommendationActionType,
  ) => {
    if (loading) {
      return;
    }

    setActionId(id);
    setActionType(type);
    clearError();
    setOpenModal(true);
  };

  // ===================================================
  // CLOSE CONFIRM
  // ===================================================

  const handleCloseConfirm = () => {
    if (loading) {
      return;
    }

    setOpenModal(false);
    setActionId(null);
    setActionType(null);
  };

  // ===================================================
  // CONFIRM ACTION
  // ===================================================

  const handleConfirm = async () => {
    if (
      loading ||
      !actionId ||
      !actionType
    ) {
      return;
    }

    try {
      if (actionType === "delete") {
        await remove(actionId);
      }

      if (actionType === "toggle") {
        await toggle(actionId);
      }

      setOpenModal(false);
      setActionId(null);
      setActionType(null);
    } catch {
      // Error ditangani oleh hook.
    }
  };

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
      "
    >
      {/* =================================================
          PAGE HEADER
      ================================================= */}

      <PageHeader
        className="mt-6"
        actions={
          <ActionButton
            variant="secondary"
            icon={ArrowLeft}
            onClick={() => router.back()}
            disabled={loading}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* =================================================
          ERROR
      ================================================= */}

      {errorMessage && (
        <GlassCard
          className="
            border-red-500/30
            bg-red-500/5
            px-4
            py-3
          "
        >
          <div className="flex items-start justify-between gap-3">
            <p
              className="
                text-xs
                font-medium
                text-red-500
              "
            >
              {errorMessage}
            </p>

            <button
              type="button"
              onClick={clearError}
              className="
                shrink-0
                text-[10px]
                font-semibold
                text-red-500
                hover:underline
              "
            >
              Tutup
            </button>
          </div>
        </GlassCard>
      )}

      {/* =================================================
          LIST
      ================================================= */}

      <ProductRecommendationList
        data={data ?? []}
        openList={openList}
        onToggleList={() =>
          setOpenList(
            (current) => !current,
          )
        }
        loading={loading}
        onAdd={handleCreate}
        onEdit={handleEdit}
        onDelete={(id) =>
          handleOpenConfirm(
            id,
            "delete",
          )
        }
        onToggle={(id) =>
          handleOpenConfirm(
            id,
            "toggle",
          )
        }
      />

      {/* =================================================
          FORM
      ================================================= */}

      <ProductRecommendationForm
        open={openDrawer}
        onClose={handleCloseDrawer}
        loading={loading}
        editId={editId}
        name={name}
        code={code}
        recommendationType={
          recommendationType
        }
        itemLimit={itemLimit}
        sortOrder={sortOrder}
        isActive={isActive}
        onNameChange={setName}
        onCodeChange={setCode}
        onRecommendationTypeChange={
          setRecommendationType
        }
        onItemLimitChange={
          setItemLimit
        }
        onSortOrderChange={
          setSortOrder
        }
        onIsActiveChange={
          setIsActive
        }
        onSave={handleSave}
      />

      {/* =================================================
          CONFIRM MODAL
      ================================================= */}

      <ProductRecommendationConfirmModal
        open={openModal}
        onClose={handleCloseConfirm}
        loading={loading}
        actionType={actionType}
        onConfirm={handleConfirm}
      />
    </div>
  );
}

