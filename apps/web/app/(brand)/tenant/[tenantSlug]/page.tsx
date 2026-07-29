//===========================================================
// D:\aruna\apps\web\app\(brand)\tenant\[tenantSlug]\page.tsx
//===========================================================

import PublicHeader from "@/components/public/header/PublicHeader";
import PublicFooter from "@/components/public/footer/PublicFooter";
import HeroBanner from "@/components/public/hero/HeroBanner";
import CategoryQuickAccess from "@/components/public/product/CategoryQuickAccess";
import ProductGrid from "@/components/public/product/ProductGrid";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{
    tenantSlug: string;
  }>;
};

type TenantResponse = {
  tenant: {
    id: string;
    name: string;
    slug: string;
    description?: string;
    banner?: string;
    is_active: boolean;
  };
  categories?: any[];
  products?: any[];
};

async function getTenantStore(
  slug: string
): Promise<TenantResponse | null> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/public/tenant/${slug}`,
      { cache: "no-store" }
    );

    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function TenantStorePage({ params }: Props) {
  const { tenantSlug } = await params;

  const data = await getTenantStore(tenantSlug);

  // ===============================
  // TENANT TIDAK DITEMUKAN
  // ===============================
  if (!data || !data.tenant) {
    notFound();
  }

  // ===============================
  // TENANT TIDAK AKTIF
  // ===============================
  if (!data.tenant.is_active) {
    return (
      <>
        <PublicHeader />

        <section className="min-h-[60vh] flex items-center justify-center px-4">
          <div className="max-w-md text-center">
            <h1 className="text-2xl font-bold mb-3">
              Toko Tidak Aktif
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Toko ini sedang tidak aktif atau belum dipublikasikan.
              Silakan kembali lagi nanti.
            </p>
          </div>
        </section>

        <PublicFooter />
      </>
    );
  }

  return (
    <>
      <PublicHeader />

      <HeroBanner
        title={data.tenant.name}
        subtitle={data.tenant.description || "Produk terbaik dari tenant ini"}
        image={data.tenant.banner}
      />

      {data.categories && data.categories.length > 0 && (
        <CategoryQuickAccess categories={data.categories} />
      )}

      <section className="max-w-7xl mx-auto px-4 py-10">
        {data.products && data.products.length > 0 ? (
          <ProductGrid products={data.products} />
        ) : (
          <div className="text-center py-20 text-gray-500">
            Belum ada produk yang ditampilkan.
          </div>
        )}
      </section>

      <PublicFooter />
    </>
  );
}
