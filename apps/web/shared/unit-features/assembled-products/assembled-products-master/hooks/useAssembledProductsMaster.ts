//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-master\hooks\useAssembledProductsMaster.ts
//===============================================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getAssembledProducts,
  toggleAssembledProductPublish,
  toggleAssembledProductActive,
  deleteAssembledProduct,
} from "../services/assembledProductsMaster.service";

import {
  filterAssembledProducts,
  getAssembledProductSummary,
  hasAssembledProductFilters,
} from "../utils/assembledProductsMaster.utils";

import type {
  AssembledProduct,
  AssembledProductFilters,
  AssembledProductMode,
  AssembledProductStatus,
} from "../types/assembledProductsMaster.types";

/* ============================================================
   PARAMS
============================================================ */

type UseAssembledProductsMasterParams = {
  mode: AssembledProductMode;
  entityId: string;
  apiEndpoint: string;
};

/* ============================================================
   CONFIRM ACTION
============================================================ */

type ConfirmAction =
  | "publish"
  | "unpublish"
  | "toggle"
  | "delete"
  | null;

/* ============================================================
   HOOK
============================================================ */

export function useAssembledProductsMaster({
  mode,
  entityId,
  apiEndpoint,
}: UseAssembledProductsMasterParams) {
  const [
    items,
    setItems,
  ] = useState<AssembledProduct[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<string | null>(null);

  const [
    search,
    setSearch,
  ] = useState("");

  const [
    status,
    setStatus,
  ] = useState<AssembledProductStatus>("");

  const [
    onlyIncomplete,
    setOnlyIncomplete,
  ] = useState(false);

  /* ==========================================================
     CONFIRM STATE
  ========================================================== */

  const [
    confirmTarget,
    setConfirmTarget,
  ] = useState<AssembledProduct | null>(null);

  const [
    confirmAction,
    setConfirmAction,
  ] = useState<ConfirmAction>(null);

  const [
    confirmLoading,
    setConfirmLoading,
  ] = useState(false);

  /* ==========================================================
     LOAD
  ========================================================== */

  const loadItems = useCallback(
    async () => {
      if (!entityId) {
        setItems([]);

        setError(
          mode === "TENANT"
            ? "Tenant aktif belum tersedia."
            : "Unit usaha aktif belum tersedia.",
        );

        setLoading(false);

        return;
      }

      try {
        setLoading(true);
        setError(null);

        const data =
          await getAssembledProducts({
            mode,
            entityId,
            apiEndpoint,
          });

        setItems(data);
      } catch (err: unknown) {
        console.error(
          "[Assembled Products]",
          err,
        );

        setError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat memuat produk rakitan.",
        );
      } finally {
        setLoading(false);
      }
    },
    [
      mode,
      entityId,
      apiEndpoint,
    ],
  );

  /* ==========================================================
     LOAD WHEN ENTITY READY
  ========================================================== */

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  /* ==========================================================
     FILTERS
  ========================================================== */

  const filters =
    useMemo<AssembledProductFilters>(
      () => ({
        search,
        status,
        onlyIncomplete,
      }),
      [
        search,
        status,
        onlyIncomplete,
      ],
    );

  /* ==========================================================
     FILTERED ITEMS
  ========================================================== */

  const filteredItems =
    useMemo(
      () =>
        filterAssembledProducts(
          items,
          filters,
        ),
      [
        items,
        filters,
      ],
    );

  /* ==========================================================
     SUMMARY
  ========================================================== */

  const summary =
    useMemo(
      () =>
        getAssembledProductSummary(
          items,
        ),
      [items],
    );

  /* ==========================================================
     FILTER STATE
  ========================================================== */

  const hasFilters =
    useMemo(
      () =>
        hasAssembledProductFilters(
          filters,
        ),
      [filters],
    );

  const resetFilters =
    useCallback(() => {
      setSearch("");
      setStatus("");
      setOnlyIncomplete(false);
    }, []);

  /* ==========================================================
     FILTER ACTIONS
  ========================================================== */

  const updateSearch =
    useCallback(
      (value: string) => {
        setSearch(value);
      },
      [],
    );

  const updateStatus =
    useCallback(
      (value: string) => {
        setStatus(
          value as AssembledProductStatus,
        );
      },
      [],
    );

  const updateOnlyIncomplete =
    useCallback(
      (value: boolean) => {
        setOnlyIncomplete(value);
      },
      [],
    );

  /* ==========================================================
     OPEN CONFIRM
  ========================================================== */

  const openConfirm =
    useCallback(
      (
        product: AssembledProduct,
        action: Exclude<
          ConfirmAction,
          null
        >,
      ) => {
        setConfirmTarget(product);
        setConfirmAction(action);
      },
      [],
    );

  /* ==========================================================
     CLOSE CONFIRM
  ========================================================== */

  const closeConfirm =
    useCallback(() => {
      if (confirmLoading) {
        return;
      }

      setConfirmTarget(null);
      setConfirmAction(null);
    }, [confirmLoading]);

  /* ==========================================================
     CONFIRM ACTION
  ========================================================== */

  const handleConfirm =
    useCallback(
      async () => {
        if (
          !confirmTarget ||
          !confirmAction ||
          confirmLoading
        ) {
          return;
        }

        setConfirmLoading(true);

        try {
          /* ==================================================
             PUBLISH / UNPUBLISH
          ================================================== */

          if (
            confirmAction === "publish" ||
            confirmAction === "unpublish"
          ) {
            await toggleAssembledProductPublish(
              apiEndpoint,
              mode,
              entityId,
              confirmTarget,
            );

            setItems((prev) =>
              prev.map((item) =>
                item.id ===
                confirmTarget.id
                  ? {
                      ...item,
                      is_published:
                        confirmAction ===
                        "publish",
                    }
                  : item,
              ),
            );
          }

          /* ==================================================
             DELETE
          ================================================== */

          else if (
            confirmAction === "delete"
          ) {
            await deleteAssembledProduct(
              apiEndpoint,
              mode,
              entityId,
              confirmTarget.id,
            );

            setItems((prev) =>
              prev.filter(
                (item) =>
                  item.id !==
                  confirmTarget.id,
              ),
            );
          }

          /* ==================================================
             ACTIVE / INACTIVE
          ================================================== */

          else if (
            confirmAction === "toggle"
          ) {
            await toggleAssembledProductActive(
              apiEndpoint,
              mode,
              entityId,
              confirmTarget.id,
            );

            setItems((prev) =>
              prev.map((item) =>
                item.id ===
                confirmTarget.id
                  ? {
                      ...item,
                      is_active:
                        item.is_active ===
                        false
                          ? true
                          : false,
                    }
                  : item,
              ),
            );
          }

          setConfirmTarget(null);
          setConfirmAction(null);
        } catch (err) {
          console.error(
            "ASSEMBLED CONFIRM ERROR:",
            err,
          );

          alert(
            err instanceof Error
              ? err.message
              : "Gagal memproses produk rakitan.",
          );
        } finally {
          setConfirmLoading(false);
        }
      },
      [
        apiEndpoint,
        mode,
        entityId,
        confirmTarget,
        confirmAction,
        confirmLoading,
      ],
    );

  /* ==========================================================
     RETURN
  ========================================================== */

  return {
    /* Data */
    items,
    filteredItems,
    summary,

    /* Loading */
    loading,

    /* Error */
    error,

    /* Filters */
    search,
    status,
    onlyIncomplete,
    hasFilters,

    /* Confirmation */
    confirmTarget,
    confirmAction,
    confirmLoading,

    /* Actions */
    loadItems,
    openConfirm,
    closeConfirm,
    handleConfirm,

    setSearch: updateSearch,
    setStatus: updateStatus,
    setOnlyIncomplete:
      updateOnlyIncomplete,

    resetFilters,
  };
}