/** Name and logo initials, readable before login (GET /company/brand). */
export interface CompanyBrand {
  name: string;
  logoText: string;
}

/** Company identity as printed on documents (`company` in every /print response). */
export interface CompanyIdentity extends CompanyBrand {
  address: string;
  phone: string;
  npwp: string;
  bankName: string;
  bankAccountNo: string;
  bankAccountName: string;
}
