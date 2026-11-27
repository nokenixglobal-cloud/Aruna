import { redirect } from "next/navigation";

export default function DraftAnggaranPage() {
  redirect("/dashboard/keuangan/anggaran?status=draft");
}
