//==============================================================================
// apps\web\app\dashboard\(company)\hr-payroll\jabatan-struktur\struktur\page.tsx
//==============================================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Building2,
  Clock3,
} from "lucide-react";

import SummaryCard from "@/components/ui/cards/SummaryCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";
import TextInput from "@/components/ui/forms/TextInput";
import EmptyState from "@/components/ui/common/EmptyState";

import StrukturFormDrawer from "./components/StrukturFormDrawer";
import StrukturPlacementCard from "./components/StrukturPlacementCard";

import type {
  Company,
  Jabatan,
  Posisi,
  StrukturFormData,
  StrukturPlacement,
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
function getErrorMessage(
  error: unknown,
  fallback: string,
) {
  return error instanceof Error
    ? error.message
    : fallback;
}

//==============================================================================
// GET JABATAN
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
      "Gagal memuat master jabatan.",
    );
  }

  const json = unwrap<Jabatan[]>(
    await response.json(),
  );

  return Array.isArray(json)
    ? json
    : [];
}

//==============================================================================
// GET POSISI
//==============================================================================

async function apiGetPosisi(): Promise<Posisi[]> {
  const response = await fetch(
    `${API_BASE}/company-hrd/struktur-posisi`,
    {
      credentials: "include",
    },
  );

  if (!response.ok) {
    throw new Error(
      "Gagal memuat struktur organisasi.",
    );
  }

  const json = unwrap<Posisi[]>(
    await response.json(),
  );

  return Array.isArray(json)
    ? json
    : [];
}

//==============================================================================
// GET COMPANY
//==============================================================================

async function apiGetCompany(): Promise<Company> {
  const response = await fetch(
    `${API_BASE}/core/company/me`,
    {
      credentials: "include",
    },
  );

  if (!response.ok) {
    throw new Error(
      "Gagal memuat data company.",
    );
  }

  const json =
    await response.json();

  return json.data;
}

//==============================================================================
// CREATE POSISI
//==============================================================================

async function apiCreatePosisi(
  data: StrukturFormData,
) {
  const payload = {
    jabatan_id: data.jabatan_id,

    /**
     * PUSAT = Company.
     * Selain PUSAT = Unit Usaha.
     */
    unit_usaha_id:
      data.placement_id === "PUSAT"
        ? undefined
        : data.placement_id,

    /**
     * Tidak digunakan lagi sebagai
     * hirarki struktur.
     */
    parent_id: undefined,
  };

  const response = await fetch(
    `${API_BASE}/company-hrd/struktur-posisi`,
    {
      method: "POST",
      headers: {
        "Content-Type":
          "application/json",
      },
      credentials: "include",
      body: JSON.stringify(payload),
    },
  );

  if (!response.ok) {
    const error =
      await response
        .json()
        .catch(() => null);

    throw new Error(
      error?.message ||
        "Gagal menambahkan posisi.",
    );
  }

  return unwrap(
    await response.json(),
  );
}

//==============================================================================
// UPDATE POSISI
//==============================================================================

async function apiUpdatePosisi(
  id: string,
  data: StrukturFormData,
) {
  const payload = {
    jabatan_id: data.jabatan_id,

    unit_usaha_id:
      data.placement_id === "PUSAT"
        ? undefined
        : data.placement_id,

    parent_id: undefined,
  };

  const response = await fetch(
    `${API_BASE}/company-hrd/struktur-posisi/${id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type":
          "application/json",
      },
      credentials: "include",
      body: JSON.stringify(payload),
    },
  );

  if (!response.ok) {
    const error =
      await response
        .json()
        .catch(() => null);

    throw new Error(
      error?.message ||
        "Gagal memperbarui posisi.",
    );
  }

  return unwrap(
    await response.json(),
  );
}

//==============================================================================
// DELETE POSISI
//==============================================================================

async function apiDeletePosisi(
  id: string,
  password: string,
) {
  const response = await fetch(
    `${API_BASE}/company-hrd/struktur-posisi/${id}/delete`,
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
      await response
        .json()
        .catch(() => null);

    throw new Error(
      error?.message ||
        "Password salah atau gagal menghapus posisi.",
    );
  }
}

//==============================================================================
// PAGE
//==============================================================================

export default function StrukturPage() {
  const router = useRouter();

  //============================================================================
  // DATA
  //============================================================================

  const [company, setCompany] =
    useState<Company | null>(null);

  const [jabatan, setJabatan] =
    useState<Jabatan[]>([]);

  const [posisi, setPosisi] =
    useState<Posisi[]>([]);

  //============================================================================
  // PAGE STATE
  //============================================================================

  const [loading, setLoading] =
    useState(true);

  const [expandedPlacementId, setExpandedPlacementId] =
    useState<string | null>(null);

  //============================================================================
  // DRAWER STATE
  //============================================================================

  const [drawerOpen, setDrawerOpen] =
    useState(false);

  const [drawerLoading, setDrawerLoading] =
    useState(false);

  const [editing, setEditing] =
    useState<Posisi | null>(null);

  const [drawerPlacementId, setDrawerPlacementId] =
    useState("");

  const [drawerPlacementName, setDrawerPlacementName] =
    useState("");

  //============================================================================
  // DELETE STATE
  //============================================================================

  const [deleteTarget, setDeleteTarget] =
    useState<Posisi | null>(null);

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

  //============================================================================
  // LOAD DATA
  //============================================================================

  const loadData = useCallback(
    async () => {
      try {
        setLoading(true);

        const [
          companyData,
          jabatanData,
          posisiData,
        ] = await Promise.all([
          apiGetCompany(),
          apiGetJabatan(),
          apiGetPosisi(),
        ]);

        setCompany(companyData);
        setJabatan(jabatanData);
        setPosisi(posisiData);
  } catch (error: unknown) {
        setFeedback({
          title: "Struktur organisasi belum dapat dimuat",
          message: getErrorMessage(error, "Gagal memuat struktur organisasi."),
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

  //============================================================================
  // JABATAN OPTIONS
  //============================================================================

  const jabatanOptions =
    useMemo(
      () =>
        jabatan.map((item) => ({
          value: item.id,
          label: item.name,
        })),
      [jabatan],
    );

//==============================================================================
// BUILD PLACEMENTS
//==============================================================================

const placements =
  useMemo<StrukturPlacement[]>(() => {
    const map =
      new Map<
        string,
        StrukturPlacement
      >();

    const companyName =
      company?.company_name ||
      "Company";

    //--------------------------------------------------------------------------
    // COMPANY / PUSAT
    //--------------------------------------------------------------------------

    map.set("PUSAT", {
      id: "PUSAT",
      type: "company",
      placement_id: "PUSAT",
      name: companyName,
      company_name:
        companyName,
      positions: [],
    });

    //--------------------------------------------------------------------------
    // UNIT USAHA
    //--------------------------------------------------------------------------

    (
      company?.units || []
    ).forEach((unit) => {
      map.set(unit.unit_uuid, {
        id: unit.unit_uuid,
        type: "unit",
        placement_id:
          unit.unit_uuid,
        name: unit.unit_name,
        company_name:
          companyName,
        positions: [],
      });
    });

    //--------------------------------------------------------------------------
    // POSISI
    //--------------------------------------------------------------------------

    posisi.forEach((item) => {
      /**
       * Company / Pusat:
       * unit_id = null / undefined / ""
       *
       * Unit Usaha:
       * unit_id berisi UUID unit usaha.
       */
      const rawUnitId =
        item.unit_id?.trim() ||
        "";

      const normalizedUnitId =
        rawUnitId.toLocaleLowerCase();

      // UUID adalah pengenal utama. Nama unit dipakai sebagai fallback
      // untuk menyatukan data lama/response yang belum membawa UUID cocok.
      const matchedUnit =
        (rawUnitId
          ? (company?.units || []).find(
              (unit) =>
                unit.unit_uuid
                  .trim()
                  .toLocaleLowerCase() ===
                normalizedUnitId,
            )
          : undefined) ||
        (item.unit_usaha?.trim()
          ? (company?.units || []).find(
              (unit) =>
                String(unit.unit_name ?? "")
                  .trim()
                  .toLocaleLowerCase() ===
                item.unit_usaha
                  ?.trim()
                  .toLocaleLowerCase(),
            )
          : undefined);

      const placementId =
        matchedUnit?.unit_uuid ||
        rawUnitId ||
        "PUSAT";

      let placement =
        map.get(placementId);

      /**
       * Fallback jika unit pada posisi
       * tidak ditemukan di company.units.
       */
      if (!placement) {
        placement = {
          id: placementId,
          type:
            placementId === "PUSAT"
              ? "company"
              : "unit",
          placement_id:
            placementId,
          name:
            placementId === "PUSAT"
              ? companyName
              : item.unit_usaha ||
                placementId,
          company_name:
            companyName,
          positions: [],
        };

        map.set(
          placementId,
          placement,
        );
      }

      placement.positions.push(item);
    });

    return Array.from(
      map.values(),
    );
  }, [
    company,
    posisi,
  ]);

  const togglePlacement = (
    placementId: string,
  ) => {
    setExpandedPlacementId((current) =>
      current === placementId
        ? null
        : placementId,
    );
  };

  //============================================================================
  // OPEN CREATE
  //============================================================================

  const openCreateDrawer = (
    placement: StrukturPlacement,
  ) => {
    setEditing(null);

    setDrawerPlacementId(
      placement.placement_id,
    );

    setDrawerPlacementName(
      placement.name,
    );

    setDrawerOpen(true);
  };

  //============================================================================
  // OPEN EDIT
  //============================================================================

  const openEditDrawer = (
    item: Posisi,
  ) => {
    const placement = placements.find(
      (candidate) =>
        candidate.placement_id ===
          item.unit_id?.trim() ||
        (candidate.type === "unit" &&
          candidate.name
            .trim()
            .toLocaleLowerCase() ===
            item.unit_usaha
              ?.trim()
              .toLocaleLowerCase()),
    );

    const placementId =
      placement?.placement_id ||
      item.unit_id?.trim() ||
      "PUSAT";

    setEditing(item);

    setDrawerPlacementId(
      placementId,
    );

    setDrawerPlacementName(
      placement?.name ||
        company?.company_name ||
        "Company",
    );

    setDrawerOpen(true);
  };

  //============================================================================
  // CLOSE DRAWER
  //============================================================================

  const closeDrawer = () => {
    if (drawerLoading) {
      return;
    }

    setDrawerOpen(false);
    setEditing(null);
    setDrawerPlacementId("");
    setDrawerPlacementName("");
  };

  //============================================================================
  // CREATE / UPDATE
  //============================================================================

  const handleSubmit = async (
    form: StrukturFormData,
  ) => {
    try {
      setDrawerLoading(true);

      if (editing) {
        await apiUpdatePosisi(
          editing.id,
          form,
        );
      } else {
        await apiCreatePosisi(
          form,
        );
      }

      closeDrawer();

      await loadData();
  } catch (error: unknown) {
      setFeedback({
        title: "Posisi belum tersimpan",
        message: getErrorMessage(error, "Gagal menyimpan posisi."),
      });
    } finally {
      setDrawerLoading(false);
    }
  };

  //============================================================================
  // DELETE
  //============================================================================

  const openDeleteModal = (
    item: Posisi,
  ) => {
    setDeleteTarget(item);
    setPasswordInput("");
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (deleteLoading) {
      return;
    }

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

      await apiDeletePosisi(
        deleteTarget.id,
        passwordInput,
      );

      setPosisi((current) =>
        current.filter(
          (item) =>
            item.id !==
            deleteTarget.id,
        ),
      );

      closeDeleteModal();
  } catch (error: unknown) {
      setFeedback({
        title: "Posisi belum terhapus",
        message: getErrorMessage(error, "Gagal menghapus posisi."),
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  //============================================================================
  // RENDER
  //============================================================================

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >
      {/*========================================================================
          HEADER
      ========================================================================*/}

      <PageHeader
        title="Struktur Organisasi"
        subtitle="Kelola penempatan jabatan perusahaan berdasarkan Company dan Unit Usaha"
        className="mt-8"
        actions={
          <ActionButton
            variant="secondary"
            icon={ArrowLeft}
            onClick={() =>
              router.back()
            }
          >
            Kembali
          </ActionButton>
        }
      />

      {/*========================================================================
          SUMMARY
      ========================================================================*/}

      <div
        className="
          grid
          grid-cols-1
          gap-3
          sm:grid-cols-3
        "
      >
        <SummaryCard
          icon={
            <Building2 size={18} />
          }
          label="Penempatan"
          value={
            placements.length
          }
          accent="blue"
        />

        <SummaryCard
          icon={<Briefcase size={18} />}
          label="Total Jabatan"
          value={posisi.length}
          accent="teal"
        />

        <SummaryCard
          icon={<Clock3 size={18} />}
          label="Menunggu Approval"
          value={
            posisi.filter(
              (item) =>
                item.approval_status ===
                "pending",
            ).length
          }
          accent="amber"
        />
      </div>

      {/*========================================================================
          CONTENT
      ========================================================================*/}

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
          Memuat struktur organisasi...
        </div>
      ) : (
        <div className="space-y-4">
          {placements.length === 0 ? (
            <EmptyState
              title="Belum ada penempatan organisasi"
              description="Data Company dan Unit Usaha belum tersedia untuk menyusun posisi kerja."
            />
          ) : placements.map(
            (placement) => (
              <StrukturPlacementCard
                key={placement.id}
                placement={
                  placement
                }
                expanded={
                  expandedPlacementId ===
                  placement.id
                }
                onToggle={() =>
                  togglePlacement(
                    placement.id,
                  )
                }
                onAdd={() =>
                  openCreateDrawer(
                    placement,
                  )
                }
                onEdit={
                  openEditDrawer
                }
                onDelete={
                  openDeleteModal
                }
              />
            ),
          )}
        </div>
      )}

      {/*========================================================================
          FORM DRAWER
      ========================================================================*/}

      <StrukturFormDrawer
        open={drawerOpen}
        editing={editing}
        placementId={
          drawerPlacementId
        }
        placementName={
          drawerPlacementName
        }
        jabatanOptions={
          jabatanOptions
        }
        loading={
          drawerLoading
        }
        onClose={closeDrawer}
        onSubmit={handleSubmit}
      />

      {/*========================================================================
          DELETE MODAL
      ========================================================================*/}

      <BaseModal
        open={deleteModalOpen}
        onClose={closeDeleteModal}
        title="Konfirmasi Hapus Posisi"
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
            Anda akan menghapus posisi{" "}
            <strong className="text-[var(--fg)]">
              {
                deleteTarget
                  ?.jabatan
                  ?.name
              }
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
              disabled={
                deleteLoading
              }
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="destructive"
              onClick={
                handleDelete
              }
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

