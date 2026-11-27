import type { CompanyLegalitas, CompanyLegalitasForm } from "../types/companyLegalitas.types";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

async function readData(response: Response) {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(", ") : payload?.message;
    throw new Error(message || "Permintaan legalitas gagal.");
  }
  return payload?.data ?? payload;
}

export async function fetchCompanyLegalitas() {
  const response = await fetch(`${API}/company/legalitas`, { credentials: "include", cache: "no-store" });
  const data = await readData(response);
  return (Array.isArray(data) ? data : []) as CompanyLegalitas[];
}

export async function uploadCompanyLegalitasFile(file: File) {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch(`${API}/upload/company-legalitas`, { method: "POST", credentials: "include", body });
  const data = await readData(response);
  const fileUrl = String(data?.url ?? data?.path ?? data?.filePath ?? "");
  if (!fileUrl) throw new Error("Unggahan berhasil tetapi lokasi file tidak diterima.");
  return fileUrl;
}

function payload(form: CompanyLegalitasForm, fileUrl?: string | null) {
  return {
    nama: form.nama.trim(),
    nomor: form.nomor.trim() || null,
    tanggal_terbit: form.tanggal_terbit || null,
    tanggal_berakhir: form.tanggal_berakhir || null,
    instansi_penerbit: form.instansi_penerbit.trim() || null,
    nama_notaris: form.nama_notaris.trim() || null,
    kedudukan_notaris: form.kedudukan_notaris.trim() || null,
    klasifikasi: form.klasifikasi.trim() || null,
    kualifikasi: form.kualifikasi.trim() || null,
    keterangan: form.keterangan.trim() || null,
    file_url: fileUrl === undefined ? form.file_url || null : fileUrl,
  };
}

export async function createCompanyLegalitas(form: CompanyLegalitasForm, fileUrl?: string | null) {
  const response = await fetch(`${API}/company/legalitas`, {
    method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload(form, fileUrl)),
  });
  return readData(response) as Promise<CompanyLegalitas>;
}

export async function updateCompanyLegalitas(id: string, form: CompanyLegalitasForm, fileUrl?: string | null) {
  const response = await fetch(`${API}/company/legalitas/${encodeURIComponent(id)}`, {
    method: "PUT", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload(form, fileUrl)),
  });
  return readData(response) as Promise<CompanyLegalitas>;
}

export async function deleteCompanyLegalitas(id: string, password?: string) {
  const response = await fetch(`${API}/company/legalitas/${encodeURIComponent(id)}`, {
    method: "DELETE", credentials: "include", headers: password ? { "tenant-password": password } : undefined,
  });
  return readData(response);
}
