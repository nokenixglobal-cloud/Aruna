//=========================================================//
// D:\aruna\apps\web\app\dashboard\anggota-shu\rat\page.tsx
//=========================================================//

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Landmark,
  FileText,
  ShieldCheck,
  AlertTriangle,
  CalendarClock,
  VoteIcon,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import TotalsSection from "@/components/ui/common/TotalsSection";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import BaseModal from "@/components/modals/BaseModal";

/* =========================
 * PAGE
 * ========================= */

export default function RATPage() {
  const router = useRouter();

  const [rat, setRat] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showInfo, setShowInfo] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const persen = (value?: number) =>
  typeof value === "number" ? `${value}%` : "-";

  /* =========================
   * FETCH DATA
   * ========================= */
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/koperasi/rat/active`, {
      credentials: "include",
    })
      .then((r) => {
        if (!r.ok) throw new Error("RAT aktif tidak ditemukan");
        return r.json();
      })
      .then(setRat)
      .catch(() => setRat(null))
      .finally(() => setLoading(false));
  }, []);

  /* =========================
   * HELPERS
   * ========================= */
  const rupiah = (value?: number) =>
    typeof value === "number"
      ? `Rp ${value.toLocaleString("id-ID")}`
      : "-";

  const exportRAT = () => {
    window.open(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/rat/export/pdf`,
      "_blank"
    );
  };

  /* =========================
   * RENDER
   * ========================= */
  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Rapat Anggota Tahunan (RAT)"
        subtitle="Laporan dan pengesahan resmi koperasi"
        icon={<Landmark size={24} />}
        className="mt-8"
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Tahun Buku" value={rat?.tahun_buku ?? "-"} />
        <StatCard
          title="Jumlah Anggota"
          value={rat?.jumlah_anggota_aktif ?? "-"}
        />
        <StatCard title="Total SHU" value={rupiah(rat?.shu?.total)} />
        <StatCard title="Status RAT" value={rat?.status_rat ?? "-"} />
      </div>

      {/* ================= LAPORAN UTAMA ================= */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">

        {/* ================= LEFT ================= */}
        <div className="xl:col-span-3 space-y-6">

          {/* RINGKASAN RAT */}
          <GlassCard>
            <ActionBar
              title="Ringkasan RAT"
              subtitle="Ikhtisar hasil kinerja koperasi"
            />

            <div className="mt-4 space-y-2">
              <KeyValueRow label="Tahun Buku" value={rat?.tahun_buku ?? "-"} />
              <KeyValueRow
                label="Total Anggota Aktif"
                value={rat?.jumlah_anggota_aktif ?? "-"}
              />
              <KeyValueRow
                label="SHU Dialokasikan"
                value={rupiah(rat?.shu?.total)}
              />
              <KeyValueRow
                label="SHU Cadangan"
                value={persen(rat?.shu?.cadangan)}
              />
              <KeyValueRow
                label="SHU Jasa Anggota"
                value={persen(rat?.shu?.jasa_anggota)}
              />
              <KeyValueRow
                label="SHU Pengurus & Pengawas"
                value={persen(rat?.shu?.pengurus)}
              />
              <KeyValueRow
                label="SHU Dana Sosial"
                value={
                  rat?.shu?.dana_sosial
                    ? persen(Number(rat.shu.dana_sosial))
                    : "-"
                }
              />
            </div>
          </GlassCard>
          <GlassCard>
            <ActionBar
              title="Pengaturan Simpanan Anggota"
              subtitle="Kebijakan awal yang ditetapkan melalui RAT"
            />

            <div className="mt-4 space-y-2">
              <KeyValueRow
                label="Simpanan Pokok"
                value={rupiah(rat?.simpanan?.simpanan_pokok)}
              />
              <KeyValueRow
                label="Simpanan Wajib"
                value={rupiah(rat?.simpanan?.simpanan_wajib)}
              />
              <KeyValueRow
                label="Bunga Simpanan Sukarela"
                value={persen(rat?.simpanan?.bunga_sukarela)}
              />
              <KeyValueRow
                label="Periode Bunga"
                value={`${rat?.simpanan?.periode_bunga ?? "-"} bulan`}
              />
              <KeyValueRow
                label="Denda Keterlambatan"
                value={persen(rat?.simpanan?.denda_telat)}
              />
              <KeyValueRow
                label="Auto Potong SHU"
                value={rat?.simpanan?.auto_potong_shu ? "Ya" : "Tidak"}
              />
            </div>
          </GlassCard>
          {/* DASAR PERHITUNGAN */}
          <GlassCard>
            <ActionBar
              title="Dasar Perhitungan SHU"
              subtitle="Berdasarkan pengaturan SHU"
            />

            <div className="mt-4 space-y-2">
              <KeyValueRow
                label="Bobot Simpanan"
                value={
                  rat?.perhitungan?.bobot_simpanan
                    ? `${Number(rat.perhitungan.bobot_simpanan)}%`
                    : "-"
                }
              />
              <KeyValueRow
                label="Bobot Partisipasi"
                value={
                  rat?.perhitungan?.bobot_partisipasi
                    ? `${Number(rat.perhitungan.bobot_partisipasi)}%`
                    : "-"
                }
              />
              <KeyValueRow
                label="Sumber Data"
                value={rat?.sumber_data ?? "-"}
              />
              <ActionButton
                icon={ShieldCheck}
                className="w-40 justify-center"
                disabled={rat?.legal?.terkunci}
                onClick={() => setShowConfirm(true)}
              >
                {rat?.legal?.terkunci ? "RAT Telah Disahkan" : "Sahkan RAT"}
              </ActionButton>    
                            
            </div>
          </GlassCard>
        </div>

        {/* ================= RIGHT ================= */}
        <div className="xl:col-span-2 space-y-6">

        {/* STATUS LEGAL */}
        <GlassCard>
          <SummaryCard
            title="Status Legal RAT"
            value={rat?.legal?.terkunci ? "Terkunci" : "Draft"}
            description="Validasi dan pengesahan"
            icon={ShieldCheck}
          />

          <div className="mt-4 space-y-2">
            <KeyValueRow
              label="Status SHU"
              value={rat?.status_rat ?? "-"}
            />
            <KeyValueRow
              label="Status Perhitungan"
              value={rat?.legal?.terkunci ? "Final" : "Draft"}
            />
            <KeyValueRow
              label="Siap RAT"
              value={rat?.legal?.terkunci ? "Ya" : "Belum"}
            />
          </div>
        </GlassCard>

          {/* ACTION */}
          <GlassCard>
            <div className="flex gap-4">
              <ActionButton
                icon={CalendarClock}
                variant="secondary"
                className="w-52 justify-center"
                onClick={() =>
                  router.push("/dashboard/anggota-shu/rat/jadwal-rat")
                }
              >
                Jadwal RAT
              </ActionButton>              
              <ActionButton
                icon={FileText}
                variant="secondary"
                className="w-52 justify-center"
                onClick={() =>
                  router.push("/dashboard/anggota-shu/rat/dokumen")
                }
              >
                Lihat Dokumen RAT
              </ActionButton>
              <ActionButton
                icon={VoteIcon}
                variant="secondary"
                className="w-52 justify-center"
                onClick={() =>
                  router.push("/dashboard/anggota-shu/rat/voting")
                }
              >
                Voting
              </ActionButton>              
            </div>
          </GlassCard>

          {/* MODAL INFO EXPORT */}
          <BaseModal
            open={showInfo}
            onClose={() => setShowInfo(false)}
            title="Export Belum Tersedia"
            icon={<AlertTriangle className="text-yellow-500" />}
          >
            <p className="text-sm text-muted-foreground">
              Dokumen RAT belum disahkan.
              <br />
              Export PDF hanya dapat dilakukan
              setelah RAT disahkan secara resmi.
            </p>
          </BaseModal>
          <BaseModal
            open={showConfirm}
            onClose={() => setShowConfirm(false)}
            title="Pengesahan RAT"
            icon={<ShieldCheck className="text-emerald-500" />}
          >
            <p className="text-sm text-muted-foreground mb-4">
              Dengan menyetujui, seluruh kebijakan RAT akan
              <b> disahkan dan dikunci</b>. Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className="flex justify-end gap-3">
              <ActionButton
                variant="secondary"
                onClick={() => setShowConfirm(false)}
              >
                Batal
              </ActionButton>
              <ActionButton
                icon={ShieldCheck}
                onClick={async () => {
                  await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/koperasi/rat/sahkan`,
                    { method: "POST", credentials: "include" }
                  );
                  location.reload();
                }}
              >
                Ya, Sahkan RAT
              </ActionButton>
            </div>
          </BaseModal>          

        </div>
      </div>
    </div>
  );
}