//========================================================
// D:\aruna\apps\web\app\admin\settings\template-documents\page.tsx
// TITAN 2026 – DOCUMENT CONTROL CENTER (INLINE FORM VERSION)
//========================================================

"use client";

import { useEffect, useState } from "react";
import AdminGuard from "../../adminGuard";
import PageHeader from "@/components/ui/common/PageHeader";
import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";
import StatusPill from "@/components/ui/common/StatusPill";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";

import {
  FileText,
  Upload,
  Trash2,
  RefreshCw,
  CheckCircle,
  XCircle,
} from "lucide-react";

interface TemplateMeta {
  id: number;
  name: string;
  description?: string;
  file_path?: string;
  file_name?: string;
  mime_type?: string;
  file_size?: number;
  is_active: boolean;
}

export default function TemplateDocumentsPage() {
  const [templates, setTemplates] = useState<TemplateMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);

  // INLINE FORM STATE
  const [openForm, setOpenForm] = useState(false);
  const [formName, setFormName] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formFiles, setFormFiles] = useState<File[]>([]);
  const [formKode, setFormKode] = useState("");
  const [formJenis, setFormJenis] = useState("");
  const [saving, setSaving] = useState(false);

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
     const BASE_URL = API.replace("/api", "");

  /* ================= LOAD ================= */
  const loadTemplates = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/admin/settings/templates`, {
        credentials: "include",
      });
      const json = await res.json();
      setTemplates(Array.isArray(json.data) ? json.data : []);
    } catch {
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  /* ================= TOGGLE ACTIVE ================= */
  const toggleActive = async (id: number) => {
    setProcessingId(id);
    await fetch(`${API}/admin/settings/templates/${id}/toggle`, {
      method: "PATCH",
      credentials: "include",
    });
    await loadTemplates();
    setProcessingId(null);
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id: number) => {
    if (!confirm("Yakin hapus template ini?")) return;
    setProcessingId(id);
    await fetch(`${API}/admin/settings/templates/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    await loadTemplates();
    setProcessingId(null);
  };

  /* ================= UPLOAD ================= */
  const handleUpload = async () => {
    if (!formName || formFiles.length === 0) return;

    setSaving(true);

    const formData = new FormData();
    formData.append("name", formName);
    formData.append("description", formDesc);
    formData.append("kode", formKode);
    formData.append("jenis", formJenis);
    formData.append("file", formFiles[0]);

    await fetch(`${API}/admin/settings/templates`, {
      method: "POST",
      body: formData,
      credentials: "include",
    });

    // RESET
    setFormName("");
    setFormDesc("");
    setFormFiles([]);
    setFormKode("");
    setFormJenis("");
    setOpenForm(false);

    await loadTemplates();
    setSaving(false);
  };

  /* ================================================= */

  return (
    <AdminGuard>
      <div className="space-y-10">

        <PageHeader
          title="Document Template Control Center"
          subtitle="Kelola seluruh template dokumen sistem Aruna"
          icon={<FileText size={28} />}
          actions={
            !openForm && (
              <ActionButton
                icon={Upload}
                onClick={() => setOpenForm(true)}
              >
                Upload Template
              </ActionButton>
            )
          }
        />

        {/* ================= INLINE FORM ================= */}
{openForm && (
  <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-6 space-y-6">

    {/* ROW 1 — 1:1:2 */}
    <div className="grid md:grid-cols-4 gap-4">
      <div className="md:col-span-1">
        <TextInput
          label="Kode Template"
          value={formKode}
          onChange={(v) => setFormKode(v as string)}
          placeholder="invoice_default"
        />
      </div>

      <div className="md:col-span-1">
        <TextInput
          label="Jenis Dokumen"
          value={formJenis}
          onChange={(v) => setFormJenis(v as string)}
          placeholder="invoice"
        />
      </div>

      <div className="md:col-span-2">
        <TextInput
          label="Nama Template"
          value={formName}
          onChange={(v) => setFormName(v as string)}          
          placeholder="Contoh: Template Invoice Default"
          required
        />
      </div>
    </div>

    {/* ROW 2 — DESKRIPSI (TIDAK TERLALU TINGGI) */}
    <div>
      <TextAreaInput
        label="Deskripsi"
        value={formDesc}
        onChange={setFormDesc}
        rows={2} // lebih pendek
      />
    </div>

{/* ROW 3 — FILE */}
<div>
  <UploadDocumentField
    label="File Template"
    layout="horizontal"
    compact
    multiple={false}
    value={formFiles}
    onChange={setFormFiles}
    accept=".doc,.docx,.pdf"
  />
</div>

{/* ROW 4 — ACTION BUTTONS */}
<div className="flex justify-end gap-2 pt-3">
  <ActionButton
    variant="outline"
    onClick={() => setOpenForm(false)}
  >
    Batal
  </ActionButton>

  <ActionButton
    icon={Upload}
    disabled={saving || !formName || formFiles.length === 0}
    onClick={handleUpload}
  >
    {saving ? "Uploading..." : "Upload"}
  </ActionButton>
</div>

  </div>
)}

        {/* ================= LIST ================= */}
        {loading && <p className="opacity-60">Memuat template...</p>}

        {!loading && templates.length === 0 && (
          <EmptyState
            title="Belum Ada Template"
            description="Upload template pertama untuk mulai sistem dokumen."
          />
        )}

        {!loading && templates.length > 0 && (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
{templates.map((tpl) => (
  <InteractiveCard key={tpl.id} className="p-6 space-y-4">

    <div>
      <h3 className="text-lg font-semibold">{tpl.name}</h3>
      <p className="text-sm opacity-60 line-clamp-2">
        {tpl.description || "Tanpa deskripsi"}
      </p>
    </div>

    <div className="flex justify-between items-center">
      <StatusPill
        status={tpl.is_active ? "active" : "inactive"}
      />

      {tpl.file_path ? (
        <a
          href={`${BASE_URL}/${tpl.file_path.replace(/\\/g, "/")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-teal-600 hover:text-teal-700 transition"
        >
          {tpl.file_name}
        </a>
      ) : (
        <span className="text-sm opacity-40">
          Tidak ada file
        </span>
      )}
    </div>

    <div className="flex gap-2 pt-2 flex-wrap">
      <ActionButton
        size="sm"
        icon={tpl.is_active ? XCircle : CheckCircle}
        variant="outline"
        disabled={processingId === tpl.id}
        onClick={() => toggleActive(tpl.id)}
      >
        {tpl.is_active ? "Nonaktifkan" : "Aktifkan"}
      </ActionButton>

      <ActionButton
        size="sm"
        icon={RefreshCw}
        variant="outline"
        disabled={processingId === tpl.id}
      >
        Replace
      </ActionButton>

      <ActionButton
        size="sm"
        icon={Trash2}
        variant="danger"
        disabled={processingId === tpl.id}
        onClick={() => handleDelete(tpl.id)}
      >
        Hapus
      </ActionButton>
    </div>

  </InteractiveCard>
))}
          </div>
        )}
      </div>
    </AdminGuard>
  );
}