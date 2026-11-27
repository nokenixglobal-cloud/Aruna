-- Copy pending member mutations from the legacy approvals table into Approval Engine.
-- Run after system approval support, company configuration, and workflows are ready.
-- This script is idempotent; legacy rows are retained for audit.
WITH legacy_mutations AS (
  SELECT DISTINCT ON (legacy.company_id, legacy.entity_id)
         legacy.company_id,
         legacy.entity_id AS reference_id,
         legacy.requested_by AS requester_id,
         mutation.jenis_mutasi,
         CASE mutation.jenis_mutasi
           WHEN 'masuk' THEN '/anggota-shu/mutasi/mutasi-masuk'
           WHEN 'keluar' THEN '/anggota-shu/mutasi/mutasi-keluar'
           WHEN 'perubahan_status' THEN '/anggota-shu/mutasi/perubahan-status'
         END AS route_suffix
  FROM companies.approvals legacy
  INNER JOIN koperasi.anggota_mutasi mutation
    ON mutation.id = legacy.entity_id
  INNER JOIN koperasi.anggota member
    ON member.id = mutation.anggota_id
   AND member.company_id = legacy.company_id
  WHERE legacy.entity_type = 'anggota_mutasi'
    AND legacy.status = 'pending'
    AND mutation.status_approval = 'pending'
  ORDER BY legacy.company_id, legacy.entity_id, legacy.created_at DESC
), resolved_menus AS (
  SELECT mutation.company_id,
         mutation.reference_id,
         mutation.requester_id,
         menu.id AS menu_id
  FROM legacy_mutations mutation
  CROSS JOIN LATERAL (
    SELECT candidate.id
    FROM core.menus candidate
    LEFT JOIN companies.approval_config system_config
      ON system_config.company_id IS NULL AND system_config.menu_id = candidate.id
    LEFT JOIN companies.approval_config company_config
      ON company_config.company_id = mutation.company_id AND company_config.menu_id = candidate.id
    WHERE candidate.is_active = TRUE
      AND (
        regexp_replace(LOWER(BTRIM(COALESCE(candidate.route, ''))), '/+$', '')
          LIKE '%' || mutation.route_suffix
        OR regexp_replace(LOWER(BTRIM(COALESCE(candidate.route, ''))), '/+$', '')
          LIKE '%/anggota-shu/mutasi'
      )
    ORDER BY CASE
               WHEN system_config.support_approval = TRUE AND company_config.need_approval = TRUE THEN 0
               WHEN system_config.support_approval = TRUE THEN 1
               ELSE 2
             END,
             CASE
               WHEN regexp_replace(LOWER(BTRIM(COALESCE(candidate.route, ''))), '/+$', '')
                    LIKE '%' || mutation.route_suffix THEN 0
               ELSE 1
             END,
             LENGTH(candidate.route) ASC
    LIMIT 1
  ) menu
  WHERE mutation.route_suffix IS NOT NULL
), eligible_requests AS (
  SELECT DISTINCT menu.company_id,
         menu.reference_id,
         menu.requester_id,
         menu.menu_id
  FROM resolved_menus menu
  INNER JOIN companies.approval_config system_config
    ON system_config.company_id IS NULL
   AND system_config.menu_id = menu.menu_id
   AND system_config.support_approval = TRUE
  INNER JOIN companies.approval_config company_config
    ON company_config.company_id = menu.company_id
   AND company_config.menu_id = menu.menu_id
   AND company_config.need_approval = TRUE
  WHERE EXISTS (
    SELECT 1
    FROM companies.approval_workflows workflow
    INNER JOIN core.company_roles role
      ON role.id = workflow.company_role_id
     AND role.company_id = workflow.company_id
     AND role.is_active = TRUE
    WHERE workflow.company_id = menu.company_id
      AND workflow.menu_id = menu.menu_id
  )
)
INSERT INTO companies.approval_requests (
  company_id, menu_id, reference_id, requester_id, status
)
SELECT eligible.company_id, eligible.menu_id, eligible.reference_id,
       eligible.requester_id, 'pending'
FROM eligible_requests eligible
WHERE NOT EXISTS (
  SELECT 1
  FROM companies.approval_requests request
  WHERE request.company_id = eligible.company_id
    AND request.menu_id = eligible.menu_id
    AND request.reference_id = eligible.reference_id
    AND request.status = 'pending'
);

INSERT INTO companies.approval_request_steps (
  approval_request_id, company_role_id, step_order, status
)
SELECT request.id, workflow.company_role_id, workflow.step_order, 'pending'
FROM companies.approval_requests request
INNER JOIN companies.approval_workflows workflow
  ON workflow.company_id = request.company_id
 AND workflow.menu_id = request.menu_id
INNER JOIN core.company_roles role
  ON role.id = workflow.company_role_id
 AND role.company_id = workflow.company_id
 AND role.is_active = TRUE
WHERE request.status = 'pending'
  AND EXISTS (
    SELECT 1
    FROM companies.approvals legacy
    INNER JOIN koperasi.anggota_mutasi mutation
      ON mutation.id = legacy.entity_id
    WHERE legacy.company_id = request.company_id
      AND legacy.entity_id = request.reference_id
      AND legacy.entity_type = 'anggota_mutasi'
      AND legacy.status = 'pending'
      AND mutation.status_approval = 'pending'
  )
  AND NOT EXISTS (
    SELECT 1
    FROM companies.approval_request_steps step
    WHERE step.approval_request_id = request.id
      AND step.company_role_id = workflow.company_role_id
      AND step.step_order = workflow.step_order
  );
