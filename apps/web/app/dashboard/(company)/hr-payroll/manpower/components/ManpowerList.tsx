//=======================================================================================
// apps\web\app\dashboard\(company)\hr-payroll\manpower\components\ManpowerList.tsx
//=======================================================================================

"use client";

import {
  useState,
} from "react";

import {
  Building2,
  Eye,
  Pencil,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import IconAction from "@/components/ui/buttons/IconAction";
import RowActionMenu from "@/components/ui/common/RowActionMenu";

import type {
  Manpower,
  UnitOption,
} from "../types/manpower";


/* =====================================================
   PROPS
===================================================== */

interface Props {
  data: Manpower[];

  units: UnitOption[];

  onCreate: (
    placementId: string,
    placementName: string,
  ) => void;

  onDetail: (
    manpower: Manpower,
  ) => void;

  onEdit: (
    manpower: Manpower,
  ) => void;

  onDelete: (
    manpower: Manpower,
  ) => void;
  onOffboard: (
    manpower: Manpower,
  ) => void;
}


/* =====================================================
   HELPERS
===================================================== */

/**
 * Mendapatkan ID penempatan manpower.
 *
 * Backend manpower menggunakan:
 *
 * COMPANY
 *   -> unit_usaha_id = null
 *
 * UNIT USAHA
 *   -> unit_usaha_id = UUID unit
 *
 * Beberapa response lama mungkin masih
 * menggunakan unit_id, sehingga kita beri
 * fallback untuk compatibility.
 */
function getPlacementId(
  item: Manpower,
): string {

  const manpower =
    item as Manpower & {
      unit_usaha_id?: string | null;
      unit_id?: string | null;
    };

  return (
    manpower.unit_usaha_id ||
    manpower.unit_id ||
    "COMPANY"
  );
}


/**
 * Format tanggal masuk.
 *
 * Prioritas:
 * 1. tanggal_masuk
 * 2. created_at
 */
function formatTanggalMasuk(
  item: Manpower,
): string {

  const manpower =
    item as Manpower & {
      tanggal_masuk?: string | null;
      created_at?: string | null;
    };

  const rawDate =
    manpower.tanggal_masuk ||
    manpower.created_at;

  if (!rawDate) {
    return "-";
  }

  const date =
    new Date(rawDate);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return "-";
  }

  return new Intl.DateTimeFormat(
    "id-ID",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    },
  ).format(date);
}


/**
 * Format status agar lebih enak dibaca.
 */
function formatStatus(
  status?: string,
): string {

  switch (status) {

    case "approved":
      return "Approved";

    case "rejected":
      return "Rejected";

    case "pending":
      return "Pending";

    default:
      return status || "Pending";
  }
}


/**
 * Class warna status.
 */
function getStatusClass(
  status?: string,
  employmentStatus?: string,
): string {

  if (employmentStatus === "inactive") {
    return "bg-[var(--text-soft)]";
  }

  switch (status) {

    case "approved":
      return "bg-[var(--success)]";

    case "rejected":
      return "bg-[var(--danger)]";

    default:
      return "bg-[var(--warning)]";
  }
}


/* =====================================================
   COMPONENT
===================================================== */

export default function ManpowerList({
  data,
  units,
  onCreate,
  onDetail,
  onEdit,
  onDelete,
  onOffboard,
}: Props) {

  /* ===================================================
     ACCORDION
  =================================================== */

  const [
    expandedId,
    setExpandedId,
  ] = useState<string | null>(null);


  const toggleGroup = (
    groupId: string,
  ) => {

    setExpandedId(
      (current) =>
        current === groupId
          ? null
          : groupId,
    );
  };


  /* ===================================================
     GROUP DATA
  =================================================== */

  const groups =
    units.map((unit) => {

      const employees =
        data.filter((item) => {

          /*
           * PENTING:
           *
           * Jangan hanya menggunakan item.unit_id.
           *
           * Dari backend:
           *
           * dto.unit_id
           *       ↓
           * unit_usaha_id
           *
           * sehingga response mp.*
           * memiliki unit_usaha_id.
           */

          const manpowerPlacementId =
            getPlacementId(item);

          return (
            manpowerPlacementId ===
            unit.id
          );
        });


      return {
        id: unit.id,
        name: unit.name,
        employees,
      };
    });


  /* ===================================================
     RENDER
  =================================================== */

  return (

    <div
      className="
        space-y-3
      "
    >

      {/* =================================================
          NO STRUCTURE
      ================================================= */}

      {groups.length === 0 ? (

        <GlassCard
          className="
            overflow-hidden
            p-0
          "
        >

          {/* HEADER */}

          <div
            className="
              flex
              items-center
              gap-3
              px-5
              py-4
            "
          >

            <div
              className="
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              "
            >
              <Users size={18} />
            </div>


            <div>

              <h3
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
              >
                Daftar Karyawan
              </h3>


              <p
                className="
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Data manpower perusahaan
              </p>

            </div>

          </div>


          {/* EMPTY */}

          <div
            className="
              border-t
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]/40
              p-3
              sm:p-4
            "
          >

            <EmptyState
              py-16
              title="Belum Ada Struktur"
              description="
                Company atau Unit Usaha belum memiliki
                jabatan pada struktur organisasi.
              "
              icon={
                <Building2
                  size={48}
                  strokeWidth={1.5}
                />
              }
            />

          </div>

        </GlassCard>

      ) : (

        /* =================================================
           STRUCTURE CARDS
        ================================================= */

        groups.map(
          (group) => {

            const isCompany =
              group.id === "COMPANY";

            const isExpanded =
              expandedId === group.id;


            return (

              <GlassCard
                key={group.id}
                className="
                  overflow-hidden
                  p-0
                "
              >

                {/* =========================================
                    CARD HEADER
                ========================================= */}

                <div
                  className="
                    flex
                    min-h-[64px]
                    items-center
                    gap-2
                    px-3
                    py-3
                    sm:px-4
                  "
                >

                  {/* CHEVRON */}

                  <IconAction
                    variant={
                      isExpanded
                        ? "chevron-down"
                        : "chevron-right"
                    }
                    style="ghost"
                    size="sm"
                    title={
                      isExpanded
                        ? "Tutup penempatan"
                        : "Buka penempatan"
                    }
                    onClick={() =>
                      toggleGroup(
                        group.id,
                      )
                    }
                  />


                  {/* BUILDING ICON */}

                  <div
                    className="
                      flex
                      h-9
                      w-9
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      bg-[var(--brand-primary-soft)]
                      text-[var(--brand-primary)]
                    "
                  >
                    <Building2
                      size={17}
                    />
                  </div>


                  {/* NAME */}

                  <button
                    type="button"
                    onClick={() =>
                      toggleGroup(
                        group.id,
                      )
                    }
                    className="
                      min-w-0
                      flex-1
                      text-left
                    "
                  >

                    <h3
                      className="
                        truncate
                        text-sm
                        font-bold
                        text-[var(--fg)]
                      "
                    >
                      {group.name}
                    </h3>


                    <p
                      className="
                        mt-0.5
                        text-[10px]
                        uppercase
                        tracking-[0.14em]
                        text-[var(--text-soft)]
                      "
                    >
                      {isCompany
                        ? "Company"
                        : "Unit Usaha"}
                    </p>

                  </button>


                  {/* COUNT */}

                  <div
                    className="
                      shrink-0
                      rounded-full
                      border
                      border-[var(--brand-primary)]/20
                      bg-[var(--brand-primary-soft)]
                      px-2.5
                      py-1
                      text-[10px]
                      font-semibold
                      text-[var(--brand-primary)]
                    "
                  >
                    {group.employees.length}{" "}
                    Karyawan
                  </div>

                </div>


                {/* =========================================
                    EXPANDED CONTENT
                ========================================= */}

                {isExpanded && (

                  <div
                    className="
                      border-t
                      border-[var(--border-soft)]
                      bg-[var(--surface-soft)]/40
                      p-3
                      sm:p-4
                    "
                  >

                    {/* =====================================
                        EMPTY EMPLOYEE
                    ===================================== */}

                    {group.employees.length === 0 ? (

                      <div
                        className="
                          rounded-2xl
                          border
                          border-dashed
                          border-[var(--border-soft)]
                          bg-[var(--surface-soft)]
                          px-4
                          py-8
                          text-center
                        "
                      >

                        <p
                          className="
                            text-sm
                            font-medium
                            text-[var(--text-soft)]
                          "
                        >
                          Belum ada karyawan
                        </p>


                        <p
                          className="
                            mt-1
                            text-xs
                            leading-5
                            text-[var(--text-soft)]
                          "
                        >
                          Belum ada karyawan yang
                          ditempatkan pada penempatan ini.
                        </p>


                        {/* ADD */}

                        <div
                          className="
                            mt-4
                            flex
                            justify-center
                          "
                        >

                          <ActionButton
                            size="sm"
                            icon={UserPlus}
                            onClick={() =>
                              onCreate(
                                group.id,
                                group.name,
                              )
                            }
                          >
                            Tambah Karyawan
                          </ActionButton>

                        </div>

                      </div>

                    ) : (

                      /* ===================================
                         EMPLOYEE LIST
                      =================================== */

                      <div
                        className="
                          space-y-2
                        "
                      >

                        {group.employees.map(
                          (
                            item,
                            index,
                          ) => {

                            const status =
                              item.status;


                            return (

                              <GlassCard
                                key={item.id}
                                className="
                                  overflow-visible
                                  px-3
                                  py-3
                                  transition
                                  hover:border-[var(--brand-primary)]/30
                                "
                              >

                                {/* =================================
                                    DESKTOP / TABLET ROW
                                ================================= */}

                                <div
                                  className="
                                    grid
                                    grid-cols-[24px_40px_minmax(180px,1fr)_140px_130px_86px]
                                    items-center
                                    gap-x-3
                                  "
                                >

                                  {/* NUMBER */}

                                  <span
                                    className="
                                      text-center
                                      font-mono
                                      text-xs
                                      text-[var(--text-soft)]
                                    "
                                  >
                                    {index + 1}
                                  </span>


                                  {/* ROW ACTION */}

                                  <div
                                    className="
                                      flex
                                      items-center
                                      justify-center
                                    "
                                  >

                                    <RowActionMenu
                                      actions={[
                                        {
                                          label:
                                            "Detail",
                                          icon: (
                                            <Eye
                                              size={16}
                                            />
                                          ),
                                          onClick:
                                            () =>
                                              onDetail(
                                                item,
                                              ),
                                        },

                                        ...(item.employment_status !== "inactive" ? [{
                                          label: "Edit",
                                          icon: <Pencil size={16} />,
                                          onClick: () => onEdit(item),
                                        }] : []),

                                        ...(item.status === "approved" && item.employment_status !== "inactive" ? [{
                                          label: "Nonaktifkan",
                                          icon: <UserMinus size={16} />,
                                          onClick: () => onOffboard(item),
                                        }] : []),

                                        {
                                          label:
                                            "Hapus Permanen",
                                          icon: (
                                            <Trash2
                                              size={16}
                                            />
                                          ),
                                          danger:
                                            true,
                                          onClick:
                                            () =>
                                              onDelete(
                                                item,
                                              ),
                                        },
                                      ]}
                                    />

                                  </div>


                                  {/* NAME + JABATAN */}

                                  <button
                                    type="button"
                                    onClick={() =>
                                      onDetail(
                                        item,
                                      )
                                    }
                                    className="
                                      min-w-0
                                      text-left
                                    "
                                  >

                                    {/* NAME */}

                                    <div
                                      className="
                                        flex
                                        min-w-0
                                        items-center
                                        gap-2
                                      "
                                    >

                                      <p
                                        className="
                                          truncate
                                          text-sm
                                          font-semibold
                                          text-[var(--fg)]
                                        "
                                      >
                                        {item.nama}
                                      </p>


                                      {item.has_pending_mutasi && (

                                        <span
                                          className="
                                            shrink-0
                                            rounded-full
                                            bg-[var(--brand-primary-soft)]
                                            px-2
                                            py-0.5
                                            text-[10px]
                                            font-semibold
                                            text-[var(--info)]
                                          "
                                        >
                                          Mutasi Pending
                                        </span>

                                      )}

                                    </div>


                                    {/* JABATAN */}

                                    <p
                                      className="
                                        mt-1
                                        truncate
                                        text-xs
                                        text-[var(--text-soft)]
                                      "
                                    >
                                      {item.jabatan_name ||
                                        "Belum ditempatkan"}

                                      <span
                                        className="
                                          ml-1
                                          text-[10px]
                                          text-[var(--text-muted)]
                                        "
                                      >
                                        [Jabatan]
                                      </span>
                                    </p>

                                  </button>


                                  {/* NO HP */}

                                  <div
                                    className="
                                      min-w-0
                                      border-l
                                      border-[var(--border-soft)]
                                      pl-3
                                    "
                                  >

                                    <p
                                      className="
                                        truncate
                                        text-xs
                                        text-[var(--fg)]
                                      "
                                    >
                                      {item.no_hp ||
                                        "-"}
                                    </p>

                                  </div>


                                  {/* TANGGAL MASUK */}

                                  <div
                                    className="
                                      min-w-0
                                      border-l
                                      border-[var(--border-soft)]
                                      pl-3
                                    "
                                  >

                                    <p
                                      className="
                                        truncate
                                        text-xs
                                        text-[var(--text-soft)]
                                      "
                                    >
                                      {formatTanggalMasuk(
                                        item,
                                      )}
                                    </p>

                                  </div>


                                  {/* STATUS */}

                                  <div
                                    className="
                                      flex
                                      justify-end
                                    "
                                  >

                                    <span
                                      className={`
                                        inline-flex
                                        min-w-[70px]
                                        justify-center
                                        rounded-full
                                        px-2.5
                                        py-1
                                        text-[10px]
                                        font-semibold
                                        text-white
                                        ${getStatusClass(
                                          status,
                                          item.employment_status,
                                        )}
                                      `}
                                    >
                                      {formatStatus(
                                        status,
                                      )}
                                    </span>
                                    {item.employment_status === "inactive" && <span className="ml-1.5 inline-flex rounded-full bg-[var(--text-soft)] px-2.5 py-1 text-[10px] font-semibold text-white">Nonaktif · {item.tanggal_keluar ? new Date(item.tanggal_keluar).toLocaleDateString("id-ID") : "Keluar"}</span>}

                                  </div>

                                </div>


                                {/* =================================
                                    MOBILE ROW
                                ================================= */}

                                <div
                                  className="
                                    mt-3
                                    flex
                                    items-start
                                    gap-2
                                    sm:hidden
                                  "
                                >

                                  {/* MOBILE NUMBER */}

                                  <span
                                    className="
                                      w-5
                                      shrink-0
                                      text-center
                                      font-mono
                                      text-xs
                                      text-[var(--text-soft)]
                                    "
                                  >
                                    {index + 1}
                                  </span>


                                  {/* MOBILE CONTENT */}

                                  <button
                                    type="button"
                                    onClick={() =>
                                      onDetail(
                                        item,
                                      )
                                    }
                                    className="
                                      min-w-0
                                      flex-1
                                      text-left
                                    "
                                  >

                                    <p
                                      className="
                                        truncate
                                        text-sm
                                        font-semibold
                                        text-[var(--fg)]
                                      "
                                    >
                                      {item.nama}
                                    </p>


                                    <p
                                      className="
                                        mt-1
                                        truncate
                                        text-xs
                                        text-[var(--text-soft)]
                                      "
                                    >
                                      {item.jabatan_name ||
                                        "Belum ditempatkan"}
                                    </p>


                                    <div
                                      className="
                                        mt-2
                                        flex
                                        flex-wrap
                                        items-center
                                        gap-x-3
                                        gap-y-1
                                      "
                                    >

                                      <span
                                        className="
                                          text-[11px]
                                          text-[var(--text-soft)]
                                        "
                                      >
                                        {item.no_hp ||
                                          "No. HP -"}
                                      </span>


                                      <span
                                        className="
                                          text-[11px]
                                          text-[var(--border-soft)]
                                        "
                                      >
                                        •
                                      </span>


                                      <span
                                        className="
                                          text-[11px]
                                          text-[var(--text-soft)]
                                        "
                                      >
                                        {formatTanggalMasuk(
                                          item,
                                        )}
                                      </span>


                                      <span
                                        className={`
                                          rounded-full
                                          px-2
                                          py-0.5
                                          text-[10px]
                                          font-semibold
                                          text-white
                                          ${getStatusClass(
                                            status,
                                            item.employment_status,
                                          )}
                                        `}
                                      >
                                        {formatStatus(
                                          status,
                                        )}
                                      </span>
                                      {item.employment_status === "inactive" && <span className="rounded-full bg-[var(--text-soft)] px-2 py-0.5 text-[10px] font-semibold text-white">Nonaktif{item.tanggal_keluar ? ` · ${new Date(item.tanggal_keluar).toLocaleDateString("id-ID")}` : ""}</span>}

                                    </div>

                                  </button>

                                </div>

                              </GlassCard>

                            );
                          },
                        )}

                      </div>

                    )}


                    {/* =====================================
                        ADD BUTTON
                    ===================================== */}

                    {group.employees.length > 0 && (

                      <div
                        className="
                          mt-3
                          flex
                          justify-end
                        "
                      >

                        <ActionButton
                          size="sm"
                          icon={UserPlus}
                          onClick={() =>
                            onCreate(
                              group.id,
                              group.name,
                            )
                          }
                        >
                          Tambah Karyawan
                        </ActionButton>

                      </div>

                    )}

                  </div>

                )}

              </GlassCard>

            );
          },
        )

      )}

    </div>
  );
}
