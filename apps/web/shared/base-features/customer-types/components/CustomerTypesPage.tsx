//================================================================
// apps\web\shared\base-features\customer-types\components\CustomerTypesPage.tsx
//================================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowLeft,
  CheckCircle2,
  Layers3,
  Users,
  XCircle,
} from "lucide-react";

import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import { useDashboard } from "@/app/dashboard/_core";

import CustomerTypeList from "./CustomerTypeList";
import CustomerTypeFormDrawer from "./CustomerTypeFormDrawer";
import CustomerTypeDeleteModal from "./CustomerTypeDeleteModal";

import { useCustomerTypes } from "../hooks/useCustomerTypes";

import type {
  CustomerType,
  CustomerTypeFormValues,
  CustomerTypeMode,
} from "../types/customerType.types";


/* =====================================================
   PROPS
===================================================== */

interface CustomerTypesPageProps {
  /*
   * COMPANY:
   *   Customer Type milik Company.
   *
   * TENANT:
   *   Customer Type milik Tenant.
   */
  mode?: CustomerTypeMode;

  /*
   * COMPANY owner.
   *
   * Jika tidak diberikan, halaman COMPANY
   * akan mencoba mengambilnya dari profile user.
   */
  companyId?: string | null;

  /*
   * TENANT owner.
   *
   * Wajib diberikan ketika mode = TENANT.
   */
  tenantId?: string | null;

  /*
   * Digunakan ketika halaman dibuka
   * pada context UNIT.
   *
   * Backend akan mengambil:
   *   - Customer Type global Company
   *   - Customer Type khusus Unit
   */
  unitUuid?: string | null;

  /*
   * Unit context hanya boleh menggunakan
   * Customer Type.
   *
   * Tidak boleh:
   *   - Create
   *   - Edit
   *   - Delete
   */
  readOnly?: boolean;

  /*
   * Text subtitle dapat disesuaikan
   * berdasarkan context.
   */
  subtitle?: string;
}


/* =====================================================
   COMPONENT
===================================================== */

export default function CustomerTypesPage({
  mode = "COMPANY",

  companyId: companyIdProp = null,

  tenantId = null,

  unitUuid = null,

  readOnly = false,


  subtitle,
}: CustomerTypesPageProps) {
  const router = useRouter();

  const {
    units,
    tenant,
  } = useDashboard();

  const tenantName =
    tenant?.name?.trim() ||
    "Customer Type Tenant";
  /* ===================================================
     OWNER
  =================================================== */

  const [profileCompanyId, setProfileCompanyId] =
    useState<string | null>(null);


  /*
   * Jika companyId diberikan oleh caller,
   * gunakan langsung.
   *
   * Jika tidak, COMPANY mode akan
   * mengambil company dari profile user.
   */
  const companyId =
    companyIdProp ??
    profileCompanyId;


  /* ===================================================
     CREATE CONTEXT
  =================================================== */

  /*
   * COMPANY:
   *
   * null:
   *   Customer Type global.
   *
   * UUID:
   *   Customer Type khusus unit.
   *
   * TENANT:
   *   selalu null.
   */
  const [createUnitUuid, setCreateUnitUuid] =
    useState<string | null>(
      mode === "COMPANY"
        ? unitUuid
        : null,
    );


  /* ===================================================
     DRAWER
  =================================================== */

  const [drawerOpen, setDrawerOpen] =
    useState(false);

  const [
    editingCustomerType,
    setEditingCustomerType,
  ] = useState<CustomerType | null>(
    null,
  );


  /* ===================================================
     DELETE
  =================================================== */

  const [
    deleteTarget,
    setDeleteTarget,
  ] = useState<CustomerType | null>(
    null,
  );


  /* ===================================================
     API
  =================================================== */

  const API =
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000/api";


  /* ===================================================
     LOAD COMPANY PROFILE
  =================================================== */

  useEffect(() => {
    /*
     * Tidak perlu mengambil profile jika:
     *
     * 1. TENANT mode
     * 2. companyId sudah diberikan caller
     */
    if (
      mode !== "COMPANY" ||
      companyIdProp
    ) {
      return;
    }

    let cancelled = false;

    const loadProfile =
      async () => {
        try {
          const response =
            await fetch(
              `${API}/auth/user/me`,
              {
                credentials:
                  "include",
              },
            );

          if (!response.ok) {
            return;
          }

          const profile =
            await response.json();

          const id =
            profile?.user?.company?.id ??
            profile?.user?.company_id ??
            null;

          if (
            !cancelled
          ) {
            setProfileCompanyId(
              id,
            );
          }
        } catch (error) {
          console.error(
            "Load company profile error:",
            error,
          );
        }
      };

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [
    API,
    companyIdProp,
    mode,
  ]);


  /* ===================================================
     CUSTOMER TYPES
  =================================================== */

  const ownerReady =
    mode === "COMPANY"
      ? Boolean(companyId)
      : Boolean(tenantId);


  const {
    data,
    loading,
    saving,
    deleting,
    error,
    loadData,
    create,
    update,
    remove,
    clearError,
  } = useCustomerTypes({
    mode,

    companyId:
      mode === "COMPANY"
        ? companyId
        : null,

    tenantId:
      mode === "TENANT"
        ? tenantId
        : null,

    /*
     * Unit filter hanya berlaku
     * pada COMPANY mode.
     */
    unitUuid:
      mode === "COMPANY"
        ? unitUuid
        : null,

    enabled:
      ownerReady,
  });


  /* ===================================================
     SUMMARY
  =================================================== */

  const activeCount =
    useMemo(
      () =>
        data.filter(
          (item) =>
            item.is_active !==
            false,
        ).length,
      [data],
    );

  const inactiveCount =
    data.length -
    activeCount;


  /* ===================================================
     CREATE
  =================================================== */

  const handleCreate = (
    nextUnitUuid: string | null,
  ) => {
    if (readOnly) {
      return;
    }

    clearError();

    setEditingCustomerType(
      null,
    );

    setCreateUnitUuid(
      mode === "COMPANY"
        ? nextUnitUuid
        : null,
    );

    setDrawerOpen(true);
  };


  /* ===================================================
     EDIT
  =================================================== */

  const handleEdit = (
    customerType: CustomerType,
  ) => {
    if (readOnly) {
      return;
    }

    clearError();

    setEditingCustomerType(
      customerType,
    );

    setCreateUnitUuid(
      mode === "COMPANY"
        ? (
            customerType.unit_uuid ??
            customerType.unit?.id ??
            null
          )
        : null,
    );

    setDrawerOpen(true);
  };


  /* ===================================================
     CLOSE DRAWER
  =================================================== */

  const handleCloseDrawer = () => {
    if (saving) {
      return;
    }

    setDrawerOpen(false);

    setEditingCustomerType(
      null,
    );

    setCreateUnitUuid(
      null,
    );

    clearError();
  };


  /* ===================================================
     SAVE
  =================================================== */

  const handleSave = async (
    values: CustomerTypeFormValues,
  ) => {
    if (readOnly) {
      return;
    }

    try {
      /*
       * COMPANY:
       *   unit_uuid boleh null.
       *
       * TENANT:
       *   unit_uuid selalu null.
       */
      const normalizedUnitUuid =
        mode === "COMPANY"
          ? (
              values.unit_uuid
                ?.trim() ||
              null
            )
          : null;


      const payload = {
        ...values,

        company_id:
          mode === "COMPANY"
            ? companyId
            : null,

        tenant_id:
          mode === "TENANT"
            ? tenantId
            : null,

        unit_uuid:
          normalizedUnitUuid,
      };


      /* ===============================================
         UPDATE
      =============================================== */

      if (
        editingCustomerType
      ) {
        await update(
          editingCustomerType.id,
          {
            ...payload,

            id:
              editingCustomerType.id,
          },
        );
      }


      /* ===============================================
         CREATE
      =============================================== */

      else {
        await create(
          payload,
        );
      }


      /* ===============================================
         REFRESH
      =============================================== */

      await loadData();


      /* ===============================================
         CLOSE
      =============================================== */

      setDrawerOpen(false);

      setEditingCustomerType(
        null,
      );

      setCreateUnitUuid(
        null,
      );
    } catch (error) {
      console.error(
        "Save customer type error:",
        error,
      );
    }
  };


  /* ===================================================
     DELETE
  =================================================== */

  const handleDelete = (
    customerType: CustomerType,
  ) => {
    if (readOnly) {
      return;
    }

    clearError();

    setDeleteTarget(
      customerType,
    );
  };


  /* ===================================================
     CONFIRM DELETE
  =================================================== */

  const handleConfirmDelete =
    async () => {
      if (
        !deleteTarget ||
        readOnly
      ) {
        return;
      }

      try {
        await remove(
          deleteTarget.id,
        );

        setDeleteTarget(
          null,
        );

        await loadData();
      } catch (error) {
        console.error(
          "Delete customer type error:",
          error,
        );
      }
    };


  /* ===================================================
     WAIT OWNER
  =================================================== */

  if (!ownerReady) {
    return null;
  }


  /* ===================================================
     PAGE TEXT
  =================================================== */

  const pageSubtitle =
    subtitle ??
    (
      mode === "TENANT"
        ? "Kelola kategori dan ketentuan komersial customer untuk tenant."
        : unitUuid
          ? "Customer Type yang dapat digunakan pada unit usaha ini."
          : "Kelola kategori dan ketentuan komersial customer berdasarkan perusahaan dan unit usaha."
    );


  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div
      className="
        space-y-6
        px-2
        pb-24
        text-[var(--fg)]
      "
    >

      {/* =================================================
          PAGE HEADER
      ================================================= */}

      <PageHeader
        title="Customer Type"
        subtitle={
          pageSubtitle
        }
        icon={Users}
        className="mt-3"
        actions={
          <ActionButton
            variant="secondary"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />


      {/* =================================================
          SUMMARY
      ================================================= */}

      <div
        className="
          grid
          grid-cols-1
          gap-3
          sm:grid-cols-3
        "
      >

        <SummaryCard
          icon={Layers3}
          title="Total Type"
          value={data.length}
          tone="neutral"
        />

        <SummaryCard
          icon={CheckCircle2}
          title="Aktif"
          value={activeCount}
          tone="success"
        />

        <SummaryCard
          icon={XCircle}
          title="Tidak Aktif"
          value={inactiveCount}
          tone="danger"
        />

      </div>


      {/* =================================================
          READ ONLY NOTICE
      ================================================= */}

      {readOnly && (
        <GlassCard
          className="
            border
            border-[var(--primary)]/20
            bg-[var(--brand-primary-soft)]
            px-4
            py-3
          "
        >
          <p
            className="
              text-xs
              leading-5
              text-[var(--text-soft)]
            "
          >
            Customer Type pada context ini
            dikelola oleh Company. Unit hanya
            dapat menggunakan Customer Type
            yang tersedia.
          </p>
        </GlassCard>
      )}


      {/* =================================================
          ERROR
      ================================================= */}

      {error && (
        <GlassCard
          className="
            border
            border-[var(--danger)]/20
            bg-[var(--danger)]/5
            px-4
            py-3
          "
        >
          <div
            className="
              flex
              items-center
              justify-between
              gap-3
            "
          >

            <p
              className="
                text-xs
                leading-5
                text-[var(--danger)]
              "
            >
              {error}
            </p>

            <button
              type="button"
              onClick={
                clearError
              }
              className="
                shrink-0
                text-[var(--danger)]
              "
              aria-label="Tutup pesan error"
            >
              ×
            </button>

          </div>
        </GlassCard>
      )}


      {/* =================================================
          CUSTOMER TYPE LIST
      ================================================= */}

      {loading ? (
        <GlassCard
          className="
            flex
            min-h-[260px]
            items-center
            justify-center
          "
        >
          <div
            className="
              text-sm
              text-[var(--text-soft)]
            "
          >
            Memuat data customer type...
          </div>
        </GlassCard>
      ) : (
        <CustomerTypeList
          data={data}
          units={units}
          mode={mode}
          tenantName={
            mode === "TENANT"
              ? tenantName
              : null
          }
          readOnly={readOnly}
          onCreate={
            handleCreate
          }
          onEdit={
            handleEdit
          }
          onDelete={
            handleDelete
          }
        />
      )}


      {/* =================================================
          FORM DRAWER
      ================================================= */}

      {!readOnly && (
        <CustomerTypeFormDrawer
          open={
            drawerOpen
          }
          onClose={
            handleCloseDrawer
          }
          initialValue={
            editingCustomerType
          }
          units={units}
          mode={mode}
          unitUuid={
            createUnitUuid
          }
          submitting={
            saving
          }
          onSubmit={
            handleSave
          }
        />
      )}


      {/* =================================================
          DELETE MODAL
      ================================================= */}

      {!readOnly && (
        <CustomerTypeDeleteModal
          open={
            Boolean(
              deleteTarget,
            )
          }
          onClose={() =>
            setDeleteTarget(
              null,
            )
          }
          onConfirm={
            handleConfirmDelete
          }
          customerType={
            deleteTarget
          }
          deleting={
            deleting
          }
        />
      )}

    </div>
  );
}
