//====================================
// apps\web\shared\unit-features\customers\index.ts
//====================================

export {
  default as CustomerList,
} from "./components/CustomerList";

export {
  default as CustomerFormDrawer,
} from "./components/CustomerFormDrawer";

export {
  default as CustomerDetailDrawer,
} from "./components/CustomerDetailDrawer";

export {
  default as useCustomers,
} from "./hooks/useCustomers";

export {
  default as customerService,
} from "./services/customerService";

export {
  CustomersPage,
} from "./components/CustomersPage";

export type {
  Customer,
  CustomerFormValues,
  CustomerMode,
  CustomerTypeOption,
  CustomerUnit,
  CustomerUnitGroup,
  CustomerListParams,
  CustomerResponse,
  CustomerSavePayload,
} from "./types/customer.types";

export {
  EMPTY_CUSTOMER_FORM,
} from "./types/customer.types";
