//==================================================================
// apps\web\shared\unit-features\pesanan\types\Orders.types.ts
//==================================================================

export type OrderMode =
  | "TENANT"
  | "UNIT";

//==================================================================
// ORDER ITEM
//==================================================================

export type OrderItem = {
  id: string;
  order_id: string;
  tenant_id?: string | null;
  unit_uuid?: string | null;
  product_type: string;
  product_id?: string | null;
  variant_id?: string | null;
  assembled_id?: string | null;
  name: string;
  quantity: number;
  base_price: number;
  total_price: number;
  meta_json?: Record<string, unknown>;
  production_status?: string;
  production_started_at?: string | null;
  production_finished_at?: string | null;
  production_pic?: string | null;
  qc_status?: string;
  qc_checked_at?: string | null;
  packing_status?: string;
  packed_at?: string | null;
  delivered_at?: string | null;
  production_deadline?: string | null;
  production_notes?: string | null;
  priority_level?: string;
  assembled_spec?: OrderItemAssembledSpec | null;
};

//==================================================================
// ASSEMBLED SPEC
//==================================================================

export type OrderItemAssembledSpec = {
  id: string;
  order_item_id: string;
  tenant_id?: string | null;
  unit_uuid?: string | null;
  materials: unknown[];
  overhead: number;
  labor: number;
  profit: number;
  subtotal_material: number;
  total_price: number;
};

//==================================================================
// ORDER
//==================================================================

export type Order = {
  id: string;
  tenant_id?: string | null;
  unit_uuid?: string | null;
  company_id?: string | null;
  customer_user_id?: string | null;
  order_number: string;
  order_date?: string | null;
  status: string;
  total_amount: number;
  dp_amount: number;
  tax_amount: number;
  service_amount: number;
  customer_name?: string | null;
  customer_phone?: string | null;
  customer_email?: string | null;
  customer_address?: string | null;
  shipping_method?: string | null;
  shipping_courier?: string | null;
  shipping_service?: string | null;
  shipping_cost?: number | null;
  shipping_tracking_number?: string | null;
  shipping_status?: string | null;
  shipping_quote?: {
    status?: string;
    courier?: string;
    service?: string;
    shipping_amount?: number;
    packaging_amount?: number;
    package_weight_kg?: number;
    package_length_cm?: number;
    package_width_cm?: number;
    package_height_cm?: number;
    estimated_min_days?: number;
    estimated_max_days?: number;
    offered_at?: string | null;
    accepted_at?: string | null;
  } | null;
  pic_id?: string | null;
  pic_name?: string | null;
  pic_phone?: string | null;
  pickup_date?: string | null;
  pickup_time?: string | null;
  notes?: string | null;
  payment_status: string;
  production_status: string;
  created_at?: string | null;
  updated_at?: string | null;
  items: OrderItem[];
};

//==================================================================
// CUSTOMER FORM
//==================================================================

export type OrderCustomerForm = {
  name: string;
  phone: string;
  email: string;
  address: string;
};

//==================================================================
// PIC FORM
//==================================================================

export type OrderPicForm = {
  id: string;
  name: string;
  phone: string;
};

//==================================================================
// CREATE / EDIT ITEM FORM
//==================================================================

export type OrderItemFormData = {
  product_type: string;
  product_id: string;
  variant_id: string;
  assembled_id: string;
  name: string;
  quantity: string;
  base_price: string;
  total_price: string;
  meta_json: Record<string, unknown>;
  production_status: string;
  production_started_at: string;
  production_finished_at: string;
  production_pic: string;
  qc_status: string;
  qc_checked_at: string;
  packing_status: string;
  packed_at: string;
  delivered_at: string;
  production_deadline: string;
  production_notes: string;
  priority_level: string;
  assembled_spec?: OrderItemAssembledSpecFormData | null;
};

//==================================================================
// ASSEMBLED SPEC FORM
//==================================================================

export type OrderItemAssembledSpecFormData = {
  materials: unknown[];
  overhead: string;
  labor: string;
  profit: string;
  subtotal_material: string;
  total_price: string;
};

//==================================================================
// ORDER FORM
//==================================================================

export type OrderFormData = {
  tenant_id?: string | null;
  unit_uuid?: string | null;
  company_id?: string | null;
  order_number: string;
  order_date: string;
  status: string;
  total_amount: string;
  dp_amount: string;
  tax_amount: string;
  service_amount: string;
  customer: OrderCustomerForm;
  pic: OrderPicForm;
  pickup_date: string;
  pickup_time: string;
  notes: string;
  payment_status: string;
  production_status: string;
  items: OrderItemFormData[];
};

//==================================================================
// FILTER
//==================================================================

export type OrderFilter = {
  search: string;
  status: string;
  payment_status: string;
  production_status: string;
  period: OrderPeriod;
  dateFrom: string;
  dateTo: string;
};

export type OrderPeriod =
  | "TODAY"
  | "LAST_7_DAYS"
  | "THIS_MONTH"
  | "ALL"
  | "CUSTOM";

export type OrderSummary = {
  total: number;
  draft: number;
  unpaid: number;
  processing: number;
  completed: number;
  cancelled: number;
};

//==================================================================
// VIEW MODE
//==================================================================

export type OrderViewMode =
  | "list"
  | "grid";

//==================================================================
// ACTION
//==================================================================

export type OrderActionType =
  | "delete"
  | "send-to-kasir";

//==================================================================
// COMPONENT PROPS
//==================================================================

export type OrdersProps = {
  mode: OrderMode;
  showHeader?: boolean;
  entityLabel: string;
  entityId: string;
  fetchUrl: string;
  saveUrl: string;
  basePath: string;
  backUrl?: string;
  itemLabel?: string;
};

//==================================================================
// WAREHOUSE OPTION
//==================================================================

export type OrderWarehouseOption = {
  value: string;
  label: string;
};
