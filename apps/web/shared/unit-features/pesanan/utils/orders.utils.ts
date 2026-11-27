//==================================================================
// apps\web\shared\unit-features\pesanan\utils\orders.utils.ts
//==================================================================

import type {
  Order,
  OrderFilter,
  OrderFormData,
  OrderItem,
  OrderItemAssembledSpec,
  OrderItemAssembledSpecFormData,
  OrderItemFormData,
  OrderMode,
  OrderPeriod,
} from "../types/Orders.types";

//==================================================================
// NORMALIZE API RESPONSE
//==================================================================

export const normalizeItems = (
  result: unknown,
): unknown[] => {
  if (Array.isArray(result)) {
    return result;
  }

  if (
    result &&
    typeof result === "object"
  ) {
    const value =
      result as Record<string, unknown>;

    if (Array.isArray(value.data)) {
      return value.data;
    }

    if (Array.isArray(value.orders)) {
      return value.orders;
    }

    if (Array.isArray(value.items)) {
      return value.items;
    }
  }

  return [];
};

//==================================================================
// NORMALIZE SINGLE RESPONSE
//==================================================================

export const normalizeSingleItem = (
  result: unknown,
): Record<string, unknown> | null => {
  if (
    !result ||
    typeof result !== "object" ||
    Array.isArray(result)
  ) {
    return null;
  }

  const value =
    result as Record<string, unknown>;

  if (
    value.data &&
    typeof value.data === "object" &&
    !Array.isArray(value.data)
  ) {
    return value.data as Record<
      string,
      unknown
    >;
  }

  return value;
};

//==================================================================
// NUMBER
//==================================================================

export const toNumber = (
  value: unknown,
  fallback = 0,
): number => {
  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : fallback;
};

//==================================================================
// STRING
//==================================================================

export const toStringValue = (
  value: unknown,
  fallback = "",
): string => {
  if (
    value === null ||
    value === undefined
  ) {
    return fallback;
  }

  return String(value);
};

//==================================================================
// NULLABLE STRING
//==================================================================

export const toNullableString = (
  value: unknown,
): string | null => {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  return String(value);
};

//==================================================================
// FORMAT RUPIAH
//==================================================================

export const formatRupiah = (
  value: number | string | null | undefined,
): string => {
  return new Intl.NumberFormat(
    "id-ID",
    {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    },
  ).format(toNumber(value));
};

//==================================================================
// FORMAT NUMBER
//==================================================================

export const formatNumberInput = (
  value: string,
): string => {
  const cleaned =
    value.replace(/[^\d]/g, "");

  if (!cleaned) {
    return "";
  }

  return Number(
    cleaned,
  ).toLocaleString("id-ID");
};

//==================================================================
// PARSE NUMBER INPUT
//==================================================================

export const parseNumberInput = (
  value: string,
): number => {
  const cleaned =
    value.replace(/[^\d]/g, "");

  if (!cleaned) {
    return 0;
  }

  return Number(cleaned);
};

//==================================================================
// NORMALIZE ASSEMBLED SPEC
//==================================================================

export const mapAssembledSpec = (
  item: unknown,
): OrderItemAssembledSpec | null => {
  if (
    !item ||
    typeof item !== "object"
  ) {
    return null;
  }

  const value =
    item as Record<string, unknown>;

  return {
    id: toStringValue(
      value.id,
    ),

    order_item_id:
      toStringValue(
        value.order_item_id,
      ),

    tenant_id:
      toNullableString(
        value.tenant_id,
      ),

    unit_uuid:
      toNullableString(
        value.unit_uuid,
      ),

    materials:
      Array.isArray(
        value.materials,
      )
        ? value.materials
        : [],

    overhead:
      toNumber(
        value.overhead,
      ),

    labor:
      toNumber(
        value.labor,
      ),

    profit:
      toNumber(
        value.profit,
      ),

    subtotal_material:
      toNumber(
        value.subtotal_material,
      ),

    total_price:
      toNumber(
        value.total_price,
      ),
  };
};

//==================================================================
// MAP ORDER ITEM
//==================================================================

export const mapOrderItem = (
  item: unknown,
): OrderItem => {
  const value =
    item as Record<string, unknown>;

  const assembledSpec =
    value.assembled_spec ??
    value.assembled_specs ??
    null;

  return {
    id: toStringValue(
      value.id,
    ),

    order_id:
      toStringValue(
        value.order_id,
      ),

    tenant_id:
      toNullableString(
        value.tenant_id,
      ),

    unit_uuid:
      toNullableString(
        value.unit_uuid,
      ),

    product_type:
      toStringValue(
        value.product_type,
        "product",
      ),

    product_id:
      toNullableString(
        value.product_id,
      ),

    variant_id:
      toNullableString(
        value.variant_id,
      ),

    assembled_id:
      toNullableString(
        value.assembled_id,
      ),

    name:
      toStringValue(
        value.name,
        "-",
      ),

    quantity:
      toNumber(
        value.quantity,
      ),

    base_price:
      toNumber(
        value.base_price,
      ),

    total_price:
      toNumber(
        value.total_price,
      ),

    meta_json:
      value.meta_json &&
      typeof value.meta_json ===
        "object"
        ? (value.meta_json as Record<
            string,
            unknown
          >)
        : {},

    production_status:
      toStringValue(
        value.production_status,
        "pending",
      ),

    production_started_at:
      toNullableString(
        value.production_started_at,
      ),

    production_finished_at:
      toNullableString(
        value.production_finished_at,
      ),

    production_pic:
      toNullableString(
        value.production_pic,
      ),

    qc_status:
      toStringValue(
        value.qc_status,
        "pending",
      ),

    qc_checked_at:
      toNullableString(
        value.qc_checked_at,
      ),

    packing_status:
      toStringValue(
        value.packing_status,
        "pending",
      ),

    packed_at:
      toNullableString(
        value.packed_at,
      ),

    delivered_at:
      toNullableString(
        value.delivered_at,
      ),

    production_deadline:
      toNullableString(
        value.production_deadline,
      ),

    production_notes:
      toNullableString(
        value.production_notes,
      ),

    priority_level:
      toStringValue(
        value.priority_level,
        "normal",
      ),

    assembled_spec:
      mapAssembledSpec(
        assembledSpec,
      ),
  };
};

//==================================================================
// MAP ORDER
//==================================================================

export const mapOrder = (
  item: unknown,
): Order => {
  const value =
    item as Record<string, unknown>;

  const rawItems =
    Array.isArray(value.items)
      ? value.items
      : [];

  return {
    id: toStringValue(
      value.id,
    ),

    tenant_id:
      toNullableString(
        value.tenant_id,
      ),

    unit_uuid:
      toNullableString(
        value.unit_uuid,
      ),

    company_id:
      toNullableString(
        value.company_id,
      ),

    customer_user_id:
      toNullableString(value.customer_user_id),

    order_number:
      toStringValue(
        value.order_number ??
          value.code,
        "-",
      ),

    order_date:
      toNullableString(
        value.order_date,
      ),

    status:
      toStringValue(
        value.status,
        "draft",
      ).toLowerCase(),

    total_amount:
      toNumber(
        value.total_amount ??
          value.total,
      ),

    dp_amount:
      toNumber(
        value.dp_amount ??
          value.dp,
      ),

    tax_amount:
      toNumber(
        value.tax_amount,
      ),

    service_amount:
      toNumber(
        value.service_amount,
      ),

    customer_name:
      toNullableString(
        value.customer_name,
      ),

    customer_phone:
      toNullableString(
        value.customer_phone,
      ),

    customer_email:
      toNullableString(
        value.customer_email,
      ),

    customer_address:
      toNullableString(value.customer_address),
    shipping_method: toNullableString(value.shipping_method),
    shipping_courier: toNullableString(value.shipping_courier),
    shipping_service: toNullableString(value.shipping_service),
    shipping_cost: value.shipping_cost == null ? null : toNumber(value.shipping_cost),
    shipping_tracking_number: toNullableString(value.shipping_tracking_number),
    shipping_status: toNullableString(value.shipping_status),

    pic_id:
      toNullableString(
        value.pic_id,
      ),

    pic_name:
      toNullableString(
        value.pic_name,
      ),

    pic_phone:
      toNullableString(
        value.pic_phone,
      ),

    pickup_date:
      toNullableString(
        value.pickup_date,
      ),

    pickup_time:
      toNullableString(
        value.pickup_time,
      ),

    notes:
      toNullableString(
        value.notes,
      ),

    payment_status:
      toStringValue(
        value.payment_status,
        "unpaid",
      ).toLowerCase(),

    production_status:
      toStringValue(
        value.production_status,
        "queue",
      ).toLowerCase(),

    created_at:
      toNullableString(
        value.created_at,
      ),

    updated_at:
      toNullableString(
        value.updated_at,
      ),

    items:
      rawItems.map(
        mapOrderItem,
      ),
  };
};

//==================================================================
// MAP ORDERS
//==================================================================

export const mapOrders = (
  result: unknown,
): Order[] => {
  return normalizeItems(
    result,
  ).map(mapOrder);
};

//==================================================================
// OWNERSHIP
//==================================================================

export const getOwnershipPayload = (
  form: OrderFormData,
  mode: OrderMode,
  entityId: string,
) => {
  if (mode === "TENANT") {
    return {
      tenant_id:
        form.tenant_id ||
        entityId,

      unit_uuid: null,
    };
  }

  return {
    tenant_id: null,

    unit_uuid:
      form.unit_uuid ||
      entityId,
  };
};

//==================================================================
// VALIDATE OWNERSHIP
//==================================================================

export const hasValidOwnership = (
  form: OrderFormData,
  mode: OrderMode,
  entityId: string,
): boolean => {
  const ownership =
    getOwnershipPayload(
      form,
      mode,
      entityId,
    );

  const hasTenant =
    Boolean(
      ownership.tenant_id,
    );

  const hasUnit =
    Boolean(
      ownership.unit_uuid,
    );

  return (
    (hasTenant && !hasUnit) ||
    (!hasTenant && hasUnit)
  );
};

//==================================================================
// CREATE EMPTY ITEM
//==================================================================

export const createEmptyOrderItem =
  (): OrderItemFormData => ({
    product_type: "product",

    product_id: "",

    variant_id: "",

    assembled_id: "",

    name: "",

    quantity: "1",

    base_price: "0",

    total_price: "0",

    meta_json: {},

    production_status:
      "pending",

    production_started_at:
      "",

    production_finished_at:
      "",

    production_pic: "",

    qc_status: "pending",

    qc_checked_at: "",

    packing_status:
      "pending",

    packed_at: "",

    delivered_at: "",

    production_deadline:
      "",

    production_notes: "",

    priority_level:
      "normal",

    assembled_spec: null,
  });

//==================================================================
// CREATE EMPTY ASSEMBLED SPEC
//==================================================================

export const createEmptyAssembledSpec =
  (): OrderItemAssembledSpecFormData => ({
    materials: [],

    overhead: "0",

    labor: "0",

    profit: "0",

    subtotal_material: "0",

    total_price: "0",
  });

//==================================================================
// CREATE EMPTY FORM
//==================================================================

export const createInitialOrderForm =
  (
    mode: OrderMode,
    entityId: string,
  ): OrderFormData => ({
    tenant_id:
      mode === "TENANT"
        ? entityId
        : null,

    unit_uuid:
      mode === "UNIT"
        ? entityId
        : null,

    company_id: null,

    order_number: "",

    order_date:
      new Date()
        .toISOString()
        .slice(0, 10),

    status: "draft",

    total_amount: "0",

    dp_amount: "0",

    tax_amount: "0",

    service_amount: "0",

    customer: {
      name: "",
      phone: "",
      email: "",
      address: "",
    },

    pic: {
      id: "",
      name: "",
      phone: "",
    },

    pickup_date: "",

    pickup_time: "",

    notes: "",

    payment_status:
      "unpaid",

    production_status:
      "queue",

    items: [
      createEmptyOrderItem(),
    ],
  });

//==================================================================
// MAP ORDER → FORM
//==================================================================

export const mapOrderToForm = (
  order: Order,
): OrderFormData => ({
  tenant_id:
    order.tenant_id ??
    null,

  unit_uuid:
    order.unit_uuid ??
    null,

  company_id:
    order.company_id ??
    null,

  order_number:
    order.order_number,

  order_date:
    order.order_date
      ? order.order_date.slice(
          0,
          10,
        )
      : "",

  status:
    order.status,

  total_amount:
    String(
      order.total_amount,
    ),

  dp_amount:
    String(
      order.dp_amount,
    ),

  tax_amount:
    String(
      order.tax_amount,
    ),

  service_amount:
    String(
      order.service_amount,
    ),

  customer: {
    name:
      order.customer_name ??
      "",

    phone:
      order.customer_phone ??
      "",

    email:
      order.customer_email ??
      "",

    address:
      order.customer_address ??
      "",
  },

  pic: {
    id:
      order.pic_id ?? "",

    name:
      order.pic_name ?? "",

    phone:
      order.pic_phone ?? "",
  },

  pickup_date:
    order.pickup_date
      ? order.pickup_date.slice(
          0,
          10,
        )
      : "",

  pickup_time:
    order.pickup_time ??
    "",

  notes:
    order.notes ?? "",

  payment_status:
    order.payment_status,

  production_status:
    order.production_status,

  items:
    order.items.length
      ? order.items.map(
          (item) => ({
            product_type:
              item.product_type,

            product_id:
              item.product_id ??
              "",

            variant_id:
              item.variant_id ??
              "",

            assembled_id:
              item.assembled_id ??
              "",

            name:
              item.name,

            quantity:
              String(
                item.quantity,
              ),

            base_price:
              String(
                item.base_price,
              ),

            total_price:
              String(
                item.total_price,
              ),

            meta_json:
              item.meta_json ??
              {},

            production_status:
              item.production_status ??
              "pending",

            production_started_at:
              item.production_started_at ??
              "",

            production_finished_at:
              item.production_finished_at ??
              "",

            production_pic:
              item.production_pic ??
              "",

            qc_status:
              item.qc_status ??
              "pending",

            qc_checked_at:
              item.qc_checked_at ??
              "",

            packing_status:
              item.packing_status ??
              "pending",

            packed_at:
              item.packed_at ??
              "",

            delivered_at:
              item.delivered_at ??
              "",

            production_deadline:
              item.production_deadline ??
              "",

            production_notes:
              item.production_notes ??
              "",

            priority_level:
              item.priority_level ??
              "normal",

            assembled_spec:
              item.assembled_spec
                ? {
                    materials:
                      item
                        .assembled_spec
                        .materials,

                    overhead:
                      String(
                        item
                          .assembled_spec
                          .overhead,
                      ),

                    labor:
                      String(
                        item
                          .assembled_spec
                          .labor,
                      ),

                    profit:
                      String(
                        item
                          .assembled_spec
                          .profit,
                      ),

                    subtotal_material:
                      String(
                        item
                          .assembled_spec
                          .subtotal_material,
                      ),

                    total_price:
                      String(
                        item
                          .assembled_spec
                          .total_price,
                      ),
                  }
                : null,
          }),
        )
      : [
          createEmptyOrderItem(),
        ],
});

//==================================================================
// BUILD ORDER PAYLOAD
//==================================================================

export const buildOrderPayload = (
  form: OrderFormData,
  mode: OrderMode,
  entityId: string,
) => {
  const ownership =
    getOwnershipPayload(
      form,
      mode,
      entityId,
    );

  return {
    ...ownership,

    company_id:
      form.company_id ||
      null,

    order_number:
      form.order_number.trim() ||
      undefined,

    order_date:
      form.order_date ||
      null,

    status:
      form.status || "draft",

    total_amount:
      parseNumberInput(
        form.total_amount,
      ),

    dp_amount:
      parseNumberInput(
        form.dp_amount,
      ),

    tax_amount:
      parseNumberInput(
        form.tax_amount,
      ),

    service_amount:
      parseNumberInput(
        form.service_amount,
      ),

    customer_name:
      form.customer.name.trim() ||
      null,

    customer_phone:
      form.customer.phone.trim() ||
      null,

    customer_email:
      form.customer.email.trim() ||
      null,

    customer_address:
      form.customer.address.trim() ||
      null,

    pic_id:
      form.pic.id.trim() ||
      null,

    pic_name:
      form.pic.name.trim() ||
      null,

    pic_phone:
      form.pic.phone.trim() ||
      null,

    pickup_date:
      form.pickup_date ||
      null,

    pickup_time:
      form.pickup_time ||
      null,

    notes:
      form.notes.trim() ||
      null,

    payment_status:
      form.payment_status ||
      "unpaid",

    production_status:
      form.production_status ||
      "queue",

    items:
      form.items.map(
        (item) => ({
          product_type:
            item.product_type,

          product_id:
            item.product_id ||
            null,

          variant_id:
            item.variant_id ||
            null,

          assembled_id:
            item.assembled_id ||
            null,

          name:
            item.name.trim(),

          quantity:
            parseNumberInput(
              item.quantity,
            ),

          base_price:
            parseNumberInput(
              item.base_price,
            ),

          total_price:
            parseNumberInput(
              item.total_price,
            ),

          meta_json:
            item.meta_json ?? {},

          production_status:
            item.production_status ||
            "pending",

          production_started_at:
            item.production_started_at ||
            null,

          production_finished_at:
            item.production_finished_at ||
            null,

          production_pic:
            item.production_pic ||
            null,

          qc_status:
            item.qc_status ||
            "pending",

          qc_checked_at:
            item.qc_checked_at ||
            null,

          packing_status:
            item.packing_status ||
            "pending",

          packed_at:
            item.packed_at ||
            null,

          delivered_at:
            item.delivered_at ||
            null,

          production_deadline:
            item.production_deadline ||
            null,

          production_notes:
            item.production_notes ||
            null,

          priority_level:
            item.priority_level ||
            "normal",

          assembled_spec:
            item.assembled_spec
              ? {
                  materials:
                    item
                      .assembled_spec
                      .materials,

                  overhead:
                    parseNumberInput(
                      item
                        .assembled_spec
                        .overhead,
                    ),

                  labor:
                    parseNumberInput(
                      item
                        .assembled_spec
                        .labor,
                    ),

                  profit:
                    parseNumberInput(
                      item
                        .assembled_spec
                        .profit,
                    ),

                  subtotal_material:
                    parseNumberInput(
                      item
                        .assembled_spec
                        .subtotal_material,
                    ),

                  total_price:
                    parseNumberInput(
                      item
                        .assembled_spec
                        .total_price,
                    ),
                }
              : null,
        }),
      ),
  };
};

//==================================================================
// FILTER ORDERS
//==================================================================

export const filterOrders = (
  orders: Order[],
  filter: OrderFilter,
): Order[] => {
  const search =
    filter.search
      .trim()
      .toLowerCase();

  return filterOrdersByPeriod(orders, filter).filter(
    (order) => {
      if (
        search &&
        ![
          order.order_number,
          order.customer_name,
          order.customer_phone,
          order.pic_name,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value)
              .toLowerCase()
              .includes(search),
          )
      ) {
        return false;
      }

      if (
        filter.status &&
        order.status !==
          filter.status
      ) {
        return false;
      }

      if (
        filter.payment_status &&
        order.payment_status !==
          filter.payment_status
      ) {
        return false;
      }

      if (
        filter.production_status &&
        order.production_status !==
          filter.production_status
      ) {
        return false;
      }

      return true;
    },
  );
};

const getLocalDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getOrderDateRange = (period: OrderPeriod, dateFrom: string, dateTo: string) => {
  const today = new Date();
  const todayKey = getLocalDateKey(today);

  if (period === "TODAY") return { from: todayKey, to: todayKey };
  if (period === "LAST_7_DAYS") {
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6);
    return { from: getLocalDateKey(start), to: todayKey };
  }
  if (period === "THIS_MONTH") {
    return { from: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-01`, to: todayKey };
  }
  if (period === "CUSTOM") return { from: dateFrom, to: dateTo };
  return { from: "", to: "" };
};

export const filterOrdersByPeriod = (
  orders: Order[],
  filter: Pick<OrderFilter, "period" | "dateFrom" | "dateTo">,
): Order[] => {
  if (filter.period === "CUSTOM" && !filter.dateFrom && !filter.dateTo) return [];
  const range = getOrderDateRange(filter.period, filter.dateFrom, filter.dateTo);

  return orders.filter((order) => {
    const date = String(order.order_date ?? order.created_at ?? "").slice(0, 10);
    if (!date) return filter.period === "ALL";
    if (range.from && date < range.from) return false;
    if (range.to && date > range.to) return false;
    return true;
  });
};

export const getOrderSummary = (orders: Order[]) => {
  const isCancelled = (order: Order) => ["cancel", "cancelled", "canceled", "void"].includes(order.status);
  const isCompleted = (order: Order) => ["done", "completed"].includes(order.status) || ["done", "completed"].includes(order.production_status);
  const isDraft = (order: Order) => order.status === "draft";
  const isUnpaid = (order: Order) => ["unpaid", "partial", "waiting", "pending"].includes(order.payment_status);

  return {
    total: orders.length,
    draft: orders.filter(isDraft).length,
    unpaid: orders.filter((order) => !isCancelled(order) && !isDraft(order) && !isCompleted(order) && isUnpaid(order)).length,
    processing: orders.filter((order) => !isCancelled(order) && !isDraft(order) && !isCompleted(order) && !isUnpaid(order) && ["queue", "pending", "process", "processing"].includes(order.production_status)).length,
    completed: orders.filter(isCompleted).length,
    cancelled: orders.filter(isCancelled).length,
  };
};

//==================================================================
// FORMAT DATE
//==================================================================

export const formatOrderDate = (
  value:
    | string
    | null
    | undefined,
): string => {
  if (!value) {
    return "-";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return "-";
  }

  return date
    .toLocaleDateString(
      "id-ID",
    )
    .replace(/\//g, "-");
};

//==================================================================
// STATUS LABEL
//==================================================================

export const getOrderStatusLabel = (
  status: string,
): string => {
  const labels: Record<
    string,
    string
  > = {
    draft: "Draft",
    waiting_payment:
      "Menunggu Pembayaran",
    process: "Diproses",
    processing: "Diproses",
    done: "Selesai",
    completed: "Selesai",
    cancel: "Batal",
    cancelled: "Dibatalkan",
  };

  return (
    labels[
      status.toLowerCase()
    ] ??
    status
  );
};

//==================================================================
// PAYMENT LABEL
//==================================================================

export const getPaymentStatusLabel = (
  status: string,
): string => {
  const labels: Record<
    string,
    string
  > = {
    unpaid: "Belum Bayar",
    partial: "Sebagian",
    paid: "Lunas",
  };

  return (
    labels[
      status.toLowerCase()
    ] ??
    status
  );
};

//==================================================================
// PRODUCTION LABEL
//==================================================================

export const getProductionStatusLabel = (
  status: string,
): string => {
  const labels: Record<
    string,
    string
  > = {
    queue: "Antrian",
    pending: "Pending",
    process: "Diproses",
    processing: "Diproses",
    done: "Selesai",
    completed: "Selesai",
  };

  return (
    labels[
      status.toLowerCase()
    ] ??
    status
  );
};
