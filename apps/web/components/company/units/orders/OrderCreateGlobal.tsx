//========================================================================
// D:\aruna\apps\web\components\company\units\orders\OrderCreateGlobal.tsx
//========================================================================

"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import { useReactToPrint } from "react-to-print";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  Plus,
} from "lucide-react";

import OrderFooter from "./OrderFooter";
import ProductCard from "@/components/public/product/ProductCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import CustomerInfoForm from "@/components/company/units/pos-penjualan/CustomerInfoForm";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import TextInput from "@/components/ui/forms/TextInput";
import SmartOrderBuilder from "./SmartOrderBuilder";

export type PosItem = {
  id: string;
  name: string;
  price: number;
  unit?: string;
  image_url?: string;
  calculation_type?: string;
};

type Customer = {
  id?: string;
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
};

export default function OrderCreateGlobal({
  unitId,
  products = [],
  productsUrl,
  customersUrl,
  saveUrl,
  basePath,
  onPay,
  onTotalChange,
}: {
  unitId: string;
  products?: PosItem[];

  productsUrl?: string;
  customersUrl?: string;
  saveUrl?: string;
  basePath?: string;

  onPay?: () => void;
  onTotalChange?: (val: number) => void;
}) {
  const router = useRouter();
  const invoiceRef = useRef<HTMLDivElement>(null);
  const savingRef = useRef(false);
  const [resetKey, setResetKey] = useState(0);
  const [openPayment, setOpenPayment] = useState(false);
  const [notes, setNotes] = useState("");
  const [total, setTotal] = useState(0);
  const [dp, setDp] = useState(0);

  const [manpowers, setManpowers] = useState<any[]>([]);
  const [selectedPic, setSelectedPic] = useState<any>(null);
  const [pickupDate, setPickupDate] = useState<string | undefined>();
  const [pickupTime, setPickupTime] = useState("");
  const [customer, setCustomer] = useState<Customer>({});
  const [assembledProducts, setAssembledProducts] = useState<PosItem[]>([]);
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  
  const resetForm = () => {
    setCustomer({});
    setCartItems([]);
    setTotal(0);
    setDp(0);
    setSelectedPic(null);
    setPickupDate(undefined);
    setPickupTime("");
    setResetKey((v) => v + 1);
  };

  const handleSave = async (sendToKasir: boolean = false) => {
    if (savingRef.current) return;

    savingRef.current = true;
    setIsSaving(true);

    try {
      const payload = {
        unit_id: unitId,

        customer,
        total,
        dp,
        tax: total * 11 / 116,
        service: total * 5 / 116,        

        pic: selectedPic
          ? {
              id: selectedPic.id,
              name: selectedPic.nama,
              phone:
                selectedPic.no_hp ||
                selectedPic.phone ||
                selectedPic.hp ||
                null,
            }
          : null,

        pickup_date: pickupDate,
        pickup_time: pickupTime,
        notes,
        send_to_kasir: sendToKasir,
        items: cartItems.map((i) => ({
          unit_id: unitId,
          product_id: i.productId,
          name: i.name,
          price: i.price,
          qty: i.qty,
          meta: i.meta,
        })),
      };

      const res = await fetch(
        saveUrl || `${process.env.NEXT_PUBLIC_API_URL}/sales/orders`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const err = await res.json();
        throw new Error(
          err?.message ||
          "Gagal menyimpan order"
        );
      }
      // ✅ feedback user
      alert(sendToKasir ? "Berhasil kirim ke kasir" : "Draft berhasil disimpan");
      resetForm();

      if (sendToKasir && onPay) {
        onPay();
      }

    } catch (error: any) {
      console.error(error);
      const msg =
        error?.message ||
        "Terjadi kesalahan saat menyimpan";
      alert(msg);
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  /* ================= LOAD ================= */
  useEffect(() => {
    if (!unitId) return;

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/company-hrd/manpower?unit_uuid=${unitId}`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((res) => {
        const raw = res?.data ?? res ?? [];

        const mapped = raw.map((m: any) => ({
          value: m.id,
          label: m.nama,
          ...m, // optional kalau butuh full data
        }));

        setManpowers(mapped);
      });
  }, [unitId]);

  useEffect(() => {
    fetch(`/api/assembled-products?unit_uuid=${unitId}`)
      .then((r) => r.json())
      .then((res) => {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace("/api", "");
        const mapped = (res.data || []).map((p: any) => ({
          id: `assembled-${p.id}`,
          name: p.name,
          price: Number(p.cost_estimate || 0),
          image_url: p.image_url ? `${baseUrl}${p.image_url}` : "/no-image.png",
          calculation_type: p.calculation_type || "unit",
          unit: p.unit_name,
        }));
        setAssembledProducts(mapped);
      });
  }, []);

  const allProducts = useMemo(() => {
    return [...products, ...assembledProducts];
  }, [products, assembledProducts]);

  const safeCalcType = (val?: string) => {
    const unit = String(val || "")
      .trim()
      .toLowerCase();

    if (!unit) return "unit";

    if (unit === "pcs") return "pcs";

    if (/[a-z]+1$/.test(unit)) return unit;
    if (/[a-z]+2$/.test(unit)) return unit;
    if (/[a-z]+3$/.test(unit)) return unit;

    return "unit";
  };
  
  const handlePrint = useReactToPrint({ contentRef: invoiceRef });
  const isCustomerValid =
    customer?.name &&
    customer?.phone;

  const isPicValid = !!selectedPic;

  const isOrderValid =
    cartItems.length > 0 && total > 0;

  const isFormValid =
    isCustomerValid &&
    isPicValid &&
    isOrderValid;

  const mappedProducts = useMemo(
    () =>
      allProducts.map((p): any => ({
        id: p.id,
        name: p.name,
        price: Number(p.price || 0),

        calculationType: safeCalcType(p.calculation_type),
        calculation_type: p.calculation_type || "unit",

        unit_name: p.unit,
        pricing_unit_name: p.calculation_type,

        description: `${p.name}\nRp ${Number(
          p.price || 0
        ).toLocaleString("id-ID")} || ${(
          p.calculation_type || "Unit"
        ).toUpperCase()}`,

        unit: p.unit,
        image: p.image_url,
        type: p.id?.startsWith("assembled")
          ? "assembled"
          : "product",
      })),
    [allProducts]
  );
    
  return (
    <div className="flex flex-col gap-6 w-full h-full">
        <PageHeader
          title="Purchase Order"
          subtitle="Kelola pesanan pembelian dengan perhitungan otomatis & akurat"
          icon={<FileText size={24} />}
          className="mt-5"
          actions={
            <ActionButton
              variant="secondary"
              icon={ArrowLeft}
              onClick={() => router.back()}
            >
              Kembali
            </ActionButton>
          }
        />
      {/* ================= TOP: CUSTOMER + PIC ================= */}
      <div className="grid md:grid-cols-2 gap-6">

        {/* CUSTOMER */}
        <GlassCard>
          <div className="flex flex-col gap-4">
            <div className="font-semibold text-lg">Customer</div>

            <CustomerInfoForm
              customer={customer}
              onChange={setCustomer}
              unitId={unitId}
            />

            <div className="flex flex-col gap-2">
              {/* GROUP LABEL */}
              <div className="font-semibold text-lg">
                Deadline Pesanan
              </div>
              {/* ROW */}
              <div className="grid grid-cols-2 gap-4">
                <TextInput
                  type="time"
                  label="Waktu"
                  value={pickupTime}
                  onChange={(val) => setPickupTime(String(val))}
                  variant="ghost"
                  className="border-b rounded-md px-0 h-11"
                />
                <div className="flex flex-col">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tanggal
                  </label>
                  <DatePicker
                    value={pickupDate}
                    onChange={setPickupDate}
                    className="h-11 border-b rounded-md px-0"
                  />
                </div>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* PIC */}
        <GlassCard>
          <div className="flex flex-col gap-4">
            <div className="font-semibold text-lg">PIC / Manpower</div>

            <div className="grid grid-cols-2 gap-4 items-start">
              
              {/* LEFT: DROPDOWN */}
              <div>
                <AutoCompleteInput
                  placeholder="Pilih PIC..."
                  value={selectedPic?.id || null}
                  options={manpowers}
                  mode="local"
                  valueKey="id"
                  labelKey="nama"
                  onChange={(val, item) => setSelectedPic(item)}
                />
              </div>

              {/* RIGHT: DETAIL */}
              <div className="text-sm space-y-2">
                {selectedPic ? (
                  <>
                    <div><b>Jabatan:</b> {selectedPic.jabatan_name}</div>
                    <div><b>No HP:</b> {selectedPic.no_hp}</div>
                  </>
                ) : (
                  <div className="text-gray-400">Belum pilih PIC</div>
                )}
              </div>
            </div>

            {/* KETERANGAN */}
            <TextAreaInput
              value={notes}
              onChange={(val) => setNotes(String(val))}
            />
          </div>
        </GlassCard>
      </div>

      {/* ================= MAIN BUILDER ================= */}
      <SmartOrderBuilder
        key={resetKey}
        unitId={unitId}
        customer={customer}
        products={mappedProducts}
        onTotalChange={(val: number) => setTotal(val)}
        onCartChange={setCartItems}
        onDpChange={(val) => setDp(val)}
      />

      {/* PRINT */}
      <div ref={invoiceRef} className="hidden">
        <h2>INVOICE</h2>
      </div>
      <OrderFooter
        onPrint={handlePrint}
        onInvoice={() => {}}
        onSaveDraft={() => handleSave(false)}
        onSendToKasir={() => handleSave(true)}
        loading={isSaving}
        disabled={!isFormValid}
      />      
    </div>
  );
}