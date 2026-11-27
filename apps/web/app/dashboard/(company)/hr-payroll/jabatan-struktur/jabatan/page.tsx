//==============================================================================
// apps\web\app\dashboard\(company)\hr-payroll\jabatan-struktur\jabatan\page.tsx
//==============================================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  Clock3,
} from "lucide-react";

import SummaryCard from "@/components/ui/cards/SummaryCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";
import TextInput from "@/components/ui/forms/TextInput";

import JabatanFormDrawer from "./components/JabatanFormDrawer";
import JabatanList from "./components/JabatanList";

import type {
  Jabatan,
  JabatanItem,
  JabatanFormData,
} from "./types";

//==============================================================================
// API
//==============================================================================

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

function unwrap<T>(response: unknown): T {
  if (
    typeof response === "object" &&
    response !== null &&
    "data" in response
  ) {
    return response.data as T;
  }

  return response as T;
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error
    ? error.message
    : fallback;
}

//==============================================================================
// JABATAN API
//==============================================================================

async function apiGetJabatan(): Promise<Jabatan[]> {
  const response = await fetch(
    `${API_BASE}/company-hrd/jabatan`,
    {
      credentials: "include",
    },
  );

  if (!response.ok) {
    throw new Error(
      "Gagal memuat data jabatan.",
    );
  }

  const json = unwrap<Jabatan[]>(
    await response.json(),
  );

  return Array.isArray(json)
    ? json
    : [];
}

async function apiGetJabatanDetail(
  id: string,
): Promise<Jabatan> {
  const response = await fetch(
    `${API_BASE}/company-hrd/jabatan/${id}`,
    {
      credentials: "include",
    },
  );

  if (!response.ok) {
    throw new Error(
      "Gagal memuat detail jabatan.",
    );
  }

  return unwrap<Jabatan>(
    await response.json(),
  );
}

async function apiCreateJabatan(
  data: JabatanFormData,
): Promise<Jabatan> {
  const response = await fetch(
    `${API_BASE}/company-hrd/jabatan`,
    {
      method: "POST",
      headers: {
        "Content-Type":
          "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        name: data.name,
        description:
          data.description,
      }),
    },
  );

  if (!response.ok) {
    const error =
      await response.json().catch(
        () => null,
      );

    throw new Error(
      error?.message ||
        "Gagal menambahkan jabatan.",
    );
  }

  return unwrap<Jabatan>(
    await response.json(),
  );
}

async function apiUpdateJabatan(
  id: string,
  data: JabatanFormData,
): Promise<Jabatan> {
  const response = await fetch(
    `${API_BASE}/company-hrd/jabatan/${id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type":
          "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        name: data.name,
        description:
          data.description,
      }),
    },
  );

  if (!response.ok) {
    const error =
      await response.json().catch(
        () => null,
      );

    throw new Error(
      error?.message ||
        "Gagal memperbarui jabatan.",
    );
  }

  return unwrap<Jabatan>(
    await response.json(),
  );
}

//==============================================================================
// TUGAS API
//==============================================================================

async function apiGetTugas(
  jabatanId: string,
): Promise<JabatanItem[]> {
  const response = await fetch(
    `${API_BASE}/company-hrd/jabatan/${jabatanId}/tugas`,
    {
      credentials: "include",
    },
  );

  if (!response.ok) {
    throw new Error(
      "Gagal memuat tugas jabatan.",
    );
  }

  const json = unwrap<JabatanItem[]>(
    await response.json(),
  );

  return Array.isArray(json)
    ? json
    : [];
}

async function apiGetTanggungJawab(
  jabatanId: string,
): Promise<JabatanItem[]> {
  const response = await fetch(
    `${API_BASE}/company-hrd/jabatan/${jabatanId}/tanggungjawab`,
    {
      credentials: "include",
    },
  );

  if (!response.ok) {
    throw new Error(
      "Gagal memuat tanggung jawab jabatan.",
    );
  }

  const json = unwrap<JabatanItem[]>(
    await response.json(),
  );

  return Array.isArray(json)
    ? json
    : [];
}

async function apiCreateTugas(
  jabatanId: string,
  item: {
    description: string;
    sort_order: number;
  },
) {
  const response = await fetch(
    `${API_BASE}/company-hrd/jabatan/${jabatanId}/tugas`,
    {
      method: "POST",
      headers: {
        "Content-Type":
          "application/json",
      },
      credentials: "include",
      body: JSON.stringify(item),
    },
  );

  if (!response.ok) {
    const error =
      await response.json().catch(
        () => null,
      );

    throw new Error(
      error?.message ||
        "Gagal menambahkan tugas.",
    );
  }

  return unwrap(
    await response.json(),
  );
}

async function apiUpdateTugas(
  jabatanId: string,
  id: string,
  item: {
    description: string;
    sort_order: number;
  },
) {
  const response = await fetch(
    `${API_BASE}/company-hrd/jabatan/${jabatanId}/tugas/${id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type":
          "application/json",
      },
      credentials: "include",
      body: JSON.stringify(item),
    },
  );

  if (!response.ok) {
    const error =
      await response.json().catch(
        () => null,
      );

    throw new Error(
      error?.message ||
        "Gagal memperbarui tugas.",
    );
  }

  return unwrap(
    await response.json(),
  );
}

async function apiDeleteTugas(
  jabatanId: string,
  id: string,
) {
  const response = await fetch(
    `${API_BASE}/company-hrd/jabatan/${jabatanId}/tugas/${id}`,
    {
      method: "DELETE",
      credentials: "include",
    },
  );

  if (!response.ok) {
    const error =
      await response.json().catch(
        () => null,
      );

    throw new Error(
      error?.message ||
        "Gagal menghapus tugas.",
    );
  }
}

//==============================================================================
// TANGGUNG JAWAB API
//==============================================================================

async function apiCreateTanggungJawab(
  jabatanId: string,
  item: {
    description: string;
    sort_order: number;
  },
) {
  const response = await fetch(
    `${API_BASE}/company-hrd/jabatan/${jabatanId}/tanggungjawab`,
    {
      method: "POST",
      headers: {
        "Content-Type":
          "application/json",
      },
      credentials: "include",
      body: JSON.stringify(item),
    },
  );

  if (!response.ok) {
    const error =
      await response.json().catch(
        () => null,
      );

    throw new Error(
      error?.message ||
        "Gagal menambahkan tanggung jawab.",
    );
  }

  return unwrap(
    await response.json(),
  );
}

async function apiUpdateTanggungJawab(
  jabatanId: string,
  id: string,
  item: {
    description: string;
    sort_order: number;
  },
) {
  const response = await fetch(
    `${API_BASE}/company-hrd/jabatan/${jabatanId}/tanggungjawab/${id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type":
          "application/json",
      },
      credentials: "include",
      body: JSON.stringify(item),
    },
  );

  if (!response.ok) {
    const error =
      await response.json().catch(
        () => null,
      );

    throw new Error(
      error?.message ||
        "Gagal memperbarui tanggung jawab.",
    );
  }

  return unwrap(
    await response.json(),
  );
}

async function apiDeleteTanggungJawab(
  jabatanId: string,
  id: string,
) {
  const response = await fetch(
    `${API_BASE}/company-hrd/jabatan/${jabatanId}/tanggungjawab/${id}`,
    {
      method: "DELETE",
      credentials: "include",
    },
  );

  if (!response.ok) {
    const error =
      await response.json().catch(
        () => null,
      );

    throw new Error(
      error?.message ||
        "Gagal menghapus tanggung jawab.",
    );
  }
}

//==============================================================================
// DELETE JABATAN API
//==============================================================================

async function apiDeleteJabatan(
  id: string,
  password: string,
) {
  const response = await fetch(
    `${API_BASE}/company-hrd/jabatan/${id}/delete`,
    {
      method: "POST",
      headers: {
        "Content-Type":
          "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        password,
      }),
    },
  );

  if (!response.ok) {
    const error =
      await response.json().catch(
        () => null,
      );

    throw new Error(
      error?.message ||
        "Password salah atau gagal menghapus jabatan.",
    );
  }
}

//==============================================================================
// PAGE
//==============================================================================

export default function ManajemenJabatanPage() {
  const router = useRouter();

  const [data, setData] =
    useState<Jabatan[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [formLoading, setFormLoading] =
    useState(false);

  const [drawerOpen, setDrawerOpen] =
    useState(false);

  const [editing, setEditing] =
    useState<Jabatan | null>(null);

  const [deleteTarget, setDeleteTarget] =
    useState<Jabatan | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] =
    useState(false);

  const [passwordInput, setPasswordInput] =
    useState("");

  const [deleteLoading, setDeleteLoading] =
    useState(false);

  const [feedback, setFeedback] = useState<{
    title: string;
    message: string;
  } | null>(null);

  //==========================================================================
  // LOAD
  //==========================================================================

  const loadData = useCallback(
    async () => {
      try {
        setLoading(true);

        const result =
          await apiGetJabatan();

        setData(result);
      } catch (error: unknown) {
        setFeedback({
          title: "Jabatan belum dapat dimuat",
          message: errorMessage(error, "Gagal memuat jabatan."),
        });
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  //==========================================================================
  // DRAWER
  //==========================================================================

  const openCreateDrawer = () => {
    setEditing(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = async (
    jabatan: Jabatan,
  ) => {
    try {
      setFormLoading(true);

      const [
        detail,
        tugas,
        tanggungJawab,
      ] = await Promise.all([
        apiGetJabatanDetail(
          jabatan.id,
        ),
        apiGetTugas(
          jabatan.id,
        ),
        apiGetTanggungJawab(
          jabatan.id,
        ),
      ]);

      setEditing({
        ...detail,
        tugas_utama: tugas,
        tanggung_jawab:
          tanggungJawab,
      });

      setDrawerOpen(true);
    } catch (error: unknown) {
      setFeedback({
        title: "Detail jabatan belum dapat dimuat",
        message: errorMessage(error, "Gagal memuat detail jabatan."),
      });
    } finally {
      setFormLoading(false);
    }
  };

  const closeDrawer = () => {
    if (formLoading) return;

    setDrawerOpen(false);
    setEditing(null);
  };

  //==========================================================================
  // CREATE / UPDATE
  //==========================================================================

  const handleSubmit = async (
    form: JabatanFormData,
  ) => {
    try {
      setFormLoading(true);

      let jabatan: Jabatan;

      if (editing) {
        jabatan =
          await apiUpdateJabatan(
            editing.id,
            form,
          );
      } else {
        jabatan =
          await apiCreateJabatan(
            form,
          );
      }

      const existingTugas =
        editing?.tugas_utama ?? [];

      const existingTanggungJawab =
        editing?.tanggung_jawab ?? [];

      const submittedTugas =
        form.tugas_utama ?? [];

      const submittedTanggungJawab =
        form.tanggung_jawab ?? [];

      //======================================================================
      // SYNC TUGAS
      //======================================================================

      if (editing) {
        const submittedIds =
          submittedTugas
            .filter((item) => item.id)
            .map(
              (item) => item.id,
            );

        const deletedTugas =
          existingTugas.filter(
            (item) =>
              item.id &&
              !submittedIds.includes(
                item.id,
              ),
          );

        await Promise.all(
          deletedTugas.map((item) => {
            if (!item.id) return Promise.resolve();

            return apiDeleteTugas(jabatan.id, item.id);
          }),
        );
      }

      for (
        let index = 0;
        index < submittedTugas.length;
        index++
      ) {
        const item =
          submittedTugas[index];

        const payload = {
          description:
            item.description.trim(),
          sort_order:
            index + 1,
        };

        if (item.id) {
          await apiUpdateTugas(
            jabatan.id,
            item.id,
            payload,
          );
        } else {
          await apiCreateTugas(
            jabatan.id,
            payload,
          );
        }
      }

      //======================================================================
      // SYNC TANGGUNG JAWAB
      //======================================================================

      if (editing) {
        const submittedIds =
          submittedTanggungJawab
            .filter((item) => item.id)
            .map(
              (item) => item.id,
            );

        const deletedTanggungJawab =
          existingTanggungJawab.filter(
            (item) =>
              item.id &&
              !submittedIds.includes(
                item.id,
              ),
          );

        await Promise.all(
          deletedTanggungJawab.map((item) => {
            if (!item.id) return Promise.resolve();

            return apiDeleteTanggungJawab(jabatan.id, item.id);
          }),
        );
      }

      for (
        let index = 0;
        index <
        submittedTanggungJawab.length;
        index++
      ) {
        const item =
          submittedTanggungJawab[index];

        const payload = {
          description:
            item.description.trim(),
          sort_order:
            index + 1,
        };

        if (item.id) {
          await apiUpdateTanggungJawab(
            jabatan.id,
            item.id,
            payload,
          );
        } else {
          await apiCreateTanggungJawab(
            jabatan.id,
            payload,
          );
        }
      }

      //======================================================================
      // RELOAD JABATAN
      //======================================================================

      const [
        freshDetail,
        freshTugas,
        freshTanggungJawab,
      ] = await Promise.all([
        apiGetJabatanDetail(
          jabatan.id,
        ),
        apiGetTugas(
          jabatan.id,
        ),
        apiGetTanggungJawab(
          jabatan.id,
        ),
      ]);

      const finalJabatan: Jabatan = {
        ...freshDetail,
        tugas_utama:
          freshTugas,
        tanggung_jawab:
          freshTanggungJawab,
      };

      setData((current) => {
        if (editing) {
          return current.map(
            (item) =>
              item.id ===
              finalJabatan.id
                ? finalJabatan
                : item,
          );
        }

        return [
          ...current,
          finalJabatan,
        ];
      });

      setDrawerOpen(false);
      setEditing(null);
    } catch (error: unknown) {
      setFeedback({
        title: "Jabatan belum tersimpan",
        message: errorMessage(error, "Gagal menyimpan jabatan."),
      });
    } finally {
      setFormLoading(false);
    }
  };

  //==========================================================================
  // DELETE
  //==========================================================================

  const openDeleteModal = (
    jabatan: Jabatan,
  ) => {
    setDeleteTarget(jabatan);
    setPasswordInput("");
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (deleteLoading) return;

    setDeleteModalOpen(false);
    setDeleteTarget(null);
    setPasswordInput("");
  };

  const handleDelete = async () => {
    if (
      !deleteTarget ||
      !passwordInput.trim()
    ) {
      return;
    }

    try {
      setDeleteLoading(true);

      await apiDeleteJabatan(
        deleteTarget.id,
        passwordInput,
      );

      setData((current) =>
        current.filter(
          (item) =>
            item.id !==
            deleteTarget.id,
        ),
      );

      closeDeleteModal();
    } catch (error: unknown) {
      setFeedback({
        title: "Jabatan belum terhapus",
        message: errorMessage(error, "Gagal menghapus jabatan."),
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  //==========================================================================
  // RENDER
  //==========================================================================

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
          HEADER
      ===================================================== */}

      <PageHeader
        title="Master Jabatan"
        subtitle="Kelola daftar jabatan perusahaan"
        className="mt-8"
        actions={
          <div className="flex gap-2">
            <ActionButton
              variant="secondary"
              icon={ArrowLeft}
              onClick={() =>
                router.back()
              }
            >
              Kembali
            </ActionButton>
          </div>
        }
      />

      {/* =====================================================
          SUMMARY
      ===================================================== */}

      <div
        className="
          grid
          grid-cols-1
          gap-3
          sm:grid-cols-3
        "
      >
        <SummaryCard
          icon={<Briefcase size={18} />}
          label="Total Jabatan"
          value={data.length}
          accent="blue"
        />

        <SummaryCard
          icon={<Clock3 size={18} />}
          label="Menunggu Approval"
          value={data.filter((item) => item.approval_status === "pending").length}
          accent="amber"
        />

        <SummaryCard
          icon={<CheckCircle2 size={18} />}
          label="Disetujui"
          value={data.filter((item) => item.approval_status === "approved").length}
          accent="emerald"
        />
      </div>

      {/* =====================================================
          LIST
      ===================================================== */}

      {loading ? (
        <div
          className="
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-4
            py-12
            text-center
            text-sm
            text-[var(--text-soft)]
          "
        >
          Memuat daftar jabatan...
        </div>
      ) : (
        <JabatanList
          data={data}
          onAdd={openCreateDrawer}
          onEdit={openEditDrawer}
          onDelete={openDeleteModal}
        />
      )}

      {/* =====================================================
          FORM DRAWER
      ===================================================== */}

      <JabatanFormDrawer
        open={drawerOpen}
        editing={editing}
        loading={formLoading}
        onClose={closeDrawer}
        onSubmit={handleSubmit}
      />

      {/* =====================================================
          DELETE MODAL
      ===================================================== */}

      <BaseModal
        open={deleteModalOpen}
        onClose={closeDeleteModal}
        title="Konfirmasi Hapus Jabatan"
      >
        <div className="space-y-5">
          <div
            className="
              rounded-2xl
              border
              border-[var(--danger)]/20
              bg-[var(--danger)]/5
              px-4
              py-3
              text-sm
              leading-5
              text-[var(--text-muted)]
            "
          >
            Anda akan menghapus jabatan{" "}
            <strong className="text-[var(--fg)]">
              {deleteTarget?.name}
            </strong>
            . Masukkan password{" "}
            <strong className="text-[var(--fg)]">
              owner
            </strong>{" "}
            untuk melanjutkan.
          </div>

          <TextInput
            type="password"
            label="Password Owner"
            placeholder="Masukkan password owner"
            value={passwordInput}
            onChange={(value) =>
              setPasswordInput(
                String(value),
              )
            }
          />

          <div
            className="
              flex
              justify-end
              gap-2
              border-t
              border-[var(--border-soft)]
              pt-4
            "
          >
            <ActionButton
              variant="outline"
              onClick={
                closeDeleteModal
              }
              disabled={deleteLoading}
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="destructive"
              onClick={handleDelete}
              disabled={
                deleteLoading ||
                !passwordInput.trim()
              }
            >
              {deleteLoading
                ? "Menghapus..."
                : "Hapus Sekarang"}
            </ActionButton>
          </div>
        </div>
      </BaseModal>

      <BaseModal
        open={Boolean(feedback)}
        onClose={() => setFeedback(null)}
        title={feedback?.title ?? "Informasi"}
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-4 py-3">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-[var(--brand-primary)]" />
            <p className="text-sm leading-6 text-[var(--text-muted)]">{feedback?.message}</p>
          </div>
          <div className="flex justify-end border-t border-[var(--border-soft)] pt-4">
            <ActionButton onClick={() => setFeedback(null)}>Tutup</ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}
