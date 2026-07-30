//=======================================================
// apps\web\app\(brand)\tenant\[tenantSlug]\not-found.tsx
//=======================================================
import PublicHeader from "@/components/public/header/PublicHeader";
import PublicFooter from "@/components/public/footer/PublicFooter";

export default function TenantNotFound() {
  return (
    <>
      <PublicHeader />

      <div className="min-h-[60vh] flex items-center justify-center text-center px-4">
        <div>
          <h1 className="text-2xl font-bold">
            Toko Tidak Ditemukan
          </h1>
          <p className="text-gray-500 mt-2">
            Toko mungkin tidak aktif atau alamat salah.
          </p>
        </div>
      </div>

      <PublicFooter />
    </>
  );
}
