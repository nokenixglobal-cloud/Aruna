//====================================================================================================
// apps\web\app\dashboard\(company)\approvals-center\approval-config\utils\approval-config-ui.utils.ts
//====================================================================================================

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


// ======================================================================
// BUILD ALL SCOPE GROUPS
// ======================================================================

export function buildApprovalScopeGroups(
  configs: ApprovalConfig[],
  roles: ApprovalCompanyRole[] = [],
): ApprovalCompanyScopeGroup[] {
  if (
    !Array.isArray(configs) ||
    configs.length === 0
  ) {
    return [];
  }

  const normalizedRoles =
    normalizeRoles(roles);

  return [
    ...buildCompanyScopeGroups(
      configs,
      normalizedRoles,
    ),

    ...buildUnitScopeGroups(
      configs,
      normalizedRoles,
    ),
  ];
}


// ======================================================================
// COMPANY GROUPS
//
// CARD COMPANY terdiri dari:
//
// 1. Level 1 + parent_id NULL
// 2. Shared Navigator:
//    Level 3 + parent_id NULL
//
// Shared Navigator adalah ROOT CARD sendiri.
//
// Shared Navigator BUKAN feature.
//
// Child Shared:
//
// Shared Level 3
// ├── Child A
// │   └── Grandchild A
// └── Child B
//
// Child ditentukan HANYA berdasarkan:
//
// child.menu.parent_id === parent.menu.id
//
// Tidak berdasarkan configured.
// Tidak berdasarkan level.
// ======================================================================

export function buildCompanyScopeGroups(
  configs: ApprovalConfig[],
  roles: ApprovalCompanyRole[] = [],
): ApprovalCompanyScopeGroup[] {
  const companyConfigs =
    getCompanyConfigs(configs);

  if (
    companyConfigs.length === 0
  ) {
    return [];
  }

  const normalizedRoles =
    normalizeRoles(roles);

  // ====================================================================
  // COMPANY ROOTS
  //
  // Root COMPANY:
  //
  // A. Level 1 + parent_id NULL
  // B. Shared Level 3 + parent_id NULL
  // C. Add-on Level 4 + parent_id NULL
  //
  // Shared Level 3 sengaja dimasukkan sebagai root/card sendiri.
  // ====================================================================

  const roots =
    getCompanyCardRoots(
      companyConfigs,
    );

  if (
    roots.length === 0
  ) {
    return [];
  }

  // ====================================================================
  // BUILD COMPANY CARDS
  // ====================================================================

  const regularRoots =
    roots.filter(
      (root) => getMenuLevel(root) !== 4,
    );

  const addonRoots =
    roots.filter(
      (root) => getMenuLevel(root) === 4,
    );

  const companyGroups = regularRoots.map(
    (
      root,
    ): ApprovalCompanyScopeGroup => {
      const rootId =
        getMenuId(root);

      // --------------------------------------------------------------
      // HANYA child yang parent_id === root.id
      //
      // Root sendiri tidak pernah menjadi feature.
      // --------------------------------------------------------------

      const features =
        getDirectChildren(
          rootId,
          companyConfigs,
        )
          .map(
            (
              child,
            ) =>
              buildFeatureTree(
                child,
                companyConfigs,
              ),
          )
          .sort(
            compareFeatureOrder,
          );

      // --------------------------------------------------------------
      // Role card:
      //
      // Semua company roles tetap tersedia sebagai fallback.
      // Role khusus root juga digabung.
      // --------------------------------------------------------------

      let groupRoles =
        mergeRoles(
          normalizedRoles,
          getRolesForConfig(
            root,
            [],
          ),
        );

      // --------------------------------------------------------------
      // Kumpulkan role dari seluruh child hierarchy.
      // --------------------------------------------------------------

      for (
        const feature of features
      ) {
        groupRoles =
          mergeRoles(
            groupRoles,
            collectRolesFromFeatureTree(
              feature,
            ),
          );
      }

      return {
        id:
          `company-${rootId}`,

        type:
          "COMPANY",

        label:
          getMenuLabel(root),

        icon:
          getMenuIcon(root),

        description:
          getMenuDescription(root),

        menu_id:
          rootId,

        unit_id:
          null,

        roles:
          groupRoles,

        features:
          uniqueFeatureItems(
            features,
          ),

        collapsed:
          true,
      };
    },
  );


  // ================================================================
  // STANDALONE ADD-ON MODULES
  //
  // Satu card per menu Level 4 agar judul card tetap mewakili
  // menu induknya dan submenu dapat dirender di dalam hirarki card.
  // ================================================================

  const addonGroups =
    addonRoots.map(
      (root): ApprovalCompanyScopeGroup => {
        const rootId = getMenuId(root);
        const directChildren = getDirectChildren(rootId, companyConfigs);
        const features =
          directChildren.length > 0
            ? directChildren
                .map((child) => buildFeatureTree(child, companyConfigs))
                .sort(compareFeatureOrder)
            : [buildFeatureTree(root, companyConfigs)];

        let groupRoles = mergeRoles(
          normalizedRoles,
          getRolesForConfig(root, []),
        );

        features.forEach((feature) => {
          groupRoles = mergeRoles(
            groupRoles,
            collectRolesFromFeatureTree(feature),
          );
        });

        return {
          id: `company-addon-${rootId}`,
          type: "COMPANY",
          label: getMenuLabel(root),
          icon: getMenuIcon(root),
          description: getMenuDescription(root),
          menu_id: rootId,
          unit_id: null,
          roles: groupRoles,
          features: uniqueFeatureItems(features),
          collapsed: true,
        };
      },
    );

  return [
    ...companyGroups,
    ...addonGroups,
  ];
}


// ======================================================================
// GET COMPANY CARD ROOTS
//
// INI BAGIAN PENTING.
//
// Company card root:
//
// 1. Level 1 + parent_id NULL
// 2. Shared Level 3 + parent_id NULL
// 3. Add-on Level 4 + parent_id NULL
//
// Shared Level 3 diperlakukan sebagai ROOT CARD.
//
// Contoh:
//
// Level 1
// parent_id = null
//       ↓
//      CARD
//
// Shared Level 3
// parent_id = null
//       ↓
//      CARD
//
// Shared Level 3
// ├── Child A
// └── Child B
// ======================================================================

function getCompanyCardRoots(
  configs: ApprovalConfig[],
): ApprovalConfig[] {
  const normalized =
    uniqueApprovalConfigs(
      configs,
    );

  if (
    normalized.length === 0
  ) {
    return [];
  }

  // --------------------------------------------------------------
  // Level 1 COMPANY roots
  // --------------------------------------------------------------

  const levelOneRoots =
    normalized.filter(
      (
        config,
      ) =>
        getMenuLevel(config) === 1 &&
        getParentId(config) === null,
    );

  // --------------------------------------------------------------
  // Shared Navigator roots
  //
  // Level 3 + parent_id NULL.
  //
  // WAJIB menjadi card sendiri.
  // --------------------------------------------------------------

  const sharedRoots =
    normalized.filter(
      (
        config,
      ) =>
        getMenuLevel(config) === 3 &&
        getParentId(config) === null,
    );

  const addonRoots =
    normalized.filter(
      (config) =>
        getMenuLevel(config) === 4 &&
        getParentId(config) === null,
    );

  // --------------------------------------------------------------
  // Gabungkan dan deduplicate.
  // --------------------------------------------------------------

  return uniqueApprovalConfigs([
    ...levelOneRoots,
    ...sharedRoots,
    ...addonRoots,
  ]).sort(
    compareCompanyRootOrder,
  );
}


// ======================================================================
// GET COMPANY CONFIGS
//
// configured TIDAK menentukan apakah menu ditampilkan.
//
// Semua menu COMPANY yang valid tetap masuk.
// ======================================================================

function getCompanyConfigs(
  configs: ApprovalConfig[],
): ApprovalConfig[] {
  if (
    !Array.isArray(configs)
  ) {
    return [];
  }

  return uniqueApprovalConfigs(
    configs.filter(
      (
        config,
      ) => {
        if (
          !config ||
          !config.menu
        ) {
          return false;
        }

        const menuId =
          getMenuId(config);

        const scope =
          String(
            config.menu_scope ??
              "",
          )
            .trim()
            .toUpperCase();

        return (
          Boolean(menuId) &&
          scope === "COMPANY"
        );
      },
    ),
  );
}


// ======================================================================
// GET ROOT CONFIGS
//
// Digunakan untuk UNIT dan generic feature tree.
//
// Root:
//
// - parent_id NULL
// - atau parent tidak ditemukan.
// ======================================================================

function getRootConfigs(
  configs: ApprovalConfig[],
): ApprovalConfig[] {
  const normalized =
    uniqueApprovalConfigs(
      configs,
    );

  if (
    normalized.length === 0
  ) {
    return [];
  }

  const menuIds =
    new Set(
      normalized.map(
        (
          config,
        ) =>
          getMenuId(config),
      ),
    );

  return normalized
    .filter(
      (
        config,
      ) => {
        const parentId =
          getParentId(config);

        return (
          parentId === null ||
          !menuIds.has(parentId)
        );
      },
    )
    .sort(
      compareConfigOrder,
    );
}


// ======================================================================
// GET DIRECT CHILDREN
//
// HIERARCHY HANYA:
//
// child.menu.parent_id === parent.menu.id
//
// Tidak peduli level.
// Tidak peduli configured.
// ======================================================================

function getDirectChildren(
  parentId: string,
  configs: ApprovalConfig[],
): ApprovalConfig[] {
  const normalizedParentId =
    String(
      parentId,
    ).trim();

  if (
    !normalizedParentId
  ) {
    return [];
  }

  return configs
    .filter(
      (
        config,
      ) => {
        if (
          !config ||
          !config.menu
        ) {
          return false;
        }

        const childId =
          getMenuId(config);

        const childParentId =
          getParentId(config);

        if (
          childId ===
          normalizedParentId
        ) {
          return false;
        }

        return (
          childParentId ===
          normalizedParentId
        );
      },
    )
    .sort(
      compareConfigOrder,
    );
}


// ======================================================================
// BUILD FEATURE TREE
//
// Shared Navigator TIDAK masuk ke sini sebagai feature.
//
// Fungsi ini hanya dipanggil terhadap CHILD dari sebuah card.
//
// Contoh:
//
// CARD Shared Level 3
// ├── Child A
// │   └── Grandchild A
// └── Child B
//
// Child A dan Child B menjadi feature.
//
// Hierarchy:
//
// child.menu.parent_id === parent.menu.id
// ======================================================================

function buildFeatureTree(
  config: ApprovalConfig,
  configs: ApprovalConfig[],
  visitedIds: Set<string> = new Set(),
): ApprovalFeatureItem {
  const menuId =
    getMenuId(config);

  // ====================================================================
  // CYCLE PROTECTION
  // ====================================================================

  if (
    visitedIds.has(menuId)
  ) {
    return {
      ...toFeatureItem(config),
      children: [],
    };
  }

  const visited =
    new Set(visitedIds);

  visited.add(menuId);

  // ====================================================================
  // DIRECT CHILDREN
  // ====================================================================

  const children =
    getDirectChildren(
      menuId,
      configs,
    );

  // ====================================================================
  // FEATURE
  // ====================================================================

  const feature =
    toFeatureItem(config);

  // ====================================================================
  // RECURSIVE CHILDREN
  // ====================================================================

  feature.children =
    children.map(
      (
        child,
      ) =>
        buildFeatureTree(
          child,
          configs,
          visited,
        ),
    );

  return feature;
}


// ======================================================================
// UNIT GROUPS
// ======================================================================

export function buildUnitScopeGroups(
  configs: ApprovalConfig[],
  roles: ApprovalCompanyRole[] = [],
): ApprovalCompanyScopeGroup[] {
  if (
    !Array.isArray(configs) ||
    configs.length === 0
  ) {
    return [];
  }

  const normalizedRoles =
    normalizeRoles(
      roles,
    );

  const unitMap =
    new Map<
      string,
      {
        id: string;
        label: string;
        icon: string | null;
        description: string | null;
        roles: ApprovalCompanyRole[];
        configs: ApprovalConfig[];
      }
    >();

  for (
    const config of configs
  ) {
    if (
      !config ||
      !config.menu
    ) {
      continue;
    }

    const scope =
      String(
        config.menu_scope ??
          "",
      )
        .trim()
        .toUpperCase();

    if (
      scope !== "UNIT"
    ) {
      continue;
    }

    const units =
      Array.isArray(
        config.units,
      )
        ? config.units
        : [];

    for (
      const unit of units
    ) {
      if (
        !unit ||
        unit.unit_uuid == null
      ) {
        continue;
      }

      const unitId =
        String(
          unit.unit_uuid,
        ).trim();

      // Jangan akses unit.nama_unit karena
      // field tersebut tidak ada di ApprovalConfigUnit.
      const unitName =
        String(
          unit.unit_name ??
            "Unit Usaha",
        ).trim();

      if (
        !unitId ||
        !unitName
      ) {
        continue;
      }

      const existing =
        unitMap.get(
          unitId,
        );

      if (!existing) {
        unitMap.set(
          unitId,
          {
            id:
              unitId,

            label:
              unitName,

            icon:
              getUnitIcon(unit),

            description:
              getUnitDescription(unit),

            roles:
              mergeRoles(
                normalizedRoles,
                getRolesForConfig(
                  config,
                  [],
                ),
              ),

            configs:
              [config],
          },
        );

        continue;
      }

      existing.configs.push(
        config,
      );

      existing.roles =
        mergeRoles(
          existing.roles,
          getRolesForConfig(
            config,
            [],
          ),
        );
    }
  }

  return Array.from(
    unitMap.values(),
  )
    .sort(
      (
        a,
        b,
      ) =>
        a.label.localeCompare(
          b.label,
        ),
    )
    .map(
      (
        group,
      ): ApprovalCompanyScopeGroup => {
        const unitConfigs =
          uniqueApprovalConfigs(
            group.configs,
          );

        const rootConfigs =
          getRootConfigs(
            unitConfigs,
          );

        const features =
          rootConfigs
            .map(
              (
                config,
              ) =>
                buildFeatureTree(
                  config,
                  unitConfigs,
                ),
            )
            .sort(
              compareFeatureOrder,
            );

        let groupRoles =
          normalizeRoles(
            group.roles,
          );

        for (
          const feature of features
        ) {
          groupRoles =
            mergeRoles(
              groupRoles,
              collectRolesFromFeatureTree(
                feature,
              ),
            );
        }

        return {
          id:
            `unit-${group.id}`,

          type:
            "UNIT",

          label:
            group.label,

          icon:
            group.icon,

          description:
            group.description,

          menu_id:
            null,

          unit_id:
            group.id,

          roles:
            groupRoles,

          features:
            uniqueFeatureItems(
              features,
            ),

          collapsed:
            true,
        };
      },
    );
}


// ======================================================================
// CONFIG → FEATURE
// ======================================================================

export function toFeatureItem(
  config: ApprovalConfig,
): ApprovalFeatureItem {
  const menuId =
    getMenuId(config);

  const menuLabel =
    getMenuLabel(config);

  const workflowSteps =
    extractWorkflowSteps(
      config,
    );

  const workflowMode =
    config.workflow_mode === "PAR"
      ? "PAR"
      : "SEQ";

  const parentId =
    getParentId(config);

  const configured =
    Boolean(
      config.configured,
    );

  const featureConfig:
    | ApprovalFeatureConfig
    | null =
    configured
      ? {
          menu_id:
            menuId,

          menu_label:
            menuLabel,

          menu_key:
            getMenuKey(
              config,
            ),

          menu_route:
            config.menu?.route ?? null,

          parent_id:
            parentId,

          parent_label:
            null,

          level:
            getMenuLevel(
              config,
            ),

          icon:
            getMenuIcon(
              config,
            ),

          description:
            getMenuDescription(
              config,
            ),

          is_base_menu:
            Boolean(
              config.menu.is_base_menu,
            ),

          need_approval:
            Boolean(
              config.need_approval,
            ),

          workflow_mode:
            workflowMode,

          workflow_steps:
            workflowSteps,

          configured:
            true,
        }
      : null;

  return {
    id:
      menuId,

    menu_id:
      menuId,

    label:
      menuLabel,

    key:
      getMenuKey(
        config,
      ),

    icon:
      getMenuIcon(
        config,
      ),

    description:
      getMenuDescription(
        config,
      ),

    level:
      getMenuLevel(
        config,
      ),

    parent_id:
      parentId,

    parent_label:
      null,

    order_number:
      getMenuOrder(
        config,
      ),

    is_base_menu:
      Boolean(
        config.menu.is_base_menu,
      ),

    children:
      [],

    need_approval:
      Boolean(
        config.need_approval,
      ),

    configured,

    workflow_mode:
      workflowMode,

    workflow_steps:
      workflowSteps,

    approvers:
      getApproverNames(
        config,
      ),

    raw:
      config,

    config:
      featureConfig,
  };
}


// ======================================================================
// EXTRACT WORKFLOW STEPS
// ======================================================================

export function extractWorkflowSteps(
  config: ApprovalConfig,
): ApprovalWorkflowFormStep[] {
  const rawSteps =
    Array.isArray(
      config.workflow_steps,
    )
      ? config.workflow_steps
      : [];

  if (
    rawSteps.length === 0
  ) {
    return [];
  }

  const grouped =
    new Map<
      number,
      ApprovalWorkflowFormStep
    >();

  rawSteps.forEach(
    (
      rawStep,
      index,
    ) => {
      if (!rawStep) {
        return;
      }

      const parsedOrder =
        Number(
          rawStep.step_order,
        );

      const stepOrder =
        Number.isFinite(
          parsedOrder,
        ) &&
        parsedOrder > 0
          ? parsedOrder
          : index + 1;

      const roleId =
        getWorkflowRoleId(
          rawStep,
        );

      const existing =
        grouped.get(
          stepOrder,
        );

      if (!existing) {
        grouped.set(
          stepOrder,
          {
            id:
              rawStep.id != null
                ? String(
                    rawStep.id,
                  )
                : `existing-${stepOrder}`,

            step_order:
              stepOrder,

            role_ids:
              roleId
                ? [roleId]
                : [],

            description:
              null,
          },
        );

        return;
      }

      if (
        roleId &&
        !existing.role_ids.includes(
          roleId,
        )
      ) {
        existing.role_ids.push(
          roleId,
        );
      }
    },
  );

  return Array.from(
    grouped.values(),
  )
    .sort(
      (
        a,
        b,
      ) =>
        a.step_order -
        b.step_order,
    )
    .map(
      (
        step,
        index,
      ): ApprovalWorkflowFormStep => ({
        id:
          String(
            step.id,
          ),

        step_order:
          index + 1,

        role_ids:
          normalizeRoleIds(
            step.role_ids,
          ),

        description:
          step.description ??
          null,
      }),
    );
}


// ======================================================================
// WORKFLOW ROLE ID
// ======================================================================

function getWorkflowRoleId(
  rawStep: any,
): string | null {
  if (
    rawStep.company_role_id != null
  ) {
    const id =
      String(
        rawStep.company_role_id,
      ).trim();

    return id || null;
  }

  if (
    rawStep.role_id != null
  ) {
    const id =
      String(
        rawStep.role_id,
      ).trim();

    return id || null;
  }

  if (
    rawStep.role?.id != null
  ) {
    const id =
      String(
        rawStep.role.id,
      ).trim();

    return id || null;
  }

  return null;
}


// ======================================================================
// APPROVER NAMES
// ======================================================================

export function getApproverNames(
  config: ApprovalConfig,
): string[] {
  const names: string[] =
    [];

  const workflow =
    Array.isArray(
      config.workflow_steps,
    )
      ? config.workflow_steps
      : [];

  for (
    const step of workflow
  ) {
    const roleName =
      step?.role?.name;

    if (
      typeof roleName !==
      "string"
    ) {
      continue;
    }

    const normalized =
      roleName.trim();

    if (
      normalized &&
      !names.includes(
        normalized,
      )
    ) {
      names.push(
        normalized,
      );
    }
  }

  return names;
}


// ======================================================================
// GET ROLES FOR CONFIG
// ======================================================================

function getRolesForConfig(
  config: ApprovalConfig,
  fallbackRoles: ApprovalCompanyRole[],
): ApprovalCompanyRole[] {
  const configRoles =
    Array.isArray(
      config.company_roles,
    )
      ? config.company_roles
      : [];

  const normalized =
    normalizeRoles(
      configRoles,
    );

  if (
    normalized.length > 0
  ) {
    return normalized;
  }

  return normalizeRoles(
    fallbackRoles,
  );
}


// ======================================================================
// NORMALIZE ROLES
// ======================================================================

function normalizeRoles(
  roles: ApprovalCompanyRole[],
): ApprovalCompanyRole[] {
  if (
    !Array.isArray(
      roles,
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
    const role of roles
  ) {
    if (
      !role ||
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

    map.set(
      id,
      {
        id,

        company_id:
          role.company_id != null
            ? String(
                role.company_id,
              ).trim() || null
            : null,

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
              ).trim() || null
            : null,

        is_active:
          role.is_active !== false,
      },
    );
  }

  return Array.from(
    map.values(),
  ).filter(
    (
      role,
    ) =>
      role.is_active !== false,
  );
}


// ======================================================================
// MERGE ROLES
// ======================================================================

function mergeRoles(
  current: ApprovalCompanyRole[],
  incoming: ApprovalCompanyRole[],
): ApprovalCompanyRole[] {
  return normalizeRoles([
    ...(Array.isArray(current)
      ? current
      : []),

    ...(Array.isArray(incoming)
      ? incoming
      : []),
  ]);
}


// ======================================================================
// COLLECT ROLES FROM TREE
// ======================================================================

function collectRolesFromFeatureTree(
  feature: ApprovalFeatureItem,
): ApprovalCompanyRole[] {
  const result:
    ApprovalCompanyRole[] =
    [];

  result.push(
    ...getRolesForConfig(
      feature.raw,
      [],
    ),
  );

  if (
    Array.isArray(
      feature.children,
    )
  ) {
    for (
      const child of
        feature.children
    ) {
      result.push(
        ...collectRolesFromFeatureTree(
          child,
        ),
      );
    }
  }

  return normalizeRoles(
    result,
  );
}


// ======================================================================
// FIND COMPANY ROOT
//
// Untuk Shared Navigator:
//
// Shared Level 3 + parent_id NULL
// adalah ROOT COMPANY CARD.
//
// Jadi function ini mengembalikan shared tersebut
// sebagai root, bukan null.
// ======================================================================

export function findCompanyRoot(
  config: ApprovalConfig,
  configs: ApprovalConfig[],
): ApprovalConfig | null {
  if (
    !config ||
    !config.menu
  ) {
    return null;
  }

  const normalized =
    uniqueApprovalConfigs(
      configs,
    );

  // --------------------------------------------------------------
  // Level 1 adalah root.
  // --------------------------------------------------------------

  if (
    getMenuLevel(config) === 1 &&
    getParentId(config) === null
  ) {
    return config;
  }

  // --------------------------------------------------------------
  // Shared Navigator adalah root.
  //
  // Level 3 + parent_id NULL.
  // --------------------------------------------------------------

  if (
    getMenuLevel(config) === 3 &&
    getParentId(config) === null
  ) {
    return config;
  }

  let current =
    config;

  const visited =
    new Set<string>();

  while (
    current &&
    current.menu
  ) {
    const currentId =
      getMenuId(current);

    if (
      visited.has(currentId)
    ) {
      return null;
    }

    visited.add(currentId);

    const parentId =
      getParentId(current);

    if (!parentId) {
      return null;
    }

    const parent =
      normalized.find(
        (
          item,
        ) =>
          getMenuId(item) ===
          parentId,
      );

    if (!parent) {
      return null;
    }

    // --------------------------------------------------------------
    // Parent Level 1.
    // --------------------------------------------------------------

    if (
      getMenuLevel(parent) === 1 &&
      getParentId(parent) === null
    ) {
      return parent;
    }

    // --------------------------------------------------------------
    // Parent Shared Navigator.
    // --------------------------------------------------------------

    if (
      getMenuLevel(parent) === 3 &&
      getParentId(parent) === null
    ) {
      return parent;
    }

    current =
      parent;
  }

  return null;
}


// ======================================================================
// DESCENDANT CHECK
// ======================================================================

export function isDescendantOf(
  config: ApprovalConfig,
  rootId: string,
  configs: ApprovalConfig[],
): boolean {
  if (
    !config ||
    !config.menu
  ) {
    return false;
  }

  const normalizedRootId =
    String(
      rootId,
    ).trim();

  if (
    !normalizedRootId
  ) {
    return false;
  }

  if (
    getMenuId(config) ===
    normalizedRootId
  ) {
    return true;
  }

  const normalized =
    uniqueApprovalConfigs(
      configs,
    );

  let currentId =
    getParentId(config);

  const visited =
    new Set<string>();

  while (
    currentId
  ) {
    if (
      visited.has(currentId)
    ) {
      return false;
    }

    visited.add(currentId);

    if (
      currentId ===
      normalizedRootId
    ) {
      return true;
    }

    const parent =
      normalized.find(
        (
          item,
        ) =>
          getMenuId(item) ===
          currentId,
      );

    if (!parent) {
      return false;
    }

    currentId =
      getParentId(parent);
  }

  return false;
}


// ======================================================================
// NORMALIZE ROLE IDS
// ======================================================================

export function normalizeRoleIds(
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
// NORMALIZE WORKFLOW STEPS
// ======================================================================

export function normalizeWorkflowSteps(
  steps:
    | ApprovalWorkflowFormStep[]
    | undefined = [],
): ApprovalWorkflowFormStep[] {
  if (
    !Array.isArray(
      steps,
    )
  ) {
    return [];
  }

  return [...steps]
    .sort(
      (
        a,
        b,
      ) =>
        Number(
          a?.step_order ?? 0,
        ) -
        Number(
          b?.step_order ?? 0,
        ),
    )
    .map(
      (
        step,
        index,
      ): ApprovalWorkflowFormStep => ({
        id:
          String(
            step.id,
          ),

        step_order:
          index + 1,

        role_ids:
          normalizeRoleIds(
            step.role_ids,
          ),

        description:
          step.description ??
          null,
      }),
    );
}


// ======================================================================
// GET SELECTED ROLE IDS
// ======================================================================

export function getSelectedRoleIds(
  steps:
    | ApprovalWorkflowFormStep[]
    | undefined,
): string[] {
  if (
    !Array.isArray(
      steps,
    )
  ) {
    return [];
  }

  return Array.from(
    new Set(
      steps.flatMap(
        (
          step,
        ) =>
          normalizeRoleIds(
            step?.role_ids,
          ),
      ),
    ),
  );
}


// ======================================================================
// WORKFLOW SUMMARY
// ======================================================================

export function getWorkflowSummary(
  config: ApprovalConfig,
): string {
  if (
    !config.need_approval
  ) {
    return "Tidak menggunakan approval";
  }

  const names =
    getApproverNames(
      config,
    );

  if (
    names.length === 0
  ) {
    return "Belum ada approver";
  }

  return names.join(
    ", ",
  );
}


// ======================================================================
// BUILD FEATURE TREE
//
// Generic tree builder.
//
// Untuk COMPANY card, root sudah dipisahkan terlebih dahulu.
// Untuk UNIT, root langsung menjadi feature.
// ======================================================================

export function buildApprovalFeatureTree(
  configs: ApprovalConfig[],
): ApprovalFeatureItem[] {
  if (
    !Array.isArray(configs) ||
    configs.length === 0
  ) {
    return [];
  }

  const normalized =
    uniqueApprovalConfigs(
      configs,
    );

  const roots =
    getRootConfigs(
      normalized,
    );

  return roots.map(
    (
      root,
    ) =>
      buildFeatureTree(
        root,
        normalized,
      ),
  );
}


// ======================================================================
// SORT COMPANY ROOT
//
// Level 1 tampil sesuai order.
// Shared Level 3 tampil sesuai order.
//
// Level tidak dijadikan aturan hierarchy.
// Hanya digunakan untuk urutan visual card.
// ======================================================================

function compareCompanyRootOrder(
  a: ApprovalConfig,
  b: ApprovalConfig,
): number {
  const orderA =
    getMenuOrder(a);

  const orderB =
    getMenuOrder(b);

  if (
    orderA !== orderB
  ) {
    return (
      orderA -
      orderB
    );
  }

  const levelA =
    getMenuLevel(a);

  const levelB =
    getMenuLevel(b);

  if (
    levelA !== levelB
  ) {
    return (
      levelA -
      levelB
    );
  }

  return getMenuLabel(a)
    .localeCompare(
      getMenuLabel(b),
    );
}


// ======================================================================
// MENU HELPERS
// ======================================================================

function getMenuId(
  config: ApprovalConfig,
): string {
  if (
    !config ||
    !config.menu
  ) {
    return "";
  }

  return String(
    config.menu.id ?? "",
  ).trim();
}


function getMenuLabel(
  config: ApprovalConfig,
): string {
  if (
    !config ||
    !config.menu
  ) {
    return "Menu";
  }

  return String(
    config.menu.label ??
      "Menu",
  ).trim();
}


function getMenuKey(
  config: ApprovalConfig,
): string | null {
  if (
    !config ||
    !config.menu
  ) {
    return null;
  }

  const value =
    config.menu.permission_key ??
    config.menu.key ??
    null;

  if (
    typeof value !==
    "string"
  ) {
    return null;
  }

  return (
    value.trim() ||
    null
  );
}


function getMenuIcon(
  config: ApprovalConfig,
): string | null {
  if (
    !config ||
    !config.menu
  ) {
    return null;
  }

  const value =
    config.menu.icon;

  if (
    typeof value !==
    "string"
  ) {
    return null;
  }

  return (
    value.trim() ||
    null
  );
}


function getMenuDescription(
  config: ApprovalConfig,
): string | null {
  if (
    !config ||
    !config.menu
  ) {
    return null;
  }

  const value =
    config.menu.description;

  if (
    typeof value !==
    "string"
  ) {
    return null;
  }

  return (
    value.trim() ||
    null
  );
}


function getParentId(
  config: ApprovalConfig,
): string | null {
  if (
    !config ||
    !config.menu ||
    config.menu.parent_id == null
  ) {
    return null;
  }

  const parentId =
    String(
      config.menu.parent_id,
    ).trim();

  return parentId || null;
}


function getMenuLevel(
  config: ApprovalConfig,
): number {
  if (
    !config ||
    !config.menu
  ) {
    return 0;
  }

  const level =
    Number(
      config.menu.level ?? 0,
    );

  return Number.isFinite(
    level,
  )
    ? level
    : 0;
}


function getMenuOrder(
  config: ApprovalConfig,
): number {
  if (
    !config ||
    !config.menu
  ) {
    return 0;
  }

  const order =
    Number(
      config.menu.order_number ??
        0,
    );

  return Number.isFinite(
    order,
  )
    ? order
    : 0;
}


// ======================================================================
// UNIT HELPERS
// ======================================================================

function getUnitIcon(
  unit: unknown,
): string | null {
  if (
    !unit ||
    typeof unit !==
      "object"
  ) {
    return null;
  }

  const value =
    unit as Record<
      string,
      unknown
    >;

  const icon =
    value.bidang_usaha_icon ??
    value.icon ??
    value.unit_icon ??
    null;

  return typeof icon ===
    "string"
    ? icon.trim() || null
    : null;
}


function getUnitDescription(
  unit: unknown,
): string | null {
  if (
    !unit ||
    typeof unit !==
      "object"
  ) {
    return null;
  }

  const value =
    unit as Record<
      string,
      unknown
    >;

  const description =
    value.bidang_usaha_keterangan ??
    value.keterangan ??
    value.description ??
    value.unit_description ??
    null;

  return typeof description ===
    "string"
    ? description.trim() || null
    : null;
}


// ======================================================================
// SORT CONFIG
// ======================================================================

function compareConfigOrder(
  a: ApprovalConfig,
  b: ApprovalConfig,
): number {
  const levelA =
    getMenuLevel(a);

  const levelB =
    getMenuLevel(b);

  if (
    levelA !== levelB
  ) {
    return (
      levelA -
      levelB
    );
  }

  const orderA =
    getMenuOrder(a);

  const orderB =
    getMenuOrder(b);

  if (
    orderA !== orderB
  ) {
    return (
      orderA -
      orderB
    );
  }

  return getMenuLabel(a)
    .localeCompare(
      getMenuLabel(b),
    );
}


// ======================================================================
// SORT FEATURE
// ======================================================================

function compareFeatureOrder(
  a: ApprovalFeatureItem,
  b: ApprovalFeatureItem,
): number {
  const levelA =
    Number(
      a.level ?? 0,
    );

  const levelB =
    Number(
      b.level ?? 0,
    );

  if (
    levelA !== levelB
  ) {
    return (
      levelA -
      levelB
    );
  }

  const orderA =
    Number(
      a.order_number ?? 0,
    );

  const orderB =
    Number(
      b.order_number ?? 0,
    );

  if (
    orderA !== orderB
  ) {
    return (
      orderA -
      orderB
    );
  }

  return String(
    a.label ?? "",
  ).localeCompare(
    String(
      b.label ?? "",
    ),
  );
}


// ======================================================================
// UNIQUE CONFIGS
// ======================================================================

function uniqueApprovalConfigs(
  configs: ApprovalConfig[],
): ApprovalConfig[] {
  if (
    !Array.isArray(
      configs,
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
    const config of configs
  ) {
    if (
      !config ||
      !config.menu
    ) {
      continue;
    }

    const menuId =
      getMenuId(config);

    if (!menuId) {
      continue;
    }

    const existing =
      map.get(menuId);

    if (!existing) {
      map.set(
        menuId,
        config,
      );

      continue;
    }

    // --------------------------------------------------------------
    // Configured selalu menang.
    // --------------------------------------------------------------

    if (
      !existing.configured &&
      config.configured
    ) {
      map.set(
        menuId,
        config,
      );
    }
  }

  return Array.from(
    map.values(),
  ).sort(
    compareConfigOrder,
  );
}


// ======================================================================
// UNIQUE FEATURES
// ======================================================================

function uniqueFeatureItems(
  features: ApprovalFeatureItem[],
): ApprovalFeatureItem[] {
  if (
    !Array.isArray(
      features,
    )
  ) {
    return [];
  }

  const map =
    new Map<
      string,
      ApprovalFeatureItem
    >();

  for (
    const feature of features
  ) {
    if (
      !feature ||
      !feature.id
    ) {
      continue;
    }

    if (
      !map.has(
        feature.id,
      )
    ) {
      map.set(
        feature.id,
        feature,
      );
    }
  }

  return Array.from(
    map.values(),
  ).sort(
    compareFeatureOrder,
  );
}

