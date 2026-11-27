//=======================================
//apps\web\app\admin\konfigurasi\page.tsx
//=======================================
import AdminMenuIndexPage from "../components/AdminMenuIndexPage";

export default function KonfigurasiPage() {
  return (
    <AdminMenuIndexPage
      baseRoute="/admin/konfigurasi"
      title="Konfigurasi Sistem"
      subtitle="Kelola pengaturan yang tersedia sesuai hak akses role Anda."
      icon="settings"
    />
  );
}
