//=========================================================
// apps\web\shared\unit-features\customers\components\CustomersPage.tsx
//=========================================================

"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Building2,
  CheckCircle2,
  Users,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";

import { useDashboard } from "@/app/dashboard/_core";

import {
  CustomerDetailDrawer,
  CustomerFormDrawer,
  CustomerList,
  useCustomers,
} from "@/shared/unit-features/customers";

import type {
  Customer,
  CustomerFormValues,
  CustomerMode,
} from "@/shared/unit-features/customers";

import {
  useCustomerTypes,
} from "@/shared/base-features/customer-types";

/* =====================================================
   PROPS
===================================================== */

interface CustomersPageProps {
  mode: CustomerMode;
  companyId?: string | null;
  tenantId?: string | null;
  unitUuid?: string | null;
}

/* =====================================================
   COMPONENT
===================================================== */

export function CustomersPage({
  mode,
  companyId: companyIdProp = null,
  tenantId: tenantIdProp = null,
  unitUuid: unitUuidProp = null,
}: CustomersPageProps) {
  const {
    units,
    activeUnit,
    tenant,
  } = useDashboard();

  /* ===================================================
     COMPANY CONTEXT
  =================================================== */

  const [
    companyId,
    setCompanyId,
  ] = useState<string | null>(companyIdProp);

  /* ===================================================
     TENANT CONTEXT
  =================================================== */

  const tenantId =
    tenantIdProp?.trim() || null;

  const tenantName =
    tenant?.name?.trim() || "Customer Tenant";

  /* ===================================================
     UNIT CONTEXT
  =================================================== */

  const routeUnitUuid =
    unitUuidProp?.trim() || null;

  const [
    selectedUnitUuid,
    setSelectedUnitUuid,
  ] = useState<string | null>(routeUnitUuid);

  /*
   * Untuk UNIT:
   * unitUuid berasal dari route/props.
   *
   * Untuk COMPANY:
   * unitUuid bisa berasal dari pilihan unit saat create/edit.
   */
  const currentUnitUuid =
    mode === "UNIT"
      ? routeUnitUuid
      : selectedUnitUuid;

  /* ===================================================
     LOAD COMPANY PROFILE
  =================================================== */

  useEffect(() => {
    if (mode === "TENANT" || companyIdProp) {
      return;
    }

    let cancelled = false;

    const API =
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:4000/api";

    const loadProfile = async () => {
      try {
        const response = await fetch(
          `${API}/auth/user/me`,
          {
            credentials: "include",
          },
        );

        if (!response.ok) {
          return;
        }

        const profile = await response.json();

        const id =
          profile?.user?.company?.id ??
          profile?.user?.company_id ??
          null;

        if (!cancelled) {
          setCompanyId(id);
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
  }, [mode, companyIdProp]);

  /* ===================================================
     SYNC COMPANY PROP
  =================================================== */

  useEffect(() => {
    if (companyIdProp) {
      setCompanyId(companyIdProp);
    }
  }, [companyIdProp]);

  /* ===================================================
     SYNC UNIT PROP
  =================================================== */

  useEffect(() => {
    if (mode === "UNIT") {
      setSelectedUnitUuid(routeUnitUuid);
    }
  }, [mode, routeUnitUuid]);

  /* ===================================================
     DISPLAY UNITS
  =================================================== */

  const displayUnits = useMemo(() => {
    // Tenant tidak memiliki unit_uuid.
    if (mode === "TENANT") {
      return [];
    }

    // UNIT hanya menampilkan unit context tersebut.
    if (mode === "UNIT" && routeUnitUuid) {
      return units.filter(
        (unit) => unit.id === routeUnitUuid,
      );
    }

    // COMPANY: tampilkan unit yang dipilih, atau seluruh unit.
    if (currentUnitUuid) {
      return units.filter(
        (unit) => unit.id === currentUnitUuid,
      );
    }

    return units;
  }, [
    mode,
    routeUnitUuid,
    currentUnitUuid,
    units,
  ]);

  /* ===================================================
     CURRENT UNIT
  =================================================== */

  const currentUnit = useMemo(() => {
    if (!currentUnitUuid) {
      return null;
    }

    return (
      units.find(
        (unit) => unit.id === currentUnitUuid,
      ) ?? null
    );
  }, [units, currentUnitUuid]);

  /* ===================================================
     UI STATE
  =================================================== */

  const [
    drawerOpen,
    setDrawerOpen,
  ] = useState(false);

  const [
    editingCustomer,
    setEditingCustomer,
  ] = useState<Customer | null>(null);

  const [
    detailCustomer,
    setDetailCustomer,
  ] = useState<Customer | null>(null);

  const [
    openUnitId,
    setOpenUnitId,
  ] = useState<string | null>(null);

  const [
    deleteTarget,
    setDeleteTarget,
  ] = useState<Customer | null>(null);

  const [
    deleting,
    setDeleting,
  ] = useState(false);

  const [
    saving,
    setSaving,
  ] = useState(false);

  /* ===================================================
     CUSTOMER TYPES
  =================================================== */

  const {
    data: customerTypes,
  } = useCustomerTypes({
    mode: mode === "TENANT" ? "TENANT" : "COMPANY",

    companyId:
      mode === "TENANT"
        ? null
        : companyId,

    tenantId:
      mode === "TENANT"
        ? tenantId
        : null,

    unitUuid:
      mode === "TENANT"
        ? null
        : currentUnitUuid,

    enabled:
      mode === "TENANT"
        ? Boolean(tenantId)
        : Boolean(companyId) &&
          Boolean(currentUnitUuid),
  });

  /* ===================================================
     CUSTOMERS
  =================================================== */

  const {
    data,
    loading,
    loadData,
    create,
    update,
    remove,
  } = useCustomers({
    mode,

    tenantId:
      mode === "TENANT"
        ? tenantId
        : null,

    companyId:
      mode === "TENANT"
        ? null
        : companyId,

    unitUuid:
      mode === "UNIT"
        ? routeUnitUuid
        : null,

    enabled:
      mode === "TENANT"
        ? Boolean(tenantId)
        : Boolean(companyId),
  });

  /* ===================================================
     VISIBLE CUSTOMERS
  =================================================== */

  const visibleCustomers = useMemo(() => {
    // Tenant: semua customer dalam tenant.
    if (mode === "TENANT") {
      return data;
    }

    // UNIT: filter data untuk unit context.
    if (mode === "UNIT" && routeUnitUuid) {
      return data.filter(
        (customer) =>
          customer.unit_uuid === routeUnitUuid,
      );
    }

    // COMPANY: filter ke unit yang sedang dipilih.
    if (mode === "COMPANY" && currentUnitUuid) {
      return data.filter(
        (customer) =>
          customer.unit_uuid === currentUnitUuid,
      );
    }

    return data;
  }, [
    data,
    mode,
    routeUnitUuid,
    currentUnitUuid,
  ]);

  /* ===================================================
     GROUP CUSTOMER BY UNIT
  =================================================== */

  const customersByUnit = useMemo(
    () =>
      displayUnits.reduce(
        (result, unit) => {
          result[unit.id] = data.filter(
            (customer) =>
              customer.unit_uuid === unit.id,
          );

          return result;
        },
        {} as Record<string, Customer[]>,
      ),
    [data, displayUnits],
  );

  /* ===================================================
     SUMMARY
  =================================================== */

  const activeCount = useMemo(
    () =>
      visibleCustomers.filter(
        (customer) => customer.is_active !== false,
      ).length,
    [visibleCustomers],
  );

  const inactiveCount =
    visibleCustomers.length - activeCount;

  /* ===================================================
     CREATE
  =================================================== */

  const handleCreate = (unitUuid = "") => {
    if (mode === "TENANT") {
      setSelectedUnitUuid(null);
    } else {
      setSelectedUnitUuid(
        unitUuid ||
          routeUnitUuid ||
          activeUnit?.id ||
          null,
      );
    }

    setEditingCustomer(null);
    setDrawerOpen(true);
  };

  /* ===================================================
     EDIT
  =================================================== */

  const handleEdit = (customer: Customer) => {
    if (mode === "TENANT") {
      setSelectedUnitUuid(null);
    } else {
      setSelectedUnitUuid(
        customer.unit_uuid ??
          routeUnitUuid ??
          activeUnit?.id ??
          null,
      );
    }

    setEditingCustomer(customer);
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
    setEditingCustomer(null);

    if (mode !== "UNIT") {
      setSelectedUnitUuid(null);
    }
  };

  /* ===================================================
     SAVE CUSTOMER
  =================================================== */

  const handleSave = async (
    values: CustomerFormValues,
    documents: File[],
  ) => {
    setSaving(true);

    try {
      const isEdit = Boolean(editingCustomer);

      const ownershipUnitUuid =
        mode === "TENANT"
          ? null
          : editingCustomer?.unit_uuid ??
            selectedUnitUuid ??
            routeUnitUuid ??
            activeUnit?.id ??
            null;

      /*
       * Ownership menjadi context untuk hook.
       * Hook menormalisasi payload final sesuai mode.
       */
      const payload = {
        ...values,

        ...(isEdit
          ? { id: editingCustomer!.id }
          : {}),

        tenant_id:
          mode === "TENANT"
            ? tenantId
            : null,

        company_id:
          mode === "TENANT"
            ? null
            : companyId,

        unit_uuid: ownershipUnitUuid,
      };

      let result: Customer;

      if (isEdit) {
        result = await update(
          editingCustomer!.id,
          payload,
        );
      } else {
        result = await create(payload);
      }

      /* =================================================
         UPLOAD DOCUMENT
      ================================================= */

      const customerId =
        editingCustomer?.id ?? result.id;

      if (customerId && documents.length > 0) {
        const API =
          process.env.NEXT_PUBLIC_API_URL ||
          "http://localhost:4000/api";

        const formData = new FormData();

        documents.forEach((file) => {
          formData.append("files", file);
        });

        const uploadResponse = await fetch(
          `${API}/upload/customer-documents/${customerId}/replace`,
          {
            method: "POST",
            credentials: "include",
            body: formData,
          },
        );

        if (!uploadResponse.ok) {
          throw new Error(
            "Gagal upload dokumen customer.",
          );
        }

        const uploadResult =
          await uploadResponse.json();

        const documentUrls = Array.isArray(
          uploadResult?.urls,
        )
          ? uploadResult.urls
          : [];

        if (documentUrls.length > 0) {
          await update(customerId, {
            ...values,
            id: customerId,

            tenant_id:
              mode === "TENANT"
                ? tenantId
                : null,

            company_id:
              mode === "TENANT"
                ? null
                : companyId,

            unit_uuid: ownershipUnitUuid,
            document_urls: documentUrls,
          });
        }
      }

      await loadData();

      setDrawerOpen(false);
      setEditingCustomer(null);

      if (mode !== "UNIT") {
        setSelectedUnitUuid(null);
      }
    } catch (error) {
      console.error("Save customer error:", error);
    } finally {
      setSaving(false);
    }
  };

  /* ===================================================
     DELETE
  =================================================== */

  const handleDelete = (customer: Customer) => {
    setDeleteTarget(customer);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) {
      return;
    }

    setDeleting(true);

    try {
      await remove(deleteTarget.id);
      setDeleteTarget(null);
      await loadData();
    } catch (error) {
      console.error("Delete customer error:", error);
    } finally {
      setDeleting(false);
    }
  };

  /* ===================================================
     WAIT CONTEXT
  =================================================== */

  if (mode === "TENANT" && !tenantId) {
    return null;
  }

  if (mode !== "TENANT" && !companyId) {
    return null;
  }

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
          HEADER
      ================================================= */}

      <PageHeader className="mt-6" />

      {/* =================================================
          SUMMARY
      ================================================= */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard
          icon={<Users size={22} />}
          title="Total Customer"
          value={String(visibleCustomers.length)}
          description="Seluruh customer"
          tone="info"
          variant="glass"
        />

        <SummaryCard
          icon={<CheckCircle2 size={22} />}
          title="Aktif"
          value={String(activeCount)}
          description="Customer aktif"
          tone="success"
          variant="glass"
        />

        <SummaryCard
          icon={<Building2 size={22} />}
          title="Tidak Aktif"
          value={String(inactiveCount)}
          description="Customer tidak aktif"
          tone="warning"
          variant="glass"
        />
      </div>

      {/* =================================================
          CUSTOMER LIST
      ================================================= */}

      {loading ? (
        <GlassCard
          className="
            flex
            min-h-[220px]
            items-center
            justify-center
          "
        >
          Memuat data customer...
        </GlassCard>
      ) : mode === "TENANT" ? (
        <CustomerList
          mode="TENANT"
          data={data}
          open={true}
          tenantName={tenantName}
          onToggle={() => {}}
          onCreate={() => handleCreate("")}
          onDetail={setDetailCustomer}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      ) : (
        <div className="space-y-4">
          {displayUnits.map((unit) => (
            <CustomerList
              key={unit.id}
              mode={mode}
              data={customersByUnit[unit.id] || []}
              unitName={unit.nama_unit || "Unit Usaha"}
              open={
                mode === "UNIT" || Boolean(currentUnitUuid)
                  ? true
                  : openUnitId === unit.id
              }
              onToggle={() => {
                if (mode === "UNIT" || currentUnitUuid) {
                  return;
                }

                setOpenUnitId((current) =>
                  current === unit.id ? null : unit.id,
                );
              }}
              onCreate={() => handleCreate(unit.id)}
              onDetail={setDetailCustomer}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* =================================================
          FORM DRAWER
      ================================================= */}

      <CustomerFormDrawer
        open={drawerOpen}
        onClose={handleCloseDrawer}
        initialValue={editingCustomer}
        submitting={saving}
        onSubmit={handleSave}
        customerTypes={customerTypes}
        mode={mode}
        unitUuid={
          mode === "TENANT"
            ? null
            : editingCustomer?.unit_uuid ??
              selectedUnitUuid ??
              routeUnitUuid ??
              activeUnit?.id ??
              null
        }
        unitName={
          mode === "TENANT"
            ? null
            : currentUnit?.nama_unit ?? null
        }
      />

      {/* =================================================
          DETAIL DRAWER
      ================================================= */}

      <CustomerDetailDrawer
        open={Boolean(detailCustomer)}
        onClose={() => setDetailCustomer(null)}
        customer={detailCustomer}
      />

      {/* =================================================
          DELETE MODAL
      ================================================= */}

      <BaseModal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) {
            setDeleteTarget(null);
          }
        }}
        title="Konfirmasi Hapus Customer"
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
            "
          >
            Customer{" "}
            <strong>
              {deleteTarget?.name || "-"}
            </strong>{" "}
            akan dihapus.
          </div>

          <div
            className="
              flex
              justify-end
              gap-2
              border-t
              pt-4
            "
          >
            <ActionButton
              variant="outline"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="danger"
              disabled={deleting}
              onClick={handleConfirmDelete}
            >
              {deleting ? "Menghapus..." : "Hapus"}
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}

export default CustomersPage;