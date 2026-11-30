import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import SaleDocument from '@/models/SaleDocument';
import Product from '@/models/Product';
import Party from '@/models/Party';
import Order from '@/models/Order';
import PaymentTransaction from '@/models/PaymentTransaction';
import {
  generateDocPrefix,
  generateNextDocNumber,
  generateNextSaleInvoiceNumber,
  peekNextSaleInvoiceNumber,
} from '@/lib/billingUtils';
import { isAuthenticatedAdmin, unauthenticatedResponse } from '@/lib/authCheck';
import { matchStateAndCode } from '@/lib/gstStateCodes';
import { captureServerEvent, captureServerException } from '@/lib/posthog-server';

interface StockItem {
  productId: string;
  name?: string;
  variantName?: string;
  quantity: number;
}

async function restoreStockItems(items: StockItem[]) {
  for (const item of items) {
    if (item.variantName) {
      await Product.updateOne(
        { _id: item.productId, 'variants.name': item.variantName },
        { $inc: { 'variants.$.quantity': item.quantity, quantity: item.quantity } }
      );
    } else {
      await Product.updateOne(
        { _id: item.productId },
        { $inc: { quantity: item.quantity } }
      );
    }
  }
}

async function deductStockItemsWithRollback(
  items: StockItem[],
  errorPrefix: string
): Promise<{ ok: boolean; deducted: StockItem[]; message?: string }> {
  const deducted: StockItem[] = [];

  for (const item of items) {
    let res: any;
    if (item.variantName) {
      res = await Product.updateOne(
        {
          _id: item.productId,
          'variants.name': item.variantName,
          'variants.quantity': { $gte: item.quantity },
          quantity: { $gte: item.quantity },
        },
        {
          $inc: {
            'variants.$.quantity': -item.quantity,
            quantity: -item.quantity,
          },
        }
      );

      // Fallback if variant stock was out of sync with master product stock
      if (res.modifiedCount === 0) {
        const currentProd = await Product.findById(item.productId);
        if (currentProd && currentProd.quantity >= item.quantity) {
          const matchedVar = currentProd.variants?.find((v: any) => v.name === item.variantName);
          const newVarQty = matchedVar ? Math.max(0, matchedVar.quantity - item.quantity) : 0;
          res = await Product.updateOne(
            {
              _id: item.productId,
              'variants.name': item.variantName,
              quantity: { $gte: item.quantity },
            },
            {
              $set: { 'variants.$.quantity': newVarQty },
              $inc: { quantity: -item.quantity },
            }
          );
        }
      }
    } else {
      res = await Product.updateOne(
        { _id: item.productId, quantity: { $gte: item.quantity } },
        { $inc: { quantity: -item.quantity } }
      );
    }

    if (res.modifiedCount === 0) {
      await restoreStockItems(deducted);
      return {
        ok: false,
        deducted: [],
        message: `${errorPrefix} "${item.name || item.productId}${
          item.variantName ? ` (${item.variantName})` : ''
        }". Available stock is less than requested quantity.`,
      };
    }

    deducted.push({
      productId: item.productId,
      name: item.name,
      variantName: item.variantName,
      quantity: item.quantity,
    });
  }

  return { ok: true, deducted };
}

function buildPartyLookups(allParties: any[]) {
  const partyMapById = new Map<string, any>();
  const partyMapByPhone = new Map<string, any>();

  for (const p of allParties) {
    partyMapById.set(String(p._id), p);
    if (p.phone) {
      const digits = String(p.phone).replace(/\D/g, '');
      if (digits) {
        partyMapByPhone.set(digits, p);
        if (digits.length === 10) partyMapByPhone.set(`91${digits}`, p);
        if (digits.length === 12 && digits.startsWith('91')) partyMapByPhone.set(digits.slice(2), p);
      }
    }
  }

  return { partyMapById, partyMapByPhone };
}

function mapOrderRecord(
  ord: any,
  partyMapByPhone: Map<string, any>,
  options: { docType: 'SALE_INVOICE' | 'SALE_ORDER'; defaultPaymentMethod: string; defaultPaymentStatus?: string }
) {
  const isPaid = ord.paymentStatus === 'Paid';
  const docNumber =
    options.docType === 'SALE_INVOICE'
      ? ord.invoiceNumber ||
        ord.orderId ||
        (ord.orderType === 'POS'
          ? `BH-POS-${String(ord._id).slice(-6).toUpperCase()}`
          : `ORD-${String(ord._id).slice(-6).toUpperCase()}`)
      : ord.orderId ||
        ord.invoiceNumber ||
        `ORD-${String(ord._id).slice(-6).toUpperCase()}`;

  const cleanPhone = String(ord.customerPhone || '').replace(/\D/g, '');
  const matched = cleanPhone ? partyMapByPhone.get(cleanPhone) : null;
  const billingAddress = ord.shippingAddress || matched?.address || '';
  const shippingAddress = ord.shippingAddress || billingAddress || matched?.address || '';
  const gstin = ord.gstin || matched?.gstin || '';
  const rawState = ord.state || matched?.state || '';
  const stateObj = matchStateAndCode(rawState, gstin);
  const paidAmount =
    options.docType === 'SALE_INVOICE'
      ? isPaid
        ? ord.totalAmount
        : ord.cashReceived || 0
      : isPaid
      ? ord.totalAmount
      : 0;

  return {
    _id: String(ord._id),
    docType: options.docType,
    docNumber,
    customerName: ord.customerName || (ord.orderType === 'POS' ? 'Walk-in Guest' : 'Online Customer'),
    customerPhone: ord.customerPhone || '0000000000',
    customerEmail: ord.customerEmail || matched?.email || '',
    billingAddress,
    shippingAddress,
    gstin,
    state: stateObj.formatted,
    stateCode: stateObj.code,
    partyId: matched ? String(matched._id) : '',
    items: ord.items || [],
    subtotal: ord.subtotal !== undefined ? ord.subtotal : ord.totalAmount - (ord.totalGst || 0),
    totalGst: ord.totalGst || 0,
    grandTotal: ord.totalAmount,
    paidAmount,
    balanceAmount: isPaid ? 0 : Math.max(0, ord.totalAmount - paidAmount),
    paymentMethod: ord.paymentMethod || options.defaultPaymentMethod,
    paymentStatus: ord.paymentStatus || options.defaultPaymentStatus || 'Pending',
    status: ord.status || (isPaid ? 'Completed' : 'Active'),
    orderSource: ord.orderType || 'ONLINE',
    isRevised: Boolean(ord.isRevised),
    revisionNumber: ord.revisionNumber || 0,
    revisedAt: ord.revisedAt,
    revisionReason: ord.revisionReason || '',
    isDeleted: Boolean(ord.isDeleted),
    deletedAt: ord.deletedAt,
    deletionReason: ord.deletionReason || '',
    createdAt: ord.createdAt,
  };
}

export async function GET(req: NextRequest) {
  if (!isAuthenticatedAdmin(req)) return unauthenticatedResponse();
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const action = searchParams.get('action');
    const docType = searchParams.get('docType');

    if (action === 'next_number') {
      const nextDocNumber = await peekNextSaleInvoiceNumber();
      return NextResponse.json({ success: true, nextDocNumber });
    }

    const allParties = await Party.find({}).lean();
    const { partyMapById, partyMapByPhone } = buildPartyLookups(allParties);

    const enrichDocWithParty = (d: any) => {
      const cleanPhone = String(d.customerPhone || '').replace(/\D/g, '');
      const matched =
        (d.partyId ? partyMapById.get(String(d.partyId)) : null) ||
        (cleanPhone ? partyMapByPhone.get(cleanPhone) : null);

      const billingAddress = d.billingAddress || d.shippingAddress || matched?.address || '';
      const shippingAddress = d.shippingAddress || billingAddress || matched?.address || '';
      const gstin = d.gstin || matched?.gstin || '';
      const rawState = d.state || matched?.state || '';
      const stateObj = matchStateAndCode(rawState, gstin);

      return {
        ...d,
        billingAddress,
        shippingAddress,
        gstin,
        state: stateObj.formatted,
        stateCode: stateObj.code,
        partyId: d.partyId || (matched ? String(matched._id) : ''),
      };
    };

    if (docType === 'TRASH') {
      const trashedDocs = await SaleDocument.find({ isDeleted: true }).sort({ deletedAt: -1 }).lean();
      const trashedOrders = await Order.find({ isDeleted: true }).sort({ deletedAt: -1 }).lean();

      const mappedTrashedDocs = trashedDocs.map(enrichDocWithParty).map((d: any) => ({
        ...d,
        _id: String(d._id),
      }));

      const mappedTrashedOrders = trashedOrders.map((ord: any) => ({
        ...mapOrderRecord(ord, partyMapByPhone, {
          docType: ord.orderType === 'POS' ? 'SALE_INVOICE' : 'SALE_ORDER',
          defaultPaymentMethod: ord.orderType === 'POS' ? 'CASH' : 'ONLINE',
          defaultPaymentStatus: 'Pending',
        }),
        isDeleted: true,
        deletionReason: ord.deletionReason || 'Moved to trash by admin',
      }));

      const combinedTrash = [...mappedTrashedDocs, ...mappedTrashedOrders].sort(
        (a: any, b: any) => new Date(b.deletedAt || b.updatedAt).getTime() - new Date(a.deletedAt || a.updatedAt).getTime()
      );

      return NextResponse.json({ success: true, data: combinedTrash });
    }

    const filter: any = { isDeleted: { $ne: true } };
    if (docType) filter.docType = docType;

    const rawDocs = await SaleDocument.find(filter).sort({ createdAt: -1 }).lean();
    const docs = rawDocs.map(enrichDocWithParty);

    if (!docType || docType === 'SALE_INVOICE') {
      const orders = await Order.find({ status: { $ne: 'Cancelled' }, isDeleted: { $ne: true } })
        .sort({ createdAt: -1 })
        .lean();

      const mappedDocs = docs.map((d: any) => ({
        ...d,
        status:
          d.status === 'Converted'
            ? 'Converted'
            : d.status === 'Cancelled'
            ? 'Cancelled'
            : d.paymentStatus === 'Paid'
            ? 'Completed'
            : 'Active',
      }));

      const mappedOrders = orders.map((ord: any) =>
        mapOrderRecord(ord, partyMapByPhone, {
          docType: 'SALE_INVOICE',
          defaultPaymentMethod: ord.orderType === 'POS' ? 'CASH' : 'ONLINE',
          defaultPaymentStatus: ord.orderType === 'POS' ? 'Paid' : 'Pending',
        })
      );

      const combined = [...mappedDocs, ...mappedOrders].sort(
        (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      return NextResponse.json({ success: true, data: combined });
    }

    if (docType === 'SALE_ORDER') {
      const saleOrders = await Order.find({
        orderType: { $ne: 'POS' },
        status: { $ne: 'Cancelled' },
        isDeleted: { $ne: true },
      })
        .sort({ createdAt: -1 })
        .lean();

      const mappedSaleOrders = saleOrders.map((ord: any) =>
        mapOrderRecord(ord, partyMapByPhone, {
          docType: 'SALE_ORDER',
          defaultPaymentMethod: 'COD',
          defaultPaymentStatus: 'Pending',
        })
      );

      const combined = [...docs, ...mappedSaleOrders].sort(
        (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      return NextResponse.json({ success: true, data: combined });
    }

    return NextResponse.json({ success: true, data: docs });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isAuthenticatedAdmin(req)) return unauthenticatedResponse();
  let deductedItems: StockItem[] = [];
  try {
    await connectToDatabase();
    const body = await req.json();

    const { docType, customerName, customerPhone, items, paidAmount = 0 } = body;
    if (!docType || !customerName || !items || items.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Invalid payload. Items and Customer details required.' },
        { status: 400 }
      );
    }

    // 1. Generate unique Document Number with collision safety
    let docNumber: string;
    if (body.customDocNumber && String(body.customDocNumber).trim()) {
      const candidate = String(body.customDocNumber).trim();
      const existsInDocs = await SaleDocument.exists({ docNumber: candidate });
      const existsInOrders = await Order.exists({ invoiceNumber: candidate });
      if (existsInDocs || existsInOrders) {
        return NextResponse.json(
          {
            success: false,
            message: `Document number "${candidate}" already exists. Please provide a unique number.`,
          },
          { status: 400 }
        );
      }
      docNumber = candidate;
    } else if (docType === 'SALE_INVOICE') {
      docNumber = await generateNextSaleInvoiceNumber();
    } else {
      const prefix = generateDocPrefix(docType);
      docNumber = await generateNextDocNumber(SaleDocument, prefix, 'docNumber', docType);
    }

    // 2. Perform Stock Adjustments with availability validation & rollback tracking
    if (docType === 'SALE_INVOICE') {
      const stockRes = await deductStockItemsWithRollback(items, 'Insufficient stock for');
      if (!stockRes.ok) {
        return NextResponse.json({ success: false, message: stockRes.message }, { status: 400 });
      }
      deductedItems = stockRes.deducted;
    } else if (docType === 'SALE_RETURN') {
      await restoreStockItems(items);
    }

    // 3. Compute Totals
    const subtotal = items.reduce((s: number, i: any) => s + (i.lineSubtotal ?? i.price * i.quantity), 0);
    const totalGst = items.reduce((s: number, i: any) => s + (i.lineGst ?? 0), 0);
    const grandTotal = items.reduce((s: number, i: any) => s + (i.lineTotal ?? i.price * i.quantity), 0);
    const balanceAmount = Math.max(0, grandTotal - Number(paidAmount || 0));
    const paymentStatus = Number(paidAmount || 0) >= grandTotal ? 'Paid' : Number(paidAmount || 0) > 0 ? 'Partial' : 'Pending';

    const processedItems = items.map((i: any) => ({
      ...i,
      hsnCode: i.hsnCode ? String(i.hsnCode).trim() : '',
    }));

    // 4. Resolve Party, Address, State, and GSTIN
    let billingAddress = body.billingAddress || '';
    let shippingAddress = body.shippingAddress || billingAddress || '';
    let gstin = body.gstin || '';
    let state = body.state || '';

    let matchedParty: any = null;
    if (body.partyId) {
      matchedParty = await Party.findById(body.partyId).lean();
    }
    if (!matchedParty && customerPhone) {
      const cleanPhone = String(customerPhone).replace(/\D/g, '');
      matchedParty = await Party.findOne({
        $or: [{ phone: customerPhone }, { phone: cleanPhone }],
      }).lean();
    }

    if (matchedParty) {
      if (!billingAddress && matchedParty.address) billingAddress = matchedParty.address;
      if (!shippingAddress && billingAddress) shippingAddress = billingAddress;
      if (!gstin && matchedParty.gstin) gstin = matchedParty.gstin;
      if (!state && matchedParty.state) state = matchedParty.state;
    }

    const stateObj = matchStateAndCode(state, gstin);
    state = stateObj.formatted;
    const stateCode = stateObj.code;
    const resolvedPartyId = body.partyId || (matchedParty ? String(matchedParty._id) : '');

    // 5. Create Document with automatic rollback protection
    let newDoc: any;
    try {
      newDoc = await SaleDocument.create({
        docType,
        docNumber,
        partyId: resolvedPartyId,
        customerName,
        customerPhone,
        customerEmail: body.customerEmail || matchedParty?.email || '',
        billingAddress,
        shippingAddress,
        gstin,
        state,
        stateCode,
        items: processedItems,
        subtotal,
        totalGst,
        grandTotal,
        paidAmount: Number(paidAmount || 0),
        balanceAmount,
        paymentMethod: body.paymentMethod || 'CASH',
        paymentStatus,
        status: 'Active',
        notes: body.notes || '',
      });
    } catch (createErr: any) {
      if (docType === 'SALE_INVOICE' && deductedItems.length > 0) {
        await restoreStockItems(deductedItems);
      }
      throw createErr;
    }

    // 6. Update Party Balance ONLY for finalized documents (SALE_INVOICE & SALE_RETURN)
    if (resolvedPartyId && (docType === 'SALE_INVOICE' || docType === 'SALE_RETURN')) {
      const balanceChange = docType === 'SALE_RETURN' ? -grandTotal : balanceAmount;
      await Party.findByIdAndUpdate(resolvedPartyId, { $inc: { currentBalance: balanceChange } });
    }

    // 7. Record authoritative PaymentTransaction if invoice created with paid amount
    if (docType === 'SALE_INVOICE' && Number(paidAmount || 0) > 0) {
      try {
        await PaymentTransaction.create({
          paymentType: 'PAYMENT_IN',
          partyId: resolvedPartyId,
          partyName: customerName,
          partyPhone: customerPhone,
          amount: Number(paidAmount),
          paymentMode: body.paymentMethod || 'CASH',
          referenceNo: body.referenceNo || 'INITIAL_INVOICE_PAYMENT',
          docId: String(newDoc._id),
          docNumber,
          notes: `Initial payment for Sale Invoice #${docNumber}`,
        });
      } catch (payErr) {
        console.error('Warning: Failed to create initial PaymentTransaction:', payErr);
      }
    }

    await captureServerEvent(req, 'sales_document_created', {
      document_id: String(newDoc._id),
      document_type: docType,
      item_count: items.length,
      grand_total: grandTotal,
      paid_amount: Number(paidAmount || 0),
      payment_status: paymentStatus,
    }, 'admin-billing');

    return NextResponse.json({ success: true, data: newDoc }, { status: 201 });
  } catch (error: any) {
    await captureServerException(req, error, 'admin-billing');
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  if (!isAuthenticatedAdmin(req)) return unauthenticatedResponse();
  try {
    await connectToDatabase();
    const body = await req.json();
    const { action, docId } = body;

    if (action === 'convert_to_invoice' && docId) {
      const sourceDoc = await SaleDocument.findById(docId);
      if (!sourceDoc) {
        return NextResponse.json({ success: false, message: 'Source document not found.' }, { status: 404 });
      }

      const invoiceNumber = await generateNextSaleInvoiceNumber();
      const stockRes = await deductStockItemsWithRollback(sourceDoc.items, 'Cannot convert: Insufficient stock for');
      if (!stockRes.ok) {
        return NextResponse.json({ success: false, message: stockRes.message }, { status: 400 });
      }

      const advancePaid = sourceDoc.paidAmount || 0;
      const remainingBalance = Math.max(0, sourceDoc.grandTotal - advancePaid);
      const convertedPaymentStatus =
        advancePaid >= sourceDoc.grandTotal ? 'Paid' : advancePaid > 0 ? 'Partial' : 'Pending';

      const invoiceDoc = await SaleDocument.create({
        docType: 'SALE_INVOICE',
        docNumber: invoiceNumber,
        partyId: sourceDoc.partyId,
        customerName: sourceDoc.customerName,
        customerPhone: sourceDoc.customerPhone,
        customerEmail: sourceDoc.customerEmail,
        billingAddress: sourceDoc.billingAddress,
        shippingAddress: sourceDoc.shippingAddress || sourceDoc.billingAddress,
        gstin: sourceDoc.gstin,
        state: sourceDoc.state,
        stateCode: sourceDoc.stateCode,
        items: sourceDoc.items,
        subtotal: sourceDoc.subtotal,
        totalGst: sourceDoc.totalGst,
        grandTotal: sourceDoc.grandTotal,
        paidAmount: advancePaid,
        balanceAmount: remainingBalance,
        paymentStatus: convertedPaymentStatus,
        status: advancePaid >= sourceDoc.grandTotal ? 'Completed' : 'Active',
        notes: `Converted from ${sourceDoc.docType} #${sourceDoc.docNumber}`,
      });

      if (sourceDoc.partyId && remainingBalance > 0) {
        await Party.findByIdAndUpdate(sourceDoc.partyId, {
          $inc: { currentBalance: remainingBalance },
        });
      }

      if (advancePaid > 0) {
        try {
          await PaymentTransaction.create({
            paymentType: 'PAYMENT_IN',
            partyId: sourceDoc.partyId || '',
            partyName: sourceDoc.customerName,
            partyPhone: sourceDoc.customerPhone,
            amount: advancePaid,
            paymentMode: sourceDoc.paymentMethod || 'CASH',
            referenceNo: 'CONVERTED_ADVANCE_PAYMENT',
            docId: String(invoiceDoc._id),
            docNumber: invoiceNumber,
            notes: `Advance payment carried from ${sourceDoc.docType} #${sourceDoc.docNumber}`,
          });
        } catch (payErr) {
          console.error('Warning: Failed to record advance PaymentTransaction on conversion:', payErr);
        }
      }

      sourceDoc.status = 'Converted';
      sourceDoc.convertedToDocId = String(invoiceDoc._id);
      sourceDoc.balanceAmount = 0;
      sourceDoc.paymentStatus = 'Paid';
      await sourceDoc.save();

      return NextResponse.json({ success: true, data: invoiceDoc });
    }

    if (action === 'restore_trash' && docId) {
      const doc = await SaleDocument.findById(docId);
      if (doc) {
        if (!doc.isDeleted) {
          return NextResponse.json({ success: false, message: 'Document is not in trash.' }, { status: 400 });
        }

        if (doc.docType === 'SALE_INVOICE') {
          const stockRes = await deductStockItemsWithRollback(doc.items, 'Cannot restore: Insufficient stock for');
          if (!stockRes.ok) {
            return NextResponse.json({ success: false, message: stockRes.message }, { status: 400 });
          }
        }

        if (doc.partyId && doc.balanceAmount > 0) {
          const isReturn = (doc.docType as string) === 'SALE_RETURN';
          await Party.findByIdAndUpdate(doc.partyId, {
            $inc: { currentBalance: (isReturn ? -1 : 1) * doc.balanceAmount },
          });
        }

        doc.isDeleted = false;
        doc.deletedAt = undefined;
        doc.deletionReason = '';
        await doc.save();
        return NextResponse.json({ success: true, message: 'Document restored from trash successfully.' });
      }

      const order = await Order.findById(docId);
      if (order) {
        if (!order.isDeleted) {
          return NextResponse.json({ success: false, message: 'Order is not in trash.' }, { status: 400 });
        }
        if (order.orderType === 'POS') {
          const stockRes = await deductStockItemsWithRollback(order.items, 'Cannot restore: Insufficient stock for');
          if (!stockRes.ok) {
            return NextResponse.json({ success: false, message: stockRes.message }, { status: 400 });
          }
        }
        order.isDeleted = false;
        order.deletedAt = undefined;
        order.deletionReason = '';
        await order.save();
        return NextResponse.json({ success: true, message: 'Order restored from trash successfully.' });
      }

      return NextResponse.json({ success: false, message: 'Document not found.' }, { status: 404 });
    }

    if (action === 'edit_document' && docId) {
      const existingDoc = await SaleDocument.findById(docId);

      if (!existingDoc) {
        const existingOrder = await Order.findById(docId);
        if (!existingOrder) {
          return NextResponse.json({ success: false, message: 'Document not found.' }, { status: 404 });
        }

        if (existingOrder.status === 'Cancelled') {
          return NextResponse.json({ success: false, message: 'Cancelled orders cannot be edited.' }, { status: 400 });
        }

        const items = body.items || existingOrder.items || [];
        if (!items || items.length === 0) {
          return NextResponse.json({ success: false, message: 'At least one item is required.' }, { status: 400 });
        }

        let subtotal = 0;
        let totalGst = 0;
        const verifiedOrderItems = items.map((item: any) => {
          const price = Number(item.price || 0);
          const quantity = Number(item.quantity || 1);
          const gst = Number(item.gst || 0);
          const lineSubtotal = price * quantity;
          const lineGst = (lineSubtotal * gst) / 100;
          subtotal += lineSubtotal;
          totalGst += lineGst;

          return {
            productId: item.productId,
            name: item.name,
            variantName: item.variantName || '',
            hsnCode: item.hsnCode || '',
            price,
            quantity,
            gst,
          };
        });

        const grandTotal = Math.max(0, subtotal + totalGst - (existingOrder.discountAmount || 0));
        const prevRev = existingOrder.revisionNumber || 0;
        existingOrder.revisionNumber = prevRev + 1;
        existingOrder.isRevised = true;
        existingOrder.revisedAt = new Date();
        existingOrder.revisionReason = body.revisionReason || '';
        if (body.customerName) existingOrder.customerName = body.customerName.trim();
        if (body.customerPhone) existingOrder.customerPhone = body.customerPhone.trim();
        if (body.customerEmail !== undefined) existingOrder.customerEmail = body.customerEmail.trim();
        if (body.billingAddress !== undefined) existingOrder.shippingAddress = body.billingAddress.trim();
        existingOrder.items = verifiedOrderItems;
        existingOrder.subtotal = subtotal;
        existingOrder.totalGst = totalGst;
        existingOrder.totalAmount = grandTotal;
        if (body.paymentMethod) existingOrder.paymentMethod = body.paymentMethod;
        await existingOrder.save();

        return NextResponse.json({ success: true, data: existingOrder });
      }

      if (existingDoc.status === 'Cancelled') {
        return NextResponse.json({ success: false, message: 'Cancelled documents cannot be edited.' }, { status: 400 });
      }

      if (existingDoc.status === 'Converted') {
        return NextResponse.json(
          { success: false, message: 'Converted documents cannot be edited. Please edit the resulting Sale Invoice directly.' },
          { status: 400 }
        );
      }

      const { customerName, customerPhone, items } = body;
      if (!customerName || !items || items.length === 0) {
        return NextResponse.json({ success: false, message: 'Customer name and at least one item are required.' }, { status: 400 });
      }

      let subtotal = 0;
      let totalGst = 0;
      const verifiedItems: any[] = [];

      for (const item of items) {
        const price = Number(item.price || 0);
        const qty = Number(item.quantity || 1);
        const gst = Number(item.gst || 0);

        const lineSubtotal = price * qty;
        const lineGst = (lineSubtotal * gst) / 100;
        const lineTotal = lineSubtotal + lineGst;

        subtotal += lineSubtotal;
        totalGst += lineGst;

        verifiedItems.push({
          productId: item.productId,
          name: item.name,
          variantName: item.variantName || '',
          hsnCode: item.hsnCode || '',
          price,
          quantity: qty,
          gst,
          lineSubtotal,
          lineGst,
          lineTotal,
        });
      }

      const resolvedDiscountType = body.discountType ?? existingDoc.discountType ?? 'FLAT';
      const resolvedDiscountVal = body.discountValue !== undefined ? Number(body.discountValue) : (existingDoc.discountValue ?? 0);
      let discountAmount = existingDoc.discountAmount || 0;
      if (body.discountType !== undefined || body.discountValue !== undefined) {
        discountAmount =
          resolvedDiscountType === 'PERCENTAGE'
            ? (subtotal * resolvedDiscountVal) / 100
            : resolvedDiscountVal;
      }

      const grandTotal = Math.max(0, subtotal + totalGst - discountAmount);
      const finalPaidAmount = Number(body.paidAmount !== undefined ? body.paidAmount : (existingDoc.paidAmount || 0));
      const balanceAmount = Math.max(0, grandTotal - finalPaidAmount);
      const paymentStatus = finalPaidAmount >= grandTotal ? 'Paid' : finalPaidAmount > 0 ? 'Partial' : 'Pending';
      const status = paymentStatus === 'Paid' ? 'Completed' : 'Active';

      // 1. Stock Adjustment ONLY if document is a finalized SALE_INVOICE
      if (existingDoc.docType === 'SALE_INVOICE') {
        await restoreStockItems(existingDoc.items);
        const stockRes = await deductStockItemsWithRollback(verifiedItems, 'Insufficient stock for');
        if (!stockRes.ok) {
          // Re-deduct original old items on failure
          await deductStockItemsWithRollback(existingDoc.items, 'Rollback error:');
          return NextResponse.json({ success: false, message: stockRes.message }, { status: 400 });
        }
      }

      // 2. Party Balance Adjustment ONLY for SALE_INVOICE or SALE_RETURN
      if (existingDoc.docType === 'SALE_INVOICE' || existingDoc.docType === 'SALE_RETURN') {
        const isReturn = existingDoc.docType === 'SALE_RETURN';
        const oldRemainingBalance = existingDoc.balanceAmount || 0;
        const newRemainingBalance = balanceAmount;
        const oldPartyId = existingDoc.partyId;
        const newPartyId = body.partyId !== undefined ? body.partyId : oldPartyId;

        if (oldPartyId === newPartyId && oldPartyId) {
          const diff = (isReturn ? -1 : 1) * (newRemainingBalance - oldRemainingBalance);
          if (diff !== 0) {
            await Party.findByIdAndUpdate(oldPartyId, { $inc: { currentBalance: diff } });
          }
        } else {
          if (oldPartyId && oldRemainingBalance > 0) {
            await Party.findByIdAndUpdate(oldPartyId, {
              $inc: { currentBalance: (isReturn ? 1 : -1) * oldRemainingBalance },
            });
          }
          if (newPartyId && newRemainingBalance > 0) {
            await Party.findByIdAndUpdate(newPartyId, {
              $inc: { currentBalance: (isReturn ? -1 : 1) * newRemainingBalance },
            });
          }
        }
      }

      // 3. Increment Revision Count and save revision history
      const prevRev = existingDoc.revisionNumber || 0;
      const newRev = prevRev + 1;

      if (!existingDoc.revisionHistory) {
        existingDoc.revisionHistory = [];
      }

      existingDoc.revisionHistory.push({
        revisionNumber: prevRev,
        revisedAt: new Date(),
        grandTotal: existingDoc.grandTotal,
        subtotal: existingDoc.subtotal,
        totalGst: existingDoc.totalGst,
        itemsCount: existingDoc.items?.length || 0,
        reason: body.revisionReason || `Revised on ${new Date().toLocaleDateString('en-IN')}`,
        items: existingDoc.items,
      });

      existingDoc.revisionNumber = newRev;
      existingDoc.isRevised = true;
      existingDoc.revisedAt = new Date();
      existingDoc.revisionReason = body.revisionReason || '';
      existingDoc.customerName = customerName.trim();
      existingDoc.customerPhone = customerPhone.trim();
      if (body.customerEmail !== undefined) existingDoc.customerEmail = body.customerEmail.trim();
      if (body.billingAddress !== undefined) existingDoc.billingAddress = body.billingAddress.trim();
      if (body.shippingAddress !== undefined) existingDoc.shippingAddress = body.shippingAddress.trim();
      if (body.gstin !== undefined) existingDoc.gstin = body.gstin.trim().toUpperCase();
      if (body.state !== undefined || body.gstin !== undefined) {
        const stateObj = matchStateAndCode(body.state || existingDoc.state, body.gstin || existingDoc.gstin);
        existingDoc.state = stateObj.formatted;
        existingDoc.stateCode = stateObj.code;
      }
      if (body.partyId !== undefined) existingDoc.partyId = body.partyId;
      existingDoc.items = verifiedItems;
      existingDoc.subtotal = subtotal;
      existingDoc.totalGst = totalGst;
      existingDoc.grandTotal = grandTotal;
      existingDoc.paidAmount = finalPaidAmount;
      existingDoc.balanceAmount = balanceAmount;
      existingDoc.discountType = resolvedDiscountType;
      existingDoc.discountValue = resolvedDiscountVal;
      existingDoc.discountAmount = discountAmount;
      if (body.paymentMethod) existingDoc.paymentMethod = body.paymentMethod;
      existingDoc.paymentStatus = paymentStatus;
      existingDoc.status = status;
      if (body.notes !== undefined) existingDoc.notes = body.notes;

      await existingDoc.save();

      return NextResponse.json({ success: true, data: existingDoc });
    }

    return NextResponse.json({ success: false, message: 'Invalid action.' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAuthenticatedAdmin(req)) return unauthenticatedResponse();
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const docId = searchParams.get('id');
    const permanent = searchParams.get('permanent') === 'true';
    const reason = searchParams.get('reason') || 'Moved to trash by admin';

    if (!docId) {
      return NextResponse.json({ success: false, message: 'Document ID is required.' }, { status: 400 });
    }

    const doc = await SaleDocument.findById(docId);
    if (doc) {
      if (permanent) {
        if (!doc.isDeleted) {
          return NextResponse.json(
            { success: false, message: 'Document must be in trash before it can be permanently purged.' },
            { status: 400 }
          );
        }
        await SaleDocument.findByIdAndDelete(docId);
        return NextResponse.json({ success: true, message: 'Document permanently purged from database.' });
      }

      if (doc.isDeleted) {
        return NextResponse.json({ success: false, message: 'Document is already in trash.' }, { status: 400 });
      }

      if (doc.status === 'Converted') {
        return NextResponse.json(
          { success: false, message: 'Converted documents cannot be deleted directly. Please manage the converted Sale Invoice.' },
          { status: 400 }
        );
      }

      const isFullyPaid =
        doc.paymentStatus === 'Paid' ||
        (doc.balanceAmount !== undefined && Number(doc.balanceAmount) <= 0 && Number(doc.paidAmount) > 0);

      if (isFullyPaid) {
        return NextResponse.json(
          {
            success: false,
            message: 'Deletion restricted: Fully paid documents cannot be deleted. Deletion is restricted to unpaid or partially paid documents only.',
          },
          { status: 400 }
        );
      }

      if (doc.docType === 'SALE_INVOICE') {
        await restoreStockItems(doc.items);
      }

      if (doc.partyId && doc.balanceAmount > 0) {
        const isReturn = doc.docType === 'SALE_RETURN';
        await Party.findByIdAndUpdate(doc.partyId, {
          $inc: { currentBalance: (isReturn ? 1 : -1) * doc.balanceAmount },
        });
      }

      doc.isDeleted = true;
      doc.deletedAt = new Date();
      doc.deletionReason = reason;
      await doc.save();

      return NextResponse.json({
        success: true,
        message: `${doc.docType?.replace('_', ' ') || 'Document'} #${doc.docNumber} moved to trash successfully. Stock and balance adjusted.`,
      });
    }

    const order = await Order.findById(docId);
    if (order) {
      if (permanent) {
        if (!order.isDeleted) {
          return NextResponse.json(
            { success: false, message: 'Order must be in trash before it can be permanently purged.' },
            { status: 400 }
          );
        }
        await Order.findByIdAndDelete(docId);
        return NextResponse.json({ success: true, message: 'Order permanently purged from database.' });
      }

      if (order.isDeleted) {
        return NextResponse.json({ success: false, message: 'Order is already in trash.' }, { status: 400 });
      }

      if (order.paymentStatus === 'Paid') {
        return NextResponse.json(
          {
            success: false,
            message: 'Deletion restricted: Fully paid orders cannot be deleted. Deletion is restricted to unpaid or partially paid orders only.',
          },
          { status: 400 }
        );
      }

      if (order.orderType === 'POS') {
        await restoreStockItems(order.items);
      }

      order.isDeleted = true;
      order.deletedAt = new Date();
      order.deletionReason = reason;
      await order.save();

      return NextResponse.json({
        success: true,
        message: `Order #${order.orderId || order.invoiceNumber} moved to trash successfully.`,
      });
    }

    return NextResponse.json({ success: false, message: 'Document not found.' }, { status: 404 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
