//===========================================================================
// D:\aruna\apps\web\components\company\units\assembled\AssembledProducts.tsx
//===========================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  AlertTriangle,
  Plus,
  PackageSearch,
  LayoutGrid,
  List,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";
import TextInput from "@/components/ui/forms/TextInput";
import SearchInput from "@/components/ui/forms/SearchInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import ActionBar from "@/components/ui/common/ActionBar";
import ProductCard from "@/components/public/product/ProductCard";
import { useModuleRouter } from "@/hooks/useModuleRouter";
import RowActionMenu from "@/components/ui/common/RowActionMenu";

/* ================= TYPES ================= */

type AssembledProduct = {
  id: string;
  name: string;
  image_url?: string;
  is_active?: boolean;
  is_published?: boolean;
  component_count: number;
  unit_name?: string;
  pricing_unit_name?: string;
  cost_estimate?: number | null;

  costing?: {
    total_cost?: number;
    margin_percent?: number;
    estimated_price?: number;
  };

  materials?: any[];
};

type Props = {
  unitId: string;
};

/* ================= COMPONENT ================= */

export default function AssembledProducts({ unitId }: Props) {
  const router = useRouter();
  const { goToCreate } = useModuleRouter("assembled-products");
  const [items, setItems] = useState<AssembledProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [confirmTarget, setConfirmTarget] =
    useState<AssembledProduct | null>(null);
  const [password, setPassword] = useState("");
  /* ================= LOAD ================= */

  const loadItems = async () => {
    try {
      setLoading(true);
      setError(null);

  const res = await fetch(
    `/api/assembled-products?unit_uuid=${unitId}`,
    {
      credentials: "include",
      cache: "no-store",
    }
  );

      if (!res.ok) {
        throw new Error("Gagal memuat produk rakitan");
      }

      const result = await res.json();
      setItems(result?.data || []);
    } catch (err: any) {
      setError(err?.message || "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, [unitId]);

  /* ================= DELETE ================= */

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(
        `/api/assembled-products/${id}?unit_uuid=${unitId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!res.ok) throw new Error("Gagal menghapus data");

      await loadItems();
    } catch (err: any) {
      alert(err?.message || "Gagal menghapus data");
    }
  };

  /* ================= PUBLIC ================= */  
  const handleToggle = async (item: AssembledProduct) => {
    try {
      const res = await fetch(
        `/api/assembled-products/${item.id}/toggle-active`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );

      if (!res.ok) throw new Error("Gagal update status");

      setItems((prev) =>
        prev.map((p) =>
          p.id === item.id
            ? {
                ...p,
                is_active: !p.is_active,
              }
            : p
        )
      );
    } catch (err) {
      console.error(err);
    }
  };  

  const handlePublish = async (item: AssembledProduct) => {
    try {
      const res = await fetch(
        `/api/assembled-products/${item.id}/${
          item.is_published ? "unpublish" : "publish"
        }?unit_uuid=${unitId}`,
        {
          method: "PUT",
          credentials: "include",
        }
      );

      if (!res.ok) throw new Error("Gagal update publish");

      setItems((prev) =>
        prev.map((p) =>
          p.id === item.id
            ? {
                ...p,
                is_published: !p.is_published,
              }
            : p
        )
      );
    } catch (err) {
      console.error(err);
    }
  };  
  /* ================= FILTER ================= */

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const keyword = search.trim().toLowerCase();
      const isDraft = item.component_count === 0;

      if (keyword && !item.name.toLowerCase().includes(keyword)) return false;
      if (status === "aktif" && item.is_active === false) return false;
      if (status === "nonaktif" && item.is_active !== false) return false;
      if (status === "draft" && !isDraft) return false;

      return true;
    });
  }, [items, search, status]);

  /* ================= STATES ================= */

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mb-3" />
        <p className="text-sm text-muted-foreground">
          Memuat produk rakitan...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <AlertTriangle className="w-10 h-10 text-red-500" />
        <p>{error}</p>

        <ActionButton onClick={loadItems}>
          Coba Lagi
        </ActionButton>
      </div>
    );
  }

  /* ================= RENDER ================= */

  return (
    <div className="w-full px-4 pb-32 space-y-6">
      <PageHeader
        title="Produk Rakitan"
        subtitle="Template jasa & produk custom berbasis komponen"
        className="mt-3"
        actions={
          <ActionButton
            icon={<Plus className="w-4 h-4" />}
            onClick={goToCreate}
          >
            Rakitan Baru
          </ActionButton>
        }
      />

      <ActionBar layout="custom">
        <div className="flex items-center gap-2 w-full">
          <div className="flex-[2] min-w-0">
            <SearchInput
              placeholder="Cari produk rakitan..."
              value={search}
              onChange={setSearch}
            />
          </div>

          <div className="flex-[1] min-w-0">
            <SelectDropdown
              placeholder="Status"
              value={status}
              onChange={(v) => setStatus(v as string)}
              options={[
                { label: "Semua", value: "" },
                { label: "Aktif", value: "aktif" },
                { label: "Nonaktif", value: "nonaktif" },
                { label: "Draft", value: "draft" },
              ]}
            />
          </div>

          <div className="flex items-center gap-1 ml-auto">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition ${
                viewMode === "grid"
                  ? "bg-teal-500 text-white"
                  : "bg-muted"
              }`}
            >
              <LayoutGrid size={16} />
            </button>

            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition ${
                viewMode === "list"
                  ? "bg-teal-500 text-white"
                  : "bg-muted"
              }`}
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </ActionBar>

      {filteredItems.length === 0 ? (
        <EmptyState
          icon={<PackageSearch className="w-10 h-10" />}
          title="Belum ada produk rakitan"
          description="Produk rakitan digunakan untuk jasa & produk custom"
        />
      ) : (
        <div
          className={
            viewMode === "grid"
              ? "grid gap-4 grid-cols-[repeat(auto-fill,minmax(280px,1fr))]"
              : "space-y-3"
          }
        >
        {filteredItems.map((item) => (
          <div key={item.id}>
            {viewMode === "grid" ? (
              <div className="relative">
                <ProductCard
                  slug={item.id}
                  name={item.name}
                  image={
                    item.image_url
                      ? `${process.env.NEXT_PUBLIC_API_URL?.replace("/api", "")}${item.image_url}`
                      : "/placeholder.png"
                  }
                  tenant={
                    <>
                      Harga Dasar ||{" "}
                      <span className="font-bold text-sm text-slate-900">
                        {item.pricing_unit_name || "-"}
                      </span>{" "}
                      || Satuan Produk{" "}
                      <span className="font-bold text-sm text-slate-900">
                        {item.unit_name || "-"}
                      </span>
                    </>
                  }
                  price={
                    item.costing?.estimated_price ||
                    item.cost_estimate ||
                    0
                  }
                  priceMode="SIMPLE"
                  isActive={item.is_active !== false}
                  hideRating
                />

                <div className="absolute top-2 right-2 z-30">
<RowActionMenu
  actions={[
    {
      label: "Preview",
      onClick: () =>
        router.push(
          `/dashboard/${unitId}/jasa-produksi/assembled-products/${item.id}/preview`
        ),
    },
    {
      label: "Edit Product",
      onClick: () =>
        router.push(
          `/dashboard/${unitId}/jasa-produksi/assembled-products/${item.id}/edit`
        ),
    },
    {
      label: item.is_published ? "Unpublish" : "Publish",
      onClick: () => handlePublish(item),
    },
    {
      label:
        item.is_active === false
          ? "Aktifkan"
          : "Nonaktifkan",
      onClick: () => handleToggle(item),
    },
    {
      label: "Hapus",
      danger: true,
      onClick: () => setConfirmTarget(item),
    },
  ]}
/>
<div className="flex items-center gap-2 min-w-0">
  {item.is_active === false ? (
    <span className="w-3 h-3 rounded-full bg-red-500 shrink-0" />
  ) : item.is_published ? (
    <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
  ) : (
    <span className="w-3 h-3 rounded-full bg-gray-400 shrink-0" />
  )}
</div>
                </div>
              </div>
            ) : (
              <div className="border rounded-xl px-4 py-3 bg-white flex items-center gap-3">
                {/* AKSI */}
<RowActionMenu
  actions={[
    {
      label: "Preview",
      onClick: () =>
        router.push(
          `/dashboard/${unitId}/jasa-produksi/assembled-products/${item.id}/preview`
        ),
    },
    {
      label: "Edit Product",
      onClick: () =>
        router.push(
          `/dashboard/${unitId}/jasa-produksi/assembled-products/${item.id}/edit`
        ),
    },
    {
      label: item.is_published ? "Unpublish" : "Publish",
      onClick: () => handlePublish(item),
    },
    {
      label:
        item.is_active === false
          ? "Aktifkan"
          : "Nonaktifkan",
      onClick: () => handleToggle(item),
    },
    {
      label: "Hapus",
      danger: true,
      onClick: () => setConfirmTarget(item),
    },
  ]}
/>
<div className="flex items-center gap-2 min-w-0">
  {item.is_active === false ? (
    <span className="w-3 h-3 rounded-full bg-red-500 shrink-0" />
  ) : item.is_published ? (
    <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
  ) : (
    <span className="w-3 h-3 rounded-full bg-gray-400 shrink-0" />
  )}
</div>

                {/* FOTO */}
                <img
                  src={
                    item.image_url
                      ? `${process.env.NEXT_PUBLIC_API_URL?.replace("/api", "")}${item.image_url}`
                      : "/placeholder.png"
                  }
                  className="w-14 h-14 rounded-lg border object-cover"
                  alt={item.name}
                />

                {/* DATA */}
                <div className="flex-1 flex items-center gap-3 min-w-0 text-sm">
                  <div className="font-semibold truncate max-w-[220px]">
                    {item.name}
                  </div>

                  <div className="text-gray-400">II</div>

                  <div className="text-gray-600 whitespace-nowrap">
                    Produk Rakitan
                  </div>

                  <div className="text-gray-400">II</div>

                  <div className="text-gray-600 whitespace-nowrap">
                    Satuan : {item.unit_name || "-"}
                  </div>
                </div>

                {/* HARGA */}
                <div className="font-bold text-emerald-600 whitespace-nowrap">
                  Rp{" "}
                  {Number(
                    item.costing?.estimated_price ||
                      item.cost_estimate ||
                      0
                  ).toLocaleString("id-ID")}
                </div>
              </div>
            )}
          </div>
        ))}
        </div>
      )}

      <BaseModal
        open={!!confirmTarget}
        title="Hapus Produk"
        subtitle="Masukkan password untuk konfirmasi"
        onClose={() => {
          setConfirmTarget(null);
          setPassword("");
        }}
      >
        <TextInput
          type="password"
          label="Password"
          value={password}
          onChange={(v) => setPassword(v as string)}
        />

        <div className="flex justify-end gap-2 mt-6">
          <ActionButton
            variant="outline"
            onClick={() => {
              setConfirmTarget(null);
              setPassword("");
            }}
          >
            Batal
          </ActionButton>

          <ActionButton
            variant="primary"
            onClick={async () => {
              if (confirmTarget) {
                await handleDelete(confirmTarget.id);
              }

              setConfirmTarget(null);
              setPassword("");
            }}
          >
            Hapus
          </ActionButton>
        </div>
      </BaseModal>
    </div>
  );
}