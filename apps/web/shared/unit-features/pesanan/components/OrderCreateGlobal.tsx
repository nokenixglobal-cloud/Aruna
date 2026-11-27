//===============================================================
// apps\web\shared\unit-features\pesanan\components\OrderCreateGlobal.tsx
//===============================================================

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  FileText,
  MessageSquareText,
  UserRound,
  BriefcaseBusiness,
  Phone,
} from "lucide-react";
import {
  normalizeCalculationType,
} from "@/lib/order-engine";
import OrderFooter from "./OrderFooter";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import CustomerInfoForm from "@/shared/unit-features/penjualan/components/CustomerInfoForm";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";
import SmartOrderBuilder from "./SmartOrderBuilder";

//================================================================
// TYPES
//================================================================

export type OrderCreateMode = "TENANT" | "UNIT";

export type PosItem = {
  id: string;
  name: string;
  price: number;
  unit?: string;
  image_url?: string;
  calculation_type?: string;
  product_id?: string;
  variant_id?: string | null;

  type?: string;
  assembled_id?: string | null;

  materials?: any[];
  costing?: {
    overhead_value?: number;
    labor_value?: number;
    profit_value?: number;
    total_cost?: number;
    estimated_price?: number;
  } | null;
};

type Customer = {
  id?: string;
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
};

type Manpower = {
  id: string;
  nama?: string;
  no_hp?: string;
  phone?: string;
  hp?: string;
  jabatan_name?: string;
  [key: string]: unknown;
};

type CartItem = {
  id?: string;
  productId?: string | null;
  product_id?: string | null;
  variant_id?: string | null;
  name: string;
  price?: number;
  base_price?: number;
  qty?: number;
  quantity?: number;
  total_price?: number;
  meta?: Record<string, unknown>;
  meta_json?: Record<string, unknown>;
  product_type?: string;
  assembled_id?: string | null;
  assembled_spec?: unknown;
  [key: string]: unknown;
};

//================================================================
// PROPS
//================================================================

export type OrderCreateGlobalProps = {
  mode: OrderCreateMode;
  entityId: string;
  products?: PosItem[];
  productsUrl?: string;
  customersUrl?: string;
  saveUrl?: string;
  basePath?: string;
  onPay?: () => void;
  onTotalChange?: (val: number) => void;
};

//================================================================
// COMPONENT
//================================================================

export default function OrderCreateGlobal({
  mode,
  entityId,
  products = [],
  productsUrl,
  customersUrl,
  saveUrl,
  basePath,
  onPay,
  onTotalChange,
}: OrderCreateGlobalProps) {
  const router = useRouter();

  //================================================================
  // REFS
  //================================================================

  const invoiceRef = useRef<HTMLDivElement>(null);
  const savingRef = useRef(false);

  //================================================================
  // STATE
  //================================================================

  const [resetKey, setResetKey] = useState(0);
  const [notes, setNotes] = useState("");
  const [total, setTotal] = useState(0);
  const [dp, setDp] = useState(0);
  const [manpowers, setManpowers] = useState<Manpower[]>([]);
  const [selectedPic, setSelectedPic] = useState<Manpower | null>(null);
  const [pickupDate, setPickupDate] = useState<string | undefined>();
  const [pickupTime, setPickupTime] = useState("");
  const [customer, setCustomer] = useState<Customer>({});
  const [assembledProducts, setAssembledProducts] = useState<PosItem[]>([]);
  const [loadedProducts, setLoadedProducts] = useState<PosItem[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  //================================================================
  // CONTEXT
  //================================================================

  const tenantId = mode === "TENANT" ? entityId : null;
  const unitUuid = mode === "UNIT" ? entityId : null;

  //================================================================
  // RESET FORM
  //================================================================

  const resetForm = () => {
    setCustomer({});
    setCartItems([]);
    setTotal(0);
    setDp(0);
    setSelectedPic(null);
    setPickupDate(undefined);
    setPickupTime("");
    setNotes("");
    setResetKey((value) => value + 1);
  };

  //================================================================
  // BACK
  //================================================================

  const handleBack = () => {
    if (basePath) {
      router.push(basePath);
      return;
    }

    router.back();
  };

  //================================================================
  // SAVE ORDER
  //================================================================

  const handleSave = async (sendToKasir = false) => {
    if (savingRef.current) return;

    if (!entityId) {
      alert("Context tenant/unit tidak ditemukan.");
      return;
    }

    if (mode !== "TENANT" && mode !== "UNIT") {
      alert("Mode order tidak valid.");
      return;
    }

    if (!customer?.name || !customer?.phone) {
      alert("Customer wajib diisi.");
      return;
    }

    if (mode === "UNIT" && !selectedPic) {
      alert("PIC / manpower wajib dipilih.");
      return;
    }

    if (cartItems.length === 0) {
      alert("Minimal satu item pesanan.");
      return;
    }

    if (total <= 0) {
      alert("Total pesanan harus lebih dari 0.");
      return;
    }

    const ownership =
      mode === "TENANT"
        ? { tenant_id: tenantId, unit_uuid: null }
        : { tenant_id: null, unit_uuid: unitUuid };

    savingRef.current = true;
    setIsSaving(true);

    try {
      const items = cartItems.map((item) => {
        const productId = item.product_id ?? item.productId ?? null;
        const variantId = item.variant_id ?? null;
        const quantity = toNumber(item.quantity ?? item.qty ?? 1);
        const hasBasePrice = item.base_price != null;
        const hasTotalPrice = item.total_price != null;
        const calculatedPrice = toNumber(item.price ?? 0);

        // SmartOrderBuilder.price is already the calculated line total
        // (dimensions × unit price × quantity). Split it into a unit price
        // for storage, while preserving the calculated total exactly once.
        const basePrice = hasBasePrice
          ? toNumber(item.base_price)
          : hasTotalPrice
            ? calculatedPrice
            : quantity > 0
              ? calculatedPrice / quantity
              : calculatedPrice;
        const totalPrice = hasTotalPrice
          ? toNumber(item.total_price)
          : hasBasePrice
            ? basePrice * quantity
            : calculatedPrice;
        const isAssembled =
          String(productId ?? "").startsWith("assembled-") ||
          Boolean(item.assembled_id) ||
          item.product_type === "assembled";

        const productType =
          item.product_type ?? (isAssembled ? "assembled" : "product");

        const assembledId =
          item.assembled_id ??
          (isAssembled && productId
            ? String(productId).replace(/^assembled-/, "")
            : null);

        // ==========================================================
        // NORMALIZE ASSEMBLED SPEC
        // ==========================================================
        const rawSpec = item.assembled_spec as
          | {
              materials?: unknown;
              overhead?: unknown;
              labor?: unknown;
              profit?: unknown;
              subtotal_material?: unknown;
              total_price?: unknown;
            }
          | null
          | undefined;

        const assembledSpec =
          isAssembled && rawSpec
            ? {
                materials: Array.isArray(rawSpec.materials)
                  ? rawSpec.materials
                  : [],
                overhead: toNumber(rawSpec.overhead),
                labor: toNumber(rawSpec.labor),
                profit: toNumber(rawSpec.profit),
                subtotal_material: toNumber(
                  rawSpec.subtotal_material,
                ),
                total_price: toNumber(
                  rawSpec.total_price ?? totalPrice,
                ),
              }
            : undefined;

        return {
          ...ownership,
          product_type: productType,
          product_id: isAssembled ? null : productId,
          variant_id: isAssembled ? null : variantId,
          assembled_id: assembledId,
          name: item.name,
          quantity,
          base_price: basePrice,
          total_price: totalPrice,
          meta_json: item.meta_json ?? item.meta ?? {},
          assembled_spec: assembledSpec,
        };
      });

      const tax = (total * 11) / 116;
      const service = (total * 5) / 116;
      const orderNumber = `ORD-${Date.now()}`;

      const payload = {
        ...ownership,
        order_number: orderNumber,
        order_date: new Date().toISOString(),
        status: sendToKasir ? "waiting_payment" : "draft",
        total_amount: total,
        dp_amount: dp,
        tax_amount: tax,
        service_amount: service,
        customer_name: customer.name,
        customer_phone: customer.phone,
        customer_email: customer.email || null,
        customer_address: customer.address || null,
        pic_id: selectedPic?.id || null,
        pic_name: selectedPic?.nama || null,
        pic_phone:
          selectedPic?.no_hp ||
          selectedPic?.phone ||
          selectedPic?.hp ||
          null,
        pickup_date: pickupDate || null,
        pickup_time: pickupTime || null,
        notes: notes || null,
        payment_status: sendToKasir ? "waiting" : "unpaid",
        production_status: "queue",
        items,
      };

      const endpoint = saveUrl || "/api/inventory/orders";

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      let result: Record<string, unknown> | null = null;

      try {
        result = await response.json();
      } catch {
        result = null;
      }

      if (!response.ok) {
        const message = result?.message;

        throw new Error(
          Array.isArray(message)
            ? message.join(", ")
            : String(message || "Gagal menyimpan order."),
        );
      }

      alert(
        sendToKasir
          ? "Berhasil kirim ke kasir."
          : "Draft berhasil disimpan.",
      );

      resetForm();

      if (sendToKasir && onPay) {
        onPay();
        return;
      }

      if (basePath) {
        router.push(basePath);
      }
    } catch (error: unknown) {
      console.error("Gagal menyimpan order:", error);

      const message =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan order.";

      alert(message);
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  //================================================================
  // LOAD MANPOWER
  //================================================================

  useEffect(() => {
    if (mode !== "UNIT" || !entityId) {
      setManpowers([]);
      return;
    }

    const controller = new AbortController();

    const loadManpower = async () => {
      try {
        const apiBase = process.env.NEXT_PUBLIC_API_URL || "";
        const base = apiBase.replace(/\/+$/, "");
        const endpoint = `${base}/company-hrd/manpower?unit_uuid=${encodeURIComponent(entityId)}`;

        const response = await fetch(endpoint, {
          credentials: "include",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Gagal mengambil data manpower.");
        }

        const result = await response.json();
        const raw = result?.data ?? result ?? [];

        const mapped = Array.isArray(raw)
          ? raw.map((manpower: Manpower) => ({
              ...manpower,
              value: manpower.id,
              label: manpower.nama,
            }))
          : [];

        setManpowers(mapped);
      } catch (error: unknown) {
        if (
          error instanceof DOMException &&
          error.name === "AbortError"
        ) {
          return;
        }

        console.error("Gagal load manpower:", error);
        setManpowers([]);
      }
    };

    loadManpower();

    return () => controller.abort();
  }, [mode, entityId]);

  //================================================================
  // LOAD PRODUCTS + ASSEMBLED PRODUCTS
  //================================================================

  useEffect(() => {
    if (!entityId) {
      setLoadedProducts([]);
      setAssembledProducts([]);
      return;
    }

    const controller = new AbortController();

    const loadAllProducts = async () => {
      try {
        const params = new URLSearchParams();

        if (mode === "TENANT") {
          params.set("tenant_id", entityId);
        } else {
          params.set("unit_uuid", entityId);
        }

        const [productsResponse, assembledResponse] = await Promise.all([
          fetch(`/api/products?${params.toString()}`, {
            credentials: "include",
            signal: controller.signal,
          }),
          fetch(`/api/assembled-products?${params.toString()}`, {
            credentials: "include",
            signal: controller.signal,
          }),
        ]);

        if (!productsResponse.ok) {
          throw new Error(
            `Gagal mengambil products. (${productsResponse.status})`,
          );
        }

        if (!assembledResponse.ok) {
          throw new Error(
            `Gagal mengambil assembled products. (${assembledResponse.status})`,
          );
        }

        const [productsResult, assembledResult] = await Promise.all([
          productsResponse.json(),
          assembledResponse.json(),
        ]);

        const rawProducts = Array.isArray(productsResult?.data)
          ? productsResult.data
          : [];

        const rawAssembled = Array.isArray(assembledResult?.data)
          ? assembledResult.data
          : [];

        const baseUrl = (
          process.env.NEXT_PUBLIC_API_URL || ""
        ).replace(/\/api\/?$/, "");

        //==========================================================
        // SIMPLE + VARIANT
        //==========================================================

        const normalProducts: PosItem[] = [];

        for (const product of rawProducts) {
          const variants = Array.isArray(product.variants)
            ? product.variants
            : [];

          // Jika memiliki variant, hanya variant yang ditampilkan.
          if (variants.length > 0) {
            for (const variant of variants) {
              const unit = getBaseUnit(variant.units);

              normalProducts.push({
                id: variant.id,
                product_id: product.id,
                variant_id: variant.id,
                name: [product.name, variant.name].filter(Boolean).join(" - "),
                price: Number(variant.price || 0),
                image_url: product.image_url
                  ? `${baseUrl}${product.image_url}`
                  : "/no-image.png",
                calculation_type:
                  variant.calculation_type ||
                  product.calculation_type ||
                  "unit",
                unit,
              });
            }

            continue;
          }

          // Product tanpa variant.
          const unit = getBaseUnit(product.units);

          normalProducts.push({
            id: product.id,
            product_id: product.id,
            variant_id: null,
            name: product.name,
            price: Number(product.price || 0),
            image_url: product.image_url
              ? `${baseUrl}${product.image_url}`
              : "/no-image.png",
            calculation_type:
              product.calculation_type || "unit",
            unit,
          });
        }

        //==========================================================
        // ASSEMBLED PRODUCTS
        //==========================================================
        const assembledMapped: PosItem[] = rawAssembled.map(
          (product: any) => {
            const rawCalculationType =
              product.calculation_type ??
              product.calculationType ??
              product.pricing_unit_symbol ??
              product.pricing_unit_name ??
              product.unit_symbol ??
              product.unit_name ??
              product.unit ??
              "unit";

            const calculationType =
              normalizeCalculationType(rawCalculationType);

            const unitValue = cleanUnit(
              product.pricing_unit_symbol ||
                product.pricing_unit_name ||
                product.unit_symbol ||
                product.unit_name ||
                product.unit,
            );

            /*
            * Jika backend mengirim M² hanya melalui unit,
            * pastikan calculation_type tetap menjadi m2.
            */
            const resolvedCalculationType =
              calculationType === "unit"
                ? normalizeCalculationType(unitValue)
                : calculationType;

            return {
              id: `assembled-${product.id}`,

              name: product.name,

              price: Number(
                product.price ??
                  product.costing?.estimated_price ??
                  product.cost_estimate ??
                  0,
              ),

              image_url: product.image_url
                ? `${baseUrl}${product.image_url}`
                : "/no-image.png",

              calculation_type:
                resolvedCalculationType,

              unit: unitValue,

              type: "assembled",

              assembled_id:
                product.id,

              materials:
                Array.isArray(product.materials)
                  ? product.materials
                  : [],

              costing:
                product.costing ?? null,
            };
          },
        );

        setLoadedProducts(normalProducts);
        setAssembledProducts(assembledMapped);
      } catch (error: unknown) {
        if (
          error instanceof DOMException &&
          error.name === "AbortError"
        ) {
          return;
        }

        console.error("Gagal load products:", error);
        setLoadedProducts([]);
        setAssembledProducts([]);
      }
    };

    loadAllProducts();

    return () => controller.abort();
  }, [mode, entityId]);

  //================================================================
  // ALL PRODUCTS
  //================================================================

  const allProducts = useMemo(
    () => [...assembledProducts, ...products, ...loadedProducts],
    [products, loadedProducts, assembledProducts],
  );

  //================================================================
  // SAFE CALCULATION TYPE
  //================================================================

  const safeCalcType = (value?: string) => {
    return normalizeCalculationType(value);
  };

  //================================================================
  // PRINT
  //================================================================

  const handlePrint = useReactToPrint({
    contentRef: invoiceRef,
  });

  //================================================================
  // VALIDATION
  //================================================================

  const isCustomerValid = Boolean(customer?.name && customer?.phone);
  const isPicValid =
    mode === "TENANT" ? true : Boolean(selectedPic);
  const isOrderValid = cartItems.length > 0 && total > 0;
  const isFormValid =
    isCustomerValid && isPicValid && isOrderValid;

  //================================================================
  // MAPPED PRODUCTS
  //================================================================
  const mappedProducts = useMemo(
    () =>
      allProducts.map(
        (product): any => {
          const unitValue =
            cleanUnit(product.unit);

          const normalizedCalculationType =
            normalizeCalculationType(
              product.calculation_type ||
                unitValue ||
                "unit",
            );

          return {
            id: product.id,
            name: product.name,
            price: Number(
              product.price || 0,
            ),

            calculationType:
              normalizedCalculationType,

            calculation_type:
              normalizedCalculationType,

            unit_name:
              unitValue,

            pricing_unit_name:
              normalizedCalculationType,

            description: "",

            unit:
              unitValue,

            image:
              product.image_url,

            type:
              product.type ??
              (product.id?.startsWith(
                "assembled-",
              )
                ? "assembled"
                : "product"),

            assembled_id:
              product.assembled_id ??
              null,

            materials:
              product.materials ?? [],

            costing:
              product.costing ?? null,
          };
        },
      ),
    [allProducts],
  );

  //================================================================
  // RENDER
  //================================================================

  return (
    <div className="flex h-full w-full flex-col gap-6">
      <PageHeader
        title="Buat Pesanan"
        subtitle={
          mode === "TENANT"
            ? "Kelola pesanan tenant dengan perhitungan otomatis & akurat"
            : "Kelola pesanan unit usaha dengan perhitungan otomatis & akurat"
        }
        icon={<FileText size={24} />}
        className="mt-5"
        actions={
          <ActionButton
            variant="secondary"
            icon={ArrowLeft}
            onClick={handleBack}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* CUSTOMER */}

      <GlassCard>
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
            <div className="min-w-0 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-5">
              <div className="mb-4 flex items-center gap-2">
                <UserRound
                  size={18}
                  className="text-[var(--brand-primary)]"
                />
                <span className="text-sm font-semibold text-[var(--fg)]">
                  Data Customer
                </span>
              </div>

              <CustomerInfoForm
                customer={customer}
                onChange={setCustomer}
                unitUuid={
                  mode === "UNIT" ? entityId : undefined
                }
              />
            </div>

            <div className="min-w-0 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-5">
              <div className="mb-4 flex items-center gap-2">
                <CalendarDays
                  size={18}
                  className="text-[var(--brand-primary)]"
                />
                <span className="text-sm font-semibold text-[var(--fg)]">
                  Deadline Pesanan
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <TextInput
                  type="time"
                  label="Waktu"
                  value={pickupTime}
                  placeholder="Pilih waktu selesai"
                  icon={<Clock3 size={18} />}
                  onChange={(value) =>
                    setPickupTime(String(value))
                  }
                  variant="default"
                  size="md"
                />

                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--fg)]">
                    <span>Tanggal</span>
                  </div>

                  <DatePicker
                    value={pickupDate}
                    onChange={setPickupDate}
                    className="h-[42px] rounded-xl border-[var(--border-soft)] px-0"
                  />

                  {!pickupDate && (
                    <span className="-mt-1 text-xs text-[var(--text-soft)]">
                      Pilih tanggal deadline pesanan
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* PIC / MANPOWER */}

      {mode === "UNIT" && (
        <GlassCard>
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-soft)] text-[var(--brand-primary)]">
                <BriefcaseBusiness size={20} />
              </div>

              <div>
                <div className="text-lg font-bold tracking-tight text-[var(--fg)]">
                  PIC / Manpower
                </div>
                <div className="mt-0.5 text-xs text-[var(--text-soft)]">
                  Tentukan penanggung jawab dan keterangan pesanan
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
              <div className="min-w-0 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-5">
                <div className="mb-4 flex items-center gap-2">
                  <UserRound
                    size={18}
                    className="shrink-0 text-[var(--brand-primary)]"
                  />
                  <span className="text-sm font-semibold text-[var(--fg)]">
                    Penanggung Jawab
                  </span>
                </div>

                <SearchableSelect
                  placeholder="Pilih PIC / manpower..."
                  value={selectedPic?.id || null}
                  items={manpowers}
                  valueKey="id"
                  labelKey="nama"
                  searchKeys={[
                    "nama",
                    "no_hp",
                    "phone",
                    "hp",
                    "jabatan_name",
                  ]}
                  searchPlaceholder="Cari PIC / manpower..."
                  emptyMessage="PIC / manpower tidak ditemukan"
                  onChange={(_value, item) =>
                    setSelectedPic(item || null)
                  }
                />

                <div className="mt-4 min-h-[80px] rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] p-4">
                  {selectedPic ? (
                    <div className="flex flex-col gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <BriefcaseBusiness
                          size={16}
                          className="shrink-0 text-[var(--brand-primary)]"
                        />
                        <span className="text-[var(--text-soft)]">
                          Jabatan
                        </span>
                        <span className="ml-auto text-right font-medium text-[var(--fg)]">
                          {selectedPic.jabatan_name || "-"}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Phone
                          size={16}
                          className="shrink-0 text-[var(--brand-primary)]"
                        />
                        <span className="text-[var(--text-soft)]">
                          No HP
                        </span>
                        <span className="ml-auto text-right font-medium text-[var(--fg)]">
                          {selectedPic.no_hp ||
                            selectedPic.phone ||
                            selectedPic.hp ||
                            "-"}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex min-h-[48px] items-center gap-2 text-sm text-[var(--text-soft)]">
                      <UserRound size={18} />
                      <span>Belum pilih PIC</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-5">
                <div className="mb-4 flex items-center gap-2">
                  <MessageSquareText
                    size={18}
                    className="text-[var(--brand-primary)]"
                  />
                  <span className="text-sm font-semibold text-[var(--fg)]">
                    Keterangan Pesanan
                  </span>
                </div>

                <TextAreaInput
                  value={notes}
                  placeholder="Tambahkan keterangan atau catatan untuk pesanan..."
                  iconLeft={
                    <MessageSquareText size={18} />
                  }
                  rows={2}
                  onChange={(value) =>
                    setNotes(String(value))
                  }
                />
              </div>
            </div>
          </div>
        </GlassCard>
      )}

      {/* SMART ORDER BUILDER */}

      <SmartOrderBuilder
        key={resetKey}
        mode={mode}
        entityId={entityId}
        tenantId={tenantId}
        unitUuid={unitUuid}
        customer={customer}
        products={mappedProducts}
        onTotalChange={(value) => {
          setTotal(value);
          onTotalChange?.(value);
        }}
        onCartChange={setCartItems}
        onDpChange={(value) => setDp(value)}
      />

      {/* PRINT */}

      <div ref={invoiceRef} className="hidden">
        <div className="p-8 text-black">
          <h2 className="mb-4 text-xl font-bold">INVOICE</h2>
          <div>Context: {mode}</div>
          <div>Customer: {customer.name || "-"}</div>
          <div>Telepon: {customer.phone || "-"}</div>
          <div>PIC: {selectedPic?.nama || "-"}</div>
          <div>
            Deadline: {pickupDate || "-"} {pickupTime}
          </div>
          <div>
            Total: Rp {total.toLocaleString("id-ID")}
          </div>
        </div>
      </div>

      {/* FOOTER */}

      <OrderFooter
        mode={mode}
        entityId={entityId}
        onPrint={handlePrint}
        onInvoice={() => handlePrint()}
        onSaveDraft={() => handleSave(false)}
        onSendToKasir={() => handleSave(true)}
        loading={isSaving}
        disabled={!isFormValid}
      />
    </div>
  );
}

//================================================================
// HELPERS
//================================================================

function toNumber(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function cleanUnit(value: unknown): string {
  if (value == null) return "";

  const text = String(value).trim();

  if (
    !text ||
    text.toLowerCase() === "null" ||
    text.toLowerCase() === "undefined"
  ) {
    return "";
  }

  return text;
}

function getBaseUnit(units: unknown): string {
  if (!Array.isArray(units) || units.length === 0) {
    return "";
  }

  const baseUnit =
    units.find((unit: any) => unit?.is_base === true) ||
    units[0];

  return cleanUnit(
    baseUnit?.symbol ||
      baseUnit?.name ||
      baseUnit?.unit_name,
  );
}