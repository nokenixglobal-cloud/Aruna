import AdminMenuIndexPage from "../components/AdminMenuIndexPage";

export default function AdminFinancePage() {
  return (
    <AdminMenuIndexPage
      baseRoute="/admin/keuangan"
      title="Keuangan"
      subtitle="Kelola langganan, penerimaan, kas, mutasi, dan pajak operasional sistem sesuai hak akses Anda."
      icon="wallet"
    />
  );
}
