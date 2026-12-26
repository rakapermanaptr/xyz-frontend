/** Name and logo initials, readable before login (GET /company/brand). */
export interface CompanyBrand {
  name: string;
  logoText: string;
}

export interface BankAccount {
  bankName: string;
  accountNo: string;
  accountName: string;
}

/** Company identity as printed on documents (`company` in every /print response). */
export interface CompanyIdentity extends CompanyBrand {
  address: string;
  phone: string;
  npwp: string;
  /** Transfer destinations on the invoice, in print order (1–5). */
  bankAccounts: BankAccount[];
}
