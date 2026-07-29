//===================================================================== 
// D:\aruna\apps\web\app\dashboard\[unitId]\assembled-products\page.tsx
//=====================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Loader2,
  AlertTriangle,
  Plus,
  Layers,
  Wrench,
  AlertCircle,
  PackageSearch,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";
import SmartImage from "@/components/ui/common/SmartImage";
import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";
import TextInput from "@/components/ui/forms/TextInput";
import SearchInput from "@/components/ui/forms/SearchInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import { useModuleRouter } from "@/hooks/useModuleRouter";

/* ================= TYPES ================= */

type AssembledProduct = {
  id: string;
  name: string;
  is_active?: boolean;
  image_url?: string;
  component_count: number;
  cost_estimate?: number | null;
};

/* ================= PAGE ================= */

export default function SellerAssembledProductsPage() {
  const { tenantId } = useParams<{ tenantId: string }>();
  const router = useRouter();
  const { goToCreate } = useModuleRouter("assembled-products");
  const { unitId } = useParams<{ unitId: string }>(); 

  const [items, setItems] = useState<AssembledProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* ===== FILTER ===== */
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("");
  const [onlyIncomplete, setOnlyIncomplete] = useState(false);

  /* ===== CONFIRM ===== */
  const [confirmTarget, setConfirmTarget] =
    useState<AssembledProduct | null>(null);
  const [password, setPassword] = useState("");

  /* ================= LOAD ================= */

  const loadItems = async () => {
    try {
      const res = await fetch(`/api/assembled-products`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Gagal memuat produk rakitan");

      const result = await res.json();
      setItems(result.data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, [tenantId]);

  /* ================= FILTER ================= */

  const filteredItems = useMemo(() => {
    return items.filter((p) => {
      const isIncomplete = p.component_count === 0;
      if (search && !p.name.toLowerCase().includes(search.toLowerCase()))
        return false;
      if (onlyIncomplete && !isIncomplete) return false;
      if (status === "aktif" && p.is_active === false) return false;
      if (status === "nonaktif" && p.is_active !== false) return false;
      if (status === "draft" && !isIncomplete) return false;
      return true;
    });
  }, [items, search, status, onlyIncomplete]);

  /* ================= STATES ================= */

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400 mb-3" />
        <p className="text-sm text-muted-foreground">
          Memuat produk rakitan…
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <AlertTriangle className="w-10 h-10 text-red-500 mb-4" />
        <p className="text-sm mb-4">{error}</p>
        <ActionButton onClick={() => window.location.reload()}>
          Coba Lagi
        </ActionButton>
      </div>
    );
  }

  /* ================= RENDER ================= */

  return (
    <div className="w-full px-4 pt-0 pb-32 space-y-6">
      <PageHeader
        title="Produk Rakitan"
        subtitle="Template jasa & produk custom berbasis komponen"
        actions={
          <ActionButton
            icon={<Plus className="w-4 h-4" />}
            onClick={goToCreate}
          >
            Rakitan Baru
          </ActionButton>
        }
      />

      <ActionBar>
        <SearchInput
          placeholder="Cari produk rakitan…"
          value={search}
          onChange={setSearch}
        />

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

        <CheckboxFilterItem
          label="Belum ada komponen"
          checked={onlyIncomplete}
          onChange={setOnlyIncomplete}
        />
      </ActionBar>

      {filteredItems.length === 0 ? (
        <EmptyState
          icon={<PackageSearch className="w-10 h-10" />}
          title="Belum ada produk rakitan"
          description="Produk rakitan digunakan untuk jasa & produk custom"
        />
      ) : (
        <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(240px,1fr))]">
          {filteredItems.map((item) => (
            <AssembledCard
              key={item.id}
              item={item}
              tenantId={tenantId}
              onToggle={() => setConfirmTarget(item)}
            />
          ))}
        </div>
      )}

      <BaseModal
        open={!!confirmTarget}
        title="Konfirmasi Password"
        subtitle="Masukkan password untuk mengubah status"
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
          required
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

          <ActionButton variant="primary">
            Konfirmasi
          </ActionButton>
        </div>
      </BaseModal>
    </div>
  );
}

/* ================= CARD ================= */

function AssembledCard({
  item,
  tenantId,
  onToggle,
}: {
  item: AssembledProduct;
  tenantId: string;
  onToggle: () => void;
}) {
  const router = useRouter();

  const isDraft = item.component_count === 0;
  const inactive = item.is_active === false;

  return (
    <GlassCard
      className={`relative transition-all hover:scale-[1.02]
        ${
          inactive
            ? "opacity-60"
            : isDraft
            ? "ring-1 ring-amber-400/40"
            : ""
        }`}
    >
      {isDraft && (
        <div className="absolute top-3 right-12 flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-amber-500/20 text-amber-500">
          <AlertCircle className="w-3 h-3" />
          Draft
        </div>
      )}

      <div className="absolute top-3 left-3 flex gap-2">
        <StatusPill
          status={isDraft ? "draft" : inactive ? "nonaktif" : "aktif"}
        />
        <div className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-white/10">
          <Wrench className="w-3 h-3" />
          Rakitan
        </div>
      </div>

      <div className="aspect-[4/3] rounded-xl overflow-hidden mb-4">
        {item.image_url ? (
          <SmartImage
            src={item.image_url}
            alt={item.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            <Layers className="w-10 h-10" />
          </div>
        )}
      </div>

      <div className="space-y-1">
        <div className="font-semibold truncate">{item.name}</div>
        <div className="text-sm text-muted-foreground">
          {item.component_count} komponen
        </div>
      </div>

      <div className="absolute top-3 right-3">
        <RowActionMenu
          isActive={!inactive}
          onEdit={() =>
            router.push(
              `/seller/${tenantId}/assembled-products/${item.id}/edit`
            )
          }
          onPreview={() =>
            router.push(
              `/seller/${tenantId}/assembled-products/${item.id}/preview`
            )
          }
          onToggle={onToggle}
        />
      </div>
    </GlassCard>
  );
}
