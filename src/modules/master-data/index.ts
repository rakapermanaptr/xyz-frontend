export { CustomerListPage, CustomerDetailPage, CustomerNewPage } from './ui/customers';
export { SupplierListPage, SupplierDetailPage, SupplierNewPage } from './ui/suppliers';
export { CoaListPage, CoaNewPage } from './ui/accounts';
export { useAccounts, useActiveCustomers, useActiveItems, useActiveSuppliers, useCashBankAccounts } from './ui/queries';
export { ItemNewPage, ItemEditPage } from './ui/items';
export type { Customer, Supplier, Item, Account } from './domain/master';
export { marginAmount, marginPct, meetsMarginTarget, ITEM_CATEGORIES } from './domain/master';
export { itemKeys } from './ui/keys';
export type { MasterDataService } from './application/master-data.service';
