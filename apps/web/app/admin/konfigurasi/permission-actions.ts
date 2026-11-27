//====================================================
//apps\web\app\admin\konfigurasi\permission-actions.ts
//====================================================

export const STANDARD_PERMISSION_ACTIONS = [
  {
    value: "read",
    label: "Lihat",
    description: "Mengizinkan pengguna melihat data pada fitur ini.",
  },
  {
    value: "create",
    label: "Tambah",
    description: "Mengizinkan pengguna membuat data baru.",
  },
  {
    value: "update",
    label: "Ubah",
    description: "Mengizinkan pengguna mengubah data.",
  },
  {
    value: "delete",
    label: "Hapus",
    description: "Mengizinkan pengguna menghapus data.",
  },
  {
    value: "approve",
    label: "Setujui",
    description: "Mengizinkan persetujuan. Pejabat diatur oleh Approval Engine.",
  },
  {
    value: "export",
    label: "Ekspor",
    description: "Mengizinkan pengguna mengekspor data.",
  },
] as const;

export type StandardPermissionAction =
  (typeof STANDARD_PERMISSION_ACTIONS)[number]["value"];

/** `manage` hanya dipertahankan untuk membaca dan mencabut izin lama. */
export type PermissionAction = StandardPermissionAction | "manage";

export function getPermissionActionLabel(action: PermissionAction): string {
  if (action === "manage") return "Kelola penuh (izin lama)";
  return STANDARD_PERMISSION_ACTIONS.find((item) => item.value === action)?.label ?? action;
}
