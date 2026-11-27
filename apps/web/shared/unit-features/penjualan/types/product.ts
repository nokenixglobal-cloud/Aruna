//======================================================
// apps\web\shared\unit-features\penjualan\types\product.ts
//======================================================

/* =====================================================
   PRODUCT UNIT
===================================================== */

export interface ProductUnit {
  unit_id: string;
  name: string;
  price: number;
  is_base?: boolean;
}

/* =====================================================
   PRODUCT STOCK
===================================================== */

export interface ProductStock {
  warehouse_id: string;
  warehouse_name?: string;
  qty: number;
}

/* =====================================================
   PRODUCT
===================================================== */

export interface Product {
  id: string;

  /**
   * Akan berisi id produk asli jika item merupakan variant.
   * Untuk produk biasa nilainya sama dengan id.
   */
  product_id?: string;

  /**
   * Khusus produk variant.
   */
  variant_id?: string | null;

  name: string;

  /**
   * Harga aktif yang digunakan POS.
   */
  price: number;

  /**
   * Qty di keranjang.
   */
  qty: number;

  /**
   * Unit yang sedang dipilih.
   */
  unit?: string;

  /**
   * Daftar seluruh satuan beserta harga.
   */
  units?: ProductUnit[];

  stock?: number;

  /**
   * ID warehouse utama yang digunakan POS.
   */
  warehouse_id?: string | null;

  /**
   * Nama warehouse utama.
   */
  warehouse?: string;

  /**
   * Daftar stock per warehouse.
   */
  stocks?: ProductStock[];

  image_url?: string;
}

/* =====================================================
   API PRODUCT
===================================================== */

export interface ApiProduct {
  id: string;

  unit_uuid?: string;

  name: string;

  price: number;

  stock?: number;

  image_url?: string;

  gallery?: string[];

  warehouse?: {
    id?: string;
    name?: string;
  };

  warehouse_id?: string | null;

  warehouse_name?: string | null;

  stocks?: ProductStock[];

  inventory_stocks?: ProductStock[];

  base_unit?: {
    id?: string;
  };

  units?: {
    unit_id: string;
    name: string;
    price: number;
    is_base?: boolean;
  }[];

  price_mode?: "PRODUCT" | "VARIANT";

  variants?: ApiProductVariant[];
}

/* =====================================================
   API PRODUCT VARIANT
===================================================== */

export interface ApiProductVariant {
  id: string;

  name: string;

  price: number;

  stock?: number;

  /**
   * Stock variant per warehouse.
   */
  stocks?: ProductStock[];

  units?: ProductUnit[];
}

