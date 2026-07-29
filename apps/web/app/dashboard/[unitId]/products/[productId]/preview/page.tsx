//==========================================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\[kode]\products\[productId]\preview\page.tsx
//==========================================================================================

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Package, ArrowLeft, Edit, Plus } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";

/* ================= TYPES ================= */

type Variant = {
  id: string;
  price: number | null;
  stock: number | null;
  attributes: Record<string, string> | null;
};

type Product = {
  id: string;
  name: string;
  description?: string | null;
  short_description?: string | null;
  price?: number | null;
  image_url?: string | null;
  gallery?: string[];
  product_type_id: string;
  variants?: Variant[];
};

/* ================= PAGE ================= */

export default function ProductPreviewPage() {
  const router = useRouter();
  const { tenantId, productId } = useParams<{
    tenantId: string;
    productId: string;
  }>();

  const API = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"
  ).replace(/\/api$/, "");

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState<string | null>(null);

  /* ================= LOAD ================= */

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        const res = await fetch(`${API}/api/products/${productId}`, {
          credentials: "include",
        });

        if (!res.ok) throw new Error("Produk tidak ditemukan");

        const json = await res.json();
        const data: Product = json.data;

        setProduct(data);

        const images = [
          data.image_url,
          ...(data.gallery || []),
        ].filter(Boolean) as string[];

        if (images.length > 0) {
          const first = images[0];
          setActiveImage(
            first.startsWith("http") ? first : `${API}${first}`
          );
        }
      } catch (err: any) {
        setError(err.message || "Gagal memuat produk");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [API, productId]);

  /* ================= STATE VIEW ================= */

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-slate-500">
        Memuat preview produk...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-red-500">
        {error}
      </div>
    );
  }

  if (!product) return null;

  /* ================= PRICE LOGIC ================= */

  const variantPrices =
    product.variants
      ?.map(v => v.price)
      .filter((p): p is number => typeof p === "number") ?? [];

  const minVariantPrice =
    variantPrices.length > 0 ? Math.min(...variantPrices) : null;

  const displayPrice =
    typeof minVariantPrice === "number"
      ? `Rp ${minVariantPrice.toLocaleString("id-ID")}`
      : typeof product.price === "number"
      ? `Rp ${product.price.toLocaleString("id-ID")}`
      : null;

  const hasVariants = (product.variants?.length ?? 0) > 0;

  /* ================= RENDER ================= */

  return (
    <div className="w-full px-4 pb-32 space-y-8">
      <PageHeader
        title="Preview Produk"
        subtitle="Tampilan produk seperti di marketplace"
        icon={Package}
        actions={
          <div className="flex gap-2">
            <ActionButton
              variant="outline"
              icon={ArrowLeft}
              onClick={() => router.back()}
            >
              Kembali
            </ActionButton>
            <ActionButton
              variant="primary"
              icon={Edit}
              onClick={() =>
                router.push(
                  `/seller/${tenantId}/products/${productId}/edit`
                )
              }
            >
              Edit Produk
            </ActionButton>
          </div>
        }
      />

      {/* ================= HERO ================= */}
      <GlassCard className="grid gap-6 lg:grid-cols-[minmax(280px,1fr)_1.2fr] p-6 sm:p-8">
        {/* IMAGE */}
        <div className="space-y-4">
          <div className="rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
            {activeImage ? (
              <img
                src={activeImage}
                alt={product.name}
                className="w-full h-auto object-cover"
              />
            ) : (
              <div className="aspect-square flex items-center justify-center">
                <Package className="w-24 h-24 text-slate-400" />
              </div>
            )}
          </div>
          
          {/* THUMBNAILS */}
          {product.gallery && product.gallery.length > 0 && (
            <div className="flex gap-3 justify-center flex-wrap">
              {[product.image_url, ...product.gallery]
                .filter(Boolean)
                .map((img, idx) => {
                  const src = img!.startsWith("http")
                    ? img
                    : `${API}${img}`;

                  return (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(src)}
                      className={`
                        w-16 h-16 rounded-lg overflow-hidden border
                        transition
                        ${
                          activeImage === src
                            ? "border-emerald-500 ring-2 ring-emerald-400"
                            : "border-slate-300 dark:border-slate-700"
                        }
                      `}
                    >
                      <img
                        src={src}
                        alt={`thumb-${idx}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
            </div>
          )}


        </div>

        {/* INFO */}
        <div className="space-y-4">
          <h1 className="text-xl font-bold">{product.name}</h1>

          {product.short_description && (
            <p className="text-slate-600 dark:text-slate-400">
              {product.short_description}
            </p>
          )}

          {/* PRICE */}
          <div className="text-2xl font-semibold">
            {displayPrice ? (
              displayPrice
            ) : (
              <span className="text-sm text-slate-500">
                {hasVariants
                  ? "Harga varian belum ditentukan"
                  : "Harga & varian belum ditentukan"}
              </span>
            )}
          </div>

          {/* CTA KONTEXTUAL */}
          {!displayPrice && (
            <div className="flex gap-2 pt-2">
              {!hasVariants ? (
                <ActionButton
                  variant="primary"
                  icon={Plus}
                  onClick={() =>
                    router.push(
                      `/seller/${tenantId}/products/${productId}/variants`
                    )
                  }
                >
                  Tambah Varian
                </ActionButton>
              ) : (
                <ActionButton
                  variant="primary"
                  onClick={() =>
                    router.push(
                      `/seller/${tenantId}/products/${productId}/edit`
                    )
                  }
                >
                  Tambah Harga
                </ActionButton>
              )}
            </div>
          )}

          {hasVariants && (
            <p className="text-sm text-slate-500">
              Harga dapat berbeda sesuai varian
            </p>
          )}
        </div>
      </GlassCard>

      {/* ================= DESCRIPTION ================= */}
      <GlassCard className="p-8 space-y-4">
        <h2 className="text-lg font-semibold">
          Deskripsi Produk
        </h2>

        {product.description ? (
          <p className="text-slate-700 dark:text-slate-300 whitespace-pre-line">
            {product.description}
          </p>
        ) : (
          <p className="text-sm text-slate-500">
            Deskripsi produk belum ditambahkan
          </p>
        )}
      </GlassCard>

      {/* ================= VARIANTS ================= */}
      {hasVariants ? (
        <GlassCard className="p-8 space-y-4">
          <h2 className="text-lg font-semibold">
            Pilihan Varian
          </h2>

          <div className="grid gap-3 text-sm">
            {product.variants!.map(v => (
              <div
                key={v.id}
                className="flex justify-between border-b border-slate-200 dark:border-slate-700 py-3"
              >
                <span className="text-slate-600 dark:text-slate-400">
                  {v.attributes
                    ? Object.values(v.attributes).join(" • ")
                    : "-"}
                </span>

                <span className="font-medium">
                  {typeof v.price === "number"
                    ? `Rp ${v.price.toLocaleString("id-ID")}`
                    : "Harga belum ditentukan"}
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      ) : (
        <GlassCard className="p-8 text-center space-y-3">
          <p className="font-medium text-slate-700 dark:text-slate-300">
            Belum ada varian produk
          </p>
          <p className="text-sm text-slate-500">
            Tambahkan varian untuk menentukan harga dan stok produk
          </p>

          <div className="flex justify-center pt-2">
            <ActionButton
              variant="primary"
              icon={Plus}
              onClick={() =>
                router.push(
                  `/seller/${tenantId}/products/${productId}/variants`
                )
              }
            >
              Tambah Varian
            </ActionButton>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
