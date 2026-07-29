//==============================================================================
// D:\aruna\apps\web\components\company\units\products-master\ProductsMaster.tsx
//==============================================================================

"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import React from "react";
import {
  Loader2,
  AlertTriangle,
  Package,
  Plus,
  Layers,
  Boxes,
  AlertCircle,
  LayoutGrid, 
  List,
  Tag,
  ChevronDown, 
  ChevronRight,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ProductImportExcel from "@/components/company/units/products-master/ProductImportExcel";
import EmptyState from "@/components/ui/common/EmptyState";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";
import SmartImage from "@/components/ui/common/SmartImage";
import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";
import TextInput from "@/components/ui/forms/TextInput";
import SearchInput from "@/components/ui/forms/SearchInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import PublicProductCard from "@/components/public/product/ProductCard";

/* ================= CONFIG ================= */

const API_BASE =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(
    /\/api$/,
    ""
  );

/* ================= TYPES ================= */

type ProductItem = {
  id: string;
  name: string;
  is_published?: boolean;
  price?: number | null;
  stock?: number | null;
  unit?: string;
  min_stock?: number;
  price_mode: "SINGLE" | "VARIANT";
  is_active?: boolean;
  image_url?: string;
  variants?: {
    id?: string;
    name?: string;
    price?: number | null;
    stock?: number | null;
    stocks?: {
      warehouse_name: string;
      qty: number;
    }[];
  attributes?: {
    warna?: string;
    ukuran?: string;
    dimensi?: string;
  };    
  }[];
};

/* ================= PAGE ================= */

interface Props {
  unitId: string;
  basePath: string;
  apiEndpoint: string;
  onSuccess?: () => void;
}

export default function ProductsMaster({
  unitId,
  basePath,
  apiEndpoint,
}: Props) {
  
  const router = useRouter();
  if (!unitId) return null;
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* ===== FILTER STATE (FINAL & AMAN) ===== */
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>(""); // "" | aktif | nonaktif | draft
  const [type, setType] = useState<string>("");     // "" | SIMPLE | VARIANT
  const [onlyDraft, setOnlyDraft] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

  /* ===== CONFIRM ===== */
  const [confirmTarget, setConfirmTarget] = useState<ProductItem | null>(null);
  const [confirmAction, setConfirmAction] =
    useState<"delete" | "toggle" | null>(null);
  const [password, setPassword] = useState("");

  /* ================= LOAD ================= */

  const loadProducts = async () => {
    try {
      const res = await fetch(`${apiEndpoint}?unit_uuid=${unitId}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Gagal memuat produk");

      const result = await res.json();

      const normalized = (result.data || [])
        .map((p: any) => {
        const image =
          p.image_url ||
          (p.gallery && p.gallery.length ? p.gallery[0] : null);

        const fullImage = image
          ? image.startsWith("http")
            ? image
            : `${API_BASE}${image.startsWith("/") ? "" : "/"}${image}`
          : null;

        return {
          ...p,
          image_url: fullImage, // ✅ pastikan ini benar
          units: Array.isArray(p.units) ? p.units : [],
        };
      });

      setProducts(normalized);
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [unitId, apiEndpoint]);

  /* ================= PUBLIC ================= */
  const handlePublish = async (product: ProductItem) => {
    try {
      const res = await fetch(
        `${apiEndpoint}/${product.id}/${
          product.is_published ? "unpublish" : "publish"
        }?unit_uuid=${unitId}`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      if (!res.ok) throw new Error("Gagal update publish");

      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id
            ? {
                ...p,
                is_published: !p.is_published,
              }
            : p
        )
      );
    } catch (err) {
      console.error(err);
    }
  };
  /* ================= FILTER LOGIC (FINAL) ================= */

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const isVariant = p.price_mode === "VARIANT";

      const isDraft = isVariant
        ? !p.variants || p.variants.length === 0
        : !p.price;

      /* ---- Search ---- */
      if (search && !p.name.toLowerCase().includes(search.toLowerCase()))
        return false;

      /* ---- Draft quick filter ---- */
      if (onlyDraft && !isDraft) return false;

      /* ---- STATUS (Draft = Nonaktif) ---- */
      if (status === "aktif") {
        if (isDraft) return false;
        if (p.is_active === false) return false;
      }

      if (status === "nonaktif") {
        if (!isDraft && p.is_active !== false) return false;
      }

      if (status === "draft" && !isDraft) return false;

      /* ---- TIPE (MURNI BERDASARKAN price_mode) ---- */
      const mappedType = type === "SIMPLE" ? "SINGLE" : type;
      if (mappedType !== "" && p.price_mode !== mappedType) return false;

      return true;
    });
  }, [products, search, status, type, onlyDraft]);

  /* ================= CONFIRM HANDLER ================= */
    const handleConfirm = async () => {
      if (!confirmTarget || !confirmAction) return;

      try {
        const endpoint =
          confirmAction === "delete"
            ? `/api/products/${confirmTarget.id}`
            : `/api/products/${confirmTarget.id}/toggle-active`;

        const res = await fetch(endpoint, {
          method: confirmAction === "delete" ? "DELETE" : "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password }),
        });

        if (!res.ok) throw new Error("Gagal memproses data");

        /* 🔥 UPDATE STATE LANGSUNG */
        if (confirmAction === "delete") {
          setProducts((prev) =>
            prev.filter((item) => item.id !== confirmTarget.id)
          );
        } else {
          setProducts((prev) =>
            prev.map((item) =>
              item.id === confirmTarget.id
                ? {
                    ...item,
                    is_active: item.is_active === false ? true : false,
                  }
                : item
            )
          );
        }

        /* 🔥 TUTUP MODAL */
        setPassword("");
        setConfirmAction(null);
        setConfirmTarget(null);
      } catch (err) {
        console.error(err);
      }
    };
  /* ================= STATES ================= */

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mb-3" />
        <p className="text-sm text-muted-foreground">Memuat produk…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <AlertTriangle className="w-10 h-10 text-red-500 mb-4" />
        <p className="text-sm mb-4">{error}</p>
        <ActionButton onClick={() => window.location.reload()}>
          Coba Lagi
        </ActionButton>
      </div>
    );
  }

  if (!unitId) return null;
  
  /* ================= RENDER ================= */

  return (
    <div className="w-full px-4 pt-0 pb-32 space-y-6">
      <PageHeader
        title="Produk"
        subtitle="Kelola produk & varian"
        icon={<Tag size={24} />}
				className="mt-3"         
        actions={
          <div className="flex gap-2">

            {/* 🔥 IMPORT EXCEL */}
            <ProductImportExcel
              unitId={unitId}
              apiEndpoint={apiEndpoint}
              onSuccess={loadProducts}  
            />
            <ActionButton
              variant="outline"
              onClick={() => {
                window.open(`${apiEndpoint}/tools/products-template`, "_blank");
              }}
            >
              Download Template
            </ActionButton>
            {/* TAMBAH PRODUK */}
            <ActionButton
              variant="primary"
              onClick={() =>
                router.push(`${basePath}/products/create`)
              }
            >
              Tambah Produk
            </ActionButton>

          </div>
        }
      />

      {/* ===== FILTER BAR ===== */}
      <ActionBar layout="custom">
        <div className="flex items-center gap-2 w-full">

          {/* SEARCH */}
          <div className="flex-[2] min-w-0">
            <SearchInput
              placeholder="Cari produk…"
              value={search}
              onChange={setSearch}
            />
          </div>

          {/* STATUS */}
          <div className="flex-[1] min-w-0">
            <SelectDropdown
              placeholder="Status"
              value={status}
              onChange={(val) => setStatus(val as string)}
              options={[
                { label: "Semua", value: "" },
                { label: "Aktif", value: "aktif" },
                { label: "Nonaktif", value: "nonaktif" },
                { label: "Draft", value: "draft" },
              ]}
            />
          </div>

          {/* TIPE */}
          <div className="flex-[1] min-w-0">
            <SelectDropdown
              placeholder="Tipe"
              value={type}
              onChange={(val) => setType(val as string)}
              options={[
                { label: "Semua", value: "" },
                { label: "Simple", value: "SIMPLE" },
                { label: "Varian", value: "VARIANT" },
              ]}
            />
          </div>
          {/* 🔥 VIEW MODE (SERAGAM POS) */}
          <div className="flex items-center gap-1 ml-auto">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg ${
                viewMode === "grid"
                  ? "bg-teal-500 text-white"
                  : "bg-muted"
              }`}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg ${
                viewMode === "list"
                  ? "bg-teal-500 text-white"
                  : "bg-muted"
              }`}
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </ActionBar>

      {filteredProducts.length === 0 ? (
        <EmptyState
          icon={<Package className="w-10 h-10" />}
          title="Produk tidak ditemukan"
          description="Coba ubah filter atau kata kunci"
        />
          ) : viewMode === "grid" ? (
            <div className="grid gap-5 grid-cols-[repeat(auto-fill,minmax(260px,1fr))]">
              {filteredProducts.map((product) => (
                <div key={product.id} className="relative">
                  <PublicProductCard
                    slug={`${basePath}/products/${product.id}/preview`}
                    name={product.name}
                    price={
                      product.price !== null &&
                      product.price !== undefined
                        ? Number(product.price)
                        : undefined
                    }
                    priceMode={
                      product.price_mode === "VARIANT"
                        ? "VARIANT"
                        : "SIMPLE"
                    }
                    variants={
                      product.variants?.map((v: any) => {
                        const unitPrices =
                          v.units?.map((u: any) => Number(u.price || 0)) || [];

                        return {
                          price:
                            unitPrices.length > 0
                              ? Math.min(...unitPrices)
                              : Number(v.price || 0),
                          stock: Number(v.stock || 0),
                        };
                      }) || []
                    }
                    image={product.image_url || "/no-image.png"}
                    tenant="Internal Product"
                    isActive={product.is_active !== false}
                    hideRating
                  />

                  {/* ADMIN ACTION */}
                  <div className="absolute top-3 right-3 z-40">
<RowActionMenu
  actions={[
    {
      label: "Preview",
      onClick: () =>
        router.push(`${basePath}/products/${product.id}/preview`),
    },

    {
      label: "Edit Product",
      onClick: () =>
        router.push(`${basePath}/products/${product.id}/edit`),
    },

    ...(product.price_mode === "VARIANT"
      ? [
          {
            label: "Kelola Varian",
            onClick: () =>
              router.push(
                `${basePath}/products/${product.id}/variants`
              ),
          },
        ]
      : []),

    {
      label: product.is_published ? "Unpublish" : "Publish",
      onClick: () => handlePublish(product),
    },

    {
      label:
        product.is_active === false
          ? "Aktifkan"
          : "Nonaktifkan",
      onClick: () => {
        setConfirmTarget(product);
        setConfirmAction("toggle");
      },
    },

    {
      label: "Hapus",
      danger: true,
      onClick: () => {
        setConfirmTarget(product);
        setConfirmAction("delete");
      },
    },
  ]}
/>
<span
  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
    product.is_active === false
      ? "bg-red-500"
      : product.is_published
      ? "bg-emerald-500"
      : "bg-gray-400"
  }`}
/>
                  </div>
                </div>
              ))}
            </div>
          ) : (
<ProductTable
  products={filteredProducts}
  basePath={basePath}
  expandedRows={expandedRows}
  setExpandedRows={setExpandedRows}
  onPublish={handlePublish}
  onToggleActive={(product) => {
    setConfirmTarget(product);
    setConfirmAction("toggle");
  }}
  onDelete={(product) => {
    setConfirmTarget(product);
    setConfirmAction("delete");
  }}
/>
          )}

      {/* ===== PASSWORD MODAL ===== */}
        <BaseModal
          key={confirmTarget?.id || "closed"}
          open={confirmTarget !== null}
          title="Konfirmasi Password"
          subtitle={`Masukkan password untuk ${
            confirmAction === "delete"
              ? "menghapus"
              : "mengubah status"
          } produk`}
          onClose={() => {
            setPassword("");
            setConfirmAction(null);
            setConfirmTarget(null);
          }}
        >
        <TextInput
          type="password"
          label="Password"
          value={password}
          onChange={(v) => setPassword(v as string)}
          required
        />

        <div className="flex justify-end gap-2 mt-6">
          <ActionButton
            variant="outline"
            onClick={() => {
              setConfirmTarget(null);
              setConfirmAction(null);
              setPassword("");
            }}
          >
            Batal
          </ActionButton>

          <ActionButton
            variant={
              confirmAction === "delete" ? "destructive" : "primary"
            }
            onClick={handleConfirm}
          >
            Konfirmasi
          </ActionButton>
        </div>
      </BaseModal>
    </div>
  );
}

/* ================= PRODUCT CARD ================= */

function ProductCard({
  product,
  unitId,
  basePath,
  onToggleActive,
  onDelete,
}: {
  product: ProductItem;
  unitId: string;
  basePath: string;
  onToggleActive: () => void;
  onDelete: () => void;
}) {

  const router = useRouter();

  const isVariant = product.price_mode === "VARIANT";
  const hasVariantData = product.variants && product.variants.length > 0;
  const isDraft =
    (isVariant && !hasVariantData) ||
    (!isVariant && !product.price);

  const inactive = product.is_active === false;

  const variantPrices =
    product.variants
      ?.map((v) => Number(v.price))
      .filter((p): p is number => typeof p === "number") ?? [];

  const priceLabel = isVariant
    ? variantPrices.length
      ? `Rp ${Math.min(...variantPrices).toLocaleString(
          "id-ID"
        )} – ${Math.max(...variantPrices).toLocaleString("id-ID")}`
      : "Harga belum diatur"
    : product.price
    ? formatRupiah(product.price)
    : "Harga belum diatur";

  return (
    <GlassCard
      className={`relative transition-all hover:scale-[1.02]
        ${
          inactive
            ? "opacity-60"
            : isDraft
            ? "ring-1 ring-amber-400/40"
            : ""
        }`}
    >
      {isDraft && (
        <div className="absolute top-3 right-12 z-10 flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-amber-500/20 text-amber-500">
          <AlertCircle className="w-3 h-3" />
          Perlu dilengkapi
        </div>
      )}

      <div className="absolute top-3 left-3 flex gap-2 z-10">
        <StatusPill
          status={
            isDraft ? "draft" : inactive ? "nonaktif" : "aktif"
          }
        />
        <div className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-white/10">
          {isVariant ? (
            <>
              <Layers className="w-3 h-3" /> Varian
            </>
          ) : (
            <>
              <Boxes className="w-3 h-3" /> Simple
            </>
          )}
        </div>
      </div>

      <div
        className={`aspect-[4/3] rounded-xl overflow-hidden mb-4 ${
          isDraft ? "grayscale blur-[1px]" : ""
        }`}
      >
        {product.image_url ? (
          <SmartImage
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            <Package className="w-10 h-10" />
          </div>
        )}
      </div>

      <div className="space-y-1">
        <div className="font-semibold truncate">{product.name}</div>
        <div className="text-sm text-muted-foreground">
          {priceLabel}
        </div>
      </div>

      <div className="absolute top-3 right-3">
        <RowActionMenu
          isActive={!inactive}
          onPreview={() =>
            router.push(
              `${basePath}/products/${product.id}/preview`
            )
          }
          onEdit={() =>
            router.push(
              `${basePath}/products/${product.id}/edit`
            )
          }
          onVariant={() =>
            router.push(
              `${basePath}/products/${product.id}/variants`
            )
          }
          onToggle={onToggleActive}
          onDelete={onDelete}
        />
      </div>
    </GlassCard>
  );
}

// 🔥 Redesigned ProductTable (Hybrid Modern Style)

function ProductTable({
  products,
  basePath,
  onPublish,
  onToggleActive,
  onDelete,
  expandedRows,
  setExpandedRows,
}: {
  products: ProductItem[];
  basePath: string;
  onPublish: (p: ProductItem) => void;
  onToggleActive: (p: ProductItem) => void;
  onDelete: (p: ProductItem) => void;
  expandedRows: Record<string, boolean>;
  setExpandedRows: React.Dispatch<
    React.SetStateAction<Record<string, boolean>>
  >;
}) {
  const router = useRouter();

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left border-b border-white/10">
          <tr className="text-muted-foreground">
            <th className="py-3 px-3 w-[35%]">Produk</th>
            <th className="py-3 px-3 w-[10%]">Tipe</th>
            <th className="py-3 px-3 w-[10%]">Unit</th>
            <th className="py-3 px-3 w-[10%]">Harga</th>
            <th className="py-3 px-3 w-[10%]">Stock</th>
            <th className="py-3 px-3 w-[15%]">Gudang</th>
          </tr>
        </thead>

        <tbody>
          {products.map((product) => {
            const isExpanded = expandedRows[product.id];
            const isVariant = product.price_mode === "VARIANT";
            const inactive = product.is_active === false;

            /* 🔥 HITUNG TOTAL STOCK */
            const totalStock =
              product.price_mode === "VARIANT"
                ? product.variants?.reduce(
                    (sum, v) => sum + Number(v.stock || 0),
                    0
                  ) || 0
                : Number(product.stock ?? 0)

            /* 🔥 GROUP GUDANG (ANTI DOUBLE) */
            const warehouseMap: Record<string, number> = {};

            if (product.price_mode === "VARIANT") {
              product.variants?.forEach((v) => {
                v.stocks?.forEach((s) => {
                  warehouseMap[s.warehouse_name] =
                    (warehouseMap[s.warehouse_name] || 0) + s.qty;
                });
              });
            } else {
              if ((product as any).stocks) {
                (product as any).stocks.forEach((s: any) => {
                  warehouseMap[s.warehouse_name] =
                    (warehouseMap[s.warehouse_name] || 0) + s.qty;
                });
              }
            }

            const variantPrices =
              product.variants
                ?.map((v) => Number(v.price))
                .filter((p) => !isNaN(p)) ?? [];

            const priceLabel = isVariant
              ? variantPrices.length
                ? `Rp ${Math.min(...variantPrices).toLocaleString(
                    "id-ID"
                  )} – ${Math.max(...variantPrices).toLocaleString("id-ID")}`
                : "-"
              : product.price
              ? formatRupiah(product.price)
              : "-";

              return (
                <Fragment key={product.id}>
                  {/* ================= PARENT ROW ================= */}
                  <tr
                    key={product.id}
                    className="border-b border-white/5 hover:bg-white/5 transition"
                  >
                    {/* PRODUK */}
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">

                        {/* 🔥 EXPAND ICON */}
                        {product.price_mode === "VARIANT" && (
                          <button
                            onClick={() =>
                              setExpandedRows((prev) => ({
                                ...prev,
                                [product.id]: !prev[product.id],
                              }))
                            }
                            className="text-xs w-5"
                          >
                            {isExpanded 
                              ? <ChevronDown size={16} /> 
                              : <ChevronRight size={16} />
                            }
                          </button>
                        )}

<RowActionMenu
  actions={[
    {
      label: "Preview",
      onClick: () =>
        router.push(`${basePath}/products/${product.id}/preview`),
    },
    {
      label: "Edit Product",
      onClick: () =>
        router.push(`${basePath}/products/${product.id}/edit`),
    },
    {
      label: "Variant",
      onClick: () =>
        router.push(`${basePath}/products/${product.id}/variants`),
    },
    {
      label: product.is_published ? "Unpublish" : "Publish",
      onClick: () => onPublish(product),
    },
    {
      label:
        product.is_active === false
          ? "Aktifkan"
          : "Nonaktifkan",
      onClick: () => onToggleActive(product),
    },
    {
      label: "Hapus",
      danger: true,
      onClick: () => onDelete(product),
    },
  ]}
/>
<span
  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
    product.is_active === false
      ? "bg-red-500"
      : product.is_published
      ? "bg-emerald-500"
      : "bg-gray-400"
  }`}
/>

                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-white/5">
                          {product.image_url ? (
                            <SmartImage
                              src={product.image_url}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="w-5 h-5 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                          <div className="flex flex-col">
                            <span className="font-semibold">{product.name}</span>
                            {product.price_mode !== "VARIANT" && (product as any).units?.length > 0 && (
                              <div className="text-xs text-muted-foreground flex flex-wrap gap-1">
                                {(product as any).units.map((u: any, i: number) => (
                                  <span key={i}>
                                    {u.name}.{" "}
                                    <span className="font-semibold text-foreground">
                                      {formatRupiah(u.price)}
                                    </span>

                                    {i < (product as any).units.length - 1 && (
                                      <span className="mx-1 opacity-40">   ||   </span>
                                    )}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                      </div>
                    </td>

                    {/* TIPE */}
                    <td className="py-3 px-3">
                      <span className="text-xs px-2 py-1 rounded bg-white/10">
                        {isVariant ? "Varian" : "Simple"}
                      </span>
                    </td>
                      <td className="py-3 px-3">
                        <span className="text-xs">
                          {product.unit || "-"}
                        </span>
                      </td>
                                          {/* HARGA */}
                      <td className="py-3 px-3">
                        <div className="flex justify-center">
                          <div className="w-[120px] text-right font-semibold text-emerald-400 tabular-nums">
                            
                            {priceLabel?.includes("–") ? (
                              priceLabel.split("–").map((p, i) => (
                                <div key={i}>
                                  {p.trim().replace("Rp ", "").replace("Rp", "")}
                                </div>
                              ))
                            ) : (
                              priceLabel?.replace("Rp ", "").replace("Rp", "") || "-"
                            )}

                          </div>
                        </div>
                      </td>

                    {/* STOCK */}
                    <td className="py-3 px-3">
                      <span
                        className={`font-medium ${
                          totalStock <= (product.min_stock || 0)
                            ? "text-red-400"
                            : "text-gray-900 dark:text-white"
                        }`}
                      >
                        {totalStock.toLocaleString("id-ID")} {product.unit || ""}
                      </span>
                    </td>

                    {/* GUDANG */}
                    <td className="py-3 px-3 text-xs">
                      {Object.keys(warehouseMap).length ? (
                        Object.entries(warehouseMap).map(([name, qty], i) => (
                          <div key={i}>
                            {name}: {Number(qty || 0).toLocaleString("id-ID")} {product.unit || ""}
                          </div>
                        ))
                      ) : (
                        "-"
                      )}
                    </td>
                  </tr>

                  {/* ================= VARIANT ROW ================= */}
                  {isExpanded &&
                    (product.variants || []).map((v, i) => {
                      const variant = v as any; // ✅ TAMBAHKAN DI SINI
                      const baseUnit = variant.units?.find((u: any) => u.is_base);
                      const parts = (v.name || "").split(" - ");

                      return (
                        <tr key={v.id || i} className="bg-white/5">

                          {/* PRODUK */}
                          <td className="py-2 px-3 pl-16">
                            <div className="flex items-center gap-3 flex-wrap">

                              <RowActionMenu
                                isActive={variant.is_active !== false}
                                onEdit={() =>
                                  router.push(
                                    `${basePath}/products/${product.id}/variants/${variant.id}/edit`
                                  )
                                }
                                onDelete={() => onDelete(product)}
                              />

                              <span className="w-5 text-right">{i + 1}.</span>

                              <span className="font-medium">
                                {parts[0] || "-"}
                              </span>

                              {variant.units?.map((u: any) => (
                                <React.Fragment key={u.unit_id}>
                                  <span className="opacity-40">||</span>
                                  <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                                    {u.name} : {Number(u.price).toLocaleString("id-ID")}
                                    {u.is_base ? " (Base)" : ""}
                                  </span>
                                </React.Fragment>
                              ))}
                            </div>
                          </td>

                          {/* TIPE */}
                          <td className="py-2 px-3 text-xs">
                            {[
                              v.attributes?.warna,
                              v.attributes?.ukuran,
                              v.attributes?.dimensi,
                            ]
                              .filter(Boolean)
                              .join(" - ") || "-"}
                          </td>

                          {/* UNIT (FIX) */}
                          <td className="py-2 px-3 text-xs">
                            {baseUnit?.name || "-"}
                          </td>

                          {/* HARGA (FIX TOTAL) */}
                          <td className="py-2 px-3 text-xs">
                            <div className="space-y-1 text-right">

                              {/* DEFAULT */}
                            <div className="text-right font-semibold text-emerald-400 tabular-nums">
                              {baseUnit
                                ? Number(baseUnit.price).toLocaleString("id-ID")
                                : "-"}
                            </div>
                          </div>
                        </td>

                        {/* STOCK (FIX UNIT) */}
                        <td className="py-2 px-3 text-xs">
                          {(v.stock || 0).toLocaleString("id-ID")} {baseUnit?.name || ""}
                        </td>

                        {/* GUDANG */}
                        <td className="py-2 px-3 text-xs">
                          {v.stocks?.length ? (
                            v.stocks.map((s, i) => (
                              <div key={i}>
                                {s.warehouse_name}: {Number(s.qty || 0).toLocaleString("id-ID")} {baseUnit?.name || ""}
                              </div>
                            ))
                          ) : (
                            "-"
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </Fragment>
              );
          })}
        </tbody>
      </table>
    </div>
  );
}
function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}
