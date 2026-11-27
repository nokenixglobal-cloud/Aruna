//==================================================
// apps\web\shared\unit-features\products\products-master\hooks\useProducts.ts
//==================================================

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  ConfirmAction,
  ProductItem,
} from "../types/product.types";

import {
  deleteProduct,
  deleteVariant,
  fetchProducts,
  toggleProductActive,
  toggleProductPublish,
  toggleVariantActive,
} from "../services/products.service";

import {
  isProductDraft,
  getProductCardStatus,
} from "../utils/product.utils";

type ProductType =
  | "SIMPLE"
  | "VARIANT";

type UseProductsParams = {
  mode: "TENANT" | "UNIT";
  tenantId?: string;
  unitUuid?: string;
  apiEndpoint: string;
  onSuccess?: () => void;
  productType: ProductType;
};

export function useProducts({
  mode,
  tenantId,
  unitUuid,
  apiEndpoint,
  onSuccess,
  productType,
}: UseProductsParams) {
  const [products, setProducts] =
    useState<ProductItem[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [search, setSearch] =
    useState("");

  const [status, setStatus] =
    useState("");

  const [confirmTarget, setConfirmTarget] =
    useState<ProductItem | null>(null);

  const [confirmAction, setConfirmAction] =
    useState<ConfirmAction>(null);

  const [confirmLoading, setConfirmLoading] =
    useState(false);

  const [
    variantConfirmTarget,
    setVariantConfirmTarget,
  ] = useState<{
    product: ProductItem;
    variantId: string;
  } | null>(null);

  const [
    variantConfirmLoading,
    setVariantConfirmLoading,
  ] = useState(false);

  /* ============================================================
     LOAD PRODUCTS
  ============================================================ */

  const loadProducts = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);

        const data =
          await fetchProducts(
            apiEndpoint,
            mode,
            tenantId,
            unitUuid,
          );

        console.log(
          "=== PRODUCTS FROM API ===",
        );
        console.log(
          JSON.stringify(
            data,
            null,
            2,
          ),
        );

        data.forEach((product) => {
          console.log(
            "PRODUCT:",
            product.name,
          );

          console.log(
            "product.units:",
            product.units,
          );

          product.variants?.forEach(
            (variant) => {
              console.log(
                "VARIANT:",
                variant.name,
              );

              console.log(
                "variant.units:",
                variant.units,
              );
            },
          );
        });

        setProducts(data);

        onSuccess?.();
      } catch (err: any) {
        console.error(
          "LOAD PRODUCTS ERROR:",
          err,
        );

        setError(
          err?.message ||
            "Terjadi kesalahan saat memuat produk.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      apiEndpoint,
      mode,
      tenantId,
      unitUuid,
      onSuccess,
    ],
  );

  useEffect(() => {
    if (
      (mode === "TENANT" &&
        !tenantId) ||
      (mode === "UNIT" &&
        !unitUuid)
    ) {
      return;
    }

    loadProducts();
  }, [
    mode,
    tenantId,
    unitUuid,
    loadProducts,
  ]);

  /* ============================================================
     PUBLISH / UNPUBLISH
  ============================================================ */

  const handlePublish = useCallback(
    async (product: ProductItem) => {
      try {
        await toggleProductPublish(
          apiEndpoint,
          mode,
          tenantId,
          unitUuid,
          product,
        );

        setProducts((prev) =>
          prev.map((item) =>
            item.id === product.id
              ? {
                  ...item,
                  is_published:
                    !item.is_published,
                }
              : item,
          ),
        );
      } catch (err) {
        console.error(
          "PUBLISH ERROR:",
          err,
        );

        alert(
          err instanceof Error
            ? err.message
            : "Gagal mengubah status publikasi produk.",
        );
      }
    },
    [
      apiEndpoint,
      mode,
      tenantId,
      unitUuid,
    ],
  );

  /* ============================================================
     VARIANT ACTIVE
  ============================================================ */

  const handleToggleVariantActive =
    useCallback(
      async (
        product: ProductItem,
        variantId: string,
      ) => {
        const variant =
          product.variants?.find(
            (item) =>
              item.id === variantId,
          );

        if (!variant) {
          return;
        }

        const action =
          variant.is_active === false
            ? "Aktifkan"
            : "Nonaktifkan";

        const confirmed =
          window.confirm(
            `${action} variant "${variant.name}"?`,
          );

        if (!confirmed) {
          return;
        }

        try {
          await toggleVariantActive(
            apiEndpoint,
            product.id,
            variantId,
          );

          setProducts((prev) =>
            prev.map((item) => {
              if (
                item.id !== product.id
              ) {
                return item;
              }

              return {
                ...item,
                variants:
                  item.variants?.map(
                    (
                      itemVariant,
                    ) =>
                      itemVariant.id ===
                      variantId
                        ? {
                            ...itemVariant,
                            is_active:
                              itemVariant.is_active ===
                              false
                                ? true
                                : false,
                          }
                        : itemVariant,
                  ),
              };
            }),
          );
        } catch (err) {
          console.error(
            "TOGGLE VARIANT ACTIVE ERROR:",
            err,
          );

          alert(
            err instanceof Error
              ? err.message
              : "Gagal mengubah status variant.",
          );
        }
      },
      [apiEndpoint],
    );

  /* ============================================================
     DELETE VARIANT
  ============================================================ */

  const handleDeleteVariant =
    useCallback(
      (
        product: ProductItem,
        variantId: string,
      ) => {
        const variant =
          product.variants?.find(
            (item) =>
              item.id === variantId,
          );

        if (!variant) {
          return;
        }

        setVariantConfirmTarget({
          product,
          variantId,
        });
      },
      [],
    );

  const closeVariantConfirm =
    useCallback(() => {
      if (variantConfirmLoading) {
        return;
      }

      setVariantConfirmTarget(null);
    }, [variantConfirmLoading]);

  const handleConfirmVariantDelete =
    useCallback(
      async () => {
        if (
          !variantConfirmTarget ||
          variantConfirmLoading
        ) {
          return;
        }

        setVariantConfirmLoading(
          true,
        );

        try {
          await deleteVariant(
            apiEndpoint,
            variantConfirmTarget.product.id,
            variantConfirmTarget.variantId,
            tenantId,
            unitUuid,
          );

          setProducts((prev) =>
            prev.map((item) => {
              if (
                item.id !==
                variantConfirmTarget
                  .product.id
              ) {
                return item;
              }

              return {
                ...item,
                variants:
                  item.variants?.filter(
                    (variant) =>
                      variant.id !==
                      variantConfirmTarget
                        .variantId,
                  ),
              };
            }),
          );

          closeVariantConfirm();
        } catch (err) {
          console.error(
            "DELETE VARIANT ERROR:",
            err,
          );

          alert(
            err instanceof Error
              ? err.message
              : "Gagal menghapus variant.",
          );
        } finally {
          setVariantConfirmLoading(
            false,
          );
        }
      },
      [
        apiEndpoint,
        variantConfirmTarget,
        variantConfirmLoading,
        tenantId,
        unitUuid,
        closeVariantConfirm,
      ],
    );

  /* ============================================================
     FILTERED PRODUCTS
  ============================================================ */

  const filteredProducts =
    useMemo(() => {
      const keyword =
        search
          .trim()
          .toLowerCase();

      return products.filter(
        (product) => {
          const productStatus =
            getProductCardStatus(
              product,
            );

          const matchesType =
            productType === "SIMPLE"
              ? product.price_mode ===
                "SINGLE"
              : product.price_mode ===
                "VARIANT";

          if (!matchesType) {
            return false;
          }

          if (
            keyword &&
            !product.name
              .toLowerCase()
              .includes(keyword)
          ) {
            return false;
          }

          if (
            status &&
            productStatus !== status
          ) {
            return false;
          }

          return true;
        },
      );
    }, [
      products,
      search,
      status,
      productType,
    ]);

  /* ============================================================
     SUMMARY
  ============================================================ */

  const summary =
    useMemo(() => {
      const typedProducts =
        products.filter(
          (product) =>
            productType === "SIMPLE"
              ? product.price_mode ===
                "SINGLE"
              : product.price_mode ===
                "VARIANT",
        );

      const total =
        typedProducts.length;

      const draft =
        typedProducts.filter(
          isProductDraft,
        ).length;

      const active =
        typedProducts.filter(
          (product) =>
            getProductCardStatus(
              product,
            ) === "aktif",
        ).length;

      const publicProducts =
        typedProducts.filter(
          (product) =>
            getProductCardStatus(
              product,
            ) === "public",
        ).length;

      const variant =
        typedProducts.filter(
          (product) =>
            product.price_mode ===
            "VARIANT",
        ).length;

      const lowStock =
        typedProducts.filter(
          (product) => {
            if (
              product.price_mode ===
              "VARIANT"
            ) {
              const stock =
                product.variants?.reduce(
                  (
                    sum,
                    variant,
                  ) =>
                    sum +
                    Number(
                      variant.stock ||
                        0,
                    ),
                  0,
                ) || 0;

              return (
                stock <=
                Number(
                  product.min_stock ||
                    0,
                )
              );
            }

            return (
              Number(
                product.stock || 0,
              ) <=
              Number(
                product.min_stock ||
                  0,
              )
            );
          },
        ).length;

      return {
        total,
        draft,
        active,
        public:
          publicProducts,
        variant,
        lowStock,
      };
    }, [
      products,
      productType,
    ]);

  /* ============================================================
     CONFIRM
  ============================================================ */

  const openConfirm =
    useCallback(
      (
        product: ProductItem,
        action: ConfirmAction,
      ) => {
        setConfirmTarget(product);
        setConfirmAction(action);
      },
      [],
    );

  const closeConfirm =
    useCallback(() => {
      if (confirmLoading) {
        return;
      }

      setConfirmAction(null);
      setConfirmTarget(null);
    }, [confirmLoading]);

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
          /* ----------------------------------------------------
             DELETE
          ---------------------------------------------------- */

          if (
            confirmAction ===
            "delete"
          ) {
            await deleteProduct(
              apiEndpoint,
              confirmTarget.id,
              mode,
              tenantId,
              unitUuid,
            );

            setProducts((prev) =>
              prev.filter(
                (item) =>
                  item.id !==
                  confirmTarget.id,
              ),
            );
          }

          /* ----------------------------------------------------
             PUBLISH / UNPUBLISH
          ---------------------------------------------------- */

          else if (
            confirmAction ===
              "publish" ||
            confirmAction ===
              "unpublish"
          ) {
            await toggleProductPublish(
              apiEndpoint,
              mode,
              tenantId,
              unitUuid,
              confirmTarget,
            );

            setProducts((prev) =>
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

          /* ----------------------------------------------------
             ACTIVE / NONACTIVE
          ---------------------------------------------------- */

          else if (
            confirmAction ===
            "toggle"
          ) {
            await toggleProductActive(
              apiEndpoint,
              mode,
              tenantId,
              unitUuid,
              confirmTarget.id,
            );

            setProducts((prev) =>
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

          closeConfirm();
        } catch (err) {
          console.error(
            "CONFIRM PRODUCT ERROR:",
            err,
          );

          alert(
            err instanceof Error
              ? err.message
              : "Gagal memproses produk.",
          );
        } finally {
          setConfirmLoading(
            false,
          );
        }
      },
      [
        apiEndpoint,
        mode,
        tenantId,
        unitUuid,
        confirmTarget,
        confirmAction,
        confirmLoading,
        closeConfirm,
      ],
    );

  /* ============================================================
     FILTER RESET
  ============================================================ */

  const resetFilters =
    useCallback(() => {
      setSearch("");
      setStatus("");
    }, []);

  const hasActiveFilters =
    Boolean(
      search || status,
    );

  /* ============================================================
     RETURN
  ============================================================ */

  return {
    products,
    filteredProducts,
    summary,

    loading,
    refreshing,
    error,

    search,
    setSearch,

    status,
    setStatus,

    hasActiveFilters,
    resetFilters,

    loadProducts,

    handlePublish,

    handleToggleVariantActive,
    handleDeleteVariant,

    variantConfirmTarget,
    variantConfirmLoading,
    closeVariantConfirm,
    handleConfirmVariantDelete,

    confirmTarget,
    confirmAction,
    confirmLoading,
    openConfirm,
    closeConfirm,
    handleConfirm,
  };
}