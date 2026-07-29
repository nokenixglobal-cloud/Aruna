//===========================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\products\page.tsx
//===========================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Loader2,
  AlertTriangle,
  Package,
  Plus,
  Layers,
  Boxes,
  AlertCircle,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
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
  price?: number | null;
  stock?: number | null;
  price_mode: "SIMPLE" | "VARIANT";
  is_active?: boolean;
  image_url?: string;
  variants?: {
    price?: number | null;
    stock?: number | null;
  }[];
};

/* ================= PAGE ================= */

export default function SellerProductsPage() {
  const { kode } = useParams<{ kode: string }>();
  const router = useRouter();

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* ===== FILTER STATE (FINAL & AMAN) ===== */
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>(""); // "" | aktif | nonaktif | draft
  const [type, setType] = useState<string>("");     // "" | SIMPLE | VARIANT
  const [onlyDraft, setOnlyDraft] = useState(false);

  /* ===== CONFIRM ===== */
  const [confirmTarget, setConfirmTarget] = useState<ProductItem | null>(null);
  const [confirmAction, setConfirmAction] =
    useState<"delete" | "toggle" | null>(null);
  const [password, setPassword] = useState("");

  /* ================= LOAD ================= */

  const loadProducts = async () => {
    try {
      const res = await fetch(`/api/products`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Gagal memuat produk");

      const result = await res.json();

      const normalized = (result.data || []).map((p: any) => {
        const image =
          p.image_url ||
          (p.gallery && p.gallery.length ? p.gallery[0] : null);

        return {
          ...p,
          image_url: image
            ? image.startsWith("http")
              ? image
              : `${API_BASE}${image}`
            : undefined,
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
  }, [kode]);

  /* ================= FILTER LOGIC (FINAL) ================= */

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const isVariant = p.price_mode === "VARIANT";

      // DRAFT RULE (FINAL)
      // - VARIANT: belum ada varian = draft
      // - SIMPLE: belum ada harga = draft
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
      if (type !== "" && p.price_mode !== type) return false;

      return true;
    });
  }, [products, search, status, type, onlyDraft]);

  /* ================= CONFIRM HANDLER ================= */

  const handleConfirm = async () => {
    if (!confirmTarget || !confirmAction) return;

    const endpoint =
      confirmAction === "delete"
        ? `/api/products/${confirmTarget.id}`
        : `/api/products/${confirmTarget.id}/toggle-active`;

    await fetch(endpoint, {
      method: confirmAction === "delete" ? "DELETE" : "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    setConfirmTarget(null);
    setConfirmAction(null);
    setPassword("");
    loadProducts();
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

  if (!kode) return null;
  
  /* ================= RENDER ================= */

  return (
    <div className="w-full px-4 pt-0 pb-32 space-y-6">
      <PageHeader
        title="Produk"
        subtitle="Kelola produk yang ditampilkan di toko Anda"
        actions={
          <ActionButton
            icon={<Plus className="w-4 h-4" />}
            onClick={() =>
              router.push(`/dashboard/bidang-usaha/${kode}/products/create`)
            }
          >
            Produk Baru
          </ActionButton>
        }
      />

      {/* ===== FILTER BAR ===== */}
      <ActionBar>
        <SearchInput
          placeholder="Cari produk…"
          value={search}
          onChange={setSearch}
        />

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

        <CheckboxFilterItem
          label="Perlu dilengkapi"
          checked={onlyDraft}
          onChange={setOnlyDraft}
        />
      </ActionBar>

      {filteredProducts.length === 0 ? (
        <EmptyState
          icon={<Package className="w-10 h-10" />}
          title="Produk tidak ditemukan"
          description="Coba ubah filter atau kata kunci"
        />
      ) : (
        <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(240px,1fr))]">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              kode={kode}
              onToggleActive={() => {
                setConfirmTarget(product);
                setConfirmAction("toggle");
              }}
              onDelete={() => {
                setConfirmTarget(product);
                setConfirmAction("delete");
              }}
            />
          ))}
        </div>
      )}

      {/* ===== PASSWORD MODAL ===== */}
      <BaseModal
        open={!!confirmTarget}
        title="Konfirmasi Password"
        subtitle={`Masukkan password untuk ${
          confirmAction === "delete"
            ? "menghapus"
            : "mengubah status"
        } produk`}
        onClose={() => {
          setConfirmTarget(null);
          setConfirmAction(null);
          setPassword("");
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
  kode,
  onToggleActive,
  onDelete,
}: {
  product: ProductItem;
  kode: string;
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
      ?.map((v) => v.price)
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
              `/dashboard/bidang-usaha/${kode}/products/${product.id}/preview`
            )
          }
          onEdit={() =>
            router.push(
              `/dashboard/bidang-usaha/${kode}/products/${product.id}/edit`
            )
          }
          onVariant={() =>
            router.push(
              `/dashboard/bidang-usaha/${kode}/products/${product.id}/variants`
            )
          }
          onToggle={onToggleActive}
          onDelete={onDelete}
        />
      </div>
    </GlassCard>
  );
}

/* ================= HELPERS ================= */

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}
