import Settings from '@/models/Settings';
import SaleDocument from '@/models/SaleDocument';
import Order from '@/models/Order';

export function generateDocPrefix(docType: string): string {
  switch (docType) {
    case 'SALE_INVOICE':
      return 'BH-INV';
    case 'QUOTATION':
      return 'BH-EST';
    case 'PROFORMA':
      return 'BH-PRO';
    case 'SALE_ORDER':
      return 'BH-SO';
    case 'SALE_RETURN':
      return 'BH-CRN';
    case 'PURCHASE_BILL':
      return 'BH-PB';
    case 'PURCHASE_ORDER':
      return 'BH-PO';
    case 'PURCHASE_RETURN':
      return 'BH-DRN';
    case 'EXPENSE':
      return 'BH-EXP';
    default:
      return 'BH-DOC';
  }
}

export function formatDocNumber(prefix: string, count: number): string {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const seq = String(count + 1).padStart(4, '0');
  return `${prefix}-${dateStr}-${seq}`;
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Calculates the next sequential sale invoice number according to Admin starting bill number settings.
 * If starting bill number is configured in Settings, it starts from that number and counts up sequentially.
 * If not configured, it falls back to the default date-based invoice format (BH-INV-YYYYMMDD-XXXX).
 */
export async function peekNextSaleInvoiceNumber(): Promise<string> {
  try {
    const settings = await Settings.findOne({ key: 'global' }).lean();
    const startingNum =
      typeof settings?.startingBillNumber === 'number' && settings.startingBillNumber > 0
        ? settings.startingBillNumber
        : null;
    const isCustomEnabled = Boolean(
      settings?.useCustomStartingBillNumber !== false && startingNum !== null
    );

    if (!isCustomEnabled || startingNum === null) {
      return await generateStandardDateDocNumber(SaleDocument, 'BH-INV');
    }

    const prefix = settings?.billNumberPrefix !== undefined ? settings.billNumberPrefix : 'INV-';
    const padLength =
      typeof settings?.startingBillNumberPadLength === 'number' && settings.startingBillNumberPadLength > 0
        ? settings.startingBillNumberPadLength
        : String(startingNum).length;

    const regex = new RegExp(`^${escapeRegex(prefix)}(\\d+)$`);

    // Find all matching sale documents
    const matchingDocs = await SaleDocument.find(
      { docType: 'SALE_INVOICE', docNumber: { $regex: regex } },
      { docNumber: 1 }
    ).lean();

    let maxSeq = 0;
    for (const doc of matchingDocs) {
      const match = (doc.docNumber || '').match(regex);
      if (match && match[1]) {
        const val = parseInt(match[1], 10);
        if (!isNaN(val) && val > maxSeq) {
          maxSeq = val;
        }
      }
    }

    // Also check Order collection for POS orders that might have this invoice number
    const matchingOrders = await Order.find(
      { invoiceNumber: { $regex: regex } },
      { invoiceNumber: 1 }
    ).lean();

    for (const ord of matchingOrders) {
      const match = (ord.invoiceNumber || '').match(regex);
      if (match && match[1]) {
        const val = parseInt(match[1], 10);
        if (!isNaN(val) && val > maxSeq) {
          maxSeq = val;
        }
      }
    }

    let nextSeq = Math.max(startingNum, maxSeq + 1);
    const formatNumber = (seq: number) => `${prefix}${String(seq).padStart(padLength, '0')}`;
    let candidate = formatNumber(nextSeq);

    while (
      (await SaleDocument.exists({ docNumber: candidate })) ||
      (await Order.exists({ invoiceNumber: candidate }))
    ) {
      nextSeq++;
      candidate = formatNumber(nextSeq);
    }

    return candidate;
  } catch (error) {
    console.error('Error calculating next sale invoice number:', error);
    return await generateStandardDateDocNumber(SaleDocument, 'BH-INV');
  }
}

export async function generateNextSaleInvoiceNumber(): Promise<string> {
  return peekNextSaleInvoiceNumber();
}

async function generateStandardDateDocNumber(
  model: any,
  prefix: string,
  field: string = 'docNumber'
): Promise<string> {
  const now = new Date();
  const istDateStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(now)
    .replace(/-/g, '');

  const pattern = new RegExp(`^${prefix}-${istDateStr}-`);
  const latest = await model
    .findOne({ [field]: pattern })
    .sort({ [field]: -1 })
    .lean();

  let nextSeq = 1;
  if (latest && latest[field]) {
    const parts = (latest[field] as string).split('-');
    const lastPart = parts[parts.length - 1];
    if (lastPart) {
      const parsed = parseInt(lastPart, 10);
      if (!isNaN(parsed)) {
        nextSeq = parsed + 1;
      }
    }
  }

  let docNumber = `${prefix}-${istDateStr}-${String(nextSeq).padStart(4, '0')}`;
  while (await model.exists({ [field]: docNumber })) {
    nextSeq++;
    docNumber = `${prefix}-${istDateStr}-${String(nextSeq).padStart(4, '0')}`;
  }

  return docNumber;
}

export async function generateNextDocNumber(
  model: any,
  prefix: string,
  field: string = 'docNumber',
  docType?: string
): Promise<string> {
  if (docType === 'SALE_INVOICE' || (prefix === 'BH-INV' && field === 'docNumber')) {
    const settings = await Settings.findOne({ key: 'global' }).lean();
    if (
      settings?.useCustomStartingBillNumber !== false &&
      typeof settings?.startingBillNumber === 'number' &&
      settings.startingBillNumber > 0
    ) {
      return peekNextSaleInvoiceNumber();
    }
  }

  return generateStandardDateDocNumber(model, prefix, field);
}
