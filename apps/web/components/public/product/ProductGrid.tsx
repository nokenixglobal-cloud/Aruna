//===================================================
// apps/web/components/public/product/ProductGrid.tsx
//===================================================

"use client";
import { apiFetch } from "@/lib/fetcher";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useOptionalProductFilter } from "@/contexts/ProductFilterContext";

import ProductCard from "./ProductCard";
import { getActiveProductPromotion } from "@/lib/product-promotion";

import {
  Loader2,
  PackageSearch,
} from "lucide-react";


/* ================= TYPES ================= */

type ProductItem = {
  id: string;
  slug: string;
  name: string;
  price: number;
  discount_price?: number | null;
  discount_type?: string | null;
  discount_start_at?: string | null;
  discount_end_at?: string | null;
  unit?: string;
  image: string;
  brandName?: string;
  brandId?: string;
  categoryId?: string;
  productTypeId?: string;
  sellerProvinceId?: string;
  sellerCityId?: string;
  tenant?: string;
  storeName?: string;
  badge?: "Best Seller" | "Promo" | "New";
  source?: "normal" | "assembled";
  created_at?: string;
  variants?: Array<{ price?: number; discount_price?: number | null; discount_start_at?: string | null; discount_end_at?: string | null; discount_type?: string | null }>;
};


type Props = {
  products?: ProductItem[];
  searchQuery?: string;
};


/* ================= CONFIG ================= */

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api"
).replace(
  /\/api$/,
  "",
);


/* ================= COMPONENT ================= */

export default function ProductGrid({
  products: initialProducts,
  searchQuery = "",
}: Props) {
  const searchParams = useSearchParams();
  const productFilter = useOptionalProductFilter();
  const selectedBrandId = searchParams.get("brand")?.trim() ?? "";
  const selectedBrandName = searchParams.get("brand_nama")?.trim() ?? "";
  const selectedCategoryId = searchParams.get("category")?.trim() || productFilter?.selectedCategory?.id || "";
  const selectedCategoryName = searchParams.get("category_nama")?.trim() || productFilter?.selectedCategory?.name || "";
  const selectedTypeId = searchParams.get("product_type")?.trim() || productFilter?.selectedType?.id || "";
  const selectedTypeName = searchParams.get("product_type_nama")?.trim() || productFilter?.selectedType?.name || "";
  const selectedProvinceId = searchParams.get("provinsi")?.trim() || "";
  const selectedProvinceName = searchParams.get("provinsi_nama")?.trim() || "";
  const selectedCityId = searchParams.get("kabupaten")?.trim() || "";
  const selectedCityName = searchParams.get("kabupaten_nama")?.trim() || "";
  const promoOnly = searchParams.get("promo") === "1";


  const [
    items,
    setItems,
  ] = useState<ProductItem[]>(
    initialProducts ?? [],
  );


  const [
    loading,
    setLoading,
  ] = useState(
    !initialProducts ||
    initialProducts.length === 0,
  );


  useEffect(() => {

    if (
      initialProducts &&
      initialProducts.length > 0
    ) {
      return;
    }

    loadProducts();

  }, [initialProducts]);



  const loadProducts = async () => {

    try {
      setLoading(true);
const [
  prodRes,
  assembledRes,
] = await Promise.all([
  apiFetch(
    "/products/public/list",
    {
      cache: "no-store",
    },
  ),
  apiFetch(
    "/assembled-products/public/list",
    {
      cache: "no-store",
    },
  ),
]);


      const prodJson =
        prodRes.ok
          ? await prodRes.json()
          : {
              data: [],
            };


      const assembledJson =
        assembledRes.ok
          ? await assembledRes.json()
          : {
              data: [],
            };



      const normalProducts: ProductItem[] =
        (
          prodJson.data || []
        )
        .map(
          (item:any) => ({

            id:
              String(item.id),

            slug:
              String(
                item.slug ||
                item.product_slug ||
                item.seo_slug ||
                "",
              ),


            name:
              item.name ||
              "Produk",

            brandName:
              item.brand_name ||
              item.brand?.name ||
              item.brand_configuration?.name ||
              "",

            brandId: String(
              item.brand_id ||
              item.brand?.id ||
              item.brand_configuration?.id ||
              "",
            ),
            categoryId: String(item.product_category_id || item.category_id || item.category?.id || ""),
            productTypeId: String(item.product_type_id || item.product_type?.id || ""),
            sellerProvinceId: String(item.seller_province_id || ""),
            sellerCityId: String(item.seller_city_id || ""),

            price:
              Number(
                item.price ||
                item.base_price ||
                item.min_price ||
                0,
              ),

            discount_price: item.discount_price ?? null,
            discount_type: item.discount_type ?? null,
            discount_start_at: item.discount_start_at ?? null,
            discount_end_at: item.discount_end_at ?? null,
            variants: item.variants ?? [],

            unit:
              getProductUnit(item),


            image:
              normalizeImage(
                item.image_url ||
                item.thumbnail ||
                item.image,
              ),


            storeName:
              getStoreName(item),


            badge:
              item.is_featured
                ? "Best Seller"
                : item.is_promo
                ? "Promo"
                : item.is_new
                ? "New"
                : undefined,


            source:
              "normal",


            created_at:
              item.created_at,

          }),
        );



      const assembledProducts:
      ProductItem[] =
        (
          assembledJson.data || []
        )
        .map(
          (item:any) => ({

            id: String(item.id),
            slug: String(item.slug || item.id),
            name: item.name || "Produk Rakitan",
            brandId: String(item.brand_id || item.brand?.id || ""),
            brandName: item.brand_name || item.brand?.name || "",
            categoryId: String(item.product_category_id || item.category_id || item.category?.id || ""),
            productTypeId: String(item.product_type_id || item.product_type?.id || ""),
            sellerProvinceId: String(item.seller_province_id || ""),
            sellerCityId: String(item.seller_city_id || ""),
            price: Number(item.costing?.estimated_price || item.cost_estimate || 0),
            unit: getProductUnit(item),
            image: normalizeImage(item.image_url),
            storeName: getStoreName(item),
            badge: "New",
            source: "assembled",
            created_at: item.created_at,
          }),
        );

      const merged = [
        ...normalProducts,
        ...assembledProducts,
      ];

      merged.sort(
        (a,b) => {
          const da =
            new Date(
              a.created_at || 0,
            )
            .getTime();


          const db =
            new Date(
              b.created_at || 0,
            )
            .getTime();

          return db - da;
        },
      );

      setItems(merged);
    } catch(error){
      console.error(error);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const visibleItems =
    useMemo(
      () => {
        const query = searchQuery.trim().toLocaleLowerCase("id-ID");
        return items.filter((item) => {
          if (selectedBrandId && item.brandId !== selectedBrandId) return false;
          if (selectedCategoryId && item.categoryId !== selectedCategoryId) return false;
          if (selectedTypeId && item.productTypeId !== selectedTypeId) return false;
          if (selectedProvinceId && item.sellerProvinceId !== selectedProvinceId) return false;
          if (selectedCityId && item.sellerCityId !== selectedCityId) return false;
          if (promoOnly) {
            const hasProductPromo = Boolean(getActiveProductPromotion(item));
            const hasVariantPromo = item.variants?.some((variant) =>
              Boolean(getActiveProductPromotion({
                ...variant,
                price: variant.price ?? item.price,
              })),
            );
            if (!hasProductPromo && !hasVariantPromo) return false;
          }
          if (!query) return true;
          return [item.name, item.brandName, item.storeName, item.tenant]
            .some((value) => value?.toLocaleLowerCase("id-ID").includes(query));
        });
      },
      [items, searchQuery, selectedBrandId, selectedCategoryId, selectedTypeId, selectedProvinceId, selectedCityId, promoOnly],
    );

  const hasData = visibleItems.length > 0;

  /* ================= LOADING ================= */

  if (loading) {
    return (
      <div
        className="
          flex
          flex-col
          items-center
          justify-center
          py-20
          text-[var(--text-soft)]
        "
      >

        <Loader2
          className="
            mb-3
            h-7
            w-7
            animate-spin
            text-[var(--brand-primary)]
          "
        />

        <p
          className="
            text-sm
          "
        >
          Memuat produk...
        </p>
      </div>
    );
  }

  /* ================= EMPTY ================= */

  if (!hasData) {
    return (
      <div
        className="
          flex
          flex-col
          items-center
          justify-center
          py-20
          text-[var(--text-soft)]
        "
      >

        <PackageSearch
          className="
            mb-3
            h-10
            w-10
            opacity-60
          "
        />


        <p
          className="
            font-medium
            text-[var(--fg)]
          "
        >
          {promoOnly ? "Produk promo aktif tidak ditemukan" : selectedTypeId ? `Produk jenis ${selectedTypeName || "pilihan"} tidak ditemukan` : selectedCategoryId ? `Produk kategori ${selectedCategoryName || "pilihan"} tidak ditemukan` : selectedBrandId ? `Produk brand ${selectedBrandName || "pilihan"} tidak ditemukan` : selectedCityId ? `Produk dari wilayah ${selectedCityName || "pilihan"} tidak ditemukan` : selectedProvinceId ? `Produk dari provinsi ${selectedProvinceName || "pilihan"} tidak ditemukan` : searchQuery.trim() ? "Produk tidak ditemukan" : "Belum ada produk tersedia"}
        </p>


        <p
          className="
            mt-1
            text-sm
          "
        >
          {promoOnly || selectedTypeId || selectedCategoryId || selectedBrandId || selectedCityId || selectedProvinceId
            ? "Coba pilih kategori atau brand lain, atau hapus filter aktif."
            : searchQuery.trim()
            ? "Coba kata kunci lain, nama brand, atau nama toko."
            : "Silakan cek kembali nanti"}
        </p>
      </div>
    );
  }

  /* ================= RENDER ================= */

  return (
    <section
      className="
        grid
        grid-cols-2
        gap-x-2
        gap-y-3
        sm:grid-cols-3
        sm:gap-x-3
        sm:gap-y-4
        md:grid-cols-4
        lg:grid-cols-5
      "
    >

      {
        visibleItems.map(
          (item) => {
            const promotion = getActiveProductPromotion(item);
            return (

            <ProductCard
              key={`${item.source}-${item.id}`}
              slug={String(item.slug || item.id)}
              name={item.name}
              brandName={item.brandName}
              price={promotion?.salePrice ?? item.price}
              originalPrice={promotion?.regularPrice}
              unit={item.unit}
              priceMode="SIMPLE"
              image={item.image}
              storeName={item.storeName}
              badge={promotion ? "Promo" : item.badge}
              variants={item.variants}
            />
            );
          },
        )
      }
    </section>
  );
}



/* ================= HELPERS ================= */


function normalizeImage(
  path?: string | null,
) {

  if (!path) {return "/placeholder.png";}
  if (path.startsWith("http")) {return path;}

  return (
    `${API_BASE}${
      path.startsWith("/")
        ? ""
        : "/"
    }${path}`
  );

}

function getProductUnit(item: any): string | undefined {
  const productUnits = Array.isArray(item?.units) ? item.units : [];
  const variantUnits = Array.isArray(item?.variants)
    ? item.variants.flatMap((variant: any) => Array.isArray(variant?.units) ? variant.units : [])
    : [];
  const configuredUnits = [...productUnits, ...variantUnits];
  const defaultUnit =
    configuredUnits.find((unit: any) => unit?.is_base) || configuredUnits[0];
  const unit = [
    defaultUnit?.symbol,
    defaultUnit?.name,
    item.pricing_unit_symbol,
    item.unit_symbol,
    item.unit_name,
    item.unitName,
    item.stock_unit,
    item.unit,
    item.calculation_type,
  ].find(
    (value) =>
      typeof value === "string" &&
      value.trim() &&
      value.trim().toLowerCase() !== "null" &&
      value.trim().toLowerCase() !== "undefined",
  );

  return unit?.trim();
}

function getStoreName(item: any): string {
  const storeName = item.unit_uuid
    ? item.company_unit_name
    : item.tenant_name;

  return typeof storeName === "string" && storeName.trim()
    ? storeName.trim()
    : "Toko";
}
