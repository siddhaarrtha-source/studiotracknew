export interface BankDetails {
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  ifscCode: string;
  swiftCode?: string;
  branch: string;
  upiId: string;
  phonePeNumber: string;
}

export const DEFAULT_BANK_DETAILS: BankDetails = {
  bankName: 'StudioTrack Official Gateway',
  accountHolder: 'StudioTrack Media Solutions',
  accountNumber: '5010 0348 9201 44',
  ifscCode: 'HDFC0001234',
  swiftCode: 'HDFCINBB',
  branch: 'Main Operations Branch',
  upiId: '9347908763idfcfirst@ibl',
  phonePeNumber: '+91 9347908763'
};

export const loadBankDetails = (): BankDetails => {
  return DEFAULT_BANK_DETAILS;
};

export const saveBankDetails = (details: BankDetails): void => {
  try {
    localStorage.setItem('studiotrack_bank_details', JSON.stringify(details));
  } catch (e) {
    console.warn("Could not save bank details to localStorage:", e);
  }
};
