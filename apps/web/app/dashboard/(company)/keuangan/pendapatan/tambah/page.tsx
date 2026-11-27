import { redirect } from "next/navigation";

/** Legacy add URL now opens the unified Pemasukan form. */
export default function TambahPendapatanRedirectPage() {
  redirect("/dashboard/keuangan/pemasukan/tambah");
}
