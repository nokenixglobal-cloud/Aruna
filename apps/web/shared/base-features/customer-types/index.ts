//======================================================
// apps\web\shared\base-features\customer-types\index.ts
//======================================================

export {
  default as CustomerTypesPage,
} from "./components/CustomerTypesPage";

export {
  default as CustomerTypeList,
} from "./components/CustomerTypeList";

export {
  default as CustomerTypeFormDrawer,
} from "./components/CustomerTypeFormDrawer";

export {
  default as CustomerTypeDeleteModal,
} from "./components/CustomerTypeDeleteModal";

export {
  default as useCustomerTypes,
} from "./hooks/useCustomerTypes";

export {
  default as customerTypeService,
} from "./services/customerTypeService";


/* =====================================================
   TYPES
===================================================== */

export type {
  CustomerType,

  CustomerTypeFormValues,

  CustomerTypeMode,

  CustomerTypeListParams,

  CustomerTypeResponse,

  CustomerTypeSavePayload,

  CustomerTypeUnit,

  CustomerTypeUnitGroup,
} from "./types/customerType.types";


/* =====================================================
   CONSTANTS
===================================================== */

export {
  EMPTY_CUSTOMER_TYPE_FORM,
} from "./types/customerType.types";