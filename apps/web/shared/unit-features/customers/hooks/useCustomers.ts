/* =====================================================
   apps\web\shared\unit-features\customers\hooks\useCustomers.ts
===================================================== */

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import customerService from "../services/customerService";

import type {
  Customer,
  CustomerListParams,
  CustomerMode,
  CustomerSavePayload,
} from "../types/customer.types";


/* =====================================================
   OPTIONS
===================================================== */

interface UseCustomersOptions
  extends CustomerListParams {
  mode: CustomerMode;
  tenantId?: string | null;
  companyId?: string | null;
  unitUuid?: string | null;
  enabled?: boolean;
}


/* =====================================================
   HOOK
===================================================== */

export function useCustomers(
  options: UseCustomersOptions,
) {
  const {
    mode,
    tenantId = null,
    companyId = null,
    unitUuid = null,
    search,
    isActive,
    enabled = true,
  } = options;


  /* ===================================================
     STATE
  =================================================== */

  const [data, setData] =
    useState<Customer[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);


  /* ===================================================
     VALIDATE CONTEXT
  =================================================== */

  const hasValidContext =
    mode === "TENANT"
      ? Boolean(tenantId)
      : mode === "UNIT"
        ? Boolean(companyId && unitUuid)
        : Boolean(companyId);


  /* ===================================================
     LOAD DATA
  =================================================== */

  const loadData =
    useCallback(async () => {

      if (
        !enabled ||
        !hasValidContext
      ) {
        setData([]);
        setLoading(false);
        return;
      }


      setLoading(true);
      setError(null);


      try {
        const customers =
          await customerService.getCustomers({

            /*
             * TENANT
             */
            tenantId:
              mode === "TENANT"
                ? tenantId
                : null,


            /*
             * COMPANY / UNIT
             */
            companyId:
              mode === "TENANT"
                ? null
                : companyId,


            /*
             * COMPANY:
             *   null = semua unit milik company
             *
             * UNIT:
             *   wajib unit sendiri
             */
            unitUuid:
              mode === "UNIT"
                ? unitUuid
                : null,


            search,
            isActive,
          });


        setData(
          Array.isArray(customers)
            ? customers
            : [],
        );

      } catch (error) {

        const message =
          error instanceof Error
            ? error.message
            : "Gagal memuat data customer.";


        console.error(
          "Load customer data error:",
          error,
        );


        setError(message);
        setData([]);

      } finally {
        setLoading(false);
      }

    }, [
      mode,
      tenantId,
      companyId,
      unitUuid,
      search,
      isActive,
      enabled,
      hasValidContext,
    ]);


  /* ===================================================
     INITIAL / CONTEXT LOAD
  =================================================== */

  useEffect(() => {
    void loadData();
  }, [
    loadData,
  ]);


  /* ===================================================
     BUILD OWNERSHIP
  =================================================== */

  const buildOwnership =
    useCallback(
      (
        payload: CustomerSavePayload,
      ): CustomerSavePayload => {

        /*
         * TENANT
         */
        if (mode === "TENANT") {

          if (!tenantId) {
            throw new Error(
              "Tenant ID belum tersedia.",
            );
          }


          return {
            ...payload,

            tenant_id:
              tenantId,

            company_id:
              null,

            unit_uuid:
              null,
          };
        }


        /*
         * COMPANY / UNIT
         *
         * Customer selalu harus
         * dimiliki oleh unit.
         */
        if (!companyId) {
          throw new Error(
            "Company ID belum tersedia.",
          );
        }


        const resolvedUnitUuid =
          unitUuid?.trim() ||
          payload.unit_uuid?.trim() ||
          null;


        if (!resolvedUnitUuid) {
          throw new Error(
            "Unit wajib dipilih untuk customer.",
          );
        }


        return {
          ...payload,

          tenant_id:
            null,

          company_id:
            companyId,

          unit_uuid:
            resolvedUnitUuid,
        };
      },
      [
        mode,
        tenantId,
        companyId,
        unitUuid,
      ],
    );


  /* ===================================================
     CREATE
  =================================================== */

  const create =
    useCallback(
      async (
        payload: CustomerSavePayload,
      ) => {

        setSaving(true);
        setError(null);


        try {

          if (!payload.name?.trim()) {
            throw new Error(
              "Nama customer wajib diisi.",
            );
          }


          if (!payload.phone?.trim()) {
            throw new Error(
              "Nomor HP wajib diisi.",
            );
          }


          if (
            !payload.customer_type_id?.trim()
          ) {
            throw new Error(
              "Customer Type wajib dipilih.",
            );
          }


          const ownership =
            buildOwnership(payload);


          const customer =
            await customerService.createCustomer({
              ...payload,
              ...ownership,

              name:
                payload.name.trim(),

              phone:
                payload.phone.trim(),
            });


          await loadData();

          return customer;

        } catch (error) {

          const message =
            error instanceof Error
              ? error.message
              : "Gagal menyimpan customer.";


          console.error(
            "Create customer error:",
            error,
          );


          setError(message);

          throw error;

        } finally {
          setSaving(false);
        }

      },
      [
        buildOwnership,
        loadData,
      ],
    );


  /* ===================================================
     UPDATE
  =================================================== */

  const update =
    useCallback(
      async (
        id: string,
        payload: CustomerSavePayload,
      ) => {

        setSaving(true);
        setError(null);


        try {

          if (!id?.trim()) {
            throw new Error(
              "Customer ID tidak valid.",
            );
          }


          if (!payload.name?.trim()) {
            throw new Error(
              "Nama customer wajib diisi.",
            );
          }


          if (!payload.phone?.trim()) {
            throw new Error(
              "Nomor HP wajib diisi.",
            );
          }


          if (
            !payload.customer_type_id?.trim()
          ) {
            throw new Error(
              "Customer Type wajib dipilih.",
            );
          }


          /*
           * Ownership selalu dibangun
           * berdasarkan context halaman.
           */
          const ownership =
            buildOwnership(payload);


          const customer =
            await customerService.updateCustomer(
              id,
              {
                ...payload,
                ...ownership,

                name:
                  payload.name.trim(),

                phone:
                  payload.phone.trim(),
              },
            );


          await loadData();

          return customer;

        } catch (error) {

          const message =
            error instanceof Error
              ? error.message
              : "Gagal memperbarui customer.";


          console.error(
            "Update customer error:",
            error,
          );


          setError(message);

          throw error;

        } finally {
          setSaving(false);
        }

      },
      [
        buildOwnership,
        loadData,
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

        setSaving(true);
        setError(null);


        try {

          if (!id?.trim()) {
            throw new Error(
              "Customer ID tidak valid.",
            );
          }


          if (!hasValidContext) {
            throw new Error(
              "Context customer belum tersedia.",
            );
          }


          await customerService.deleteCustomer(
            id,
            {
              tenantId:
                mode === "TENANT"
                  ? tenantId
                  : null,

              companyId:
                mode === "TENANT"
                  ? null
                  : companyId,

              /*
               * COMPANY:
               *   companyId saja.
               *   Backend menentukan customer
               *   berada pada unit milik company.
               *
               * UNIT:
               *   companyId + unitUuid.
               */
              unitUuid:
                mode === "UNIT"
                  ? unitUuid
                  : null,
            },
          );


          await loadData();

        } catch (error) {

          const message =
            error instanceof Error
              ? error.message
              : "Gagal menghapus customer.";


          console.error(
            "Delete customer error:",
            error,
          );


          setError(message);

          throw error;

        } finally {
          setSaving(false);
        }

      },
      [
        mode,
        tenantId,
        companyId,
        unitUuid,
        hasValidContext,
        loadData,
      ],
    );


  /* ===================================================
     GET DETAIL
  =================================================== */

  const getDetail =
    useCallback(
      async (
        id: string,
      ) => {

        if (!id?.trim()) {
          throw new Error(
            "Customer ID tidak valid.",
          );
        }


        if (!hasValidContext) {
          throw new Error(
            "Context customer belum tersedia.",
          );
        }


        return customerService.getCustomer(
          id,
          {
            tenantId:
              mode === "TENANT"
                ? tenantId
                : null,

            companyId:
              mode === "TENANT"
                ? null
                : companyId,

            /*
             * COMPANY:
             *   companyId saja.
             *
             * UNIT:
             *   companyId + unitUuid.
             */
            unitUuid:
              mode === "UNIT"
                ? unitUuid
                : null,
          },
        );
      },
      [
        mode,
        tenantId,
        companyId,
        unitUuid,
        hasValidContext,
      ],
    );


  /* ===================================================
     TOGGLE
  =================================================== */

  const toggle =
    useCallback(
      async (
        id: string,
        isActive: boolean,
      ) => {

        setSaving(true);
        setError(null);


        try {

          if (!id?.trim()) {
            throw new Error(
              "Customer ID tidak valid.",
            );
          }


          if (!hasValidContext) {
            throw new Error(
              "Context customer belum tersedia.",
            );
          }


          const customer =
            await customerService.toggleCustomer(
              id,
              isActive,
              {
                tenantId:
                  mode === "TENANT"
                    ? tenantId
                    : null,

                companyId:
                  mode === "TENANT"
                    ? null
                    : companyId,

                /*
                 * COMPANY:
                 *   companyId saja.
                 *
                 * UNIT:
                 *   companyId + unitUuid.
                 */
                unitUuid:
                  mode === "UNIT"
                    ? unitUuid
                    : null,
              },
            );


          await loadData();

          return customer;

        } catch (error) {

          const message =
            error instanceof Error
              ? error.message
              : "Gagal mengubah status customer.";


          console.error(
            "Toggle customer error:",
            error,
          );


          setError(message);

          throw error;

        } finally {
          setSaving(false);
        }
      },
      [
        mode,
        tenantId,
        companyId,
        unitUuid,
        hasValidContext,
        loadData,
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

    error,

    loadData,

    create,

    update,

    remove,

    getDetail,

    toggle,

    clearError,
  };
}


export default useCustomers;

