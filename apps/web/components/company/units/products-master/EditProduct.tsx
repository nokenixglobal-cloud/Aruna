//===========================================================================
// D:\aruna\apps\web\components\company\units\products-master\EditProduct.tsx
// FINAL UI UPGRADE VERSION (Logic preserved)
//===========================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Package,
  ArrowLeft,
  Save,
  Boxes,
  Warehouse,
  Image as ImageIcon,
  BadgeDollarSign,
  FileText,
  Truck,
  Plus,
  Trash2,
  PlusCircle,
  X,
} from "lucide-react";

import { useDashboardData } from "@/app/dashboard/DashboardDataContext";

import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";
import BaseModal from "@/components/modals/BaseModal";
import GlassCard from "@/components/ui/cards/GlassCard";
import ProductGallery from "@/components/public/product/ProductGallery";
import SelectPremium from "@/components/ui/forms/SelectPremium";

/* =======================================================
   TYPES
======================================================= */

type ProductUnit = {
  id: string;
  name: string;
  symbol?: string | null;
};

type Category = {
  id: string;
  name: string;
};

type ProductType = {
  id: string;
  name: string;
  product_category_id: string;
};

type SelectOption = {
  value: string;
  label: string;
};

interface Props {
  unitId: string;
  productId: string;
  basePath: string;
  apiEndpoint: string;
}

/* =======================================================
   PAGE
======================================================= */

export default function EditProduct({
  unitId,
  productId,
  basePath,
  apiEndpoint,
}: Props) {
  if (!unitId || !productId) return null;

  const router = useRouter();
  const { user } = useDashboardData();

  const tenantId =
    user?.tenant_id && user.tenant_id !== "undefined"
      ? user.tenant_id
      : null;

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

  /* =======================================================
     MASTER STATE
  ======================================================= */

  const [productUnits, setProductUnits] = useState<ProductUnit[]>([]);
  const [categoriesMaster, setCategoriesMaster] = useState<Category[]>([]);
  const [typesMaster, setTypesMaster] = useState<ProductType[]>([]);
  const [warehouseOptions, setWarehouseOptions] = useState<SelectOption[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [supplierName, setSupplierName] = useState("");

  /* =======================================================
     FORM STATE
  ======================================================= */

  const [categoryId, setCategoryId] = useState("");
  const [productTypeId, setProductTypeId] = useState("");

  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [brandName, setBrandName] = useState("");
  const [condition, setCondition] = useState("baru");

  const [sku, setSku] = useState("");
  const [barcode, setBarcode] = useState("");
  const [baseUnit, setBaseUnit] = useState<string | undefined>(undefined);

  const [useMultiUnit, setUseMultiUnit] = useState(false);
  const [multiUnits, setMultiUnits] = useState<any[]>([]);
  const [useVariant, setUseVariant] = useState(false);

  const [costPrice, setCostPrice] = useState<number | string>("");
  const [price, setPrice] = useState<number | string>("");
  const [discount, setDiscount] = useState<number | string>("");

  const [stock, setStock] = useState<number | string>("");
  const [minStock, setMinStock] = useState<number | string>("");

  const [warehouseId, setWarehouseId] =
    useState<string | undefined>(undefined);

  const [supplierId, setSupplierId] =
    useState<string | null>(null);

  const [gallery, setGallery] = useState<File[]>([]);
  const [existingGallery, setExistingGallery] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [deleteOpen, setDeleteOpen] =
    useState(false);

  const [deleteIndex, setDeleteIndex] =
    useState<number | null>(null);

  /* =======================================================
     DERIVED
  ======================================================= */

  const categories = useMemo(() => {
    return categoriesMaster.map((c) => ({
      value: c.id,
      label: c.name,
    }));
  }, [categoriesMaster]);

  const productTypes = useMemo(() => {
    if (!categoryId) return [];

    return typesMaster
      .filter(
        (t) =>
          String(t.product_category_id) === String(categoryId)
      )
      .map((t) => ({
        value: t.id,
        label: t.name,
      }));
  }, [typesMaster, categoryId]);

  const unitOptions = useMemo(() => {
    return (productUnits || []).map((u) => ({
      value: String(u.id),
      label: `${u.name}${u.symbol ? ` (${u.symbol})` : ""}`,
    }));
  }, [productUnits]);

  const finalPrice =
    Number(price || 0) -
    (Number(price || 0) * Number(discount || 0)) / 100;

  const profit =
    finalPrice - Number(costPrice || 0);

  const toDecimal2 = (val: any) => {
    const num = Number(val || 0);

    return num.toLocaleString(
      "id-ID",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );
  };    
  /* =======================================================
     LOAD PRODUCT
  ======================================================= */

  useEffect(() => {
    if (!productId) return;

    const loadProduct = async () => {
      try {
        const res = await fetch(
          `${apiEndpoint}/${productId}?unit_uuid=${unitId}`,
          { credentials: "include" }
        );

        const json = await res.json();
        const p = json?.data?.data || json?.data || json;

        setName(p.name || "");
        setCategoryId(
          String(
            p.product_category_id ||
              p.product_category?.id ||
              ""
          )
        );

        setProductTypeId(
          String(
            p.product_type_id ||
              p.product_type?.id ||
              ""
          )
        );

        setBrand(p.brand_id ? String(p.brand_id) : "");
        setBrandName(p.brand_name || "");
        setCondition((p.condition || "baru").toLowerCase());
        setSku(p.sku || "");
        setBarcode(
          p.units?.find((u: any) => u.is_base)?.barcode ||
            p.units?.[0]?.barcode ||
            ""
        );

        setBaseUnit(
          p.base_unit_id || p.base_unit?.id
            ? String(
                p.base_unit_id || p.base_unit?.id
              )
            : undefined
        );

        setUseVariant(p.price_mode === "VARIANT");
        setCostPrice(toDecimal2(p.cost_price));
        setPrice(toDecimal2(p.price));
        setDiscount(toDecimal2(p.discount));
        setStock(toDecimal2(p.stock));
        setMinStock(toDecimal2(p.min_stock));
        setWarehouseId(
          p.warehouse_id ||
            p.warehouse?.id ||
            p.stocks?.[0]?.warehouse_id ||
            undefined
        );

        setSupplierId(
          p.supplier_uuid
            ? String(p.supplier_uuid)
            : null
        );

        setSupplierName(
          p.supplier_name ||
            p.supplier?.name ||
            ""
        );

        setVideoUrl(p.video_url || "");
        setShortDescription(
          p.short_description || ""
        );
        setDescription(
          p.description || ""
        );

        setImageUrl(p.image_url || "");

        setExistingGallery(
          Array.isArray(p.gallery)
            ? p.gallery
            : []
        );

        const rows = Array.isArray(p.units)
          ? p.units.filter(
              (u: any) => !u.is_base
            )
          : [];

        setUseMultiUnit(rows.length > 0);

        setMultiUnits(
          rows.map((u: any) => ({
            temp_id: crypto.randomUUID(),
            unit_id: u.unit_id,
            conversion: toDecimal2(u.conversion),
            barcode: u.barcode || "",
            cost_price: toDecimal2(u.cost_price),
            price: toDecimal2(u.price),
            sku: u.sku || "",
            is_base: false,
          }))
        );
      } catch (err) {
        console.error(err);
      }
    };

    loadProduct();
  }, [productId, unitId, apiEndpoint]);

  /* =======================================================
     LOAD MASTER
  ======================================================= */

  useEffect(() => {
    if (!unitId || !tenantId) return;

    const load = async () => {
      try {
        const configRes = await fetch(
          `${API}/tenant/unit/${unitId}/product-configuration`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        const configJson =
          await configRes.json();

        const configData = Array.isArray(
          configJson?.data
        )
          ? configJson.data
          : [];

        setCategoriesMaster(
          configData.map((c: any) => ({
            id: c.product_category_id,
            name: c.product_category_name,
          }))
        );

        setTypesMaster(
          configData.map((c: any) => ({
            id: c.product_type_id,
            name: c.product_type_name,
            product_category_id:
              c.product_category_id,
          }))
        );

        const unitRes = await fetch(
          `${API}/tenant/unit/${unitId}/product-units/configuration`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        const unitJson = await unitRes.json();
        const rows =
          unitJson?.data ||
          unitJson ||
          [];

        setProductUnits(
          (Array.isArray(rows)
            ? rows
            : []
          ).map((u: any) => {
            const unit =
              u.product_unit ||
              u.unit ||
              u;

            return {
              id: String(
                u.product_unit_id ||
                  unit?.id ||
                  u.id
              ),
              name:
                unit?.name ||
                u.name,
              symbol:
                unit?.symbol ||
                u.symbol,
            };
          })
        );
      } catch (err) {
        console.error(err);
      }
    };

    load();
  }, [unitId, tenantId, API]);

  /* =======================================================
     LOAD WAREHOUSE
  ======================================================= */

  useEffect(() => {
    if (!unitId) return;

    const loadWarehouse = async () => {
      try {
        const res = await fetch(
          `${API}/units/${unitId}/warehouses`,
          {
            credentials: "include",
          }
        );

        const json = await res.json();

        const list = (
          json?.data ||
          json ||
          []
        ).filter(
          (w: any) => w.is_active
        );

        setWarehouseOptions(
          list.map((w: any) => ({
            value: w.id,
            label: w.name,
          }))
        );
      } catch {}
    };

    loadWarehouse();
  }, [unitId, API]);

  /* =======================================================
     LOAD SUPPLIER
  ======================================================= */

  useEffect(() => {
    const loadSuppliers = async () => {
      try {
        const res = await fetch(
          `${API}/companies/suppliers`,
          {
            credentials: "include",
          }
        );

        const json = await res.json();

        const rows =
          Array.isArray(json?.data)
            ? json.data
            : Array.isArray(json)
            ? json
            : [];

        setSuppliers(rows);
      } catch {}
    };

    if (unitId) loadSuppliers();
  }, [unitId, API]);

  /* =======================================================
     MULTI UNIT UPDATE
  ======================================================= */

  const updateMulti = (
    index: number,
    field: string,
    value: any
  ) => {
    setMultiUnits((prev: any[]) =>
      prev.map((row, i) =>
        i === index
          ? {
              ...row,
              [field]: value,
            }
          : row
      )
    );
  };

  const addMultiUnit = () => {
    setMultiUnits((prev: any[]) => [
      ...prev,
      {
        temp_id: crypto.randomUUID(),
        unit_id: "",
        conversion: "",
        barcode: "",
        cost_price: "",
        price: "",
        is_base: false,
      },
    ]);
  };

  const removeMultiUnit = (index: number) => {
    setMultiUnits((prev: any[]) =>
      prev.filter((_, i) => i !== index)
    );
  };

  /* =======================================================
     SUBMIT (UNCHANGED)
  ======================================================= */

  const handleSubmit = async () => {
    setLoading(true);

    try {
      const payload = {
        product_type_id:
          productTypeId || null,

        product_category_id:
          categoryId || null,

        name: name || null,

        brand_id: brand || null,
        brand_name: brandName || null,

        base_unit_id:
          baseUnit || null,

        sku: !useVariant
          ? sku || null
          : null,

        barcode: !useVariant
          ? barcode || null
          : null,

        condition:
          condition || "baru",

        use_variant: useVariant,

        price_mode: useVariant
          ? "VARIANT"
          : "SINGLE",

        cost_price:
          !useVariant &&
          costPrice !== ""
            ? Number(costPrice)
            : 0,

        price:
          !useVariant &&
          price !== ""
            ? Number(price)
            : 0,

        discount:
          !useVariant &&
          discount !== ""
            ? Number(discount)
            : 0,

        stock:
          !useVariant &&
          stock !== ""
            ? Number(stock)
            : 0,

        min_stock:
          !useVariant &&
          minStock !== ""
            ? Number(minStock)
            : 0,

        warehouse_id:
          warehouseId || null,

        supplier_uuid:
          supplierId || null,

        short_description:
          shortDescription || null,

        description:
          description || null,

        video_url:
          videoUrl || null,

        units: !useVariant
          ? useMultiUnit
            ? [
                {
                  unit_id: baseUnit,
                  conversion: 1,
                  is_base: true,
                  price: Number(price || 0),
                  cost_price: Number(
                    costPrice || 0
                  ),
                  barcode:
                    barcode || null,
                },

                ...multiUnits.map(
                  (row: any) => ({
                    unit_id:
                      row.unit_id,
                    conversion: Number(
                      row.conversion || 1
                    ),
                    is_base: false,
                    price: Number(
                      row.price || 0
                    ),
                    cost_price: Number(
                      row.cost_price || 0
                    ),
                    barcode:
                      row.barcode ||
                      null,
                  })
                ),
              ]
            : []
          : [],
      };

      const res = await fetch(
        `${apiEndpoint}/${productId}?unit_uuid=${unitId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json",
          },
          credentials: "include",
          body: JSON.stringify(
            payload
          ),
        }
      );

      if (!res.ok)
        throw new Error(
          "Update gagal"
        );

      if (gallery.length > 0) {
        for (const file of gallery) {
          const fd =
            new FormData();

          fd.append(
            "file",
            file
          );

          await fetch(
            `${API}/upload/product-image?productId=${productId}`,
            {
              method: "POST",
              credentials:
                "include",
              body: fd,
            }
          );
        }
      }

      router.push(
        `${basePath}/products`
      );
    } catch (err) {
      console.error(err);
      alert(
        "Gagal update produk"
      );
    } finally {
      setLoading(false);
    }
  };

  /* =======================================================
     UI
  ======================================================= */

  return (
    <div className="px-3 pb-32 space-y-6">

      <PageHeader
        title="Edit Produk"
        subtitle="Upgrade Identitas & Struktur Produk"
        icon={<Package size={24} />}
        className="mt-3"
        gradient
        actions={
          <ActionButton
            variant="outline"
            icon={<ArrowLeft size={18} />}
            onClick={() =>
              router.back()
            }
          >
            Kembali
          </ActionButton>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* LEFT */}

        <div className="xl:col-span-2 space-y-6">
          <Card
            title="Informasi Utama Produk"
            icon={<ImageIcon size={18} />}
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              {/* KIRI = FOTO */}
              <div>
                {(imageUrl || existingGallery.length > 0) ? (
                  <ProductGallery
                    product={{
                      image_url: imageUrl,
                      gallery: existingGallery,
                      video_url: videoUrl,
                    }}
                    fileBase={
                      process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") || ""
                    }
                  />
                ) : (
                  <div className="h-[360px] rounded-3xl border border-dashed flex items-center justify-center text-sm text-slate-400">
                    Belum Ada Foto Produk
                  </div>
                )}
              </div>

              {/* KANAN = KOLOM UTAMA */}
              <div className="space-y-4">

                <SelectDropdown
                  label="Kategori"
                  items={categories}
                  value={categoryId}
                  onChange={(v) => {
                    setCategoryId(String(v));
                    setProductTypeId("");
                  }}
                />

                <SelectDropdown
                  label="Jenis Produk"
                  items={productTypes}
                  value={productTypeId}
                  onChange={(v) =>
                    setProductTypeId(String(v))
                  }
                />
                <TextInput
                  label="Nama Produk"
                  value={name}
                  onChange={(v) => setName(String(v))}
                />

                <AutoCompleteInput
                  label="Brand Produk"
                  value={brand || null}
                  displayValue={brandName}
                  fetchUrl={`${API}/tenant/unit/${unitId}/brand-configuration`}
                  valueKey="brand_id"
                  labelKey="name"
                  onChange={(val, item: any) => {
                    setBrand(String(val || ""));
                    setBrandName(item?.name || "");
                  }}
                />

                      <div className="grid md:grid-cols-2 gap-4">
                <TextInput
                  label="SKU"
                  value={sku}
                  onChange={(v) =>
                    setSku(String(v))
                  }
                />

                <TextInput
                  label="Barcode"
                  value={barcode}
                  onChange={(v) =>
                    setBarcode(String(v))
                  }
                />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <SelectDropdown
                label="Kondisi"
                items={[{label: "Baru", value: "baru"},
                        {label: "Bekas", value: "bekas"},
                        {label: "Rekondisi", value: "rekondisi"},
                      ]}
                value={condition}
                onChange={(v) => setCondition(String(v))}
              />
                <SelectDropdown
                  label="Satuan Dasar"
                  items={unitOptions}
                  value={baseUnit}
                  onChange={(v) => setBaseUnit(String(v))}
                />              
            </div>
          </div>
        </div>
      </Card>



          {!useVariant && (
            <Card
              title="Harga & Stok"
              icon={
                <BadgeDollarSign size={18} />
              }
            >
              <div className="grid md:grid-cols-3 gap-4">
                <TextInput
                  label="Harga Modal"
                  className="text-right"
                  format="decimal2"
                  inputMode="decimal"                  
                  value={costPrice}
                  onChange={(v) =>
                    setCostPrice(String(v))
                  }
                />

                <TextInput
                  label="Harga Jual"
                  className="text-right"
                  format="decimal2"
                  inputMode="decimal"
                  value={price}
                  onChange={(v)=>
                    setPrice(String(v))
                  }
                />

                <TextInput
                  label="Diskon (%)"
                  className="text-right"
                  format="decimal2"
                  inputMode="decimal"                  
                  value={discount}
                  onChange={
                    setDiscount
                  }
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4 mt-4">
                <TextInput
                  label="Stok"
                  className="text-right"
                  format="decimal2"
                  inputMode="decimal"                  
                  value={stock}
                  onChange={
                    setStock
                  }
                />

                <TextInput
                  label="Stok Minimal"
                  className="text-right"
                  format="decimal2"
                  inputMode="decimal"                  
                  value={minStock}
                  onChange={
                    setMinStock
                  }
                />

                <SelectDropdown
                  label="Gudang"
                  items={
                    warehouseOptions
                  }
                  value={warehouseId}
                  onChange={(v) =>
                    setWarehouseId(
                      String(v)
                    )
                  }
                />
              </div>
            </Card>
          )}

          {useMultiUnit && !useVariant && (
            <>
              <Card
                title="Multi Satuan"
                icon={<Truck size={18} />}
              >
                <div className="space-y-4">

                  {multiUnits.map((row, i) => (
                    <div
                      key={row.temp_id}
                      onDoubleClick={() => {
                        setDeleteIndex(i);
                        setDeleteOpen(true);
                      }}
                      className="grid md:grid-cols-5 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 items-end cursor-pointer hover:border-red-200 hover:bg-red-50/40 transition"
                    >
                      <SelectDropdown
                        label="Unit"
                        items={unitOptions}
                        value={row.unit_id}
                        onChange={(v) =>
                          updateMulti(i, "unit_id", v)
                        }
                      />

                      <TextInput
                        label="Konversi"
                        className="text-right"
                        format="decimal2"
                        inputMode="decimal"                        
                        value={row.conversion}
                        onChange={(v) =>
                          updateMulti(
                            i,
                            "conversion",
                            v
                          )
                        }
                      />

                      <TextInput
                        label="Modal"
                        className="text-right"
                        format="decimal2"
                        inputMode="decimal"                        
                        value={row.cost_price}
                        onChange={(v) =>
                          updateMulti(
                            i,
                            "cost_price",
                            v
                          )
                        }
                      />

                      <TextInput
                        label="Jual"
                        className="text-right"
                        format="decimal2"
                        inputMode="decimal"                         
                        value={row.price}
                        onChange={(v) =>
                          updateMulti(
                            i,
                            "price",
                            v
                          )
                        }
                      />

                      <TextInput
                        label="Barcode"
                        value={row.barcode}
                        onChange={(v) =>
                          updateMulti(
                            i,
                            "barcode",
                            v
                          )
                        }
                      />
                    </div>
                  ))}

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={addMultiUnit}
                      className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 transition"
                    >
                      <PlusCircle size={18} />
                      Tambah Satuan
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-400">
                    Double click row untuk hapus data
                  </p>
                </div>
              </Card>

              <BaseModal
                open={deleteOpen}
                onClose={() =>
                  setDeleteOpen(false)
                }
                title="Hapus Konversi Satuan"
              >
                <p className="text-sm text-slate-600">
                  Yakin ingin menghapus row ini?
                </p>

                <div className="flex justify-end gap-2 mt-5">
                  <ActionButton
                    variant="outline"
                    onClick={() =>
                      setDeleteOpen(false)
                    }
                  >
                    Batal
                  </ActionButton>

                  <ActionButton
                    onClick={() => {
                      if (
                        deleteIndex !== null
                      ) {
                        removeMultiUnit(
                          deleteIndex
                        );
                      }

                      setDeleteOpen(false);
                      setDeleteIndex(null);
                    }}
                  >
                    Ya, Hapus
                  </ActionButton>
                </div>
              </BaseModal>
            </>
          )}
          <Card
            title="Deskripsi"
            icon={
              <FileText size={18} />
            }
          >
            <TextAreaInput
              label="Deskripsi Singkat"
              value={
                shortDescription
              }
              onChange={
                setShortDescription
              }
            />

            <TextAreaInput
              label="Deskripsi Lengkap"
              rows={10}
              value={description}
              onChange={
                setDescription
              }
            />
          </Card>
        </div>

        {/* RIGHT */}

        <div className="space-y-6">

          <Card
            title="Analisa Cepat"
            icon={
              <BadgeDollarSign size={18} />
            }
          >
            <Stat
              label="Harga Final"
              value={`Rp ${Number(
                finalPrice
              ).toLocaleString(
                "id-ID"
              )}`}
            />

            <Stat
              label="Profit / Unit"
              value={`Rp ${Number(
                profit
              ).toLocaleString(
                "id-ID"
              )}`}
            />

            <Stat
              label="Stok"
              value={`${stock || 0}`}
            />

            <Stat
              label="Minimal"
              value={`${
                minStock || 0
              }`}
            />
          </Card>

          <Card
            title="Supplier"
            icon={
              <Warehouse size={18} />
            }
          >
            <SelectDropdown
              label="Supplier"
              items={[
                {
                  value: "",
                  label:
                    "Tanpa Supplier",
                },
                ...suppliers.map(
                  (s: any) => ({
                    value: String(
                      s.supplier_uuid
                    ),
                    label:
                      s.name,
                  })
                ),
              ]}
              value={String(
                supplierId || ""
              )}
              onChange={(v) =>
                setSupplierId(
                  v
                    ? String(v)
                    : null
                )
              }
            />

            <div className="mt-4 space-y-3">
              <TextInput
                label="No HP"
                value={
                  suppliers.find(
                    (s) =>
                      s.supplier_uuid ===
                      supplierId
                  )?.phone || ""
                }
                disabled
              />

              <TextInput
                label="Alamat"
                value={
                  suppliers.find(
                    (s) =>
                      s.supplier_uuid ===
                      supplierId
                  )?.address ||
                  ""
                }
                disabled
              />
              <div className="mt-4">
                <UploadGalleryField
                  label="Upload Foto"
                  files={gallery}
                  onChange={setGallery}
                />
              </div>     
              <div className="max-w-7xl mx-auto px-4 py-3 flex justify-end gap-3">
                <ActionButton
                  variant="outline"
                  onClick={() =>
                    router.back()
                  }
                >
                  Batal
                </ActionButton>

                <ActionButton
                  icon={Save}
                  loading={loading}
                  onClick={() =>
                    setConfirmOpen(
                      true
                    )
                  }
                >
                  Update Produk
                </ActionButton>
              </div>               
            </div>
          </Card>
        </div>
      </div>

      {/* MODAL */}
      <BaseModal
        open={confirmOpen}
        onClose={() =>
          setConfirmOpen(false)
        }
        title="Konfirmasi Update"
      >
        <p className="text-sm">
          Simpan perubahan
          produk ini?
        </p>

        <div className="flex justify-end gap-2 mt-5">
          <ActionButton
            onClick={() =>
              setConfirmOpen(false)
            }
          >
            Batal
          </ActionButton>

          <ActionButton
            variant="primary"
            onClick={() => {
              setConfirmOpen(
                false
              );
              handleSubmit();
            }}
          >
            Ya, Update
          </ActionButton>
        </div>
      </BaseModal>
    </div>
  );
}

/* =======================================================
   COMPONENTS
======================================================= */

function Card({
  title,
  icon,
  children,
}: any) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white shadow-sm p-5 space-y-5">
      <div className="flex items-center gap-2 font-semibold text-sm">
        {icon}
        <span>{title}</span>
      </div>
      {children}
    </div>
  );
}

function Stat({
  label,
  value,
}: any) {
  return (
    <div className="rounded-2xl border p-4">
      <div className="text-xs text-slate-500">
        {label}
      </div>
      <div className="text-xl font-bold mt-1">
        {value}
      </div>
    </div>
  );
}