//======================================================================================
//apps\web\shared\base-features\rfq-center\execution-shared\utils\rfq-execution.utils.ts
//======================================================================================

export const statusLabel: Record<string, string> = { PREPARATION: "Persiapan", IN_PROGRESS: "Sedang berjalan", UNDER_REVIEW: "Menunggu pemeriksaan", REVISION_REQUIRED: "Ada tanggapan", COMPLETED: "Selesai", CANCELLED: "Dibatalkan" };
export const statusColor: Record<string, "blue" | "green" | "amber" | "orange" | "gray"> = { PREPARATION: "blue", IN_PROGRESS: "blue", UNDER_REVIEW: "amber", REVISION_REQUIRED: "orange", COMPLETED: "green", CANCELLED: "gray" };
export const milestoneLabel: Record<string, string> = { PENDING: "Belum dimulai", IN_PROGRESS: "Sedang berjalan", SUBMITTED: "Menunggu persetujuan", REVISION_REQUIRED: "Perlu ditindaklanjuti", COMPLETED: "Selesai" };
export const milestoneApprovalLimit = (title?: string) => /pelaksanaan\s+pekerjaan/i.test(title ?? "") ? 3 : 1;
export const handoverLabel: Record<string, string> = { SUBMITTED: "Menunggu pemeriksaan", REVISION_REQUIRED: "Ada tanggapan", ACCEPTED: "Diterima" };
export const dateLabel = (value?: string | null) => value ? new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(value)) : "Belum ditetapkan";
export const money = (value: unknown) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value ?? 0));
