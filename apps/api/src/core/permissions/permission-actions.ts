export const STANDARD_PERMISSION_ACTIONS = [
  "read",
  "create",
  "update",
  "delete",
  "approve",
  "export",
] as const;

export type StandardPermissionAction =
  (typeof STANDARD_PERMISSION_ACTIONS)[number];

export function isStandardPermissionAction(
  action: string,
): action is StandardPermissionAction {
  return STANDARD_PERMISSION_ACTIONS.includes(
    action as StandardPermissionAction,
  );
}
