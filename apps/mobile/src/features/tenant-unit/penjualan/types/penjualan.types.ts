//=======================================================================
//apps\mobile\src\features\tenant-unit\penjualan\types\penjualan.types.ts
//=======================================================================
export type PosScope = 'TENANT' | 'UNIT';
export type PenjualanScope = PosScope;

export type ProductUnit = {
  unit_id: string;
  name: string;
  price: number;
  barcode?: string;
  is_base?: boolean;
};

export type PosProduct = {
  id: string;
  product_id: string;
  variant_id: string | null;
  assembled_id?: string | null;
  name: string;
  brand_name?: string;
  barcode?: string;
  image_url?: string;
  price: number;
  stock: number;
  units: ProductUnit[];
  warehouse_id?: string | null;
  warehouse?: string;
};

export type PosCartItem = PosProduct & {
  qty: number;
  unit_id: string;
  unit_name: string;
  unit_price: number;
};

export type PosCustomer = {
  id?: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  credit_limit?: number;
};

export type PosOrder = {
  id: string;
  order_number: string;
  customer_name?: string;
  customer_phone?: string;
  customer_address?: string;
  dp_amount: number;
  items: Array<Record<string, any>>;
};

export type PosSettings = {
  taxRate: number;
  serviceRate: number;
  defaultDiscount: number;
};

export type PosCashAccount = {
  id: string;
  account_name: string;
  account_type: 'KAS' | 'BANK' | 'E-WALLET';
  account_number?: string | null;
  account_holder_name?: string | null;
  is_active: boolean;
  unit_uuids?: string[];
  payment_channels?: string[];
};

export type PosTotals = {
  subtotal: number;
  discount: number;
  dpp: number;
  tax: number;
  service: number;
  grandTotal: number;
};
