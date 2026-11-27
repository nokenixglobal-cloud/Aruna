"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { MarketplaceHeroBanner, MarketplaceHeroBannerForm } from "../types/hero-banners.types";
import { EMPTY_HERO_BANNER_FORM } from "../types/hero-banners.types";
import { deleteMarketplaceHeroBanner, getMarketplaceHeroBanners, saveMarketplaceHeroBanner, toggleMarketplaceHeroBanner, uploadMarketplaceHeroBanner } from "../services/hero-banners.service";

export default function useHeroBanners() {
  const [items, setItems] = useState<MarketplaceHeroBanner[]>([]);
  const [selected, setSelected] = useState<MarketplaceHeroBanner | null>(null);
  const [form, setForm] = useState<MarketplaceHeroBannerForm>({ ...EMPTY_HERO_BANNER_FORM });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try { setItems(await getMarketplaceHeroBanners()); }
    catch (err) { setError(err instanceof Error ? err.message : "Gagal memuat banner marketplace."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const openCreate = () => {
    setSelected(null);
    setImageFile(null);
    setForm({ ...EMPTY_HERO_BANNER_FORM });
    setDrawerOpen(true);
  };

  const openEdit = (item: MarketplaceHeroBanner) => {
    setSelected(item);
    setImageFile(null);
    setForm({
      title: item.title ?? "", subtitle: item.subtitle ?? "", image_url: item.image_url ?? "",
      image_alt: item.image_alt ?? "", button_text: item.button_text ?? "", button_url: item.button_url ?? "",
      is_active: item.is_active, sort_order: String(item.sort_order ?? 0),
      starts_at: item.starts_at?.slice(0, 10) ?? "", ends_at: item.ends_at?.slice(0, 10) ?? "",
    });
    setDrawerOpen(true);
  };

  const updateField = <K extends keyof MarketplaceHeroBannerForm>(field: K, value: MarketplaceHeroBannerForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const save = async () => {
    if (!form.image_url && !imageFile) { setError("Gambar banner wajib dipilih."); return; }
    if (Boolean(form.button_text.trim()) !== Boolean(form.button_url.trim())) {
      setError("Isi teks dan tautan tombol sekaligus, atau kosongkan keduanya."); return;
    }
    setSaving(true);
    setError(null);
    try {
      const imageUrl = imageFile ? await uploadMarketplaceHeroBanner(imageFile) : form.image_url;
      await saveMarketplaceHeroBanner(selected?.id ?? null, { ...form, image_url: imageUrl });
      setSuccess(selected ? "Banner berhasil diperbarui." : "Banner berhasil ditambahkan.");
      setDrawerOpen(false);
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Banner gagal disimpan."); }
    finally { setSaving(false); }
  };

  const toggle = async (item: MarketplaceHeroBanner) => {
    setError(null);
    try {
      await toggleMarketplaceHeroBanner(item.id, !item.is_active);
      setSuccess(item.is_active ? "Banner dinonaktifkan." : "Banner diaktifkan.");
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Status banner gagal diubah."); }
  };

  const remove = async (item: MarketplaceHeroBanner) => {
    if (!window.confirm("Hapus banner ini? Tindakan ini tidak dapat dibatalkan.")) return;
    setError(null);
    try {
      await deleteMarketplaceHeroBanner(item.id);
      setSuccess("Banner berhasil dihapus.");
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Banner gagal dihapus."); }
  };

  const stats = useMemo(() => ({
    total: items.length,
    active: items.filter((item) => item.is_active).length,
    scheduled: items.filter((item) => item.starts_at || item.ends_at).length,
  }), [items]);

  return { items, selected, form, imageFile, setImageFile, drawerOpen, setDrawerOpen, loading, saving, error, setError, success, setSuccess, stats, updateField, openCreate, openEdit, save, toggle, remove };
}
