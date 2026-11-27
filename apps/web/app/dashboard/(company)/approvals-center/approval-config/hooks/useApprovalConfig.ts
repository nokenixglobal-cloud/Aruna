// ======================================================================
// apps\web\app\dashboard\(company)\approvals-center\approval-config\hooks\useApprovalConfig.ts
// ======================================================================

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import axios from "@/lib/axios";

import type {
  ApprovalConfig,
  ApprovalWorkflowFormStep,
} from "../types/approval-config.types";

import type {
  ApprovalCompanyRole,
  ApprovalCompanyScopeGroup,
  ApprovalFeatureConfig,
  ApprovalFeatureItem,
} from "../types/approval-config-ui.types";

import {
  buildApprovalScopeGroups,
  normalizeWorkflowSteps,
} from "../utils/approval-config-ui.utils";

import {
  getApprovalConfig,
  getApprovalAddonStatus,
  getCompanyRoles,
  updateApprovalConfig,
} from "../services/approval-config.service";


// ======================================================================
// TYPES
// ======================================================================

export type ApprovalConfigAction =
  | "add"
  | "edit"
  | "delete";


export type UseApprovalConfigReturn = {
  companyId: string | null;

  companyName: string | null;

  approvalAddonActive: boolean | null;

  configs: ApprovalConfig[];

  roles: ApprovalCompanyRole[];

  groups: ApprovalCompanyScopeGroup[];

  loading: boolean;

  rolesLoading: boolean;

  saving: boolean;

  deleting: boolean;

  error: string | null;

  roleError: string | null;

  success: boolean;

  refresh: () => Promise<void>;

  save: (
    config: ApprovalFeatureConfig,
  ) => Promise<boolean>;

  remove: (
    feature: ApprovalFeatureItem,
  ) => Promise<boolean>;

  clearError: () => void;
};


// ======================================================================
// HOOK
// ======================================================================

export default function useApprovalConfig(): UseApprovalConfigReturn {

  // ====================================================================
  // COMPANY
  // ====================================================================

  const [
    companyId,
    setCompanyId,
  ] = useState<string | null>(null);


  const [
    companyName,
    setCompanyName,
  ] = useState<string | null>(null);

  const [approvalAddonActive, setApprovalAddonActive] = useState<boolean | null>(null);


  // ====================================================================
  // CONFIG
  // ====================================================================

  const [
    configs,
    setConfigs,
  ] = useState<ApprovalConfig[]>([]);


  // ====================================================================
  // ROLES
  // ====================================================================

  const [
    roles,
    setRoles,
  ] = useState<ApprovalCompanyRole[]>([]);


  // ====================================================================
  // STATE
  // ====================================================================

  const [
    loading,
    setLoading,
  ] = useState(true);


  const [
    rolesLoading,
    setRolesLoading,
  ] = useState(false);


  const [
    saving,
    setSaving,
  ] = useState(false);


  const [
    deleting,
    setDeleting,
  ] = useState(false);


  const [
    error,
    setError,
  ] = useState<string | null>(null);


  const [
    roleError,
    setRoleError,
  ] = useState<string | null>(null);


  const [
    success,
    setSuccess,
  ] = useState(false);


  // ====================================================================
  // LOAD CURRENT COMPANY
  // ====================================================================

  useEffect(() => {
    let mounted = true;

    const loadCompany = async () => {
      try {
        const response = await axios.get(
          "/core/company/me",
          {
            withCredentials: true,
          },
        );

        if (!mounted) {
          return;
        }

        const company =
          extractCompanyPayload(
            response.data,
          );

        const id =
          extractString(
            company.id,
          );

        if (!id) {
          setCompanyId(null);
          setCompanyName(null);
          setApprovalAddonActive(null);
          setConfigs([]);
          setError(
            "Company ID tidak ditemukan.",
          );
          return;
        }

        const name =
          extractString(
            company.name ??
              company.company_name ??
              company.nama,
          );

        setCompanyId(id);
        setCompanyName(name);
      } catch (err) {
        console.error(
          "LOAD COMPANY ERROR:",
          err,
        );

        if (!mounted) {
          return;
        }

        setCompanyId(null);
        setCompanyName(null);
        setApprovalAddonActive(null);
        setConfigs([]);
        setError(
          "Company tidak dapat dimuat.",
        );
      }
    };

    void loadCompany();

    return () => {
      mounted = false;
    };
  }, []);


  // ====================================================================
  // LOAD COMPANY ROLES
  // ====================================================================

  useEffect(() => {
    if (!companyId) {
      setRoles([]);
      return;
    }

    let mounted = true;

    const loadRoles = async () => {
      setRolesLoading(true);
      setRoleError(null);

      try {
        const rawRoles =
          await getCompanyRoles(
            companyId,
          );

        if (!mounted) {
          return;
        }

        const normalized =
          normalizeCompanyRoles(
            rawRoles,
            companyId,
          );

        setRoles(normalized);
      } catch (err) {
        console.error(
          "LOAD COMPANY ROLES ERROR:",
          err,
        );

        if (!mounted) {
          return;
        }

        setRoles([]);
        setRoleError(
          "Role company tidak dapat dimuat.",
        );
      } finally {
        if (mounted) {
          setRolesLoading(false);
        }
      }
    };

    void loadRoles();

    return () => {
      mounted = false;
    };
  }, [companyId]);


  // ====================================================================
  // LOAD APPROVAL CONFIG
  // ====================================================================

  const refresh = useCallback(
    async () => {
      if (!companyId) {
        setConfigs([]);
        setApprovalAddonActive(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const [data, addonActive] = await Promise.all([
          getApprovalConfig(companyId),
          getApprovalAddonStatus(companyId),
        ]);
        setApprovalAddonActive(addonActive);

console.log(
  "========== APPROVAL CONFIG DEBUG ==========",
);

console.log(
  "COMPANY ID:",
  companyId,
);

console.log(
  "APPROVAL CONFIG COUNT:",
  data?.length,
);

console.log(
  "APPROVAL CONFIG DATA:",
  data,
);

console.log(
  "FIRST CONFIG:",
  data?.[0],
);

console.log(
  "FIRST MENU:",
  data?.[0]?.menu,
);

console.log(
  "FIRST MENU SCOPE:",
  data?.[0]?.menu_scope,
);

console.log(
  "FIRST MENU LEVEL:",
  data?.[0]?.menu?.level,
);

console.log(
  "FIRST MENU PARENT:",
  data?.[0]?.menu?.parent_id,
);

console.log(
  "============================================",
);          
        /*
         * JANGAN filter berdasarkan:
         *
         * - configured
         * - need_approval
         * - workflow_steps
         *
         * karena menu yang belum dikonfigurasi tetap harus
         * tampil sebagai feature yang bisa ditambahkan approval.
         *
         * Shared Level 3:
         *
         *   level = 3
         *   parent_id = null
         *
         * juga harus dipertahankan.
         */

        const normalized =
          normalizeApprovalConfigs(
            data,
          );

        setConfigs(
          normalized,
        );
      } catch (err) {
        console.error(
          "LOAD APPROVAL CONFIG ERROR:",
          err,
        );

        setConfigs([]);
        setApprovalAddonActive(null);
        setError(
          "Konfigurasi approval tidak dapat dimuat.",
        );
      } finally {
        setLoading(false);
      }
    },
    [companyId],
  );


  useEffect(() => {
    if (!companyId) {
      setConfigs([]);
      setLoading(false);
      return;
    }

    void refresh();
  }, [
    companyId,
    refresh,
  ]);


  // ====================================================================
  // BUILD UI GROUPS
  // ====================================================================

  const groups = useMemo(
    () =>
      buildApprovalScopeGroups(
        configs,
        roles,
      ),
    [
      configs,
      roles,
    ],
  );


  // ====================================================================
  // SAVE
  // ====================================================================

  const save = useCallback(
    async (
      config: ApprovalFeatureConfig,
    ): Promise<boolean> => {

      if (
        !companyId ||
        saving
      ) {
        return false;
      }

      if (
        !config ||
        !config.menu_id
      ) {
        setError(
          "Menu ID tidak ditemukan.",
        );

        return false;
      }

      setSaving(true);
      setError(null);
      setSuccess(false);

      try {

        const workflowSteps =
          buildWorkflowPayload(
            config,
          );

        await updateApprovalConfig(
          companyId,
          {
            menu_id:
              String(
                config.menu_id,
              ).trim(),

            need_approval:
              Boolean(
                config.need_approval,
              ),

            workflow_mode:
              config.workflow_mode ??
              "SEQ",

            workflow_steps:
              workflowSteps,
          },
        );

        await refresh();

        setSuccess(true);

        window.setTimeout(() => {
          setSuccess(false);
        }, 3000);

        return true;

      } catch (err) {

        console.error(
          "SAVE APPROVAL CONFIG ERROR:",
          err,
        );

        setError(
          getApiErrorMessage(
            err,
            "Konfigurasi approval gagal disimpan.",
          ),
        );

        return false;

      } finally {

        setSaving(false);

      }
    },
    [
      companyId,
      refresh,
      saving,
    ],
  );


  // ====================================================================
  // DELETE / DISABLE APPROVAL
  // ====================================================================

  const remove = useCallback(
    async (
      feature: ApprovalFeatureItem,
    ): Promise<boolean> => {

      if (
        !companyId ||
        deleting
      ) {
        return false;
      }

      if (
        !feature?.menu_id
      ) {
        setError(
          "Menu ID tidak ditemukan.",
        );

        return false;
      }

      setDeleting(true);
      setError(null);
      setSuccess(false);

      try {

        await updateApprovalConfig(
          companyId,
          {
            menu_id:
              String(
                feature.menu_id,
              ).trim(),

            need_approval:
              false,

            workflow_mode:
              "SEQ",

            workflow_steps:
              [],
          },
        );

        await refresh();

        setSuccess(true);

        window.setTimeout(() => {
          setSuccess(false);
        }, 3000);

        return true;

      } catch (err) {

        console.error(
          "DELETE APPROVAL CONFIG ERROR:",
          err,
        );

        setError(
          getApiErrorMessage(
            err,
            "Konfigurasi approval gagal dihapus.",
          ),
        );

        return false;

      } finally {

        setDeleting(false);

      }
    },
    [
      companyId,
      deleting,
      refresh,
    ],
  );


  // ====================================================================
  // CLEAR ERROR
  // ====================================================================

  const clearError = useCallback(
    () => {
      setError(null);
      setRoleError(null);
    },
    [],
  );


  // ====================================================================
  // RETURN
  // ====================================================================

  return {
    companyId,
    companyName,
    approvalAddonActive,

    configs,
    roles,
    groups,

    loading,
    rolesLoading,

    saving,
    deleting,

    error,
    roleError,

    success,

    refresh,
    save,
    remove,

    clearError,
  };
}


// ======================================================================
// NORMALIZE APPROVAL CONFIGS
// ======================================================================
//
// Tujuan utama:
//
// 1. Tidak membuang menu yang configured = false.
// 2. Tidak membuang menu need_approval = false.
// 3. Tidak membuang shared Level 3.
// 4. Tidak membuang config karena workflow kosong.
// 5. Deduplicate berdasarkan menu.id.
// 6. Mempertahankan config pertama.
//
// Builder berikutnya yang menentukan hierarchy.
//
// Jadi hook TIDAK BOLEH melakukan filter seperti:
//
// config.configured === true
//
// atau:
//
// config.need_approval === true
//
// karena menu tersebut tetap harus muncul di UI.
// ======================================================================

function normalizeApprovalConfigs(
  rawConfigs: unknown,
): ApprovalConfig[] {

  if (
    !Array.isArray(
      rawConfigs,
    )
  ) {
    return [];
  }

  const map =
    new Map<
      string,
      ApprovalConfig
    >();

  for (
    const value of rawConfigs
  ) {

    if (
      !isApprovalConfig(
        value,
      )
    ) {
      continue;
    }

    const menuId =
      String(
        value.menu.id,
      ).trim();

    if (!menuId) {
      continue;
    }

    /*
     * Config pertama dipertahankan.
     *
     * Ini penting karena response backend
     * bisa saja memiliki duplicate menu akibat
     * join dengan workflow / roles / units.
     */
    if (
      !map.has(
        menuId,
      )
    ) {
      map.set(
        menuId,
        value,
      );
    }
  }

  return Array.from(
    map.values(),
  ).sort(
    compareApprovalConfig,
  );
}


// ======================================================================
// APPROVAL CONFIG GUARD
// ======================================================================

function isApprovalConfig(
  value: unknown,
): value is ApprovalConfig {

  if (
    !value ||
    typeof value !== "object"
  ) {
    return false;
  }

  const config =
    value as Record<
      string,
      unknown
    >;

  const menu =
    config.menu;

  if (
    !menu ||
    typeof menu !== "object"
  ) {
    return false;
  }

  const menuValue =
    menu as Record<
      string,
      unknown
    >;

  return (
    menuValue.id != null
  );
}


// ======================================================================
// SORT APPROVAL CONFIG
// ======================================================================

function compareApprovalConfig(
  a: ApprovalConfig,
  b: ApprovalConfig,
): number {

  const levelA =
    Number(
      a.menu.level ?? 0,
    );

  const levelB =
    Number(
      b.menu.level ?? 0,
    );

  if (
    levelA !==
    levelB
  ) {
    return (
      levelA -
      levelB
    );
  }

  const orderA =
    Number(
      a.menu.order_number ?? 0,
    );

  const orderB =
    Number(
      b.menu.order_number ?? 0,
    );

  if (
    orderA !==
    orderB
  ) {
    return (
      orderA -
      orderB
    );
  }

  const labelA =
    String(
      a.menu.label ?? "",
    ).trim();

  const labelB =
    String(
      b.menu.label ?? "",
    ).trim();

  return labelA.localeCompare(
    labelB,
  );
}


// ======================================================================
// NORMALIZE COMPANY ROLES
// ======================================================================

function normalizeCompanyRoles(
  rawRoles: unknown,
  companyId: string,
): ApprovalCompanyRole[] {

  if (
    !Array.isArray(
      rawRoles,
    )
  ) {
    return [];
  }

  const map =
    new Map<
      string,
      ApprovalCompanyRole
    >();

  for (
    const value of rawRoles
  ) {

    if (
      !value ||
      typeof value !== "object"
    ) {
      continue;
    }

    const role =
      value as Record<
        string,
        unknown
      >;

    if (
      role.id == null ||
      role.name == null
    ) {
      continue;
    }

    const id =
      String(
        role.id,
      ).trim();

    const name =
      String(
        role.name,
      ).trim();

    if (
      !id ||
      !name
    ) {
      continue;
    }

    const normalized:
      ApprovalCompanyRole = {
      id,

      company_id:
        role.company_id != null
          ? String(
              role.company_id,
            ).trim()
          : companyId,

      name,

      description:
        typeof role.description ===
        "string"
          ? role.description.trim() ||
            null
          : null,

      scope_id:
        role.scope_id != null
          ? String(
              role.scope_id,
            ).trim() ||
            null
          : null,

      is_active:
        role.is_active !== false,
    };

    if (
      normalized.is_active ===
      false
    ) {
      continue;
    }

    if (
      !map.has(
        id,
      )
    ) {
      map.set(
        id,
        normalized,
      );
    }
  }

  return Array.from(
    map.values(),
  ).sort(
    (
      a,
      b,
    ) =>
      a.name.localeCompare(
        b.name,
      ),
  );
}


// ======================================================================
// BUILD WORKFLOW PAYLOAD
// ======================================================================
//
// UI:
//
// SEQ
// Step 1 → [Role A]
// Step 2 → [Role B, Role C]
//
// PAR
// Step 1 → [Role A, Role B, Role C]
//
// Service akan melakukan normalisasi final
// ke:
//
// [
//   { role_id: "...", step_order: 1 },
//   ...
// ]
// ======================================================================

function buildWorkflowPayload(
  config: ApprovalFeatureConfig,
): {
  role_id: string;
  step_order: number;
}[] {

  if (
    !config.need_approval
  ) {
    return [];
  }

  const steps =
    normalizeWorkflowSteps(
      config.workflow_steps,
    );

  const result:
    {
      role_id: string;
      step_order: number;
    }[] = [];

  const used =
    new Set<string>();

  for (
    const step of steps
  ) {

    const stepOrder =
      Number(
        step.step_order,
      );

    if (
      !Number.isInteger(
        stepOrder,
      ) ||
      stepOrder < 1
    ) {
      continue;
    }

    const roleIds =
      normalizeRoleIds(
        step.role_ids,
      );

    for (
      const roleId of roleIds
    ) {

      const key =
        `${stepOrder}:${roleId}`;

      if (
        used.has(
          key,
        )
      ) {
        continue;
      }

      used.add(
        key,
      );

      result.push({
        role_id:
          roleId,

        step_order:
          stepOrder,
      });
    }
  }

  return result.sort(
    (
      a,
      b,
    ) =>
      a.step_order !==
      b.step_order
        ? a.step_order -
          b.step_order
        : a.role_id.localeCompare(
            b.role_id,
          ),
  );
}


// ======================================================================
// NORMALIZE ROLE IDS
// ======================================================================

function normalizeRoleIds(
  roleIds:
    | string[]
    | undefined,
): string[] {

  if (
    !Array.isArray(
      roleIds,
    )
  ) {
    return [];
  }

  return Array.from(
    new Set(
      roleIds
        .filter(
          (
            roleId,
          ): roleId is string =>
            typeof roleId ===
              "string" &&
            roleId.trim().length >
              0,
        )
        .map(
          (
            roleId,
          ) =>
            roleId.trim(),
        ),
    ),
  );
}


// ======================================================================
// EXTRACT COMPANY PAYLOAD
// ======================================================================
//
// Mendukung:
//
// {
//   data: {...}
// }
//
// atau:
//
// {
//   data: {
//     data: {...}
//   }
// }
// ======================================================================

function extractCompanyPayload(
  responseData: unknown,
): Record<
  string,
  unknown
> {

  let current =
    responseData;

  for (
    let index = 0;
    index < 3;
    index += 1
  ) {

    if (
      !current ||
      typeof current !==
        "object" ||
      Array.isArray(
        current,
      )
    ) {
      return {};
    }

    const object =
      current as Record<
        string,
        unknown
      >;

    if (
      object.data &&
      typeof object.data ===
        "object" &&
      !Array.isArray(
        object.data,
      )
    ) {
      current =
        object.data;

      continue;
    }

    return object;
  }

  return {};
}


// ======================================================================
// EXTRACT STRING
// ======================================================================

function extractString(
  value: unknown,
): string | null {

  if (
    value == null
  ) {
    return null;
  }

  const normalized =
    String(
      value,
    ).trim();

  return normalized || null;
}


// ======================================================================
// API ERROR MESSAGE
// ======================================================================

function getApiErrorMessage(
  error: unknown,
  fallback: string,
): string {

  if (
    !error ||
    typeof error !== "object"
  ) {
    return fallback;
  }

  const value =
    error as {
      response?: {
        data?: unknown;
      };
    };

  const responseData =
    value.response?.data;

  if (
    responseData &&
    typeof responseData ===
      "object"
  ) {

    const data =
      responseData as Record<
        string,
        unknown
      >;

    const message =
      data.message ??
      data.error ??
      (
        data.data &&
        typeof data.data ===
          "object"
          ? (
              data.data as Record<
                string,
                unknown
              >
            ).message
          : null
      );

    if (
      typeof message ===
        "string" &&
      message.trim()
    ) {
      return message.trim();
    }
  }

  return fallback;
}

