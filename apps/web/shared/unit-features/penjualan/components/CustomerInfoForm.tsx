//============================================================
// apps/web/shared/unit-features/penjualan/components/CustomerInfoForm.tsx
//============================================================

"use client";

import {
  useContext,
  useMemo,
  useState,
} from "react";
import {
  ReceiptText,
  UserRound,
  Users,
} from "lucide-react";

import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import IconWrapper from "@/components/ui/common/IconWrapper";
import GlassCard from "@/components/ui/cards/GlassCard";
import { DashboardContext } from "@/app/dashboard/_core/DashboardContext";

import type {
  Customer,
  ApiCustomer,
} from "../types/customer";
import type { Order } from "../types/order";

//============================================================
// PROPS
//============================================================

type Props = {
  customer: Customer;
  onChange: (v: Customer) => void;

  /**
   * UNIT:
   *   unitUuid = active unit UUID
   *
   * TENANT:
   *   tidak perlu diisi
   */
  unitUuid?: string;

  pendingOrders?: Order[];

  onSelectOrder?: (
    order: Order,
  ) => void;

  showOrderSearch?: boolean;
};

//============================================================
// COMPONENT
//============================================================

export default function CustomerInfoForm({
  customer,
  onChange,
  unitUuid,
  pendingOrders = [],
  onSelectOrder,
  showOrderSearch = false,
}: Props) {
  const {
    user,
    tenant,
    activeUnit,
  } = useContext(
    DashboardContext,
  );

  const [
    selectedOrderId,
    setSelectedOrderId,
  ] = useState<string | null>(null);

  const [
    activeMode,
    setActiveMode,
  ] = useState<
    "customer" | "order" | null
  >(null);

  //==========================================================
  // SCOPE
  //==========================================================

  const resolvedUnitUuid =
    unitUuid ||
    activeUnit?.id ||
    "";

  const companyId =
    user?.company_id ||
    null;

  const tenantId =
    tenant?.id ||
    user?.tenant_id ||
    null;

  const customerFetchUrl = useMemo(() => {
    const apiBase = (
      process.env.NEXT_PUBLIC_API_URL ||
      ""
    ).replace(/\/+$/, "");

    const params =
      new URLSearchParams();

    // UNIT scope
    if (resolvedUnitUuid) {
      if (companyId) {
        params.set(
          "company_id",
          companyId,
        );
      }

      params.set(
        "unit_uuid",
        resolvedUnitUuid,
      );
    }

    // TENANT scope
    else if (tenantId) {
      params.set(
        "tenant_id",
        tenantId,
      );
    }

    return `${apiBase}/companies/customers?${params.toString()}`;
  }, [
    resolvedUnitUuid,
    companyId,
    tenantId,
  ]);

  //==========================================================
  // HELPERS
  //==========================================================

  const resetCustomer = () => {
    onChange({
      id: undefined,
      name: "",
      phone: "",
      address: "",
      email: "",
      credit_limit: 0, // ← TAMBAHKAN
    });
  };

  const activateCustomer = () => {
    if (activeMode === "order") {
      setSelectedOrderId(null);
    }

    setActiveMode("customer");
  };

  const activateOrder = () => {
    if (activeMode === "customer") {
      resetCustomer();
    }

    setActiveMode("order");
  };

  //==========================================================
  // RENDER
  //==========================================================

  return (
    <GlassCard
      mode="soft"
      className="p-4 sm:p-5"
    >
      {/* ====================================================
          HEADER
      ==================================================== */}

      <div className="mb-4 flex items-center gap-3">
        <IconWrapper
          icon={Users}
          variant="primary"
          size={19}
          className="h-9 w-9 rounded-xl"
        />

        <h3 className="text-sm font-semibold text-[var(--fg)]">
          Customer & Pesanan
        </h3>
      </div>

      {/* ====================================================
          SEARCH
      ==================================================== */}

      <div
        className={`
          grid
          gap-3
          ${
            showOrderSearch
              ? "grid-cols-1 sm:grid-cols-2"
              : "grid-cols-1"
          }
        `}
      >
        {/* CUSTOMER */}

        <div
          className="min-w-0"
          onMouseDown={
            activeMode === "order"
              ? activateCustomer
              : undefined
          }
        >
          <div className="mb-1.5 flex items-center gap-1.5">
            <UserRound
              size={14}
              className="text-[var(--primary)]"
            />

            <span className="text-xs font-medium text-[var(--text-soft)]">
              Customer
            </span>
          </div>

          <SearchableSelect
            placeholder="Cari Nama / HP / Email"
            fetchUrl={customerFetchUrl}
            value={
              customer.id || null
            }
            valueKey="id"
            labelKey="name"
            searchKeys={[
              "name",
              "phone",
              "email",
              "address",
            ]}
            searchPlaceholder="Cari Nama / HP / Email..."
            emptyMessage="Customer tidak ditemukan"
            onChange={(
              v,
              item,
            ) => {
              if (!v) {
                resetCustomer();
                setActiveMode(null);
                return;
              }

              setActiveMode(
                "customer",
              );

              const customerItem =
                item as
                  | ApiCustomer
                  | undefined;

              onChange({
                id: String(v),
                name:
                  customerItem?.name ||
                  "",
                phone:
                  customerItem?.phone ||
                  "",
                address:
                  customerItem?.address ||
                  "",
                email:
                  customerItem?.email ||
                  "",
                credit_limit:
                  Number(
                    customerItem?.credit_limit ?? 0,
                  ), // ← TAMBAHKAN
              });
            }}
            renderOption={({
              option,
            }) => (
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate font-medium text-[var(--fg)]">
                  {option.label}
                </span>

                <span className="truncate text-xs text-[var(--text-soft)]">
                  {String(
                    option.phone ?? "-",
                  )}{" "}
                  •{" "}
                  {String(
                    option.email ?? "-",
                  )}
                </span>
              </div>
            )}
          />
        </div>

        {/* ORDER */}

        {showOrderSearch && (
          <div
            className="min-w-0"
            onMouseDown={
              activeMode === "customer"
                ? activateOrder
                : undefined
            }
          >
            <div className="mb-1.5 flex items-center gap-1.5">
              <ReceiptText
                size={14}
                className="text-[var(--secondary)]"
              />

              <span className="text-xs font-medium text-[var(--text-soft)]">
                Pesanan
              </span>
            </div>

            <SearchableSelect
              placeholder="Cari Pesanan..."
              items={pendingOrders}
              value={selectedOrderId}
              valueKey="id"
              labelKey="order_number"
              searchKeys={[
                "order_number",
                "customer_name",
              ]}
              searchPlaceholder="Cari Pesanan..."
              emptyMessage="Pesanan tidak ditemukan"
              onChange={(
                v,
                item,
              ) => {
                if (!v) {
                  setSelectedOrderId(
                    null,
                  );
                  setActiveMode(null);
                  return;
                }

                setActiveMode("order");
                setSelectedOrderId(
                  String(v),
                );

                if (item) {
                  onSelectOrder?.(
                    item as Order,
                  );
                }
              }}
              renderOption={({
                option,
              }) => (
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="truncate font-medium text-[var(--fg)]">
                    {option.label}
                  </span>

                  <span className="truncate text-xs text-[var(--text-soft)]">
                    {String(
                      option.customer_name ??
                        "-",
                    )}
                  </span>
                </div>
              )}
            />
          </div>
        )}
      </div>
    </GlassCard>
  );
}

