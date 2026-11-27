//================================================================
// apps\web\shared\base-features\customer-types\hooks\useCustomerTypes.ts
//================================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import customerTypeService from "../services/customerTypeService";

import type {
  CustomerType,
  CustomerTypeListParams,
  CustomerTypeMode,
  CustomerTypeSavePayload,
} from "../types/customerType.types";


/* =====================================================
   OPTIONS
===================================================== */

interface UseCustomerTypesOptions
  extends CustomerTypeListParams {
  /*
   * COMPANY:
   *   Customer Type dimiliki Company.
   *
   * TENANT:
   *   Customer Type dimiliki Tenant.
   */
  mode?: CustomerTypeMode;

  enabled?: boolean;
}


/* =====================================================
   HOOK
===================================================== */

export function useCustomerTypes(
  options: UseCustomerTypesOptions = {},
) {
  const {
    mode = "COMPANY",

    companyId = null,

    tenantId = null,

    /*
     * COMPANY:
     *   null = seluruh Customer Type company.
     *   uuid = Customer Type untuk unit tertentu.
     *
     * TENANT:
     *   selalu null.
     */
    unitUuid = null,

    enabled = true,
  } = options;


  /* ===================================================
     STATE
  =================================================== */

  const [data, setData] =
    useState<CustomerType[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);


  /* ===================================================
     OWNER VALIDATION
  =================================================== */

  const validateOwner =
    useCallback(() => {
      if (mode === "COMPANY") {
        if (!companyId) {
          throw new Error(
            "Company belum tersedia.",
          );
        }

        return;
      }

      if (mode === "TENANT") {
        if (!tenantId) {
          throw new Error(
            "Tenant belum tersedia.",
          );
        }

        return;
      }

      throw new Error(
        "Mode Customer Type tidak valid.",
      );
    }, [
      companyId,
      mode,
      tenantId,
    ]);


  /* ===================================================
     LOAD DATA
  =================================================== */

  const loadData =
    useCallback(async () => {
      if (!enabled) {
        setData([]);

        setLoading(false);

        return;
      }

      /*
       * Jangan request sebelum owner
       * tersedia.
       */
      if (
        mode === "COMPANY" &&
        !companyId
      ) {
        setData([]);

        setLoading(false);

        return;
      }

      if (
        mode === "TENANT" &&
        !tenantId
      ) {
        setData([]);

        setLoading(false);

        return;
      }

      /*
       * Tenant tidak memiliki unit.
       */
      if (
        mode === "TENANT" &&
        unitUuid
      ) {
        setData([]);

        setLoading(false);

        setError(
          "Tenant tidak memiliki unit.",
        );

        return;
      }

      setLoading(true);

      setError(null);

      try {
        const customerTypes =
          await customerTypeService.getCustomerTypes({
            companyId:
              mode === "COMPANY"
                ? companyId
                : null,

            tenantId:
              mode === "TENANT"
                ? tenantId
                : null,

            unitUuid:
              mode === "COMPANY"
                ? unitUuid || null
                : null,
          });

        setData(
          Array.isArray(
            customerTypes,
          )
            ? customerTypes
            : [],
        );
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Gagal memuat data customer type.";

        console.error(
          "Load customer type data error:",
          error,
        );

        setError(message);

        setData([]);
      } finally {
        setLoading(false);
      }
    }, [
      companyId,
      enabled,
      mode,
      tenantId,
      unitUuid,
    ]);


  /* ===================================================
     INITIAL / FILTER LOAD
  =================================================== */

  useEffect(() => {
    void loadData();
  }, [
    loadData,
  ]);


  /* ===================================================
     CREATE
  =================================================== */

  const create =
    useCallback(
      async (
        payload: CustomerTypeSavePayload,
      ) => {
        setSaving(true);

        setError(null);

        try {
          validateOwner();

          if (!payload.name?.trim()) {
            throw new Error(
              "Nama customer type wajib diisi.",
            );
          }

          /*
           * Tenant tidak boleh menggunakan
           * unit_uuid.
           */
          if (
            mode === "TENANT" &&
            payload.unit_uuid
          ) {
            throw new Error(
              "Tenant tidak memiliki unit.",
            );
          }

          /*
           * Company boleh membuat:
           *
           * 1. Customer Type global
           * 2. Customer Type khusus unit
           */
          const normalizedUnitUuid =
            mode === "COMPANY"
              ? payload.unit_uuid
                  ?.trim() ||
                null
              : null;

          const customerType =
            await customerTypeService.createCustomerType({
              ...payload,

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

              name:
                payload.name.trim(),

              code:
                payload.code
                  ?.trim()
                  .toUpperCase() ||
                "",

              description:
                payload.description
                  ?.trim() ||
                "",

              default_discount:
                Math.max(
                  0,
                  Number(
                    payload.default_discount,
                  ) || 0,
                ),

              credit_limit:
                Math.max(
                  0,
                  Number(
                    payload.credit_limit,
                  ) || 0,
                ),

              payment_term:
                Math.max(
                  0,
                  Number(
                    payload.payment_term,
                  ) || 0,
                ),

              is_active:
                payload.is_active !==
                false,
            });

          await loadData();

          return customerType;
        } catch (error) {
          const message =
            error instanceof Error
              ? error.message
              : "Gagal menyimpan customer type.";

          console.error(
            "Create customer type error:",
            error,
          );

          setError(message);

          throw error;
        } finally {
          setSaving(false);
        }
      },
      [
        companyId,
        loadData,
        mode,
        tenantId,
        validateOwner,
      ],
    );


  /* ===================================================
     UPDATE
  =================================================== */

  const update =
    useCallback(
      async (
        id: string,

        payload: CustomerTypeSavePayload,
      ) => {
        setSaving(true);

        setError(null);

        try {
          validateOwner();

          if (!id?.trim()) {
            throw new Error(
              "ID customer type tidak valid.",
            );
          }

          if (!payload.name?.trim()) {
            throw new Error(
              "Nama customer type wajib diisi.",
            );
          }

          /*
           * Tenant tidak boleh mempunyai
           * unit_uuid.
           */
          if (
            mode === "TENANT" &&
            payload.unit_uuid
          ) {
            throw new Error(
              "Tenant tidak memiliki unit.",
            );
          }

          /*
           * Ownership selalu mengikuti
           * context.
           *
           * Ownership tidak dipindahkan
           * melalui form.
           */
          const normalizedUnitUuid =
            mode === "COMPANY"
              ? payload.unit_uuid
                  ?.trim() ||
                null
              : null;

          const customerType =
            await customerTypeService.updateCustomerType(
              id,
              {
                ...payload,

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

                name:
                  payload.name.trim(),

                code:
                  payload.code
                    ?.trim()
                    .toUpperCase() ||
                  "",

                description:
                  payload.description
                    ?.trim() ||
                  "",

                default_discount:
                  Math.max(
                    0,
                    Number(
                      payload.default_discount,
                    ) || 0,
                  ),

                credit_limit:
                  Math.max(
                    0,
                    Number(
                      payload.credit_limit,
                    ) || 0,
                  ),

                payment_term:
                  Math.max(
                    0,
                    Number(
                      payload.payment_term,
                    ) || 0,
                  ),

                is_active:
                  payload.is_active !==
                  false,
              },
            );

          await loadData();

          return customerType;
        } catch (error) {
          const message =
            error instanceof Error
              ? error.message
              : "Gagal memperbarui customer type.";

          console.error(
            "Update customer type error:",
            error,
          );

          setError(message);

          throw error;
        } finally {
          setSaving(false);
        }
      },
      [
        companyId,
        loadData,
        mode,
        tenantId,
        validateOwner,
      ],
    );


  /* ===================================================
     DELETE
  =================================================== */

  const remove =
    useCallback(
      async (
        id: string,
      ) => {
        setDeleting(true);

        setError(null);

        try {
          validateOwner();

          if (!id?.trim()) {
            throw new Error(
              "ID customer type tidak valid.",
            );
          }

          await customerTypeService.deleteCustomerType(
            id,
            {
              companyId:
                mode === "COMPANY"
                  ? companyId
                  : null,

              tenantId:
                mode === "TENANT"
                  ? tenantId
                  : null,
            },
          );

          await loadData();
        } catch (error) {
          const message =
            error instanceof Error
              ? error.message
              : "Gagal menghapus customer type.";

          console.error(
            "Delete customer type error:",
            error,
          );

          setError(message);

          throw error;
        } finally {
          setDeleting(false);
        }
      },
      [
        companyId,
        loadData,
        mode,
        tenantId,
        validateOwner,
      ],
    );


  /* ===================================================
     CLEAR ERROR
  =================================================== */

  const clearError =
    useCallback(() => {
      setError(null);
    }, []);


  /* ===================================================
     RETURN
  =================================================== */

  return {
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
  };
}


export default useCustomerTypes;