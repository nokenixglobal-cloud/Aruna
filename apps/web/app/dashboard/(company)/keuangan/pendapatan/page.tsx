import { redirect } from "next/navigation";

/** Legacy URL retained as a friendly redirect to the unified income module. */
export default function PendapatanRedirectPage() {
  redirect("/dashboard/keuangan/pemasukan");
}
