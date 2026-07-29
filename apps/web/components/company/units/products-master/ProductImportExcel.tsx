//==================================================================================
// D:\aruna\apps\web\components\company\units\products-master\ProductImportExcel.tsx
//==================================================================================

"use client";

import { useState } from "react";
import { Upload, FileSpreadsheet, CheckCircle } from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import BaseModal from "@/components/modals/BaseModal";

/* ================= TYPES ================= */

interface Props {
  unitId: string;
  apiEndpoint: string;
	onSuccess?: () => void; 
}

/* ================= PAGE ================= */

export default function ProductImportExcel({
  unitId,
  apiEndpoint,
	onSuccess,
}: Props) {

  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<any>(null);

  /* ================= HANDLER ================= */

  const handleUpload = async () => {
    if (!file) {
      alert("Pilih file Excel dulu");
      return;
    }

    setLoading(true);

    try {
      const fd = new FormData();
      fd.append("file", file);

      const res = await fetch(`${apiEndpoint}/import?unit_uuid=${unitId}`, {
        method: "POST",
        credentials: "include",
        body: fd,
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || "Gagal import");
      }

      setResult(json);
      setOpen(true);
      setFile(null);
			if (onSuccess) onSuccess();

    } catch (err: any) {
      alert(err.message || "Import gagal");
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <>
      {/* BUTTON */}
      <div className="flex items-center gap-2">
				<ActionButton
					variant="secondary"
					icon={FileSpreadsheet}
					asFilePicker
					accept=".xlsx,.xls"
					onFileSelect={(file) => {
						setFile(file);
					}}
				>
					Pilih Excel
				</ActionButton>

        <ActionButton
          variant="secondary"
          icon={Upload}
          loading={loading}
          disabled={!file || loading}
          onClick={handleUpload}
        >
          Import
        </ActionButton>
      </div>

      {/* FILE INFO */}
      {file && (
        <div className="text-sm text-slate-500 mt-2">
          File: <b>{file.name}</b>
        </div>
      )}

      {/* RESULT MODAL */}
      <BaseModal
        open={open}
        onClose={() => setOpen(false)}
        title={
          result?.failed > 0
            ? "Import Selesai (Ada Error)"
            : "Import Berhasil"
        }
      >
        <div className="space-y-4 text-sm">

          {/* SUMMARY */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-green-50 border border-green-200 rounded p-2">
              <p className="text-xs text-slate-500">Produk</p>
              <p className="font-semibold text-green-600 text-lg">
                {result?.total_products || 0}
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded p-2">
              <p className="text-xs text-slate-500">Variant</p>
              <p className="font-semibold text-blue-600 text-lg">
                {result?.total_variants || 0}
              </p>
            </div>

            <div className="bg-red-50 border border-red-200 rounded p-2">
              <p className="text-xs text-slate-500">Gagal</p>
              <p className="font-semibold text-red-600 text-lg">
                {result?.failed || 0}
              </p>
            </div>
          </div>

          {/* SUCCESS MESSAGE */}
          {result?.failed === 0 && (
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle size={18} />
              Semua data berhasil diimport tanpa error
            </div>
          )}

          {/* ERROR TABLE */}
          {result?.errors?.length > 0 && (
            <div className="border-t pt-3">
              <p className="font-semibold text-red-600 mb-2">
                Detail Error
              </p>

              <div className="max-h-[300px] overflow-auto border rounded">
                <table className="w-full text-xs">
                  <thead className="bg-slate-100 sticky top-0 z-10">
                    <tr>
                      <th className="text-left p-2 w-[60px]">Baris</th>
                      <th className="text-left p-2">Error</th>
                    </tr>
                  </thead>

                  <tbody>
                    {result.errors.map((e: any, i: number) => (
                      <tr key={i} className="border-t hover:bg-red-50">
                        <td className="p-2 font-medium">{e.row}</td>
                        <td className="p-2 text-red-600">
                          {e.error}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        <div className="flex justify-end mt-6">
          <ActionButton
            variant="secondary"
            onClick={() => setOpen(false)}
          >
            OK
          </ActionButton>
        </div>
        </div>
      </BaseModal>
    </>
  );
}