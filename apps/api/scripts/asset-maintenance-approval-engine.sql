-- Migrate pending asset-maintenance approvals from companies.approvals
-- into Approval Engine after its system/company configuration and workflow exist.
WITH maintenance_menu AS (
  SELECT id
  FROM core.menus
  WHERE is_active = TRUE
    AND LOWER(TRIM(TRAILING '/' FROM COALESCE(route, ''))) LIKE '%/assets/perawatan'
  ORDER BY is_base_menu DESC, order_number ASC
  LIMIT 1
), eligible_legacy_requests AS (
  SELECT DISTINCT ON (legacy.company_id, legacy.entity_id)
         legacy.company_id,
         legacy.entity_id AS reference_id,
         legacy.requested_by AS requester_id,
         menu.id AS menu_id
  FROM companies.approvals legacy
  CROSS JOIN maintenance_menu menu
  INNER JOIN assets.asset_maintenance maintenance
    ON maintenance.id = legacy.entity_id
   AND maintenance.company_id = legacy.company_id
   AND maintenance.status = 'pending_approval'
  INNER JOIN companies.approval_config system_config
    ON system_config.company_id IS NULL
   AND system_config.menu_id = menu.id
   AND system_config.support_approval = TRUE
  INNER JOIN companies.approval_config company_config
    ON company_config.company_id = legacy.company_id
   AND company_config.menu_id = menu.id
   AND company_config.need_approval = TRUE
  INNER JOIN companies.approval_workflows workflow
    ON workflow.company_id = legacy.company_id
   AND workflow.menu_id = menu.id
  INNER JOIN core.company_roles role
    ON role.id = workflow.company_role_id
   AND role.company_id = workflow.company_id
   AND role.is_active = TRUE
  WHERE legacy.entity_type = 'asset_maintenance'
    AND legacy.status = 'pending'
  ORDER BY legacy.company_id, legacy.entity_id, legacy.created_at DESC
)
INSERT INTO companies.approval_requests (
  company_id, menu_id, reference_id, requester_id, status
)
SELECT legacy.company_id, legacy.menu_id, legacy.reference_id, legacy.requester_id, 'pending'
FROM eligible_legacy_requests legacy
WHERE NOT EXISTS (
  SELECT 1
  FROM companies.approval_requests request
  WHERE request.company_id = legacy.company_id
    AND request.menu_id = legacy.menu_id
    AND request.reference_id = legacy.reference_id
    AND request.status = 'pending'
);

INSERT INTO companies.approval_request_steps (
  approval_request_id, company_role_id, step_order, status
)
SELECT request.id, workflow.company_role_id, workflow.step_order, 'pending'
FROM companies.approval_requests request
INNER JOIN core.menus menu ON menu.id = request.menu_id
INNER JOIN companies.approval_workflows workflow
  ON workflow.company_id = request.company_id
 AND workflow.menu_id = request.menu_id
INNER JOIN core.company_roles role
  ON role.id = workflow.company_role_id
 AND role.company_id = workflow.company_id
 AND role.is_active = TRUE
INNER JOIN companies.approvals legacy
  ON legacy.company_id = request.company_id
 AND legacy.entity_id = request.reference_id
 AND legacy.entity_type = 'asset_maintenance'
 AND legacy.status = 'pending'
WHERE request.status = 'pending'
  AND LOWER(TRIM(TRAILING '/' FROM COALESCE(menu.route, ''))) LIKE '%/assets/perawatan'
  AND EXISTS (
    SELECT 1
    FROM assets.asset_maintenance maintenance
    WHERE maintenance.id = request.reference_id
      AND maintenance.company_id = request.company_id
      AND maintenance.status = 'pending_approval'
  )
  AND NOT EXISTS (
    SELECT 1
    FROM companies.approval_request_steps step
    WHERE step.approval_request_id = request.id
      AND step.company_role_id = workflow.company_role_id
      AND step.step_order = workflow.step_order
  );
