//=====================================================================
// D:\aruna\apps\web\app\dashboard\settings\konfigurasi-produk\page.tsx
//=====================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDashboardData } from "../../DashboardDataContext";
import { Tags, Package, Save, ArrowLeft, Settings2, ChevronDown, Plus } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import EmptyState from "@/components/ui/common/EmptyState";
import TextInput from "@/components/ui/forms/TextInput";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

/* ================= TYPES ================= */
type ProductCategory = { id: string; name: string };
type ProductType = { id: string; name: string; product_category_id: string };

export default function KonfigurasiProdukPage() {
  const { user } = useDashboardData();
  const tenantId = user?.tenant_id;
  const router = useRouter();

  const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/api$/, "");

  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [types, setTypes] = useState<ProductType[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const [openCategoryCard, setOpenCategoryCard] = useState(true);
  const [openTypeCards, setOpenTypeCards] = useState<Record<string, boolean>>({});

  const [openForm, setOpenForm] = useState(false);
  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [description, setDescription] = useState("");
  const [editId, setEditId] = useState<string | null>(null);

  const [openTypeForm, setOpenTypeForm] = useState<string | null>(null); 
  // menyimpan id kategori mana yang lagi buka form

  const [code, setCode] = useState("");
  const [name, setName] = useState("");

   
  /* ================= LOAD ================= */
  useEffect(() => {
    const load = async () => {
      const [cRes, tRes] = await Promise.all([
        fetch(`${API}/api/marketplace/categories`, { credentials: "include" }),
        fetch(`${API}/api/marketplace/product-types`, { credentials: "include" }),
      ]);

      const cJson = await cRes.json();
      const tJson = await tRes.json();

      const rawC = Array.isArray(cJson) ? cJson : cJson?.data ?? [];
      const rawT = Array.isArray(tJson) ? tJson : tJson?.data ?? [];

      setCategories(rawC.map((c: any) => ({ id: String(c.id), name: c.name })));
      setTypes(rawT.map((t: any) => ({
        id: String(t.id),
        name: t.name,
        product_category_id: String(t.product_category_id),
      })));
    };
    load();
  }, [API]);


  /* ================= CONFIGURASI ================= */  
  useEffect(() => {
    const loadConfig = async () => {
      if (!tenantId) return;

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/tenant/${tenantId}/product-configuration`,
        { credentials: "include" }
      );

      if (!res.ok) return;

      const json = await res.json();
      const data: any[] = json?.data ?? [];

      const categoryIds: string[] = Array.from(
        new Set(
          data
            .map(d => d.product_category_id)
            .filter(Boolean)
            .map(String)
        )
      );

      const typeIds: string[] = Array.from(
        new Set(
          data
            .map(d => d.product_type_id)
            .filter(Boolean)
            .map(String)
        )
      );

      setSelectedCategories(categoryIds);
      setSelectedTypes(typeIds);
    };

    loadConfig();
  }, [tenantId]);

  /* ================= ACTION ================= */
  const toggleCategory = (id: string) => {
    setSelectedCategories(prev => prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id]);
  };

  const toggleType = (id: string) => {
    setSelectedTypes(prev => prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id]);
  };

  
  const handleSave = async () => {
    if (!tenantId) {
      alert("Tenant tidak ditemukan");
      return;
    }


    if (!selectedTypes.length) {
      return alert("Pilih minimal 1 Jenis Produk");
    }

    try {
      setSaving(true);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/tenant/${tenantId}/product-configuration`,
        {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            category_ids: selectedCategories,
            product_type_ids: selectedTypes,
          }),
        }
      );

      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Gagal menyimpan konfigurasi");
      }

      alert("Konfigurasi disimpan ✅");
      router.back();
    } catch (err: any) {
      alert(err.message || "Terjadi kesalahan sistem");
    } finally {
      setSaving(false);
    }
  };


  const handleSimpan = async () => {
    if (!kode || !nama) return alert("Kode & Nama wajib diisi");

    const res = await fetch(`${API}/api/marketplace/categories`, {
      method: editId ? "PUT" : "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: kode,
        name: nama,
        description,
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => null);
      return alert(err?.message || "Gagal menyimpan kategori");
    }

    // reload kategori
    const reload = await fetch(`${API}/api/marketplace/categories`, { credentials: "include" });
    const json = await reload.json();
    const raw = Array.isArray(json) ? json : json?.data ?? [];
    setCategories(raw.map((c: any) => ({ id: String(c.id), name: c.name })));

    setKode("");
    setNama("");
    setDescription("");
    setOpenForm(false);
  };


  const handleSaveType = async (categoryId: string) => {
    if (!code || !name) return alert("Kode & Nama wajib diisi");

    const res = await fetch(`${API}/api/marketplace/product-types`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        name,
        description,
        product_category_id: categoryId,
      }),
    });

    if (!res.ok) return alert("Gagal menyimpan jenis");

    const reload = await fetch(`${API}/api/marketplace/product-types`, { credentials: "include" });
    const json = await reload.json();
    const raw = Array.isArray(json) ? json : json?.data ?? [];

    setTypes(raw.map((t: any) => ({
      id: String(t.id),
      name: t.name,
      product_category_id: String(t.product_category_id),
    })));

    setCode("");
    setName("");
    setDescription("");
    setOpenTypeForm(null);
  };

  /* ================= RINGKASAN ================= */
  const grouped = selectedCategories.map(catId => ({
    category: categories.find(c => c.id === catId),
    types: types.filter(t => t.product_category_id === catId && selectedTypes.includes(t.id)),
  }));

  /* ================= RENDER ================= */
  return (
    <div className="space-y-10 pb-32">

      <PageHeader
        title="Konfigurasi Produk"
        subtitle="Bangun struktur produk bisnis Anda"
        icon={<Settings2 size={28} />}
        actions={
          <ActionButton variant="outline" icon={<ArrowLeft size={18} />} onClick={() => router.back()}>
            Kembali
          </ActionButton>
        }
      />

      {/* ================= CARD 1 — DISPLAY KONFIGURASI ================= */}
      <GlassCard className="p-10 rounded-3xl space-y-6">

        <SectionTitle title="Struktur Produk Aktif" />

        {selectedCategories.length === 0 ? (
          <EmptyState title="Belum ada struktur produk dipilih" />
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {grouped
              .filter(g => g.category)
              .map(g => (
                <GlassCard key={`cat-${g.category!.id}`} className="p-6 space-y-2">
                  <div className="font-semibold text-primary">{g.category!.name}</div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    {g.types.map(t => (
                      <div key={t.id}>• {t.name}</div>
                    ))}
                  </div>
                </GlassCard>
              ))}
          </div>
        )}

        {/* Aksi konten (bukan footer sistem) */}
        <div className="flex justify-center pt-4">
          <ActionButton
            icon={Save}
            loading={saving}
            onClick={handleSave}
            disabled={selectedTypes.length === 0}
            className="min-w-[240px]"
          >
            Simpan Konfigurasi Produk
          </ActionButton>
        </div>

      </GlassCard>



      {/* ===== CARD KATEGORI ===== */}
      <GlassCard className="p-8 space-y-5">
        <div className="flex justify-between items-center cursor-pointer" onClick={() => setOpenCategoryCard(!openCategoryCard)}>
          <div className="flex items-center gap-3">
            <Tags className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold">Kategori Produk</h2>
          </div>
          <ChevronDown className={`transition ${openCategoryCard ? "rotate-180" : ""}`} />
        </div>

        {openCategoryCard && (
          <>
            <div className="grid md:grid-cols-2 gap-3">
              {categories.map(c => (
                <CheckboxFilterItem
                  key={c.id}
                  label={c.name}
                  checked={selectedCategories.includes(c.id)}
                  onChange={() => toggleCategory(c.id)}
                />
              ))}
            </div>

            <div className="flex justify-end pt-4 border-t border-white/10">
              <ActionButton
                icon={Plus}
                variant="outline"
                onClick={() => setOpenForm(!openForm)}
              >
                Tambah Kategori
              </ActionButton>
            </div>
            {openForm && (
              <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-700 p-6 space-y-6 bg-background/50 backdrop-blur">
                <div className="grid md:grid-cols-2 gap-4">
                  <TextInput
                    label="Kode Kategori"
                    value={kode}
                    onChange={(v) => setKode(v as string)}
                    placeholder="Contoh: MAKANAN"
                  />

                  <TextInput
                    label="Nama Kategori"
                    value={nama}
                    onChange={(v) => setNama(v as string)}
                    placeholder="Contoh: Produk Makanan"
                  />
                </div>

                <TextInput
                  label="Keterangan"
                  value={description}
                  onChange={(v) => setDescription(v as string)}
                  placeholder="Opsional"
                />

                <div className="flex gap-2 pt-4">
                  <ActionButton
                    variant="outline"
                    onClick={() => {
                      setOpenForm(false);
                      setEditId(null);
                    }}
                  >
                    Tutup
                  </ActionButton>

                  <ActionButton variant="primary" onClick={handleSimpan}>
                    Simpan Kategori
                  </ActionButton>
                </div>
              </div>
            )}

          </>
        )}
      </GlassCard>

      {/* ===== CARD TYPE PER KATEGORI ===== */}
      {selectedCategories.map(catId => {
        const category = categories.find(c => c.id === catId);
        const categoryTypes = types.filter(t => t.product_category_id === catId);
        const isOpen = openTypeCards[catId] ?? true;

        return (
          <GlassCard key={catId} className="p-8 space-y-5">
            <div className="flex justify-between items-center cursor-pointer" onClick={() =>
              setOpenTypeCards(prev => ({ ...prev, [catId]: !isOpen }))
            }>
              <div className="flex items-center gap-3">
                <Package className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold">{category?.name}</h2>
              </div>
              <ChevronDown className={`transition ${isOpen ? "rotate-180" : ""}`} />
            </div>

            {isOpen && (
              <>
                <div className="grid md:grid-cols-2 gap-3">
                  {categoryTypes.map(t => (
                    <CheckboxFilterItem
                      key={t.id}
                      label={t.name}
                      checked={selectedTypes.includes(t.id)}
                      onChange={() => toggleType(t.id)}
                    />
                  ))}
                </div>

            <div className="flex justify-end pt-4 border-t border-white/10">
              <ActionButton
                icon={Plus}
                variant="outline"
                onClick={() => setOpenTypeForm(catId)}
              >
                Tambah Type
              </ActionButton>
            </div>
                        
            {openTypeForm === catId && (
              <GlassCard className="p-6 space-y-6 mt-4 bg-background/50 backdrop-blur">

              <div className="px-1 text-sm">
                <span className="text-muted-foreground">Kategori:</span>{" "}
                <span className="font-semibold text-primary">
                  {category?.name}
                </span>
              </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <TextInput
                    label="Kode Jenis"
                    value={code}
                    placeholder="Contoh: MIN-01"
                    onChange={(v) => setCode(v as string)}
                  />
                  <TextInput
                    label="Nama Jenis"
                    value={name}
                    placeholder="Contoh: Minuman Botol"
                    onChange={(v) => setName(v as string)}
                  />
                </div>

                <TextInput
                  label="Keterangan"
                  value={description}
                  placeholder="Opsional"
                  onChange={(v) => setDescription(v as string)}
                />

                <div className="flex gap-2 pt-2">
                  <ActionButton variant="outline" onClick={() => setOpenTypeForm(null)}>
                    Batal
                  </ActionButton>
                  <ActionButton variant="primary" onClick={() => handleSaveType(catId)}>
                    Simpan Jenis
                  </ActionButton>
                </div>

              </GlassCard>
            )}
              </>
            )}
          </GlassCard>
        );
      })}
    </div>
  );
}
