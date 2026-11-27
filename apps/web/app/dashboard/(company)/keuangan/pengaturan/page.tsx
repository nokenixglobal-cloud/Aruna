//==============================================================
// apps\web\app\dashboard\(company)\keuangan\pengaturan\page.tsx
//==============================================================

"use client";

import { useEffect, useState } from "react";

import PageHeader from "@/components/ui/common/PageHeader";

import {
  Settings2,
  Wallet,
  ArrowDownCircle,
  ArrowUpCircle,
  CreditCard,
  ShieldCheck,
  CalendarRange,
  type LucideIcon,
} from "lucide-react";

import SettingsGroup from "@/components/ui/common/SettingsGroup";
import type { SettingsMenuItem } from "@/components/ui/common/SettingsRow";

export type FinanceSettingsCategory =
  | "account"
  | "category"
  | "payment"
  | "approval"
  | "period";

interface FinanceSettingsMenuItem extends SettingsMenuItem {
  category: FinanceSettingsCategory;
  lastUpdate: string;
}

const categoryConfig: Record<
  FinanceSettingsCategory,
  {
    title: string;
    description: string;
    icon: LucideIcon;
  }
> = {
  account: {
    icon: Wallet,
    title: "Accounts & Cash",
    description:
      "Kelola akun kas dan rekening yang digunakan dalam transaksi.",
  },

  category: {
    icon: Settings2,
    title: "Transaction Categories",
    description:
      "Kelola kategori pemasukan dan pengeluaran keuangan.",
  },

  payment: {
    icon: CreditCard,
    title: "Payment Configuration",
    description:
      "Kelola metode pembayaran yang tersedia untuk transaksi.",
  },

  approval: {
    icon: ShieldCheck,
    title: "Approval & Control",
    description:
      "Kelola batas persetujuan dan kontrol transaksi keuangan.",
  },
  period: {
    icon: CalendarRange,
    title: "Periode & Pembukuan",
    description:
      "Kelola tahun anggaran, periode aktif, dan penutupan buku.",
  },
};

const categoryOrder: FinanceSettingsCategory[] = [
  "account",
  "category",
  "payment",
  "approval",
  "period",
];

const defaultMenu: Omit<
  FinanceSettingsMenuItem,
  "lastUpdate"
>[] = [
  {
    title: "Akun Kas / Rekening",
    description:
      "Daftar akun kas dan rekening transaksi perusahaan.",
    icon: Wallet,
    href:
      "/dashboard/keuangan/pengaturan/cash-accounts",
    category: "account",
    featured: true,
  },

  {
    title: "Kategori Pemasukan",
    description:
      "Kelola jenis pemasukan yang digunakan pada transaksi kas masuk.",
    icon: ArrowDownCircle,
    href:
      "/dashboard/keuangan/pengaturan/income-categories",
    category: "category",
    featured: true,
  },

  {
    title: "Kategori Pengeluaran",
    description:
      "Kelola jenis pengeluaran yang digunakan pada transaksi kas keluar.",
    icon: ArrowUpCircle,
    href:
      "/dashboard/keuangan/pengaturan/expense-categories",
    category: "category",
    featured: true,
  },

  {
    title: "Metode Pembayaran",
    description:
      "Kelola metode pembayaran seperti kas, transfer, QRIS, cek, dan giro.",
    icon: CreditCard,
    href:
      "/dashboard/keuangan/pengaturan/metode-pembayaran",
    category: "payment",
    featured: true,
  },

  {
    title: "Limit Approval",
    description:
      "Kelola batas nominal transaksi yang membutuhkan persetujuan.",
    icon: ShieldCheck,
    href:
      "/dashboard/keuangan/pengaturan/limit-approval",
    category: "approval",
  },

  {
    title: "Tax Types",
    description:
      "Kelola batas nominal transaksi yang membutuhkan persetujuan.",
    icon: ShieldCheck,
    href:
      "/dashboard/keuangan/pengaturan/tax-types",
    category: "account",
  },  
  {
    title: "Periode Akuntansi",
    description:
      "Kelola periode aktif, tahun anggaran, dan proses tutup buku.",
    icon: CalendarRange,
    href: "/dashboard/keuangan/pengaturan/periode-akuntansi",
    category: "period",
  },
];

export default function PengaturanKeuanganPage() {
  const API =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api";

  const [lastUpdate, setLastUpdate] =
    useState<Record<string, string>>({});

  const [companyId, setCompanyId] =
    useState<string | null>(null);

  // ==========================================================
  // LOAD PROFILE
  // ==========================================================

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

        const profile = await res.json();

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

  // ==========================================================
  // LOAD FINANCIAL SETTINGS
  // ==========================================================

  useEffect(() => {
    if (!companyId) {
      return;
    }

    let cancelled = false;

    const endpoints = [
      {
        key: "akunKas",
        path: "/keuangan/pengaturan/akun-kas",
      },
      {
        key: "income",
        path: "/keuangan/pengaturan/income-categories",
      },
      {
        key: "expense",
        path: "/keuangan/pengaturan/expense-categories",
      },
      {
        key: "metode",
        path: "/keuangan/pengaturan/metode-pembayaran",
      },
      {
        key: "limitApproval",
        path: "/keuangan/pengaturan/limit-approval",
      },
      {
        key: "taxTypes",
        path: "/keuangan/pengaturan/tax-types",
      },      
      {
        key: "period",
        path: "/pengaturan/periode",
      },
    ];

    const loadSettings = async () => {
      const results =
        await Promise.allSettled(
          endpoints.map(
            async ({ key, path }) => {
              const res = await fetch(
                `${API}${path}`,
                {
                  credentials: "include",
                },
              );

              if (!res.ok) {
                return null;
              }

              const data =
                await res.json();

              const rows = Array.isArray(data)
                ? data
                : Array.isArray(data?.data)
                  ? data.data
                  : [];
              const rowDates = rows
                .map((row: { updated_at?: string; created_at?: string }) => row.updated_at ?? row.created_at)
                .filter(Boolean)
                .sort();
              const updatedAt =
                data?.updated_at ??
                data?.created_at ??
                rowDates[rowDates.length - 1];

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

      results.forEach((result) => {
        if (
          result.status === "fulfilled" &&
          result.value?.updatedAt
        ) {
          updates[result.value.key] =
            result.value.updatedAt;
        }
      });

      setLastUpdate(updates);
    };

    loadSettings();

    return () => {
      cancelled = true;
    };
  }, [API, companyId]);

  // ==========================================================
  // FORMAT LAST UPDATE
  // ==========================================================

  const formatLastUpdate = (
    value?: string,
  ) => {
    if (!value) {
      return "Belum pernah dikonfigurasi";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Belum pernah dikonfigurasi";
    }

    return `Terakhir diperbarui: ${date.toLocaleString(
      "id-ID",
    )}`;
  };

  // ==========================================================
  // BUILD MENU
  // ==========================================================

  const settingsMenu: FinanceSettingsMenuItem[] =
    defaultMenu.map((item) => {
      let updateKey = "";

      switch (item.category) {
        case "account":
          updateKey = "akunKas";
          break;

        case "category":
          if (
            item.href.endsWith(
              "income-categories",
            )
          ) {
            updateKey = "income";
          } else {
            updateKey = "expense";
          }
          break;

        case "payment":
          updateKey = "metode";
          break;

        case "approval":
          updateKey = "limitApproval";
          break;

        case "period":
          updateKey = "period";
          break;
      }

      return {
        ...item,
        lastUpdate: formatLastUpdate(
          lastUpdate[updateKey],
        ),
      };
    });

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      {/* =====================================================
          PAGE HEADER
      ===================================================== */}

      <PageHeader
        title="Pengaturan Keuangan"
        subtitle="Kelola konfigurasi akun, kategori, pembayaran, dan kontrol keuangan."
        icon={<Settings2 size={24} />}
        className="mt-6"
      />

      {/* =====================================================
          SETTINGS GROUPS
      ===================================================== */}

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
              <SettingsGroup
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
                icon={categoryConfig[category].icon}
                items={items}
              />
            );
          },
        )}
      </div>
    </div>
  );
}
