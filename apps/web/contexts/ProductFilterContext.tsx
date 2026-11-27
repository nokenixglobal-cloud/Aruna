//===========================================
// apps\web\contexts\ProductFilterContext.tsx
//===========================================

"use client";

import { createContext, useContext, useState, ReactNode } from "react";

type Category = { id: string; name: string };
type ProductType = { id: string; name: string };

type ProductFilterContextType = {
  selectedCategory: Category | null;
  setSelectedCategory: (c: Category | null) => void;
  selectedType: ProductType | null;
  setSelectedType: (t: ProductType | null) => void;
};

const ProductFilterContext = createContext<ProductFilterContextType | null>(null);

export function ProductFilterProvider({ children }: { children: ReactNode }) {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedType, setSelectedType] = useState<ProductType | null>(null);

  return (
    <ProductFilterContext.Provider
      value={{
        selectedCategory,
        setSelectedCategory,
        selectedType,
        setSelectedType,
      }}
    >
      {children}
    </ProductFilterContext.Provider>
  );
}

export function useProductFilter() {
  const ctx = useContext(ProductFilterContext);
  if (!ctx) throw new Error("useProductFilter must be used inside ProductFilterProvider");
  return ctx;
}

export function useOptionalProductFilter() {
  return useContext(ProductFilterContext);
}
