//===============================================================================
// apps\web\shared\unit-features\assembled-products\assembled-products-detail\hooks\useAssembledProductDetail.ts
//===============================================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import useDashboard from "@/app/dashboard/_core/useDashboard";

import {
  getAssembledProductDetail,
} from "../services/assembledProductDetail.service";

import type {
  AssembledProductDetail,
  AssembledProductDetailContext,
  AssembledProductDetailMode,
  AssembledProductDetailProps,
} from "../types/assembledProductDetail.types";

/* ============================================================
   HOOK
============================================================ */

export default function useAssembledProductDetail({
  mode = "UNIT",
  entityId,
  productId,
  companyId,
  apiEndpoint,
  basePath,
  showBackButton = false,
  onBack,
  onEdit,
}: AssembledProductDetailProps) {
  const router = useRouter();

  const { user } =
    useDashboard();

  const API =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api";

  /* ============================================================
     CONTEXT
  ============================================================ */

  const resolvedEntityId =
    entityId ??
    (mode === "TENANT"
      ? user?.tenant_id
      : undefined);

  const resolvedApiEndpoint =
    apiEndpoint ??
    `${API}/assembled-products`;

  const context =
    useMemo<AssembledProductDetailContext>(
      () => ({
        mode,
        entityId:
          resolvedEntityId ?? "",
        companyId,
      }),
      [
        mode,
        resolvedEntityId,
        companyId,
      ],
    );

  /* ============================================================
     DATA
  ============================================================ */

  const [
    item,
    setItem,
  ] = useState<AssembledProductDetail | null>(
    null,
  );

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<string | null>(
    null,
  );

  /* ============================================================
     LOAD
  ============================================================ */

  const loadItem =
    useCallback(async () => {
      if (!resolvedEntityId) {
        setItem(null);

        setError(
          mode === "TENANT"
            ? "Tenant aktif belum tersedia."
            : "Unit usaha aktif belum tersedia.",
        );

        setLoading(false);

        return;
      }

      if (!productId) {
        setItem(null);

        setError(
          "ID produk rakitan tidak tersedia.",
        );

        setLoading(false);

        return;
      }

      try {
        setLoading(true);
        setError(null);

        const data =
          await getAssembledProductDetail({
            apiEndpoint:
              resolvedApiEndpoint,

            context,

            productId,
          });

        setItem(data);
      } catch (
        err: unknown
      ) {
        console.error(
          "[Assembled Product Detail]",
          err,
        );

        setItem(null);

        setError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat memuat detail produk rakitan.",
        );
      } finally {
        setLoading(false);
      }
    }, [
      context,
      mode,
      productId,
      resolvedApiEndpoint,
      resolvedEntityId,
    ]);

  /* ============================================================
     LOAD WHEN READY
  ============================================================ */

  useEffect(() => {
    void loadItem();
  }, [loadItem]);

  /* ============================================================
     NAVIGATION
  ============================================================ */

  const handleBack =
    useCallback(() => {
      if (onBack) {
        onBack();
        return;
      }

      router.back();
    }, [
      onBack,
      router,
    ]);

  const handleEdit =
    useCallback(() => {
      if (!item) {
        return;
      }

      if (onEdit) {
        onEdit(item);
        return;
      }

      if (
        basePath &&
        item.id
      ) {
        router.push(
          `${basePath}/assembled-products/${encodeURIComponent(
            item.id,
          )}/edit`,
        );

        return;
      }

      router.push(
        `/dashboard/${encodeURIComponent(
          context.entityId,
        )}/persediaan/assembled-products/${encodeURIComponent(
          item.id,
        )}/edit`,
      );
    }, [
      basePath,
      context.entityId,
      item,
      onEdit,
      router,
    ]);

  /* ============================================================
     DERIVED
  ============================================================ */

  const componentCount =
    useMemo(
      () =>
        item?.component_count ??
        item?.components?.length ??
        0,
      [item],
    );

  const hasComponents =
    componentCount > 0;

  const gallery =
    useMemo(
      () =>
        item?.gallery ?? [],
      [item],
    );

  const hasMedia =
    gallery.length > 0;

  /* ============================================================
     RETURN
  ============================================================ */

  return {
    /* ==========================================================
       CONTEXT
    ========================================================== */

    context,

    mode,

    entityId:
      resolvedEntityId,

    tenantId:
      mode === "TENANT"
        ? resolvedEntityId
        : undefined,

    unitUuid:
      mode === "UNIT"
        ? resolvedEntityId
        : undefined,

    companyId,

    /* ==========================================================
       DATA
    ========================================================== */

    item,

    componentCount,

    hasComponents,

    gallery,

    hasMedia,

    /* ==========================================================
       STATE
    ========================================================== */

    loading,

    error,

    /* ==========================================================
       ACTIONS
    ========================================================== */

    loadItem,

    handleBack,

    handleEdit,

    /* ==========================================================
       NAVIGATION
    ========================================================== */

    router,

    showBackButton,

    basePath,

    apiEndpoint:
      resolvedApiEndpoint,
  };
}
