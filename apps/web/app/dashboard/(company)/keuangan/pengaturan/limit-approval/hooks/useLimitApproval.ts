//==============================================================================================
// apps\web\app\dashboard\(company)\keuangan\pengaturan\limit-approval\hooks\useLimitApproval.ts 
//==============================================================================================

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type {
  CompanyRoleOption,
  LimitApproval,
  LimitApprovalActionTarget,
  LimitApprovalFormData,
} from "../types/limit-approval.types";

import {
  DEFAULT_LIMIT_APPROVAL_FORM,
} from "../utils/limit-approval.constants";

import {
  getCompanyRoleOptions,
  getLimitApprovals,
  createLimitApproval,
  deleteLimitApproval,
  toggleLimitApproval,
} from "../services/limit-approval.service";

/* =====================================================
   HOOK
===================================================== */

export default function useLimitApproval(
  companyId?: string,
) {
  /* ===================================================
     DATA
  =================================================== */

  const [limits, setLimits] =
    useState<LimitApproval[]>([]);

  const [roles, setRoles] =
    useState<CompanyRoleOption[]>([]);


  /*
   * Wajib true pada initial render.
   *
   * Tujuannya agar EmptyState tidak sempat
   * tampil ketika data sebenarnya masih dimuat.
   */
  const [loading, setLoading] =
    useState(true);

  const [loadError, setLoadError] =
    useState<string | null>(null);

  const [loadingRoles, setLoadingRoles] =
    useState(false);

  const [rolesError, setRolesError] =
    useState<string | null>(null);

  const [saving, setSaving] =
    useState(false);

  /* ===================================================
     FORM
  =================================================== */

  const [form, setForm] =
    useState<LimitApprovalFormData>(
      DEFAULT_LIMIT_APPROVAL_FORM,
    );

  const [openForm, setOpenForm] =
    useState(false);

  /* ===================================================
     ACTION CONFIRMATION
  =================================================== */

  const [
    openActionModal,
    setOpenActionModal,
  ] = useState(false);

  const [
    actionTarget,
    setActionTarget,
  ] = useState<LimitApprovalActionTarget | null>(
    null,
  );

  /* ===================================================
     LOAD LIMIT
  =================================================== */

  const load = useCallback(
    async () => {
      /*
       * Set loading terlebih dahulu sebelum
       * request dimulai.
       */
      setLoading(true);
      setLoadError(null);

      try {
        const data =
          await getLimitApprovals();

        /*
         * Pastikan state selalu array.
         */
        setLimits(
          Array.isArray(data)
            ? data
            : [],
        );
      } catch (error) {
        console.error(
          "LOAD LIMIT APPROVAL FAILED",
          error,
        );

        /*
         * Jika request gagal, jangan biarkan
         * data lama / undefined membuat UI
         * berada pada state yang tidak jelas.
         */
        setLoadError(
          error instanceof Error
            ? error.message
            : "Limit approval gagal dimuat.",
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  /* ===================================================
     LOAD COMPANY ROLES
  =================================================== */

  const loadRoles = useCallback(
    async () => {
      if (!companyId) {
        setRoles([]);
        setRolesError("Company tidak terdeteksi.");
        return;
      }

      try {
        setLoadingRoles(true);
        setRolesError(null);

        const data =
          await getCompanyRoleOptions(
            companyId,
          );

        setRoles(
          Array.isArray(data)
            ? data
            : [],
        );
      } catch (error) {
        console.error(
          "LOAD COMPANY ROLES FAILED",
          error,
        );

        setRoles([]);
        setRolesError(
          error instanceof Error
            ? error.message
            : "Daftar jabatan gagal dimuat.",
        );
      } finally {
        setLoadingRoles(false);
      }
    },
    [companyId],
  );

  /* ===================================================
     INITIAL LOAD
  =================================================== */

  useEffect(() => {
    void load();
    void loadRoles();
  }, [
    load,
    loadRoles,
  ]);

  /* ===================================================
     FORM FIELD
  =================================================== */

  const updateField = useCallback(
    <
      K extends keyof LimitApprovalFormData
    >(
      field: K,
      value: LimitApprovalFormData[K],
    ) => {
      setForm((previous) => ({
        ...previous,
        [field]: value,
      }));
    },
    [],
  );

  /* ===================================================
     RESET FORM
  =================================================== */

  const resetForm = useCallback(
    () => {
      setForm({
        ...DEFAULT_LIMIT_APPROVAL_FORM,
      });
    },
    [],
  );

  /* ===================================================
     OPEN CREATE
  =================================================== */

  const openCreate = useCallback(
    () => {
      resetForm();

      /*
       * Pastikan role company tersedia
       * sebelum form digunakan.
       */
      if (
        roles.length === 0 &&
        companyId
      ) {
        void loadRoles();
      }

      setOpenForm(true);
    },
    [
      resetForm,
      roles.length,
      companyId,
      loadRoles,
    ],
  );

  /* ===================================================
     CLOSE FORM
  =================================================== */

  const closeForm = useCallback(
    () => {
      setOpenForm(false);
      resetForm();
    },
    [resetForm],
  );

  /* ===================================================
     TOGGLE
  =================================================== */

  const toggleLimit = useCallback(
    (
      id: string,
      nextStatus: boolean,
    ) => {
      setActionTarget({
        id,
        action: "toggle",
        nextStatus,
      });

      setOpenActionModal(true);
    },
    [],
  );

  /* ===================================================
     DELETE
  =================================================== */

  const deleteLimit = useCallback(
    (id: string) => {
      setActionTarget({
        id,
        action: "delete",
      });

      setOpenActionModal(true);
    },
    [],
  );

  /* ===================================================
     CLOSE ACTION MODAL
  =================================================== */

  const closeActionModal =
    useCallback(
      () => {
        setOpenActionModal(false);
        setActionTarget(null);
      },
      [],
    );

  /* ===================================================
     CONFIRM ACTION
  =================================================== */

  const confirmAction =
    useCallback(
      async () => {
        if (!actionTarget) {
          return;
        }

        try {
          setSaving(true);

          if (
            actionTarget.action ===
            "delete"
          ) {
            await deleteLimitApproval(
              actionTarget.id,
            );
          } else {
            await toggleLimitApproval(
              actionTarget.id,
              Boolean(
                actionTarget.nextStatus,
              ),
            );
          }

          closeActionModal();

          /*
           * Reload setelah aksi berhasil.
           *
           * load() akan mengubah loading
           * menjadi true sehingga UI tidak
           * menampilkan EmptyState sekilas.
           */
          await load();
        } catch (error) {
          console.error(
            "LIMIT APPROVAL ACTION FAILED",
            error,
          );

          throw error;
        } finally {
          setSaving(false);
        }
      },
      [
        actionTarget,
        closeActionModal,
        load,
      ],
    );

  /* ===================================================
     SUBMIT
  =================================================== */

  const submit = useCallback(
    async () => {
      if (!form.role_id) {
        return;
      }

      if (
        !form.nominal ||
        form.nominal <= 0
      ) {
        return;
      }

      try {
        setSaving(true);

        await createLimitApproval({
          role_id:
            form.role_id,

          nominal:
            form.nominal,

          keterangan:
            form.keterangan,
        });

        closeForm();

        /*
         * Setelah create berhasil,
         * reload daftar limit.
         */
        await load();
      } finally {
        setSaving(false);
      }
    },
    [
      form,
      closeForm,
      load,
    ],
  );

  /* ===================================================
     RETURN
  =================================================== */

  return {
    /* DATA */

    limits,

    roles,


    loading,

    loadError,

    loadingRoles,

    rolesError,

    saving,

    /* FORM */

    form,

    openForm,

    openCreate,

    closeForm,

    updateField,

    submit,

    /* ACTION */

    openActionModal,

    closeActionModal,

    actionTarget,

    confirmAction,

    /* ACTION SHORTCUTS */

    toggleLimit,

    deleteLimit,

    /* DATA ACTIONS */

    load,

    loadRoles,
  };
}

