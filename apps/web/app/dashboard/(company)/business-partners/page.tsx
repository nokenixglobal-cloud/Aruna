//============================================================
// apps\web\app\dashboard\(company)\business-partners\page.tsx
//============================================================

"use client";

import {
  useEffect,
  useState,
} from "react";

import PageHeader from "@/components/ui/common/PageHeader";

import {
  Handshake,
  Users,
  Truck,
  ShoppingCart,
  FileSignature,
  Layers,
  type LucideIcon,
} from "lucide-react";

import BusinessPartnersGroup from "./components/BusinessPartnersGroup";

export type BusinessPartnersCategory =
  | "customers"
  | "procurement"
  | "contracts";

export interface BusinessPartnersMenuItem {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  category: BusinessPartnersCategory;
  featured?: boolean;
  lastUpdate: string;
}

const categoryConfig: Record<
  BusinessPartnersCategory,
  {
    title: string;
    description: string;
  }
> = {
  customers: {
    title: "Customers",
    description:
      "Kelola data customer dari seluruh unit usaha dalam satu company.",
  },

  procurement: {
    title: "Procurement",
    description:
      "Kelola supplier, vendor, dan proses pembelian perusahaan.",
  },

  contracts: {
    title: "Contracts",
    description:
      "Kelola kontrak kerja sama dengan vendor dan partner bisnis.",
  },
};

const categoryOrder: BusinessPartnersCategory[] = [
  "customers",
  "procurement",
  "contracts",
];

const defaultMenu: Omit<
  BusinessPartnersMenuItem,
  "lastUpdate"
>[] = [
  {
    title: "Customer",
    description:
      "Pusat data customer dari seluruh unit usaha yang berada dalam company.",
    icon: Users,
    href:
      "/dashboard/business-partners/base-customers",
    category: "customers",
    featured: true,
  },

  {
    title: "Supplier & Vendor",
    description:
      "Kelola data supplier dan vendor beserta informasi partner bisnis.",
    icon: Truck,
    href:
      "/dashboard/business-partners/suppliers",
    category: "procurement",
    featured: true,
  },

  {
    title: "Purchase Order",
    description:
      "Kelola purchase order dan transaksi pembelian dengan supplier atau vendor.",
    icon: ShoppingCart,
    href:
      "/dashboard/business-partners/purchase-order",
    category: "procurement",
    featured: true,
  },

  {
    title: "Vendor Contract",
    description:
      "Kelola kontrak kerja sama, masa berlaku, dan dokumen vendor.",
    icon: FileSignature,
    href:
      "/dashboard/business-partners/vendor-contract",
    category: "contracts",
  },
];

export default function BusinessPartnersPage() {
  const API =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api";

  const [lastUpdate, setLastUpdate] =
    useState<Record<string, string>>({});

  const [companyId, setCompanyId] =
    useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      try {
        const res = await fetch(
          `${API}/auth/user/me`,
          {
            credentials: "include",
          },
        );

        if (!res.ok || cancelled) {
          return;
        }

        const profile =
          await res.json();

        const id =
          profile?.user?.company?.id ??
          profile?.user?.company_id ??
          null;

        if (!cancelled) {
          setCompanyId(id);
        }
      } catch (error) {
        console.error(
          "Gagal memuat profile:",
          error,
        );
      }
    };

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [API]);

  useEffect(() => {
    if (!companyId) {
      return;
    }

    let cancelled = false;

    const endpoints = [
      {
        key: "customers",
        path: "base-customers",
      },
      {
        key: "vendors",
        path: "vendor",
      },
      {
        key: "purchaseOrders",
        path: "purchase-order",
      },
      {
        key: "vendorContracts",
        path: "vendor-contract",
      },
    ];

    const loadSettings = async () => {
      const results =
        await Promise.allSettled(
          endpoints.map(
            async ({
              key,
              path,
            }) => {
              const res =
                await fetch(
                  `${API}/business-partners/${path}`,
                  {
                    credentials:
                      "include",
                  },
                );

              if (!res.ok) {
                return null;
              }

              const data =
                await res.json();

              const updatedAt =
                data?.updated_at ??
                data?.created_at;

              return {
                key,
                updatedAt,
              };
            },
          ),
        );

      if (cancelled) {
        return;
      }

      const updates: Record<
        string,
        string
      > = {};

      results.forEach(
        (result) => {
          if (
            result.status ===
              "fulfilled" &&
            result.value
              ?.updatedAt
          ) {
            updates[
              result.value.key
            ] =
              result.value.updatedAt;
          }
        },
      );

      setLastUpdate(updates);
    };

    loadSettings();

    return () => {
      cancelled = true;
    };
  }, [API, companyId]);

  const formatLastUpdate = (
    value?: string,
  ) => {
    if (!value) {
      return "Belum pernah dikonfigurasi";
    }

    const date =
      new Date(value);

    if (
      Number.isNaN(
        date.getTime(),
      )
    ) {
      return "Belum pernah dikonfigurasi";
    }

    return `Terakhir diperbarui: ${date.toLocaleString(
      "id-ID",
    )}`;
  };

  const settingsMenu: BusinessPartnersMenuItem[] =
    defaultMenu.map(
      (item) => {
        let updateKey = "";

        if (
          item.href.endsWith(
            "base-customers",
          )
        ) {
          updateKey =
            "customers";
        } else if (
          item.href.endsWith(
            "vendor",
          )
        ) {
          updateKey =
            "vendors";
        } else if (
          item.href.endsWith(
            "purchase-order",
          )
        ) {
          updateKey =
            "purchaseOrders";
        } else if (
          item.href.endsWith(
            "vendor-contract",
          )
        ) {
          updateKey =
            "vendorContracts";
        }

        return {
          ...item,
          lastUpdate:
            formatLastUpdate(
              lastUpdate[
                updateKey
              ],
            ),
        };
      },
    );

  const totalModules =
    settingsMenu.length;

  const totalCategories =
    categoryOrder.length;

  return (
    <div
      className="
        space-y-7
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      <PageHeader
        title="Business Partners"
        subtitle="Halaman pusat untuk mengelola data Customer, Supplier/Vendor, Purchase Order, dan Vendor Contract dari seluruh unit usaha dalam satu company."
        icon={
          <Handshake
            size={24}
          />
        }
        className="mt-8"
        actions={
          <div className="flex items-center gap-3">
            <div
              className="
                flex
                min-w-[110px]
                items-center
                gap-3
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-4
                py-3
              "
            >
              <div
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--brand-primary-soft)]
                  text-[var(--brand-primary)]
                "
              >
                <Handshake
                  size={17}
                />
              </div>

              <div>
                <div className="text-lg font-black text-[var(--fg)]">
                  {totalModules}
                </div>

                <div className="text-[10px] font-medium text-[var(--text-soft)]">
                  Modul
                </div>
              </div>
            </div>

            <div
              className="
                flex
                min-w-[110px]
                items-center
                gap-3
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-4
                py-3
              "
            >
              <div
                className="
                  flex
                  h-9
                  w-9
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  bg-[var(--brand-primary-soft)]
                  text-[var(--brand-primary)]
                "
              >
                <Layers
                  size={17}
                />
              </div>

              <div>
                <div className="text-lg font-black text-[var(--fg)]">
                  {totalCategories}
                </div>

                <div className="text-[10px] font-medium text-[var(--text-soft)]">
                  Kategori
                </div>
              </div>
            </div>
          </div>
        }
      />

      <div className="space-y-5">
        {categoryOrder.map(
          (category) => {
            const items =
              settingsMenu.filter(
                (item) =>
                  item.category ===
                  category,
              );

            if (!items.length) {
              return null;
            }

            return (
              <BusinessPartnersGroup
                key={category}
                title={
                  categoryConfig[
                    category
                  ].title
                }
                description={
                  categoryConfig[
                    category
                  ].description
                }
                items={items}
              />
            );
          },
        )}
      </div>
    </div>
  );
}

