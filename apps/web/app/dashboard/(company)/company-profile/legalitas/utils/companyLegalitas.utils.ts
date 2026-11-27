import type { CompanyLegalitas, CompanyLegalitasForm } from "../types/companyLegalitas.types";

export function getCompanyLegalitasStatus(row: CompanyLegalitas): CompanyLegalitas["status"] {
  if (!row.tanggal_berakhir) return "no_expiry";
  const expiry = new Date(`${row.tanggal_berakhir.slice(0, 10)}T23:59:59`);
  const daysLeft = Math.ceil((expiry.getTime() - Date.now()) / 86_400_000);
  if (daysLeft < 0) return "expired";
  if (daysLeft <= 30) return "warning";
  return "aktif";
}

export function toCompanyLegalitasForm(row?: CompanyLegalitas | null): CompanyLegalitasForm {
  return {
    nama: row?.nama ?? "",
    nomor: row?.nomor ?? "",
    tanggal_terbit: row?.tanggal_terbit?.slice(0, 10) ?? "",
    tanggal_berakhir: row?.tanggal_berakhir?.slice(0, 10) ?? "",
    instansi_penerbit: row?.instansi_penerbit ?? "",
    nama_notaris: row?.nama_notaris ?? "",
    kedudukan_notaris: row?.kedudukan_notaris ?? "",
    klasifikasi: row?.klasifikasi ?? "",
    kualifikasi: row?.kualifikasi ?? "",
    keterangan: row?.keterangan ?? "",
    file_url: row?.file_url ?? "",
  };
}

export function formatCompanyLegalitasDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

export function resolveCompanyLegalitasFile(value?: string | null) {
  if (!value?.trim()) return "";
  if (/^https?:\/\//i.test(value)) return value;
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
  const origin = api.replace(/\/api\/?$/, "").replace(/\/$/, "");
  return `${origin}${value.startsWith("/") ? "" : "/"}${value}`;
}
