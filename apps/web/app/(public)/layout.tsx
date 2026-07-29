//==========================================
// D:\aruna\apps\web\app\(public)\layout.tsx
//==========================================


import PublicHeader from "@/components/public/header/PublicHeader";
import PublicFooter from "@/components/public/footer/PublicFooter";
import { ProductFilterProvider } from "@/contexts/ProductFilterContext";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProductFilterProvider>
      <PublicHeader />
      {children}
      <PublicFooter />
    </ProductFilterProvider>
  );
}
