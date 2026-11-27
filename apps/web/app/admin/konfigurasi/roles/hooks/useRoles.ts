//=======================================================
// apps\web\app\admin\konfigurasi\roles\hooks\useRoles.ts
//=======================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  createRole,
  deleteRole,
  getRoles,
  getRoleScopes,
  createRoleScope,
  updateRoleScope,
  deleteRoleScope,
  toggleRole,
  toggleRoleScope,
  updateRole,
} from "../services/roles.service";

import type {
  RoleFormData,
  RoleRow,
  RoleScope,
  RoleScopeFormData,
  RolesFilter,
  RolesStatistics,
} from "../types/roles.types";


// ===========================================================
// EMPTY ROLE FORM
// ===========================================================

const emptyRoleForm: RoleFormData = {
  name: "",
  description: "",
  scope_id: "",
  is_active: true,
};


// ===========================================================
// EMPTY SCOPE FORM
// ===========================================================

const emptyScopeForm: RoleScopeFormData = {
  code: "",
  name: "",
  description: "",
  is_active: true,
};


export default function useRoles() {

  // =========================================================
  // DATA
  // =========================================================

  const [loading, setLoading] =
    useState(true);

  const [roles, setRoles] =
    useState<RoleRow[]>([]);

  const [scopes, setScopes] =
    useState<RoleScope[]>([]);


  // =========================================================
  // SELECTED SCOPE
  // =========================================================

  const [
    selectedScopeId,
    setSelectedScopeId,
  ] = useState<string | null>(null);


  // =========================================================
  // FILTER
  // =========================================================

  const [filter, setFilter] =
    useState<RolesFilter>({
      scope_id: "all",
      status: "all",
    });


  // =========================================================
  // ROLE FORM
  // =========================================================

  const [form, setForm] =
    useState<RoleFormData>(
      emptyRoleForm,
    );

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [openForm, setOpenForm] =
    useState(false);


  // =========================================================
  // SCOPE FORM
  // =========================================================

  const [scopeForm, setScopeForm] =
    useState<RoleScopeFormData>(
      emptyScopeForm,
    );

  const [
    editingScopeId,
    setEditingScopeId,
  ] = useState<string | null>(null);

  const [
    openScopeForm,
    setOpenScopeForm,
  ] = useState(false);


  // =========================================================
  // LOAD SCOPES
  // =========================================================

  const loadScopes =
    useCallback(async () => {

      try {

        const data =
          await getRoleScopes();

        setScopes(
          Array.isArray(data)
            ? data
            : [],
        );

      } catch (error) {

        console.error(
          "Gagal memuat role scopes:",
          error,
        );

        setScopes([]);

      }

    }, []);


  // =========================================================
  // LOAD ROLES
  // =========================================================

  const loadRoles =
    useCallback(async () => {

      setLoading(true);

      try {

        const data =
          await getRoles(filter);

        setRoles(
          Array.isArray(data)
            ? data
            : [],
        );

      } catch (error) {

        console.error(
          "Gagal memuat roles:",
          error,
        );

        setRoles([]);

      } finally {

        setLoading(false);

      }

    }, [filter]);


  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {

    void loadScopes();

  }, [loadScopes]);


  useEffect(() => {

    void loadRoles();

  }, [loadRoles]);


  // =========================================================
  // SELECTED SCOPE OBJECT
  // =========================================================

  const selectedScope =
    useMemo(
      () =>
        scopes.find(
          (scope) =>
            scope.id ===
            selectedScopeId,
        ) ?? null,
      [
        scopes,
        selectedScopeId,
      ],
    );


  // =========================================================
  // RELOAD ALL
  // =========================================================

  const reload =
    useCallback(async () => {

      await Promise.all([
        loadScopes(),
        loadRoles(),
      ]);

    }, [
      loadScopes,
      loadRoles,
    ]);


  // =========================================================
  // FILTER
  // =========================================================

  const setScope =
    (value: string) => {

      setFilter((prev) => ({
        ...prev,
        scope_id: value,
      }));

    };


  const setStatus =
    (
      value: RolesFilter["status"],
    ) => {

      setFilter((prev) => ({
        ...prev,
        status: value,
      }));

    };


  // =========================================================
  // ROLE FORM
  // =========================================================

  const updateField = <
    K extends keyof RoleFormData
  >(
    key: K,
    value: RoleFormData[K],
  ) => {

    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));

  };


  // =========================================================
  // RESET ROLE FORM
  // =========================================================

  const resetForm = () => {

    setEditingId(null);

    setSelectedScopeId(null);

    setForm({
      ...emptyRoleForm,
    });

  };


  // =========================================================
  // OPEN CREATE ROLE
  // =========================================================

  const openCreate = (
    scopeId?: string,
  ) => {

    const resolvedScopeId =
      scopeId ??
      (
        filter.scope_id !== "all"
          ? filter.scope_id
          : ""
      );


    setEditingId(null);

    setSelectedScopeId(
      resolvedScopeId || null,
    );


    setForm({
      ...emptyRoleForm,

      scope_id:
        resolvedScopeId,
    });


    setOpenForm(true);

  };


  // =========================================================
  // OPEN EDIT ROLE
  // =========================================================

  const openEdit = (
    role: RoleRow,
  ) => {

    setEditingId(role.id);

    setSelectedScopeId(
      role.scope_id,
    );


    setForm({
      name:
        role.name,

      description:
        role.description ??
        "",

      scope_id:
        role.scope_id,

      is_active:
        role.is_active,
    });


    setOpenForm(true);

  };


  // =========================================================
  // CLOSE ROLE FORM
  // =========================================================

  const closeForm = () => {

    setOpenForm(false);

    resetForm();

  };


  // =========================================================
  // SAVE ROLE
  // =========================================================

  const saveRole =
    async () => {

      try {

        if (
          !form.name.trim()
        ) {
          return;
        }


        if (
          !form.scope_id
        ) {
          return;
        }


        if (editingId) {

          await updateRole(
            editingId,
            form,
          );

        } else {

          await createRole(
            form,
          );

        }


        closeForm();

        await loadRoles();

      } catch (error) {

        console.error(
          "Gagal menyimpan role:",
          error,
        );

      }

    };


  // =========================================================
  // DELETE ROLE
  // =========================================================

  const removeRole =
    async (
      id: string,
    ) => {

      try {

        await deleteRole(id);

        await loadRoles();

      } catch (error) {

        console.error(
          "Gagal menghapus role:",
          error,
        );

      }

    };


  // =========================================================
  // TOGGLE ROLE
  // =========================================================

  const toggleActive =
    async (
      id: string,
      active: boolean,
    ) => {

      try {

        await toggleRole(
          id,
          active,
        );

        await loadRoles();

      } catch (error) {

        console.error(
          "Gagal mengubah status role:",
          error,
        );

      }

    };


  // =========================================================
  // SCOPE FORM
  // =========================================================

  const updateScopeField = <
    K extends keyof RoleScopeFormData
  >(
    key: K,
    value: RoleScopeFormData[K],
  ) => {

    setScopeForm((prev) => ({
      ...prev,
      [key]: value,
    }));

  };


  // =========================================================
  // RESET SCOPE FORM
  // =========================================================

  const resetScopeForm =
    () => {

      setEditingScopeId(null);

      setScopeForm({
        ...emptyScopeForm,
      });

    };


  // =========================================================
  // OPEN CREATE SCOPE
  // =========================================================

  const openCreateScope =
    () => {

      resetScopeForm();

      setOpenScopeForm(true);

    };


  // =========================================================
  // OPEN EDIT SCOPE
  // =========================================================

  const openEditScope =
    (
      scope: RoleScope,
    ) => {

      setEditingScopeId(
        scope.id,
      );


      setScopeForm({

        /*
         * Code tetap dimasukkan ke form
         * agar dapat ditampilkan pada UI.
         *
         * RoleScopeForm akan membuat field
         * ini disabled ketika editing.
         */
        code:
          scope.code,

        name:
          scope.name,

        description:
          scope.description ??
          "",

        is_active:
          scope.is_active,

      });


      setOpenScopeForm(true);

    };


  // =========================================================
  // CLOSE SCOPE FORM
  // =========================================================

  const closeScopeForm =
    () => {

      setOpenScopeForm(false);

      resetScopeForm();

    };


  // =========================================================
  // SAVE SCOPE
  // =========================================================

  const saveScope =
    async () => {

      try {

        /*
         * Code wajib untuk scope baru.
         */

        if (
          !editingScopeId &&
          !scopeForm.code.trim()
        ) {
          return;
        }


        /*
         * Nama scope tetap wajib.
         */

        if (
          !scopeForm.name.trim()
        ) {
          return;
        }


        if (
          editingScopeId
        ) {

          /*
           * Service update tidak mengirim
           * code ke backend.
           */

          await updateRoleScope(
            editingScopeId,
            scopeForm,
          );

        } else {

          /*
           * Create mengirim code.
           */

          await createRoleScope(
            scopeForm,
          );

        }


        closeScopeForm();

        await reload();

      } catch (error) {

        console.error(
          "Gagal menyimpan scope:",
          error,
        );

      }

    };


  // =========================================================
  // DELETE SCOPE
  // =========================================================

  const removeScope =
    async (
      id: string,
    ) => {

      try {

        await deleteRoleScope(
          id,
        );

        await reload();

      } catch (error) {

        console.error(
          "Gagal menghapus scope:",
          error,
        );

      }

    };


  // =========================================================
  // TOGGLE SCOPE
  // =========================================================

  const toggleScopeActive =
    async (
      id: string,
      active: boolean,
    ) => {

      try {

        await toggleRoleScope(
          id,
          active,
        );

        await reload();

      } catch (error) {

        console.error(
          "Gagal mengubah status scope:",
          error,
        );

      }

    };


  // =========================================================
  // STATISTICS
  // =========================================================

  const statistics: RolesStatistics =
    useMemo(
      () => ({

        total:
          roles.length,

        active:
          roles.filter(
            (role) =>
              role.is_active,
          ).length,

        scopes:
          scopes.length,

        active_scopes:
          scopes.filter(
            (scope) =>
              scope.is_active,
          ).length,

      }),
      [
        roles,
        scopes,
      ],
    );


  // =========================================================
  // GROUP ROLES BY SCOPE
  // =========================================================

  const scopeGroups =
    useMemo(
      () =>
        scopes.map(
          (scope) => ({

            scope,

            roles:
              roles.filter(
                (role) =>
                  role.scope_id ===
                  scope.id,
              ),

          }),
        ),
      [
        scopes,
        roles,
      ],
    );


  // =========================================================
  // RETURN
  // =========================================================

  return {

    loading,

    roles,

    scopes,

    scopeGroups,

    selectedScope,

    selectedScopeId,

    filter,

    form,

    openForm,

    editingId,

    scopeForm,

    openScopeForm,

    editingScopeId,

    statistics,

    setScope,

    setStatus,

    updateField,

    updateScopeField,

    openCreate,

    openEdit,

    closeForm,

    saveRole,

    removeRole,

    toggleActive,

    openCreateScope,

    openEditScope,

    closeScopeForm,

    saveScope,

    removeScope,

    toggleScopeActive,

    setOpenForm,

    setOpenScopeForm,

    reload,

  };
}