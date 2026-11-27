//=======================================================
// apps\web\app\dashboard\anggota-shu\rat\agenda\page.tsx
//=======================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ClipboardList,
  Plus,
  ArrowLeft,
  Pencil,
  Trash2,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import CartTable, { TableColumn } from "@/components/company/units/pos-penjualan/CartTable";
import BaseModal from "@/components/modals/BaseModal";
import TextInput from "@/components/ui/forms/TextInput";
import TextAreaInput from "@/components/ui/forms/TextAreaInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect"; 

/* =========================
 * TYPES
 * ========================= */
type Agenda = {
  id: string;
  judul: string;
  deskripsi?: string;
  jenis: "voting" | "aklamasi" | "laporan";
  status: "draft" | "aktif" | "selesai";
  urutan: number;
};

type JadwalOption = {
  id: string;
  tahun_buku: number;
  tanggal_mulai: string | null;
  tanggal_selesai: string | null;
};

export default function RatAgendaPage() {
  const router = useRouter();
  const search = useSearchParams();
  const ratJadwalId = search.get("rat_jadwal_id");

  /* =========================
   * DATA STATE
   * ========================= */
  const [rows, setRows] = useState<Agenda[]>([]);
  const [loading, setLoading] = useState(true);

	const [jadwalList, setJadwalList] = useState<JadwalOption[]>([]);
	const [selectedJadwalId, setSelectedJadwalId] = useState<string | null>(null);	
  /* =========================
   * UI STATE (MASTER PATTERN)
   * ========================= */
  const [openForm, setOpenForm] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [editing, setEditing] = useState<Agenda | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  /* =========================
   * FORM STATE
   * ========================= */
  const [form, setForm] = useState({
    judul: "",
    deskripsi: "",
    jenis: "voting" as "voting" | "aklamasi" | "laporan",
    urutan: 1,
  });


	useEffect(() => {
		async function fetchJadwal() {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/koperasi/rat/jadwal`,
				{ credentials: "include" }
			);
			if (!res.ok) return;

			const json = await res.json();
			setJadwalList(json.data || []);
		}

		fetchJadwal();
	}, []);	

  /* =========================
   * FETCH
   * ========================= */
  const fetchAgenda = async () => {
    if (!ratJadwalId) return;

    setLoading(true);
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/rat/keputusan/${ratJadwalId}`,
      { credentials: "include", cache: "no-store" }
    );

    if (res.ok) {
      const data = await res.json();
      setRows(Array.isArray(data) ? data : []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAgenda();
  }, [ratJadwalId]);

  /* =========================
   * HANDLERS
   * ========================= */
  const openAdd = () => {
    setEditing(null);
    setForm({
      judul: "",
      deskripsi: "",
      jenis: "voting",
      urutan: rows.length + 1,
    });
    setOpenForm(true);
  };

  const openEdit = (row: Agenda) => {
    setEditing(row);
    setForm({
      judul: row.judul,
      deskripsi: row.deskripsi ?? "",
      jenis: row.jenis,
      urutan: row.urutan,
    });
    setOpenForm(true);
  };

	const submitForm = async () => {
			alert(selectedJadwalId);
		if (!selectedJadwalId) {
			alert("RAT Jadwal belum dipilih");
			return;
		}

		try {
			const payload = {
				...form,
				rat_jadwal_id: selectedJadwalId,
			};

			const url = editing
				? `${process.env.NEXT_PUBLIC_API_URL}/koperasi/rat/keputusan/${editing.id}`
				: `${process.env.NEXT_PUBLIC_API_URL}/koperasi/rat/keputusan`;

			const res = await fetch(url, {
				method: editing ? "PUT" : "POST",
				credentials: "include",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});

			if (!res.ok) {
				const err = await res.text();
				console.error("GAGAL SIMPAN AGENDA:", err);
				alert("Gagal menyimpan agenda. Cek data atau koneksi.");
				return;
			}

			// ✅ sukses
			setOpenForm(false);
			setEditing(null);
			await fetchAgenda();
		} catch (error) {
			console.error("ERROR SUBMIT AGENDA:", error);
			alert("Terjadi kesalahan saat menyimpan agenda.");
		}
	};


  const confirmDelete = (id: string) => {
    setDeleteId(id);
    setOpenModal(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/rat/keputusan/${deleteId}`,
      {
        method: "DELETE",
        credentials: "include",
      }
    );

    setDeleteId(null);
    setOpenModal(false);
    fetchAgenda();
  };

  /* =========================
   * TABLE
   * ========================= */
  const columns: TableColumn<Agenda>[] = [
    { key: "urutan", label: "Urutan", width: "80px", align: "center" },
    { key: "judul", label: "Judul Agenda" },
    { key: "jenis", label: "Jenis", width: "140px", align: "center" },
    { key: "status", label: "Status", width: "140px", align: "center" },
    {
      key: "id",
      label: "Aksi",
      width: "140px",
      align: "center",
      render: (row) => (
        <div className="flex justify-center gap-2">
          <ActionButton
            size="sm"
            variant="secondary"
            icon={<Pencil size={14} />}
            onClick={() => openEdit(row)}
          />
          <ActionButton
            size="sm"
            variant="destructive"
            icon={<Trash2 size={14} />}
            onClick={() => confirmDelete(row.id)}
          />
        </div>
      ),
    },
  ];

  /* =========================
   * RENDER
   * ========================= */
  return (
    <div className="px-4 pb-24 space-y-8">
      <PageHeader
        title="Agenda RAT"
        subtitle="Agenda keputusan yang akan disahkan"
        icon={<ClipboardList size={20} />}
        actions={
          <ActionButton
            variant="secondary"
            icon={<ArrowLeft size={14} />}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* === TOMBOL TAMBAH (KIRI, MASTER PATTERN) === */}
      {!openForm && (
        <ActionButton
          className="min-w-[160px]"
          icon={<Plus size={14} />}
          onClick={openAdd}
        >
          Tambah Agenda
        </ActionButton>
      )}

			{/* === INLINE FORM === */}
			{openForm && (
				<div className="rounded-xl border border-slate-200 dark:border-slate-700 p-6 space-y-4">
					<div className="grid grid-cols-3 gap-3">
						<SearchableSelect
							label="Jadwal RAT"
							value={selectedJadwalId ?? ""}
							options={jadwalList.map((j) => ({
								value: j.id,
								label: j.tanggal_mulai
									? new Intl.DateTimeFormat("id-ID", {
											day: "2-digit",
											month: "long",
											year: "numeric",
											hour: "2-digit",
											minute: "2-digit",
											hour12: false,
											timeZone: "Asia/Jayapura",
										}).format(new Date(j.tanggal_mulai)) + " WIT"
									: `RAT ${j.tahun_buku}`,
							}))}
							onChange={(val: any) => {
								setSelectedJadwalId(val ?? null);
							}}
						/>
							<TextInput
								label="Urutan"
								type="number"
								value={form.urutan}
								onChange={(val) =>
									setForm({ ...form, urutan: Number(val) })
								}
							/>		
							<SearchableSelect
								label="Jenis Agenda"
								value={form.jenis}
								options={[
									{ label: "Voting", value: "voting" },
									{ label: "Aklamasi", value: "aklamasi" },
									{ label: "Laporan", value: "laporan" },
								]}
								onChange={(val) =>
									setForm({ ...form, jenis: val as "voting" | "aklamasi" | "laporan" })
								}
							/>			
						</div>

						{/* Row 1 */}
						<div className="col-span-6">
							<TextInput
								label="Judul Agenda"
								value={form.judul}
								onChange={(val) =>
									setForm({ ...form, judul: String(val) })
								}
							/>
						</div>

						{/* Row 2 */}
						<div className="col-span-6">		
							<TextAreaInput
								label="Deskripsi"
								value={form.deskripsi}
								onChange={(val) =>
									setForm({ ...form, deskripsi: String(val) })
								}
							/>
						</div>

					{/* Actions */}
					<div className="flex justify-end gap-2 pt-4">
						<ActionButton
							variant="secondary"
							onClick={() => {
								setOpenForm(false);
								setEditing(null);
							}}
						>
							Batal
						</ActionButton>
						<ActionButton onClick={submitForm}>
							Simpan
						</ActionButton>
					</div>

				</div>
			)}
      <GlassCard>
        <ActionBar
          title="Daftar Agenda RAT"
          subtitle="Agenda ini akan muncul di halaman Voting"
        />
        <CartTable
          columns={columns}
          data={rows}
          loading={loading}
          showIndex
          striped
          hoverable
        />
      </GlassCard>

      {/* === MODAL HAPUS === */}
      <BaseModal
        open={openModal}
        onClose={() => {
          setOpenModal(false);
          setDeleteId(null);
        }}
        title="Konfirmasi Hapus Agenda"
      >
        <div className="space-y-4">
          <p className="text-sm">Apakah Anda yakin ingin menghapus agenda ini?</p>
          <div className="flex justify-end gap-2">
            <ActionButton
              variant="outline"
              onClick={() => {
                setOpenModal(false);
                setDeleteId(null);
              }}
            >
              Batal
            </ActionButton>
            <ActionButton
              variant="destructive"
              onClick={handleDelete}
            >
              Hapus Sekarang
            </ActionButton>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}