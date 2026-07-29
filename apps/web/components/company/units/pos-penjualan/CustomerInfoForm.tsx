//==============================================================================
// D:\aruna\apps\web\components\company\units\pos-penjualan\CustomerInfoForm.tsx
//==============================================================================

"use client";

import { useState } from "react";
import AutoCompleteInput from "@/components/ui/forms/AutoCompleteInput";

type Customer = {
  id?: string;
  name?: string;
  phone?: string;
  address?: string;
  email?: string;
};

type OrderItem = {
  id: string;
  order_number: string;
  customer_name?: string;
};

type Props = {
  customer: Customer;
  onChange: (v: Customer) => void;
  unitId?: string;

  pendingOrders?: OrderItem[];
  onSelectOrder?: (order: OrderItem) => void;
  showOrderSearch?: boolean;
};

export default function CustomerInfoForm({
  customer,
  onChange,
  unitId,
  pendingOrders = [],
  onSelectOrder,
  showOrderSearch = false,
}: Props) {

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedOrderLabel, setSelectedOrderLabel] = useState("");
  const [activeMode, setActiveMode] =
    useState<"customer" | "order" | null>(null);

  return (
      <div className={`grid gap-3 ${
        showOrderSearch ? "grid-cols-2" : "grid-cols-1"
      }`}>
      {/* ========================================= */}
      {/* CUSTOMER SEARCH */}
      {/* ========================================= */}
      <AutoCompleteInput
        placeholder="Cari Nama / HP / Email"
        fetchUrl={`${process.env.NEXT_PUBLIC_API_URL}/customers?unit_uuid=${unitId}`}
        value={customer?.id ?? null}
        displayValue={customer?.name || ""}
        valueKey="id"
        labelKey="name"
        disabled={activeMode === "order"}
        onFocus={() => setActiveMode("customer")}
        searchKeys={["name", "phone", "email"]}
        renderItem={(item, active, selected) => (
          <div className="flex flex-col">
            <span className="font-medium">{item.name}</span>
            <span className="text-xs text-muted-foreground">
              {item.phone || "-"} • {item.email || "-"}
            </span>
          </div>
        )}
        onChange={(v, item) => {
          if (!v) {
            setActiveMode(null);

            onChange({
              id: undefined,
              name: "",
              phone: "",
              address: "",
              email: "",
            });

            return;
          }

          setActiveMode("customer");

          onChange({
            id: v ?? undefined,
            name: item?.name || "",
            phone: item?.phone || "",
            address: (item as any)?.address || "",
            email: item?.email || "",
          });
        }}
      />

      {/* ========================================= */}
      {/* ORDER SEARCH */}
      {/* ========================================= */}
      {showOrderSearch && (      
      <AutoCompleteInput<OrderItem>
        placeholder="Cari Pesanan..."
        mode="local"
        options={pendingOrders}
        value={selectedOrderId}
        displayValue={selectedOrderLabel}
        valueKey="id"
        labelKey="order_number"
        disabled={activeMode === "customer"}
        onFocus={() => setActiveMode("order")}
        searchKeys={["order_number", "customer_name"]}
        renderItem={(item, active, selected) => (
          <div className="flex flex-col">
            <span className="font-medium">
              {item.order_number}
            </span>
            <span className="text-xs text-muted-foreground">
              {item.customer_name || "-"}
            </span>
          </div>
        )}
        onChange={(v, item) => {
          if (!v) {
            setSelectedOrderId(null);
            setSelectedOrderLabel("");
            setActiveMode(null);
            return;
          }

          setActiveMode("order");
          setSelectedOrderId(v);

          if (item) {
            setSelectedOrderLabel(item.order_number);
            onSelectOrder?.(item);
          }
        }}
      />
      )}      
    </div>
  );
}