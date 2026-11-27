// ============================================================
// apps/web/app/admin/marketplace/sponsors/hooks/useSponsors.ts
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
  createSystemSponsor,
  deleteSystemSponsor,
  getSponsorProvinceOptions,
  getSystemSponsors,
  toggleSystemSponsor,
  updateSystemSponsor,
  uploadSponsorLogo,
} from "../services/sponsors.service";


import type {
  SystemSponsor,
  SystemSponsorFormData,
} from "../types/sponsors.types";

// ============================================================
// EMPTY FORM
// ============================================================

const EMPTY_FORM: SystemSponsorFormData = {
  code: "",
  name: "",
  description: "",
  logo_url: "",
  website: "",
  provinsi_id: "",
  is_active: true,
};

// ============================================================
// HELPERS
// ============================================================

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

// ============================================================
// HOOK
// ============================================================

export default function useSponsors() {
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

  const [items, setItems] = useState<SystemSponsor[]>([]);
  const [provinceOptions, setProvinceOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [provinceFilter, setProvinceFilter] = useState("");

  const [selected, setSelected] =
    useState<SystemSponsor | null>(null);

  const [form, setForm] = useState<SystemSponsorFormData>({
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
  // LOAD SPONSORS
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

      const result = await getSystemSponsors();

      // Filter tampilan bukan pengganti validasi backend.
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
          : "Gagal memuat data sponsor.",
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

    void getSponsorProvinceOptions()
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

    if (!currentAdmin || accessDenied) {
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
    currentAdmin,
    accessDenied,
    isProvinceAdmin,
    currentUserProvinceId,
  ]);

  // ==========================================================
  // EDIT
  // ==========================================================

  const openEdit = useCallback(
    (item: SystemSponsor) => {
      if (authLoading) return;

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
          "Anda hanya dapat mengubah sponsor dari provinsi akun Anda.",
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
      currentAdmin,
      accessDenied,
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
    <K extends keyof SystemSponsorFormData>(
      field: K,
      value: SystemSponsorFormData[K],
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
  // SAVE FORM
  // ==========================================================

  const saveForm = useCallback(async () => {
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
      setError("Kode dan nama sponsor wajib diisi.");
      return;
    }

    const requestedProvinceId = isProvinceAdmin
      ? currentUserProvinceId!
      : form.provinsi_id.trim();

    if (
      isProvinceAdmin &&
      selected &&
      normalizeId(selected.provinsi_id) !== currentUserProvinceId
    ) {
      setError(
        "Anda tidak berhak mengubah sponsor di luar provinsi akun Anda.",
      );
      return;
    }

    if (
      isProvinceAdmin &&
      requestedProvinceId !== currentUserProvinceId
    ) {
      setError(
        "Admin provinsi hanya dapat menyimpan sponsor untuk provinsi akun Anda.",
      );
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const payload: SystemSponsorFormData = {
        ...form,
        code: form.code.trim().toUpperCase(),
        name: form.name.trim(),
        description: form.description.trim(),
        logo_url: form.logo_url.trim(),
        website: form.website.trim(),
        provinsi_id: requestedProvinceId,
      };

      // 1. Simpan sponsor terlebih dahulu.
      const savedSponsor = selected
        ? await updateSystemSponsor(selected.id, payload)
        : await createSystemSponsor(payload);

      // 2. Upload logo jika pengguna memilih file baru.
      if (logoFile) {
        const uploaded = await uploadSponsorLogo(
          savedSponsor.id,
          logoFile,
        );

        // 3. Simpan URL logo hasil upload ke data sponsor.
        await updateSystemSponsor(savedSponsor.id, {
          ...payload,
          logo_url: uploaded.url,
        });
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
          ? "Sponsor berhasil diperbarui."
          : "Sponsor berhasil ditambahkan.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan data sponsor.",
      );
    } finally {
      setSaving(false);
    }
  }, [
    saving,
    authLoading,
    deleting,
    togglingId,
    currentAdmin,
    accessDenied,
    form,
    logoFile,
    isProvinceAdmin,
    currentUserProvinceId,
    selected,
    loadData,
  ]);

  // ==========================================================
  // FORM EVENT HANDLER
  // ==========================================================

  const handleSave = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      void saveForm();
    },
    [saveForm],
  );

  // ==========================================================
  // DELETE
  // ==========================================================

  const handleToggle = useCallback(
    async (item: SystemSponsor) => {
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
          "Anda hanya dapat mengubah status sponsor dari provinsi akun Anda.",
        );
        return;
      }

      setError(null);
      setSuccess(null);
      setTogglingId(item.id);

      try {
        await toggleSystemSponsor(item.id, !item.is_active);
        await loadData();
        setSuccess(
          item.is_active
            ? "Sponsor berhasil dinonaktifkan."
            : "Sponsor berhasil diaktifkan.",
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Gagal mengubah status sponsor.",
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

  const handleDelete = useCallback(
    async (item: SystemSponsor) => {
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
          "Anda hanya dapat menghapus sponsor dari provinsi akun Anda.",
        );
        return;
      }

      setError(null);
      setSuccess(null);
      setDeleting(true);

      try {
        await deleteSystemSponsor(item.id);
        await loadData();
        setSuccess("Sponsor berhasil dihapus.");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Gagal menghapus data sponsor.",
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
    saveForm,
    handleSave,
    handleDelete,
    handleToggle,
    loadData,
  };
}
