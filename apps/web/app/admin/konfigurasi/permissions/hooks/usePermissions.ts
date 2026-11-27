//======================================================================
// apps\web\app\admin\konfigurasi\permissions\hooks\usePermissions.ts
//======================================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getPermissions,
  createPermission,
  deletePermission,
  togglePermission,
} from "../services/permissions.service";
import { STANDARD_PERMISSION_ACTIONS } from "../../permission-actions";

import type {
  PermissionGroup,
  PermissionFeature,
  PermissionActionRow,
  PermissionFormData,
  PermissionStatistics,
} from "../types/permissions.types";

export default function usePermissions() {

  /* ===========================================================
   * STATE
   * =========================================================== */

  const [loading, setLoading] =
    useState(true);

  const [groups, setGroups] =
    useState<PermissionGroup[]>([]);

  const [openLevel, setOpenLevel] = useState<number | null>(null);

  /*
   * Hanya satu parent yang boleh terbuka.
   */
  const [openParent, setOpenParent] =
    useState<string | null>(null);

  /*
   * Hanya satu feature yang boleh terbuka.
   */
  const [openFeature, setOpenFeature] =
    useState<string | null>(null);

  /*
   * Form selalu mengikuti chevron
   * parent / feature yang sedang terbuka.
   */
  const [openForm, setOpenForm] =
    useState(false);

  const [formFeatureKey, setFormFeatureKey] =
    useState<string | null>(null);

  const [form, setForm] =
    useState<PermissionFormData>({
      feature_key: "",
      actions: [],
    });

  /* ===========================================================
   * LOAD
   * =========================================================== */

  const loadPermissions =
    useCallback(
      async (
        showLoading = true
      ) => {

        if (showLoading) {
          setLoading(true);
        }

        try {

          const data =
            await getPermissions();

          setGroups(data);

        } catch (err) {

          console.error(err);
          setGroups([]);

        } finally {

          if (showLoading) {
            setLoading(false);
          }

        }

      },
      []
    );

  useEffect(() => {
    loadPermissions();
  }, [loadPermissions]);

  /* ===========================================================
   * FORM FIELD
   * =========================================================== */

  const updateField = <
    K extends keyof PermissionFormData
  >(
    key: K,
    value: PermissionFormData[K]
  ) => {

    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));

  };

  /* ===========================================================
   * FIND FEATURE CONTEXT
   * =========================================================== */

  const findFeatureContext = (
    featureKey: string
  ) => {

    for (const group of groups) {

      /*
       * ROOT / PARENT MENU
       */

      if (
        group.parent_key ===
        featureKey
      ) {

        return {
          level:
            group.level ?? 0,

          parentKey:
            group.parent_key,

          featureKey:
            null,

          actions:
            group.actions,
        };

      }

      /*
       * CHILD FEATURE
       */

      const walk = (
        nodes: PermissionFeature[]
      ): {
        featureKey: string;
        actions: PermissionActionRow[];
      } | null => {

        for (const node of nodes) {

          if (
            node.feature_key ===
            featureKey
          ) {

            return {
              featureKey:
                node.feature_key,

              actions:
                node.actions,
            };

          }

          if (
            node.children?.length
          ) {

            const found =
              walk(
                node.children
              );

            if (found) {
              return found;
            }

          }

        }

        return null;
      };

      const found =
        walk(group.children);

      if (found) {

        return {
          level:
            group.level ?? 0,

          parentKey:
            group.parent_key,

          featureKey:
            found.featureKey,

          actions:
            found.actions,
        };

      }

    }

    return null;
  };

  /* ===========================================================
   * OPEN PERMISSION FORM
   *
   * Membuka form juga membuka chevron
   * menu yang bersangkutan.
   *
   * Level sebelumnya TIDAK ditutup.
   * =========================================================== */

  const openCreate = (
    featureKey = ""
  ) => {

    if (!featureKey) {

      setOpenParent(null);
      setOpenFeature(null);

      setForm({
        feature_key: "",
        actions: [],
      });

      setFormFeatureKey(null);
      setOpenForm(true);

      return;
    }

    const context =
      findFeatureContext(
        featureKey
      );

    if (!context) {
      return;
    }

    const existingActions =
      context.actions
        .filter(
          (action) =>
            action.is_active
        )
        .map(
          (action) =>
            action.action
        );

    setForm({
      feature_key:
        featureKey,

      actions:
        existingActions,
    });

    setFormFeatureKey(
      featureKey
    );

    setOpenForm(true);
  };

  /* ===========================================================
   * EDIT
   * =========================================================== */

  const openEdit = (
    featureKey: string,
    _permission: PermissionActionRow
  ) => {

    openCreate(
      featureKey
    );

  };

  /* ===========================================================
   * CLOSE FORM
   *
   * Menutup form juga menutup parent/feature.
   *
   * LEVEL TIDAK DITUTUP.
   * =========================================================== */

  const closeForm = () => {
    setOpenForm(false);
    setFormFeatureKey(null);
  };

  /* ===========================================================
   * FIND EXISTING ACTIONS
   * =========================================================== */

  const findFeatureActions = (
    featureKey: string
  ): PermissionActionRow[] => {

    const context =
      findFeatureContext(
        featureKey
      );

    return context?.actions ?? [];

  };

  /* ===========================================================
   * SAVE
   * =========================================================== */

  const savePermission =
    async () => {

      if (!form.feature_key) {
        return;
      }

      try {

        const existingActions =
          findFeatureActions(
            form.feature_key
          );

        const selected =
          new Set(
            form.actions
          );

        /*
         * Action baru.
         */

        const createRequests =
          STANDARD_PERMISSION_ACTIONS
            .filter(
              (action) =>
                selected.has(
                  action.value
                ) &&
                !existingActions.some(
                  (existing) =>
                    existing.action ===
                    action.value
                )
            )
            .map(
              ({ value }) =>
                createPermission(
                  form.feature_key,
                  value
                )
            );

        /*
         * Action lama yang di-uncheck
         * dihapus.
         */

        const deleteRequests =
          existingActions
            .filter(
              (existing) =>
                existing.action !== "manage" &&
                !selected.has(
                  existing.action
                )
            )
            .map(
              (existing) =>
                deletePermission(
                  existing.id
                )
            );

        await Promise.all([
          ...createRequests,
          ...deleteRequests,
        ]);

        closeForm();

        await loadPermissions(
          false
        );

      } catch (err) {

        console.error(err);

      }

    };

  /* ===========================================================
   * DELETE
   * =========================================================== */

  const removePermission =
    async (
      id: number
    ) => {

      try {

        await deletePermission(
          id
        );

        /*
         * Level dan posisi menu
         * tidak di-reset.
         */

        await loadPermissions(
          false
        );

      } catch (err) {

        console.error(err);

      }

    };

  /* ===========================================================
   * TOGGLE
   * =========================================================== */

  const handleToggle =
    async (
      id: number,
      active: boolean
    ) => {

      try {

        await togglePermission(
          id,
          !active
        );

        await loadPermissions(
          false
        );

      } catch (err) {

        console.error(err);

      }

    };

  /* ===========================================================
   * TREE
   * =========================================================== */

  const toggleLevel = (level: number) => {
    setOpenLevel((current) => (current === level ? null : level));
  };

  /*
   * PARENT
   *
   * Hanya satu parent yang terbuka.
   *
   * Membuka parent baru otomatis
   * menutup parent sebelumnya.
   */

  const toggleParent = (
    key: string
  ) => {

    setOpenParent((current) =>
      current === key
        ? null
        : key
    );
  };

  /*
   * FEATURE
   *
   * Hanya satu feature yang terbuka.
   *
   * Membuka feature baru otomatis
   * menutup feature sebelumnya.
   */
  const toggleFeature = (
    key: string
  ) => {

    setOpenFeature((current) =>
      current === key
        ? null
        : key
    );
  };

  /* ===========================================================
   * STATISTICS
   * =========================================================== */

  const statistics =
    useMemo<PermissionStatistics>(
      () => {

        let total = 0;
        let active = 0;
        let inactive = 0;

        const featureSet =
          new Set<string>();

        const walk = (
          nodes: PermissionFeature[]
        ) => {

          nodes.forEach(
            (node) => {

              featureSet.add(
                node.feature_key
              );

              node.actions.forEach(
                (action) => {

                  total++;

                  if (
                    action.is_active
                  ) {

                    active++;

                  } else {

                    inactive++;

                  }

                }
              );

              if (
                node.children?.length
              ) {

                walk(
                  node.children
                );

              }

            }
          );

        };

        groups.forEach(
          (group) => {

            featureSet.add(
              group.parent_key
            );

            group.actions.forEach(
              (action) => {

                total++;

                if (
                  action.is_active
                ) {

                  active++;

                } else {

                  inactive++;

                }

              }
            );

            walk(
              group.children
            );

          }
        );

        return {
          total,
          active,
          inactive,
          features:
            featureSet.size,
        };

      },
      [groups]
    );

  /* ===========================================================
   * RETURN
   * =========================================================== */

  return {
    loading,

    groups,

    form,

    formFeatureKey,

    openForm,

    openParent,

    openLevel,

    openFeature,

    statistics,

    updateField,

    openCreate,

    openEdit,

    closeForm,

    toggleParent,
    toggleLevel,
    toggleFeature,

    savePermission,
    removePermission,
    handleToggle,

    reload:
      loadPermissions,
  };
}
