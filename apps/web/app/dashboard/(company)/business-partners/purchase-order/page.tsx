//======================================================================
// apps/web/app/dashboard/(company)/business-partners/purchase-order/page.tsx
//======================================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Plus,
  ShoppingCart,
} from "lucide-react";

import { useRouter } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";

import PurchaseOrderList from "./components/PurchaseOrderList";

import PurchaseOrderFormDrawer, {
  type PurchaseOrder,
  type PurchaseOrderFormValues,
  type PurchaseOrderSupplier,
  type PurchaseOrderUnit,
} from "./components/PurchaseOrderFormDrawer";

import PurchaseOrderDetailDrawer from "./components/PurchaseOrderDetailDrawer";

/* =====================================================
   CONFIG
===================================================== */

const API = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api"
).replace(/\/$/, "");

const PURCHASE_ORDER_API =
  `${API}/companies/purchase-orders`;

const UNITS_API =
  `${API}/company-units`;

const SUPPLIERS_API =
  `${API}/companies/suppliers`;

/* =====================================================
   HELPERS
===================================================== */

function extractList(
  result: any,
): any[] {
  if (Array.isArray(result)) {
    return result;
  }

  if (Array.isArray(result?.data)) {
    return result.data;
  }

  if (
    Array.isArray(
      result?.data?.data,
    )
  ) {
    return result.data.data;
  }

  return [];
}

function getErrorMessage(
  error: unknown,
  fallback: string,
) {
  if (
    error instanceof Error &&
    error.message
  ) {
    return error.message;
  }

  return fallback;
}

/* =====================================================
   PAGE
===================================================== */

export default function PurchaseOrderPage() {
  const router = useRouter();

  /* ===================================================
     COMPANY
  =================================================== */

  const [
    companyId,
    setCompanyId,
  ] = useState<string | null>(null);

  /* ===================================================
     MASTER DATA
  =================================================== */

  const [
    units,
    setUnits,
  ] = useState<PurchaseOrderUnit[]>([]);

  const [
    suppliers,
    setSuppliers,
  ] = useState<PurchaseOrderSupplier[]>([]);

  const [
    loadingMasterData,
    setLoadingMasterData,
  ] = useState(false);

  /* ===================================================
     PURCHASE ORDER DATA
  =================================================== */

  const [
    data,
    setData,
  ] = useState<PurchaseOrder[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  /* ===================================================
     ACTION STATE
  =================================================== */

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    deleting,
    setDeleting,
  ] = useState(false);

  /* ===================================================
     DRAWER STATE
  =================================================== */

  const [
    drawerOpen,
    setDrawerOpen,
  ] = useState(false);

  const [
    editingPurchaseOrder,
    setEditingPurchaseOrder,
  ] = useState<PurchaseOrder | null>(
    null,
  );

  const [
    detailPurchaseOrder,
    setDetailPurchaseOrder,
  ] = useState<PurchaseOrder | null>(
    null,
  );

  /* ===================================================
     DELETE STATE
  =================================================== */

  const [
    deleteTarget,
    setDeleteTarget,
  ] = useState<PurchaseOrder | null>(
    null,
  );

  /* ===================================================
     ERROR
  =================================================== */

  const [
    error,
    setError,
  ] = useState<string | null>(null);

  /* ===================================================
     LOAD PROFILE
  =================================================== */

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      try {
        const response = await fetch(
          `${API}/auth/user/me`,
          {
            credentials: "include",
          },
        );

        if (!response.ok) {
          throw new Error(
            "Gagal memuat profile perusahaan.",
          );
        }

        const result =
          await response.json();

        const id =
          result?.user?.company?.id ??
          result?.user?.company_id ??
          null;

        if (!cancelled) {
          setCompanyId(
            id
              ? String(id)
              : null,
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            getErrorMessage(
              err,
              "Gagal memuat profile perusahaan.",
            ),
          );
        }
      }
    };

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  /* ===================================================
     LOAD MASTER DATA
  =================================================== */

	const loadMasterData =
		useCallback(async () => {
			if (!companyId) {
				return;
			}

			setLoadingMasterData(true);

			try {
				const [
					unitsResponse,
					suppliersResponse,
				] = await Promise.all([
					fetch(UNITS_API, {
						credentials: "include",
					}),

					fetch(SUPPLIERS_API, {
						credentials: "include",
					}),
				]);

				/* =================================================
					CHECK UNIT
				================================================= */

				if (!unitsResponse.ok) {
					let message =
						`Gagal memuat unit usaha. (${unitsResponse.status})`;

					try {
						const result =
							await unitsResponse.json();

						if (Array.isArray(result?.message)) {
							message =
								result.message.join(", ");
						} else if (result?.message) {
							message =
								String(result.message);
						} else if (result?.error) {
							message =
								String(result.error);
						}
					} catch {
						// gunakan pesan default
					}

					throw new Error(message);
				}

				/* =================================================
					CHECK SUPPLIER
				================================================= */

				if (!suppliersResponse.ok) {
					let message =
						`Gagal memuat supplier. (${suppliersResponse.status})`;

					try {
						const result =
							await suppliersResponse.json();

						if (Array.isArray(result?.message)) {
							message =
								result.message.join(", ");
						} else if (result?.message) {
							message =
								String(result.message);
						} else if (result?.error) {
							message =
								String(result.error);
						}
					} catch {
						// gunakan pesan default
					}

					throw new Error(message);
				}

				/* =================================================
					PARSE RESPONSE
				================================================= */

				const [
					unitsResult,
					suppliersResult,
				] = await Promise.all([
					unitsResponse.json(),
					suppliersResponse.json(),
				]);

				/* =================================================
					EXTRACT LIST
				================================================= */

				const unitList =
					extractList(
						unitsResult,
					);

				const supplierList =
					extractList(
						suppliersResult,
					);

				/* =================================================
					NORMALIZE UNITS
				================================================= */

				const normalizedUnits =
					unitList
						.filter(
							(unit: any) =>
								unit &&
								(
									unit.unit_uuid ||
									unit.uuid ||
									unit.id
								),
						)
						.map(
							(unit: any) => ({
								unit_uuid: String(
									unit.unit_uuid ??
										unit.uuid ??
										unit.id,
								),

								unit_name:
									unit.unit_name ??
									unit.name ??
									"",

								name:
									unit.name ??
									unit.unit_name ??
									"",

								is_active:
									unit.is_active !==
									false,
							}),
						);

				/* =================================================
					NORMALIZE SUPPLIERS
				================================================= */

				const normalizedSuppliers =
					supplierList
						.filter(
							(supplier: any) =>
								supplier &&
								(
									supplier.supplier_uuid ||
									supplier.uuid ||
									supplier.id
								),
						)
						.map(
							(supplier: any) => ({
								supplier_uuid: String(
									supplier.supplier_uuid ??
										supplier.uuid ??
										supplier.id,
								),

								name:
									supplier.name ??
									supplier.supplier_name ??
									"",

								legal_name:
									supplier.legal_name ??
									supplier.legalName ??
									null,

								is_active:
									supplier.is_active !==
									false,
							}),
						);

				setUnits(
					normalizedUnits,
				);

				setSuppliers(
					normalizedSuppliers,
				);

				console.log(
					"Purchase Order master data:",
					{
						units: normalizedUnits,
						suppliers:
							normalizedSuppliers,
					},
				);
			} catch (err) {
				console.error(
					"Load master data error:",
					err,
				);

				setError(
					getErrorMessage(
						err,
						"Gagal memuat unit usaha dan supplier.",
					),
				);
			} finally {
				setLoadingMasterData(
					false,
				);
			}
		}, [companyId]);

  useEffect(() => {
    if (companyId) {
      loadMasterData();
    }
  }, [
    companyId,
    loadMasterData,
  ]);

  /* ===================================================
     LOAD PURCHASE ORDERS
  =================================================== */

  const loadData =
    useCallback(async () => {
      if (!companyId) {
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response =
          await fetch(
            PURCHASE_ORDER_API,
            {
              credentials:
                "include",
            },
          );

        if (!response.ok) {
          throw new Error(
            "Gagal memuat Purchase Order.",
          );
        }

        const result =
          await response.json();

        const list =
          extractList(result);

        setData(
          list as PurchaseOrder[],
        );
      } catch (err) {
        console.error(
          "Load purchase order error:",
          err,
        );

        setError(
          getErrorMessage(
            err,
            "Gagal memuat Purchase Order.",
          ),
        );
      } finally {
        setLoading(false);
      }
    }, [companyId]);

  useEffect(() => {
    if (companyId) {
      loadData();
    }
  }, [
    companyId,
    loadData,
  ]);

  /* ===================================================
     SUMMARY
  =================================================== */

  const summary =
    useMemo(() => {
      return {
        total: data.length,

        draft: data.filter(
          (item) =>
            item.status ===
            "draft",
        ).length,

        submitted: data.filter(
          (item) =>
            item.status ===
            "submitted",
        ).length,

        approved: data.filter(
          (item) =>
            item.status ===
            "approved",
        ).length,

        completed: data.filter(
          (item) =>
            item.status ===
            "completed",
        ).length,
      };
    }, [data]);

  /* ===================================================
     CREATE
  =================================================== */

  const handleCreate = () => {
    setError(null);

    setEditingPurchaseOrder(
      null,
    );

    setDrawerOpen(true);
  };

  /* ===================================================
     EDIT
  =================================================== */

  const handleEdit = (
    purchaseOrder: PurchaseOrder,
  ) => {
    setError(null);

    setEditingPurchaseOrder(
      purchaseOrder,
    );

    setDrawerOpen(true);
  };

  /* ===================================================
     DETAIL
  =================================================== */

  const handleDetail = (
    purchaseOrder: PurchaseOrder,
  ) => {
    setDetailPurchaseOrder(
      purchaseOrder,
    );
  };

  /* ===================================================
     CLOSE FORM DRAWER
  =================================================== */

  const handleCloseDrawer = () => {
    if (saving) {
      return;
    }

    setDrawerOpen(false);

    setEditingPurchaseOrder(
      null,
    );
  };

  /* ===================================================
     ADD PRODUCT
  =================================================== */

  const handleAddProduct = (
    unitUuid: string,
  ) => {
    /*
     * PurchaseOrderItemForm sudah menyediakan
     * daftar product berdasarkan unit.
     *
     * Callback ini sengaja disiapkan untuk
     * integrasi ke halaman/modal Product.
     *
     * Untuk sementara arahkan ke halaman Product.
     */

    if (!unitUuid) {
      return;
    }

    router.push(
      "/dashboard/products",
    );
  };

  /* ===================================================
     SAVE
  =================================================== */

  const handleSave = async (
    values: PurchaseOrderFormValues,
  ) => {
    setSaving(true);
    setError(null);

    try {
      const isEdit =
        Boolean(
          editingPurchaseOrder,
        );

      const payload = {
        unit_uuid:
          values.unit_uuid,

        supplier_uuid:
          values.supplier_uuid,

        po_number:
          values.po_number?.trim() ||
          undefined,

        po_date:
          values.po_date ||
          undefined,

        expected_delivery_date:
          values.expected_delivery_date ||
          undefined,

        status:
          values.status ||
          "draft",

        discount: Number(
          values.discount || 0,
        ),

        tax: Number(
          values.tax || 0,
        ),

        shipping_cost: Number(
          values.shipping_cost || 0,
        ),

        notes:
          values.notes?.trim() ||
          undefined,

        items: values.items.map(
          (item) => ({
            product_id:
              item.product_id,

            product_name:
              item.product_name ||
              undefined,

            description:
              item.description?.trim() ||
              item.product_name ||
              "",

            quantity: Number(
              item.quantity || 0,
            ),

            unit:
              item.unit?.trim() ||
              undefined,

            unit_price: Number(
              item.unit_price || 0,
            ),

            discount: Number(
              item.discount || 0,
            ),

            tax: Number(
              item.tax || 0,
            ),

            subtotal: Number(
              item.subtotal || 0,
            ),

            notes:
              item.notes?.trim() ||
              undefined,
          }),
        ),
      };

      const url =
        isEdit &&
        editingPurchaseOrder
          ? `${PURCHASE_ORDER_API}/${editingPurchaseOrder.purchase_order_uuid}`
          : PURCHASE_ORDER_API;

      const method =
        isEdit
          ? "PUT"
          : "POST";

      const response =
        await fetch(url, {
          method,

          credentials:
            "include",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify(
            payload,
          ),
        });

      if (!response.ok) {
        let message =
          "Gagal menyimpan Purchase Order.";

        try {
          const result =
            await response.json();

          if (
            Array.isArray(
              result?.message,
            )
          ) {
            message =
              result.message.join(
                ", ",
              );
          } else if (
            result?.message
          ) {
            message =
              String(
                result.message,
              );
          }
        } catch {
          // Gunakan pesan default.
        }

        throw new Error(
          message,
        );
      }

      await loadData();

      setDrawerOpen(false);

      setEditingPurchaseOrder(
        null,
      );
    } catch (err) {
      console.error(
        "Save purchase order error:",
        err,
      );

      setError(
        getErrorMessage(
          err,
          "Gagal menyimpan Purchase Order.",
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  /* ===================================================
     DELETE
  =================================================== */

  const handleDelete = (
    purchaseOrder: PurchaseOrder,
  ) => {
    setDeleteTarget(
      purchaseOrder,
    );
  };

  /* ===================================================
     CONFIRM DELETE
  =================================================== */

  const handleConfirmDelete =
    async () => {
      if (!deleteTarget) {
        return;
      }

      setDeleting(true);
      setError(null);

      try {
        const response =
          await fetch(
            `${PURCHASE_ORDER_API}/${deleteTarget.purchase_order_uuid}`,
            {
              method:
                "DELETE",

              credentials:
                "include",
            },
          );

        if (!response.ok) {
          let message =
            "Gagal menghapus Purchase Order.";

          try {
            const result =
              await response.json();

            if (
              Array.isArray(
                result?.message,
              )
            ) {
              message =
                result.message.join(
                  ", ",
                );
            } else if (
              result?.message
            ) {
              message =
                String(
                  result.message,
                );
            }
          } catch {
            // Gunakan pesan default.
          }

          throw new Error(
            message,
          );
        }

        setDeleteTarget(null);

        await loadData();
      } catch (err) {
        console.error(
          "Delete purchase order error:",
          err,
        );

        setError(
          getErrorMessage(
            err,
            "Gagal menghapus Purchase Order.",
          ),
        );
      } finally {
        setDeleting(false);
      }
    };

  /* ===================================================
     WAIT PROFILE
  =================================================== */

  if (!companyId) {
    return (
      <div
        className="
          flex
          min-h-[40vh]
          items-center
          justify-center
          text-sm
          text-[var(--text-soft)]
        "
      >
        Memuat data perusahaan...
      </div>
    );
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

      <PageHeader
        title="Purchase Order"
        subtitle="Kelola purchase order pembelian dari supplier untuk setiap unit usaha."
        icon={ShoppingCart}
        className="mt-3"
        actions={
          <div className="flex gap-2">
            <ActionButton
              variant="secondary"
              icon={ArrowLeft}
              onClick={() =>
                router.push(
                  "/dashboard/business-partners",
                )
              }
            >
              Kembali
            </ActionButton>

            <ActionButton
              icon={Plus}
              onClick={
                handleCreate
              }
              disabled={
                loadingMasterData
              }
            >
              Tambah PO
            </ActionButton>
          </div>
        }
      />

      {/* =================================================
          ERROR
      ================================================= */}

      {error && (
        <div
          className="
            rounded-xl
            border
            border-[var(--danger)]/20
            bg-[var(--danger)]/5
            px-4
            py-3
            text-sm
            text-[var(--danger)]
          "
        >
          {error}
        </div>
      )}

      {/* =================================================
          SUMMARY
      ================================================= */}

      <div
        className="
          grid
          grid-cols-2
          gap-3
          sm:grid-cols-3
          lg:grid-cols-5
        "
      >
        {/* TOTAL */}

        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-[var(--brand-primary-soft)]
                text-[var(--primary)]
              "
            >
              <FileText size={18} />
            </div>

            <div>
              <p
                className="
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-soft)]
                "
              >
                Total PO
              </p>

              <p className="mt-0.5 text-lg font-bold">
                {summary.total}
              </p>
            </div>
          </div>
        </GlassCard>

        {/* DRAFT */}

        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-[var(--surface-soft)]
                text-[var(--text-soft)]
              "
            >
              <FileText size={18} />
            </div>

            <div>
              <p
                className="
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-soft)]
                "
              >
                Draft
              </p>

              <p className="mt-0.5 text-lg font-bold">
                {summary.draft}
              </p>
            </div>
          </div>
        </GlassCard>

        {/* SUBMITTED */}

        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-[var(--warning)]/10
                text-[var(--warning)]
              "
            >
              <FileText size={18} />
            </div>

            <div>
              <p
                className="
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-soft)]
                "
              >
                Diajukan
              </p>

              <p className="mt-0.5 text-lg font-bold">
                {summary.submitted}
              </p>
            </div>
          </div>
        </GlassCard>

        {/* APPROVED */}

        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-[var(--success)]/10
                text-[var(--success)]
              "
            >
              <CheckCircle2 size={18} />
            </div>

            <div>
              <p
                className="
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-soft)]
                "
              >
                Disetujui
              </p>

              <p className="mt-0.5 text-lg font-bold">
                {summary.approved}
              </p>
            </div>
          </div>
        </GlassCard>

        {/* COMPLETED */}

        <GlassCard className="p-4">
          <div className="flex items-center gap-3">
            <div
              className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-[var(--info)]/10
                text-[var(--info)]
              "
            >
              <CheckCircle2 size={18} />
            </div>

            <div>
              <p
                className="
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-soft)]
                "
              >
                Selesai
              </p>

              <p className="mt-0.5 text-lg font-bold">
                {summary.completed}
              </p>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* =================================================
          LIST
      ================================================= */}

      <PurchaseOrderList
        data={data}
        loading={loading}
        onDetail={handleDetail}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onCreate={handleCreate}
      />

      {/* =================================================
          FORM DRAWER
      ================================================= */}

      <PurchaseOrderFormDrawer
        open={drawerOpen}
        onClose={handleCloseDrawer}
        initialValue={
          editingPurchaseOrder
        }
        units={units}
        suppliers={suppliers}
        submitting={saving}
        onSubmit={handleSave}
        onAddProduct={
          handleAddProduct
        }
      />

      {/* =================================================
          DETAIL DRAWER
      ================================================= */}

      <PurchaseOrderDetailDrawer
        open={
          Boolean(
            detailPurchaseOrder,
          )
        }
        purchaseOrder={
          detailPurchaseOrder
        }
        onClose={() =>
          setDetailPurchaseOrder(
            null,
          )
        }
      />

      {/* =================================================
          DELETE MODAL
      ================================================= */}

      <BaseModal
        open={
          Boolean(
            deleteTarget,
          )
        }
        onClose={() => {
          if (!deleting) {
            setDeleteTarget(null);
          }
        }}
        title="Konfirmasi Hapus Purchase Order"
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
            Purchase Order{" "}
            <strong className="text-[var(--fg)]">
              {deleteTarget?.po_number ||
                "-"}
            </strong>{" "}
            akan dihapus dan tidak
            dapat dikembalikan.
          </div>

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
              disabled={deleting}
              onClick={() =>
                setDeleteTarget(null)
              }
            >
              Batal
            </ActionButton>

            <ActionButton
              variant="danger"
              disabled={deleting}
              onClick={
                handleConfirmDelete
              }
            >
              {deleting
                ? "Menghapus..."
                : "Hapus"}
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}