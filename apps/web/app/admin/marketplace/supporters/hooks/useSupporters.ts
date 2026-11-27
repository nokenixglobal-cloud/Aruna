// ============================================================
// apps/web/app/admin/marketplace/supporters/hooks/useSupporters.ts
// ============================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import { getCurrentAdmin } from "@/lib/api/auth";
import type { CurrentAdminUser } from "@/lib/api/auth";

import {
  createSystemSupporter,
  deleteSystemSupporter,
  getSupporterProvinceOptions,
  getSystemSupporters,
  toggleSystemSupporter,
  updateSystemSupporter,
  uploadSupporterLogo,
} from "../services/supporters.service";

import type {
  SystemSupporter,
  SystemSupporterFormData,
} from "../types/supporters.types";

const EMPTY_FORM: SystemSupporterFormData = {
  code: "",
  name: "",
  description: "",
  logo_url: "",
  website: "",
  provinsi_id: "",
  is_active: true,
};

function normalizeId(
  value: string | number | null | undefined,
): string | null {
  if (value === null || value === undefined) {
    return null;
  }

  const normalized = String(value).trim();
  return normalized || null;
}

function detectSuperAdmin(
  admin: CurrentAdminUser | null,
): boolean {
  if (!admin) return false;

  if (admin.isSuperAdmin === true) {
    return true;
  }

  return (
    Array.isArray(admin.roles) &&
    admin.roles.some(
      (role) =>
        role.name?.trim().toLowerCase() === "super_admin" &&
        role.scope?.trim().toLowerCase() === "system" &&
        role.level?.trim().toLowerCase() === "super_admin",
    )
  );
}

export default function useSupporters() {
  // ==========================================================
  // ADMIN IDENTITY & ACCESS
  // ==========================================================

  const [currentAdmin, setCurrentAdmin] =
    useState<CurrentAdminUser | null>(null);

  const [authLoading, setAuthLoading] = useState(true);

  const isSuperAdmin = detectSuperAdmin(currentAdmin);

  const currentUserProvinceId = normalizeId(
    currentAdmin?.admin_province_id ??
      currentAdmin?.province_id ??
      currentAdmin?.provinsi_id,
  );

  const isProvinceAdmin =
    !isSuperAdmin && currentUserProvinceId !== null;

  const accessDenied =
    !authLoading &&
    !isSuperAdmin &&
    currentUserProvinceId === null;

  // ==========================================================
  // DATA & FORM STATE
  // ==========================================================

  const [items, setItems] = useState<SystemSupporter[]>([]);
  const [provinceOptions, setProvinceOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [provinceFilter, setProvinceFilter] = useState("");
  const [selected, setSelected] =
    useState<SystemSupporter | null>(null);

  const [form, setForm] =
    useState<SystemSupporterFormData>({
      ...EMPTY_FORM,
    });

  const [logoFile, setLogoFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // ==========================================================
  // LOAD ADMIN IDENTITY
  // ==========================================================

  useEffect(() => {
    let cancelled = false;

    async function loadAdminIdentity() {
      setAuthLoading(true);
      setError(null);

      try {
        const result = await getCurrentAdmin();

        if (cancelled) return;

        setCurrentAdmin(result.user);
      } catch {
        if (cancelled) return;

        setCurrentAdmin(null);
      } finally {
        if (!cancelled) {
          setAuthLoading(false);
        }
      }
    }

    void loadAdminIdentity();

    return () => {
      cancelled = true;
    };
  }, []);

  // ==========================================================
  // LOAD SUPPORTERS
  // ==========================================================

  const loadData = useCallback(async () => {
    if (authLoading) return;

    setLoading(true);
    setError(null);

    try {
      if (!currentAdmin) {
        setItems([]);
        setError(
          "Sesi admin tidak ditemukan atau telah berakhir. Silakan login kembali.",
        );
        return;
      }

      if (accessDenied) {
        setItems([]);
        setError(
          "Akses ditolak. Akun admin harus memiliki provinsi atau role Super Admin.",
        );
        return;
      }

      const result = await getSystemSupporters();

      // Filter tampilan berdasarkan provinsi admin.
      // Backend tetap wajib memvalidasi izin akses.
      const visibleItems = isProvinceAdmin
        ? result.filter(
            (item) =>
              normalizeId(item.provinsi_id) ===
              currentUserProvinceId,
          )
        : result;

      setItems(visibleItems);
    } catch (err) {
      setItems([]);
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memuat organisasi pendukung.",
      );
    } finally {
      setLoading(false);
    }
  }, [
    authLoading,
    currentAdmin,
    accessDenied,
    isProvinceAdmin,
    currentUserProvinceId,
  ]);

  useEffect(() => {
    if (authLoading) return;

    void loadData();
  }, [authLoading, loadData]);

  useEffect(() => {
    if (!isSuperAdmin) {
      setProvinceOptions([]);
      setProvinceFilter("");
      return;
    }

    let cancelled = false;

    void getSupporterProvinceOptions()
      .then((options) => {
        if (!cancelled) setProvinceOptions(options);
      })
      .catch(() => {
        if (!cancelled) setProvinceOptions([]);
      });

    return () => {
      cancelled = true;
    };
  }, [isSuperAdmin]);

  const filteredItems = useMemo(() => {
    if (!isSuperAdmin || !provinceFilter) return items;

    if (provinceFilter === "__national__") {
      return items.filter((item) => !normalizeId(item.provinsi_id));
    }

    return items.filter(
      (item) => normalizeId(item.provinsi_id) === provinceFilter,
    );
  }, [items, isSuperAdmin, provinceFilter]);

  // ==========================================================
  // LOGO FILE
  // ==========================================================

  const handleLogoFileChange = useCallback(
    (file: File | null) => {
      setLogoFile(file);
    },
    [],
  );

  // ==========================================================
  // CREATE
  // ==========================================================

  const openCreate = useCallback(() => {
    if (authLoading) return;

    if (accessDenied || !currentAdmin) {
      setError(
        "Akses ditolak. Identitas admin atau provinsi akun tidak tersedia.",
      );
      return;
    }

    setSelected(null);

    setForm({
      ...EMPTY_FORM,
      provinsi_id: isProvinceAdmin
        ? currentUserProvinceId!
        : "",
    });

    setLogoFile(null);
    setError(null);
    setSuccess(null);
    setDrawerOpen(true);
  }, [
    authLoading,
    accessDenied,
    currentAdmin,
    isProvinceAdmin,
    currentUserProvinceId,
  ]);

  // ==========================================================
  // EDIT
  // ==========================================================

  const openEdit = useCallback(
    (item: SystemSupporter) => {
      if (authLoading) return;

      if (accessDenied || !currentAdmin) {
        setError(
          "Akses ditolak. Identitas admin atau provinsi akun tidak tersedia.",
        );
        return;
      }

      if (
        isProvinceAdmin &&
        normalizeId(item.provinsi_id) !==
          currentUserProvinceId
      ) {
        setError(
          "Anda hanya dapat mengubah supporter dari provinsi akun Anda.",
        );
        return;
      }

      setSelected(item);

      setForm({
        code: item.code,
        name: item.name,
        description: item.description ?? "",
        logo_url: item.logo_url ?? "",
        website: item.website ?? "",
        provinsi_id: isProvinceAdmin
          ? currentUserProvinceId!
          : normalizeId(item.provinsi_id) ?? "",
        is_active: item.is_active,
      });

      setLogoFile(null);
      setError(null);
      setSuccess(null);
      setDrawerOpen(true);
    },
    [
      authLoading,
      accessDenied,
      currentAdmin,
      isProvinceAdmin,
      currentUserProvinceId,
    ],
  );

  // ==========================================================
  // CLOSE FORM
  // ==========================================================

  const closeEditor = useCallback(() => {
    if (saving) return;

    setDrawerOpen(false);
    setSelected(null);

    setForm({
      ...EMPTY_FORM,
      provinsi_id: isProvinceAdmin
        ? currentUserProvinceId!
        : "",
    });

    setLogoFile(null);
  }, [saving, isProvinceAdmin, currentUserProvinceId]);

  // ==========================================================
  // UPDATE FIELD
  // ==========================================================

  const updateField = useCallback(
    <K extends keyof SystemSupporterFormData>(
      field: K,
      value: SystemSupporterFormData[K],
    ) => {
      if (field === "provinsi_id" && isProvinceAdmin) {
        setForm((previous) => ({
          ...previous,
          provinsi_id: currentUserProvinceId!,
        }));
        return;
      }

      setForm((previous) => ({
        ...previous,
        [field]: value,
      }));
    },
    [isProvinceAdmin, currentUserProvinceId],
  );

  // ==========================================================
  // SAVE
  // ==========================================================

  const handleSave = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (saving || deleting || togglingId) return;

      if (authLoading) {
        setError("Identitas admin masih diperiksa.");
        return;
      }

      if (!currentAdmin || accessDenied) {
        setError(
          "Akses ditolak. Akun admin harus memiliki provinsi atau role Super Admin.",
        );
        return;
      }

      if (!form.code.trim() || !form.name.trim()) {
        setError("Kode dan nama organisasi wajib diisi.");
        return;
      }

      const requestedProvinceId = isProvinceAdmin
        ? currentUserProvinceId!
        : form.provinsi_id.trim() || "";

      if (
        isProvinceAdmin &&
        selected &&
        normalizeId(selected.provinsi_id) !==
          currentUserProvinceId
      ) {
        setError(
          "Anda tidak berhak mengubah supporter di luar provinsi akun Anda.",
        );
        return;
      }

      if (
        isProvinceAdmin &&
        requestedProvinceId !== currentUserProvinceId
      ) {
        setError(
          "Admin provinsi hanya dapat menyimpan supporter untuk provinsi akun Anda.",
        );
        return;
      }

      setSaving(true);
      setError(null);
      setSuccess(null);

      try {
        const payload: SystemSupporterFormData = {
          ...form,
          code: form.code.trim().toUpperCase(),
          name: form.name.trim(),
          description: form.description.trim(),
          logo_url: form.logo_url.trim(),
          website: form.website.trim(),
          provinsi_id: requestedProvinceId,
        };

        // 1. Simpan supporter untuk mendapatkan ID.
        const savedSupporter = selected
          ? await updateSystemSupporter(
              selected.id,
              payload,
            )
          : await createSystemSupporter(payload);

        // 2. Unggah logo baru jika dipilih.
        if (logoFile) {
          const uploaded = await uploadSupporterLogo(
            savedSupporter.id,
            logoFile,
          );

          // 3. Simpan URL logo ke data supporter.
          await updateSystemSupporter(
            savedSupporter.id,
            {
              ...payload,
              logo_url: uploaded.url,
            },
          );
        }

        setDrawerOpen(false);
        setSelected(null);

        setForm({
          ...EMPTY_FORM,
          provinsi_id: isProvinceAdmin
            ? currentUserProvinceId!
            : "",
        });

        setLogoFile(null);

        await loadData();
        setSuccess(
          selected
            ? "Organisasi pendukung berhasil diperbarui."
            : "Organisasi pendukung berhasil ditambahkan.",
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Gagal menyimpan organisasi pendukung.",
        );
      } finally {
        setSaving(false);
      }
    },
    [
      saving,
      deleting,
      togglingId,
      authLoading,
      currentAdmin,
      accessDenied,
      form,
      isProvinceAdmin,
      currentUserProvinceId,
      selected,
      logoFile,
      loadData,
    ],
  );

  // ==========================================================
  // DELETE
  // ==========================================================

  const handleDelete = useCallback(
    async (item: SystemSupporter) => {
      if (authLoading || saving || deleting || togglingId) return;

      if (!currentAdmin || accessDenied) {
        setError(
          "Akses ditolak. Identitas admin atau provinsi akun tidak tersedia.",
        );
        return;
      }

      if (
        isProvinceAdmin &&
        normalizeId(item.provinsi_id) !==
          currentUserProvinceId
      ) {
        setError(
          "Anda hanya dapat menghapus supporter dari provinsi akun Anda.",
        );
        return;
      }

      setError(null);
      setSuccess(null);
      setDeleting(true);

      try {
        await deleteSystemSupporter(item.id);
        await loadData();
        setSuccess("Organisasi pendukung berhasil dihapus.");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Gagal menghapus organisasi pendukung.",
        );
      } finally {
        setDeleting(false);
      }
    },
    [
      authLoading,
      saving,
      deleting,
      togglingId,
      currentAdmin,
      accessDenied,
      isProvinceAdmin,
      currentUserProvinceId,
      loadData,
    ],
  );

  const handleToggle = useCallback(
    async (item: SystemSupporter) => {
      if (authLoading || saving || deleting || togglingId) return;

      if (!currentAdmin || accessDenied) {
        setError(
          "Akses ditolak. Identitas admin atau provinsi akun tidak tersedia.",
        );
        return;
      }

      if (
        isProvinceAdmin &&
        normalizeId(item.provinsi_id) !== currentUserProvinceId
      ) {
        setError(
          "Anda hanya dapat mengubah status supporter dari provinsi akun Anda.",
        );
        return;
      }

      setError(null);
      setSuccess(null);
      setTogglingId(item.id);

      try {
        await toggleSystemSupporter(item.id, !item.is_active);
        await loadData();
        setSuccess(
          item.is_active
            ? "Organisasi pendukung berhasil dinonaktifkan."
            : "Organisasi pendukung berhasil diaktifkan.",
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Gagal mengubah status organisasi pendukung.",
        );
      } finally {
        setTogglingId(null);
      }
    },
    [
      authLoading,
      saving,
      deleting,
      togglingId,
      currentAdmin,
      accessDenied,
      isProvinceAdmin,
      currentUserProvinceId,
      loadData,
    ],
  );

  // ==========================================================
  // RETURN
  // ==========================================================

  return {
    items: filteredItems,
    provinceOptions,
    provinceFilter,
    selected,
    form,
    logoFile,

    // Loading tetap aktif selama identitas admin diperiksa.
    loading: authLoading || loading,
    authLoading,
    saving,
    deleting,
    togglingId,
    drawerOpen,
    error,
    success,

    currentAdmin,
    currentUserProvinceId,
    isSuperAdmin,
    isProvinceAdmin,
    accessDenied,

    setError,
    setSuccess,
    setProvinceFilter,

    openCreate,
    openEdit,
    closeEditor,
    updateField,
    handleLogoFileChange,
    handleSave,
    handleDelete,
    handleToggle,
    loadData,
  };
}
