//=======================================================
//apps\mobile\src\features\tenant-unit\customers\index.ts
//=======================================================
export { CustomerManagementScreen } from './components/CustomerManagementScreen';
export { CustomerSelectField } from './components/CustomerSelectField';
export { CustomerRecordCard } from './components/CustomerRecordCard';
export { CustomerFormSheet } from './components/CustomerFormSheet';
export { CustomerDetailSheet } from './components/CustomerDetailSheet';
export { useCustomers } from './hooks/useCustomers';
export { useCustomerTypes } from './hooks/useCustomerTypes';
export { createCustomer, deleteCustomer, getCustomer, getCustomerTypes, getCustomers, toggleCustomer, updateCustomer } from './services/customer.service';
export type { Customer, CustomerFormValues, CustomerListParams, CustomerMode, CustomerQuery, CustomerSavePayload, CustomerScope, CustomerTypeOption, CustomerUnit } from './types/customer.types';
