// Compatibility exports for pre-refactor imports.
export { getEquityTransactions as getModalInvestasi } from './equity-transactions.service';
export {
  getCompanyCapitalCashAccounts as getModalInvestasiCashAccounts,
  getCompanyCapitalOwners as getModalInvestasiParties,
  createCompanyCapital as createModalInvestasi,
} from './company-capital.service';
