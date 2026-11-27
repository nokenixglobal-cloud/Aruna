export interface AdminSettingsMenuNode {
  route?: string | null;
  children?: AdminSettingsMenuNode[] | null;
}

export type AdminSettingsAccessState = "checking" | "allowed" | "denied" | "error";
