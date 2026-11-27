//====================================================================
// apps\web\app\dashboard\(company)\assets\registration\edit\[id]\page.tsx
//====================================================================

"use client";

import { useRouter, useParams } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import { Package, ArrowLeft, Save, CheckCircle2, AlertCircle, Building2, KeyRound } from "lucide-react";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import ActionButton from "@/components/ui/buttons/ActionButton";

import TextInput from "@/components/ui/forms/TextInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import SegmentedControl from "@/components/ui/forms/SegmentedControl";
import DatePicker from "@/components/ui/forms/DatePicker";
import KeyValueRow from "@/components/ui/common/KeyValueRow";

import UploadGalleryField from "@/components/ui/forms/UploadGalleryField";
import UploadDocumentField from "@/components/ui/forms/UploadDocumentField";
import BaseModal from "@/components/modals/BaseModal";

/* ===================================================== */
/* TYPES */
/* ===================================================== */

type Category = {
  id: string;
  name: string;
};

type AssetOption = {
  id: string;
  name: string;
};

type Manpower = {
  id: string;
  nama: string;
  jabatan_name?: string;
  penempatan_name?: string;
  no_hp?: string;
};

/* ===================================================== */
/* HELPERS */
/* ===================================================== */

function parseNumber(val: string | number) {
  if (!val) return 0;
  if (typeof val === "number") return val;

  const cleaned = val.replace(/[^\d]/g, "");

  return Number(cleaned || 0);
}

function formatRupiah(val: string | number) {

  if (val === "" || val === null || val === undefined) return ""

  const num = typeof val === "number" ? val : parseFloat(val)

  if (!num) return "0"

  return num.toLocaleString("id-ID")

}

function assetFileUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  const origin = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/api\/?$/, "");
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}

/* ===================================================== */
/* PAGE */
/* ===================================================== */

export default function Page() {
  const router = useRouter();
  const params = useParams();

  const id = params?.id as string;

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ title: string; message: string; success: boolean } | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [conditions, setConditions] = useState<AssetOption[]>([]);
  const [status, setStatus] = useState<AssetOption[]>([]);
  const [locations, setLocations] = useState<AssetOption[]>([]);
  const [manpower, setManpower] = useState<Manpower[]>([]);

  const [isOwned, setIsOwned] = useState(false);
  const [isRental, setIsRental] = useState(false);

  const [fotoUrls, setFotoUrls] = useState<string[]>([]);
  const [dokumenUrls, setDokumenUrls] = useState<string[]>([]);
  const [fotoFiles, setFotoFiles] = useState<File[]>([]);
  const [dokumenFiles, setDokumenFiles] = useState<File[]>([]);

  const [form, setForm] = useState({
    kategori_aset: "",
    nama_aset: "",
    tanggal_perolehan: "",
    tanggal_mulai_sewa: "",
    tanggal_akhir_sewa: "",
    jumlah: "",
    satuan: "",
    nilai_perolehan: "",
    masa_manfaat: "",
    nilai_residu: "",
    kondisi_aset: "",
    status_aset: "",
    pic_aset: "",
    location_id: "",
  });

/* ===================================================== */
/* LOAD OPTIONS */
/* ===================================================== */

useEffect(() => {

async function loadOptions(){

try{

const [cat,cond,stat,locRes,manpowerRes] = await Promise.all([

axios.get("/assets/company-assets/categories"),
axios.get("/assets/asset-conditions"),
axios.get("/assets/asset-status"),
axios.get("/assets/asset-locations"),
axios.get("/company-hrd/manpower")

])

setCategories(cat.data?.data || cat.data || [])
setConditions(cond.data?.data || cond.data || [])
setStatus(stat.data?.data || stat.data || [])
setLocations(locRes.data?.data || locRes.data || [])
setManpower(manpowerRes.data?.data || manpowerRes.data || [])

}catch(err){

console.error("load options error",err)

}

}

loadOptions()

},[])

/* ===================================================== */
/* LOAD ASSET DETAIL */
/* ===================================================== */

useEffect(()=>{

if(!id) return

async function loadAsset(){

try{

const res = await axios.get(`/assets/company-assets/${id}`)
const data = res.data?.data || res.data

setForm({

kategori_aset:data.kategori_id ?? "",
nama_aset:data.nama_aset || "",
tanggal_perolehan:data.tanggal_perolehan || "",
tanggal_mulai_sewa:data.tanggal_mulai_sewa || "",
tanggal_akhir_sewa:data.tanggal_akhir_sewa || "",
jumlah:String(data.jumlah || ""),
satuan:data.satuan || "",
nilai_perolehan:formatRupiah(data.nilai_perolehan),
masa_manfaat:String(data.masa_manfaat || ""),
nilai_residu:formatRupiah(data.nilai_residu),
kondisi_aset:data.kondisi_id || "",
status_aset:data.status_id || "",
pic_aset:data.pic_manpower_id || "",
location_id:data.location_id || ""

})

const tipe = data.tipe_aset || data.ownership_type || "milik"

setIsOwned(tipe === "milik")
setIsRental(tipe === "sewa")

setFotoUrls(
  (data.foto || []).map((f: string) =>
    assetFileUrl(f)
  )
)

setDokumenUrls(
  (data.dokumen || []).map((d: string) =>
    assetFileUrl(d)
  )
)

}catch(err){

console.error("load asset error",err)

}

}

loadAsset()

},[id])

/* ===================================================== */
/* DEPRESIASI */
/* ===================================================== */

const depresiasi = useMemo(()=>{

const nilai = parseNumber(form.nilai_perolehan)
const residu = parseNumber(form.nilai_residu)
const tahun = Number(form.masa_manfaat)

if(!nilai || !tahun) return 0

return Math.round((nilai - residu) / tahun)

},[
form.nilai_perolehan,
form.nilai_residu,
form.masa_manfaat
])

const selectedManpower = useMemo(()=>{

return manpower.find(m=>m.id===form.pic_aset)

},[manpower,form.pic_aset])

/* ===================================================== */
/* MODE SWITCH */
/* ===================================================== */

function handleOwned(){
if(isOwned) return
setIsOwned(true)
setIsRental(false)
}

function handleRental(){
if(isRental) return
setIsOwned(false)
setIsRental(true)
}

/* ===================================================== */
/* SUBMIT */
/* ===================================================== */

async function handleSubmit(e:any){

e.preventDefault()

let updated = false
try{

setLoading(true)

const payload = {

nama_aset:form.nama_aset,
kategori_id:form.kategori_aset,
kondisi_id:form.kondisi_aset || null,
status_id:form.status_aset || null,
pic_manpower_id:form.pic_aset || null,

tanggal_perolehan:isOwned ? form.tanggal_perolehan : null,

tanggal_mulai_sewa:isRental ? form.tanggal_mulai_sewa : null,
tanggal_akhir_sewa:isRental ? form.tanggal_akhir_sewa : null,

jumlah:Number(form.jumlah) || 1,
satuan:form.satuan || null,

nilai_perolehan:parseNumber(form.nilai_perolehan),

masa_manfaat:isRental ? null : Number(form.masa_manfaat) || null,
nilai_residu:isRental ? 0 : parseNumber(form.nilai_residu),

location_id:form.location_id || null,

tipe_aset:isRental ? "sewa" : "milik",

foto:fotoUrls,
dokumen:dokumenUrls

}

await axios.patch(`/assets/company-assets/${id}`,payload)
updated = true

if(form.pic_aset){

await axios.post("/assets/assets-pic",{

asset_id:id,
manpower_id:form.pic_aset,
location_id:form.location_id || null,
keterangan:"PIC utama aset"

})

}

setFeedback({
title:"Perubahan aset tersimpan",
message:"Data aset berhasil diperbarui.",
success:true
})

}catch(err){

console.error("update asset error",err)
setFeedback(updated ? {
title:"Aset tersimpan, riwayat PIC belum lengkap",
message:"Data aset berhasil diperbarui, tetapi riwayat serah-terima PIC belum berhasil dibuat. Lengkapi riwayat melalui menu PIC Aset.",
success:true
} : {
title:"Perubahan aset gagal",
message:"Data belum berhasil diperbarui. Periksa koneksi lalu coba kembali.",
success:false
})

}finally{

setLoading(false)

}

}

/* ===================================================== */
/* UI */
/* ===================================================== */

return (

<div className="px-2 pb-24 space-y-6">

<PageHeader
title="Edit Aset"
subtitle="Perbarui data aset perusahaan"
icon={<Package size={24}/>}
className="mt-8"
actions={
<ActionButton
variant="outline"
icon={ArrowLeft}
onClick={()=>router.back()}
>
Kembali
</ActionButton>
}
/>

<form onSubmit={handleSubmit} className="space-y-6">

{/* CARD TIPE KEPEMILIKAN */}

<GlassCard className="p-6">

<ActionBar
title="Tipe Kepemilikan"
subtitle="Jenis aset"
/>

<div className="mt-5 space-y-2">
<SegmentedControl
value={isOwned ? "milik" : "sewa"}
ariaLabel="Tipe kepemilikan aset"
onChange={(value) => value === "milik" ? handleOwned() : handleRental()}
options={[
{ value: "milik", label: "Aset Milik", icon: <Building2 size={15}/> },
{ value: "sewa", label: "Aset Sewa", icon: <KeyRound size={15}/> },
]}
/>
<p className="px-1 text-xs text-[var(--text-soft)]">
{isOwned ? "Aset tercatat sebagai milik company." : "Catat aset sewa berikut periode berlakunya."}
</p>
</div>

</GlassCard>

{/* GRID UTAMA */}

<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

{/* LEFT */}

<GlassCard className="p-6">

<ActionBar
title="Informasi Aset"
subtitle="Data dasar aset"
/>

<div className="space-y-4 mt-6">

<SearchableSelect
label="Kategori Aset"
value={form.kategori_aset}
disabled
options={categories.map(c=>({
label:c.name,
value:c.id
}))}
/>

<TextInput
label="Nama Aset"
value={form.nama_aset}
disabled
onChange={(v)=>setForm(s=>({...s,nama_aset:String(v)}))}
/>

{isOwned && (

<DatePicker
label="Tanggal Perolehan"
value={form.tanggal_perolehan}
disabled
onChange={(v:any)=>setForm(s=>({...s,tanggal_perolehan:v}))}
/>

)}

{isOwned && (

<>
<div className="grid md:grid-cols-3 gap-4 pt-4">

<TextInput
label="Nilai Perolehan (Rp)"
value={form.nilai_perolehan}
format="thousand"
prefix="Rp"
className="text-right tabular-nums"
disabled
onChange={(v)=>
  setForm((s)=>({
    ...s,
    nilai_perolehan: formatRupiah(parseNumber(v)),
  }))
}
/>

<TextInput
label="Masa Manfaat"
value={form.masa_manfaat}
inputMode="numeric"
onChange={(v)=>setForm(s=>({...s,masa_manfaat:String(v)}))}
/>

<TextInput
label="Nilai Residu"
value={form.nilai_residu}
format="thousand"
prefix="Rp"
placeholder="0"
inputMode="numeric"
className="text-right tabular-nums"
onChange={(v)=>setForm(s=>({...s,nilai_residu:String(v)}))}
/>

</div>

<div className="p-4 rounded-xl bg-emerald-50 border mt-4">

<div className="text-sm text-gray-600">
Estimasi Depresiasi / Tahun
</div>

<div className="text-xl font-bold text-emerald-700">
Rp {depresiasi.toLocaleString("id-ID")}
</div>

</div>
</>

)}

</div>

</GlassCard>

{/* RIGHT */}

<GlassCard className="p-6">

<ActionBar
title="Status & Penempatan"
subtitle="Status operasional"
/>

<div className="space-y-4 mt-6">

<SearchableSelect
label="Kondisi"
value={form.kondisi_aset}
onChange={(v)=>setForm(s=>({...s,kondisi_aset:String(v)}))}
options={conditions.map(c=>({
label:c.name,
value:c.id
}))}
/>

<SearchableSelect
label="Status"
value={form.status_aset}
onChange={(v)=>setForm(s=>({...s,status_aset:String(v)}))}
options={status.map(s=>({
label:s.name,
value:s.id
}))}
/>

<SearchableSelect
label="Lokasi"
value={form.location_id}
onChange={(v)=>setForm(s=>({...s,location_id:String(v)}))}
options={locations.map(l=>({
label:l.name,
value:l.id
}))}
/>

<SearchableSelect
label="PIC Aset"
value={form.pic_aset}
onChange={(v)=>setForm(s=>({...s,pic_aset:String(v)}))}
options={manpower.map(m=>({
label:m.nama,
value:m.id
}))}
/>

<div className="border rounded-xl p-4 bg-white text-sm space-y-1">

<KeyValueRow label="Nama" value={selectedManpower?.nama || "-"} />
<KeyValueRow label="Divisi" value={selectedManpower?.penempatan_name || "-"} />
<KeyValueRow label="Jabatan" value={selectedManpower?.jabatan_name || "-"} />
<KeyValueRow label="No HP" value={selectedManpower?.no_hp || "-"} />

</div>

</div>

</GlassCard>

</div>

{/* DOKUMENTASI */}

<GlassCard className="p-6">

<ActionBar
title="Dokumentasi"
subtitle="Foto dan dokumen aset"
/>

<div className="space-y-6 mt-6">

<UploadGalleryField
label="Foto Aset"
files={fotoFiles}
existingUrls={fotoUrls}
onChange={(files)=>setFotoFiles(files)}
/>

<UploadDocumentField
label="Dokumen"
value={dokumenFiles}
existingUrls={dokumenUrls}
onChange={(files)=>setDokumenFiles(files)}
/>

</div>

</GlassCard>

<div className="flex justify-end">

<ActionButton
type="submit"
icon={Save}
loading={loading}
variant="secondary"
>
Update Aset
</ActionButton>

</div>

</form>

<BaseModal
open={Boolean(feedback)}
onClose={()=>{
const wasSuccessful=feedback?.success
setFeedback(null)
if(wasSuccessful) router.push("/dashboard/assets/registration")
}}
title={feedback?.title}
subtitle={feedback?.success ? "Pembaruan selesai." : "Perubahan belum berhasil diproses."}
icon={feedback?.success ? <CheckCircle2 size={18}/> : <AlertCircle size={18}/>}
closeOnOverlay={!feedback?.success}
footer={
<>
{!feedback?.success && <ActionButton variant="outline" onClick={()=>setFeedback(null)}>Periksa Kembali</ActionButton>}
<ActionButton onClick={()=>{
const wasSuccessful=feedback?.success
setFeedback(null)
if(wasSuccessful) router.push("/dashboard/assets/registration")
}}>{feedback?.success ? "Ke Daftar Aset" : "Mengerti"}</ActionButton>
</>
}
>
<p className="text-sm leading-6 text-[var(--text-soft)]">{feedback?.message}</p>
</BaseModal>

</div>

)

}
