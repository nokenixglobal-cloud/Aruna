"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { HeaderAnnouncement, HeaderAnnouncementForm } from "../types/header-announcements.types";
import { deleteHeaderAnnouncement, getHeaderAnnouncements, saveHeaderAnnouncement, toggleHeaderAnnouncement } from "../services/header-announcements.service";

const EMPTY_FORM: HeaderAnnouncementForm = {
  message: "",
  is_active: true,
  sort_order: "0",
  starts_at: "",
  ends_at: "",
};

export default function useHeaderAnnouncements() {
  const [items, setItems] = useState<HeaderAnnouncement[]>([]);
  const [selected, setSelected] = useState<HeaderAnnouncement | null>(null);
  const [form, setForm] = useState<HeaderAnnouncementForm>(EMPTY_FORM);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await getHeaderAnnouncements());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat pengumuman.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const openCreate = () => {
    setSelected(null);
    setForm({ ...EMPTY_FORM });
    setDrawerOpen(true);
  };

  const openEdit = (item: HeaderAnnouncement) => {
    setSelected(item);
    setForm({
      message: item.message,
      is_active: item.is_active,
      sort_order: String(item.sort_order ?? 0),
      starts_at: item.starts_at?.slice(0, 10) ?? "",
      ends_at: item.ends_at?.slice(0, 10) ?? "",
    });
    setDrawerOpen(true);
  };

  const updateField = <K extends keyof HeaderAnnouncementForm>(field: K, value: HeaderAnnouncementForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const save = async () => {
    if (!form.message.trim()) {
      setError("Teks pengumuman wajib diisi.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await saveHeaderAnnouncement(selected?.id ?? null, form);
      setSuccess(selected ? "Pengumuman berhasil diperbarui." : "Pengumuman berhasil ditambahkan.");
      setDrawerOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Pengumuman gagal disimpan.");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (item: HeaderAnnouncement) => {
    setError(null);
    try {
      await toggleHeaderAnnouncement(item.id, !item.is_active);
      setSuccess(item.is_active ? "Pengumuman dinonaktifkan." : "Pengumuman diaktifkan.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Status pengumuman gagal diubah.");
    }
  };

  const remove = async (item: HeaderAnnouncement) => {
    if (!window.confirm("Hapus pengumuman ini? Tindakan ini tidak dapat dibatalkan.")) return;
    setError(null);
    try {
      await deleteHeaderAnnouncement(item.id);
      setSuccess("Pengumuman berhasil dihapus.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Pengumuman gagal dihapus.");
    }
  };

  const stats = useMemo(() => ({
    total: items.length,
    active: items.filter((item) => item.is_active).length,
    scheduled: items.filter((item) => item.starts_at || item.ends_at).length,
  }), [items]);

  return {
    items, selected, form, drawerOpen, loading, saving, error, success, stats,
    setError, setSuccess, setDrawerOpen, updateField, openCreate, openEdit, save, toggle, remove,
  };
}
