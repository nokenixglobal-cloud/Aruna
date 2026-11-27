export type OrderCreateUnit = { id: string; name: string; price: number; isBase: boolean };

export type OrderCreateProduct = {
  id: string;
  productId: string | null;
  variantId: string | null;
  assembledId: string | null;
  name: string;
  barcode?: string;
  stock?: number | null;
  stockUnitName?: string;
  price: number;
  calculationType: string;
  unitName: string;
  units: OrderCreateUnit[];
  productType: 'product' | 'assembled';
  assembledSpec?: Record<string, unknown> | null;
};

export type OrderCreateManpower = {
  id: string;
  name: string;
  phone: string;
  position: string;
};

export type OrderCreateCartItem = {
  id: string;
  product: OrderCreateProduct;
  quantity: number;
  width: number;
  height: number;
  depth: number;
  customValue: number;
  meta: Record<string, unknown>;
  basePrice: number;
  totalPrice: number;
};
