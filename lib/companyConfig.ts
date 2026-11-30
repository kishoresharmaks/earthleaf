/**
 * Dynamic Company Configuration Helper
 * Loads business metadata from MongoDB Settings (cached in client) with Environment Variables as fallback.
 * Pure server & client safe helper (no React hooks).
 */

export interface CompanyConfig {
  name: string;
  owner: string;
  address: string;
  fssai: string;
  iec: string;
  manufacturing: string;
  certifications: string;
  phone: string;
  email: string;
  gstin: string;
  state: string;
  bankName: string;
  bankAccountNo: string;
  bankIfsc: string;
  bankHolder: string;
  upiId: string;
  logoUrl: string;
  signatureUrl: string;
  certificateUrl: string;
  certificateTitle: string;
}

export const getEnvCompanyConfig = (): CompanyConfig => ({
  name: (process.env.NEXT_PUBLIC_COMPANY_NAME || '').trim(),
  owner: (process.env.NEXT_PUBLIC_COMPANY_OWNER || '').trim(),
  address: (process.env.NEXT_PUBLIC_COMPANY_ADDRESS || '').trim(),
  fssai: (process.env.NEXT_PUBLIC_COMPANY_FSSAI || '').trim(),
  iec: (process.env.NEXT_PUBLIC_COMPANY_IEC || '').trim(),
  manufacturing: (process.env.NEXT_PUBLIC_COMPANY_MANUFACTURING || '').trim(),
  certifications: (process.env.NEXT_PUBLIC_COMPANY_CERTIFICATIONS || '').trim(),
  phone: (process.env.NEXT_PUBLIC_COMPANY_PHONE || '').trim(),
  email: (process.env.NEXT_PUBLIC_COMPANY_EMAIL || '').trim(),
  gstin: (process.env.NEXT_PUBLIC_COMPANY_GSTIN || '').trim(),
  state: (process.env.NEXT_PUBLIC_COMPANY_STATE || '37-Andhra Pradesh').trim(),
  bankName: (process.env.NEXT_PUBLIC_COMPANY_BANK_NAME || '').trim(),
  bankAccountNo: (process.env.NEXT_PUBLIC_COMPANY_BANK_ACC || '').trim(),
  bankIfsc: (process.env.NEXT_PUBLIC_COMPANY_BANK_IFSC || '').trim(),
  bankHolder: (process.env.NEXT_PUBLIC_COMPANY_BANK_HOLDER || '').trim(),
  upiId: (process.env.NEXT_PUBLIC_MERCHANT_UPI_ID || '').trim(),
  logoUrl: (process.env.NEXT_PUBLIC_COMPANY_LOGO_URL || '').trim() || '/logo.jpg',
  signatureUrl: '',
  certificateUrl: '',
  certificateTitle: '',
});

let inMemoryConfig: CompanyConfig | null = null;
export const COMPANY_CONFIG_STORAGE_KEY = 'earthleaf_company_config_cache';
export const COMPANY_CONFIG_UPDATE_EVENT = 'earthleaf_company_config_updated';

/**
 * Merge DB profile fields over environment defaults cleanly.
 */
export const mergeCompanyProfile = (
  envDefaults: CompanyConfig,
  dbProfile?: Partial<CompanyConfig> | null
): CompanyConfig => {
  const merged: any = { ...envDefaults };
  if (dbProfile && typeof dbProfile === 'object') {
    for (const [key, val] of Object.entries(dbProfile)) {
      if (typeof val === 'string' && val.trim() !== '') {
        merged[key] = val.trim();
      }
    }
  }
  return merged as CompanyConfig;
};

/**
 * Update the client-side cache and notify all listeners
 */
export const setClientCachedCompanyConfig = (profile: Partial<CompanyConfig>) => {
  const env = getEnvCompanyConfig();
  const current = inMemoryConfig || getCompanyConfig();
  const mergedObj: Record<string, string> = {
    ...env,
    ...current,
  };
  if (profile && typeof profile === 'object') {
    for (const [key, val] of Object.entries(profile)) {
      if (val === undefined || val === null) continue;
      if (typeof val === 'string') {
        mergedObj[key] = val.trim() !== '' ? val.trim() : ((env as unknown as Record<string, string>)[key] ?? '');
      }
    }
  }
  const merged = mergedObj as unknown as CompanyConfig;
  inMemoryConfig = merged;

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(COMPANY_CONFIG_STORAGE_KEY, JSON.stringify(merged));
      window.dispatchEvent(new CustomEvent(COMPANY_CONFIG_UPDATE_EVENT, { detail: merged }));
    } catch {
      // Storage quota or privacy mode error ignored
    }
  }
  return merged;
};

/**
 * Synchronous company configuration getter.
 * Priority: In-Memory Cache -> localStorage -> Environment Variables (Backup)
 */
export const getCompanyConfig = (): CompanyConfig => {
  const env = getEnvCompanyConfig();

  if (inMemoryConfig) {
    return { ...env, ...inMemoryConfig };
  }

  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem(COMPANY_CONFIG_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === 'object') {
          const merged: CompanyConfig = { ...env, ...parsed };
          inMemoryConfig = merged;
          return merged;
        }
      }
    } catch {
      // Fallback to env on parse errors
    }
  }

  return env;
};

/**
 * Utility to convert numeric amounts to English currency words
 * E.g., 5927.5 -> "Five Thousand Nine Hundred and Twenty Seven Rupees and Fifty Paisa only"
 */
export function numberToWords(amount: number): string {
  if (isNaN(amount) || amount <= 0) return 'Zero Rupees only';

  const single = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const double = [
    'Ten',
    'Eleven',
    'Twelve',
    'Thirteen',
    'Fourteen',
    'Fifteen',
    'Sixteen',
    'Seventeen',
    'Eighteen',
    'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const convertLessThanThousand = (num: number): string => {
    let str = '';
    if (num >= 100) {
      str += single[Math.floor(num / 100)] + ' Hundred ';
      num %= 100;
    }
    if (num >= 10 && num < 20) {
      str += double[num - 10] + ' ';
    } else {
      if (num >= 20) {
        str += tens[Math.floor(num / 10)] + ' ';
        num %= 10;
      }
      if (num > 0) {
        str += single[num] + ' ';
      }
    }
    return str;
  };

  const rupees = Math.floor(amount);
  const paise = Math.round((amount - rupees) * 100);

  let rupeesInWords = '';

  if (rupees === 0) {
    rupeesInWords = 'Zero';
  } else {
    let n = rupees;
    const crore = Math.floor(n / 10000000);
    n %= 10000000;
    const lakh = Math.floor(n / 100000);
    n %= 100000;
    const thousand = Math.floor(n / 1000);
    n %= 1000;

    if (crore > 0) rupeesInWords += convertLessThanThousand(crore) + 'Crore ';
    if (lakh > 0) rupeesInWords += convertLessThanThousand(lakh) + 'Lakh ';
    if (thousand > 0) rupeesInWords += convertLessThanThousand(thousand) + 'Thousand ';
    if (n > 0) rupeesInWords += convertLessThanThousand(n);
  }

  let result = rupeesInWords.trim() + ' Rupees';
  if (paise > 0) {
    result += ' and ' + convertLessThanThousand(paise).trim() + ' Paisa';
  }
  return result + ' only';
}
