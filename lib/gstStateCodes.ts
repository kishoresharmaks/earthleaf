/**
 * Official Indian GST State Code Registry & Resolver
 * Standardized across all Invoices, Estimates, Purchase Bills, and Party records.
 */

export interface GstState {
  code: string;
  name: string;
  formatted: string; // e.g. "37-Andhra Pradesh"
}

export const INDIAN_GST_STATES: GstState[] = [
  { code: '01', name: 'Jammu and Kashmir', formatted: '01-Jammu and Kashmir' },
  { code: '02', name: 'Himachal Pradesh', formatted: '02-Himachal Pradesh' },
  { code: '03', name: 'Punjab', formatted: '03-Punjab' },
  { code: '04', name: 'Chandigarh', formatted: '04-Chandigarh' },
  { code: '05', name: 'Uttarakhand', formatted: '05-Uttarakhand' },
  { code: '06', name: 'Haryana', formatted: '06-Haryana' },
  { code: '07', name: 'Delhi', formatted: '07-Delhi' },
  { code: '08', name: 'Rajasthan', formatted: '08-Rajasthan' },
  { code: '09', name: 'Uttar Pradesh', formatted: '09-Uttar Pradesh' },
  { code: '10', name: 'Bihar', formatted: '10-Bihar' },
  { code: '11', name: 'Sikkim', formatted: '11-Sikkim' },
  { code: '12', name: 'Arunachal Pradesh', formatted: '12-Arunachal Pradesh' },
  { code: '13', name: 'Nagaland', formatted: '13-Nagaland' },
  { code: '14', name: 'Manipur', formatted: '14-Manipur' },
  { code: '15', name: 'Mizoram', formatted: '15-Mizoram' },
  { code: '16', name: 'Tripura', formatted: '16-Tripura' },
  { code: '17', name: 'Meghalaya', formatted: '17-Meghalaya' },
  { code: '18', name: 'Assam', formatted: '18-Assam' },
  { code: '19', name: 'West Bengal', formatted: '19-West Bengal' },
  { code: '20', name: 'Jharkhand', formatted: '20-Jharkhand' },
  { code: '21', name: 'Odisha', formatted: '21-Odisha' },
  { code: '22', name: 'Chhattisgarh', formatted: '22-Chhattisgarh' },
  { code: '23', name: 'Madhya Pradesh', formatted: '23-Madhya Pradesh' },
  { code: '24', name: 'Gujarat', formatted: '24-Gujarat' },
  {
    code: '26',
    name: 'Dadra and Nagar Haveli and Daman and Diu',
    formatted: '26-Dadra and Nagar Haveli and Daman and Diu',
  },
  { code: '27', name: 'Maharashtra', formatted: '27-Maharashtra' },
  { code: '29', name: 'Karnataka', formatted: '29-Karnataka' },
  { code: '30', name: 'Goa', formatted: '30-Goa' },
  { code: '31', name: 'Lakshadweep', formatted: '31-Lakshadweep' },
  { code: '32', name: 'Kerala', formatted: '32-Kerala' },
  { code: '33', name: 'Tamil Nadu', formatted: '33-Tamil Nadu' },
  { code: '34', name: 'Puducherry', formatted: '34-Puducherry' },
  { code: '35', name: 'Andaman and Nicobar Islands', formatted: '35-Andaman and Nicobar Islands' },
  { code: '36', name: 'Telangana', formatted: '36-Telangana' },
  { code: '37', name: 'Andhra Pradesh', formatted: '37-Andhra Pradesh' },
  { code: '38', name: 'Ladakh', formatted: '38-Ladakh' },
  { code: '97', name: 'Other Territory', formatted: '97-Other Territory' },
];

export const DEFAULT_COMPANY_STATE =
  (process.env.NEXT_PUBLIC_COMPANY_STATE || '37-Andhra Pradesh').trim() || '37-Andhra Pradesh';

/**
 * Intelligent State & State Code Resolver
 * Automatically resolves and matches Indian GST 2-digit state code and state name
 * from GSTIN, state code, or full state string.
 */
export function matchStateAndCode(
  stateInput?: string,
  gstinInput?: string,
  fallbackState = DEFAULT_COMPANY_STATE
): GstState {
  const cleanGstin = (gstinInput || '').trim().toUpperCase();
  const cleanState = (stateInput || '').trim();

  // 1. If GSTIN is provided, first 2 digits are the authoritative GST State Code
  if (cleanGstin.length >= 2) {
    const codeFromGstin = cleanGstin.substring(0, 2);
    if (/^\d{2}$/.test(codeFromGstin)) {
      const match = INDIAN_GST_STATES.find((s) => s.code === codeFromGstin);
      if (match) return match;
    }
  }

  // 2. If stateInput starts with 2 digits (e.g., "37-Andhra Pradesh", "37 Andhra Pradesh", "37")
  const leadingDigitsMatch = cleanState.match(/^(\d{2})/);
  if (leadingDigitsMatch) {
    const code = leadingDigitsMatch[1];
    const match = INDIAN_GST_STATES.find((s) => s.code === code);
    if (match) return match;
  }

  // 3. Name based lookup
  if (cleanState) {
    const norm = cleanState.toLowerCase().replace(/[^a-z]/g, '');
    const exact = INDIAN_GST_STATES.find(
      (s) => s.name.toLowerCase().replace(/[^a-z]/g, '') === norm
    );
    if (exact) return exact;

    const partial = INDIAN_GST_STATES.find((s) => {
      const sNorm = s.name.toLowerCase().replace(/[^a-z]/g, '');
      return norm.includes(sNorm) || sNorm.includes(norm);
    });
    if (partial) return partial;
  }

  // 4. Fallback resolution
  const fbDigits = fallbackState.match(/^(\d{2})/);
  if (fbDigits) {
    const fbMatch = INDIAN_GST_STATES.find((s) => s.code === fbDigits[1]);
    if (fbMatch) return fbMatch;
  }

  return { code: '37', name: 'Andhra Pradesh', formatted: '37-Andhra Pradesh' };
}
