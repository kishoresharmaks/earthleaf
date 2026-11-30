import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import PurchaseDocument from '@/models/PurchaseDocument';
import Product from '@/models/Product';
import Party from '@/models/Party';
import PaymentTransaction from '@/models/PaymentTransaction';
import { generateDocPrefix, generateNextDocNumber } from '@/lib/billingUtils';
import { isAuthenticatedAdmin, unauthenticatedResponse } from '@/lib/authCheck';
import { matchStateAndCode } from '@/lib/gstStateCodes';
import { captureServerEvent, captureServerException } from '@/lib/posthog-server';

export async function GET(req: NextRequest) {
  if (!isAuthenticatedAdmin(req)) return unauthenticatedResponse();
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const docType = searchParams.get('docType');

    const filter: any = {};
    if (docType) filter.docType = docType;

    const rawDocs = await PurchaseDocument.find(filter).sort({ createdAt: -1 }).lean();

    const allParties = await Party.find({}).lean();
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

    const docs = rawDocs.map((d: any) => {
      const cleanPhone = String(d.vendorPhone || '').replace(/\D/g, '');
      const matched =
        (d.vendorId ? partyMapById.get(String(d.vendorId)) : null) ||
        (cleanPhone ? partyMapByPhone.get(cleanPhone) : null);

      const vendorAddress = d.vendorAddress || matched?.address || '';
      const vendorGstin = d.vendorGstin || matched?.gstin || '';
      const rawState = d.vendorState || matched?.state || '';
      const stateObj = matchStateAndCode(rawState, vendorGstin);

      return {
        ...d,
        vendorAddress,
        vendorGstin,
        vendorState: stateObj.formatted,
        vendorStateCode: stateObj.code,
        vendorId: d.vendorId || (matched ? String(matched._id) : ''),
      };
    });

    return NextResponse.json({ success: true, data: docs });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isAuthenticatedAdmin(req)) return unauthenticatedResponse();
  const adjustedItems: { productId: string; variantName?: string; quantity: number }[] = [];
  try {
    await connectToDatabase();
    const body = await req.json();

    const { docType, vendorName, vendorPhone, items, paidAmount = 0 } = body;
    if (!docType || !vendorName || !items || items.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Invalid payload. Items and Vendor details required.' },
        { status: 400 }
      );
    }

    const prefix = generateDocPrefix(docType);
    const docNumber = await generateNextDocNumber(PurchaseDocument, prefix);

    if (docType === 'PURCHASE_BILL') {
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
        adjustedItems.push({
          productId: item.productId,
          variantName: item.variantName,
          quantity: item.quantity,
        });
      }
    } else if (docType === 'PURCHASE_RETURN') {
      for (const item of items) {
        if (item.variantName) {
          await Product.updateOne(
            { _id: item.productId, 'variants.name': item.variantName },
            { $inc: { 'variants.$.quantity': -item.quantity, quantity: -item.quantity } }
          );
        } else {
          await Product.updateOne(
            { _id: item.productId },
            { $inc: { quantity: -item.quantity } }
          );
        }
        adjustedItems.push({
          productId: item.productId,
          variantName: item.variantName,
          quantity: item.quantity,
        });
      }
    }

    const subtotal = items.reduce((s: number, i: any) => s + (i.lineSubtotal ?? i.purchasePrice * i.quantity), 0);
    const totalGst = items.reduce((s: number, i: any) => s + (i.lineGst ?? 0), 0);
    const grandTotal = items.reduce((s: number, i: any) => s + (i.lineTotal ?? i.purchasePrice * i.quantity), 0);
    const balanceAmount = Math.max(0, grandTotal - Number(paidAmount || 0));
    const paymentStatus = Number(paidAmount || 0) >= grandTotal ? 'Paid' : Number(paidAmount || 0) > 0 ? 'Partial' : 'Pending';

    const processedItems = items.map((i: any) => ({
      ...i,
      hsnCode: i.hsnCode ? String(i.hsnCode).trim() : '',
    }));

    let vendorAddress = body.vendorAddress || '';
    let vendorGstin = body.vendorGstin || '';
    let vendorState = body.vendorState || '';

    let matchedVendor: any = null;
    if (body.vendorId) {
      matchedVendor = await Party.findById(body.vendorId).lean();
    }
    if (!matchedVendor && vendorPhone) {
      const cleanPhone = String(vendorPhone).replace(/\D/g, '');
      matchedVendor = await Party.findOne({
        $or: [{ phone: vendorPhone }, { phone: cleanPhone }],
      }).lean();
    }

    if (matchedVendor) {
      if (!vendorAddress && matchedVendor.address) vendorAddress = matchedVendor.address;
      if (!vendorGstin && matchedVendor.gstin) vendorGstin = matchedVendor.gstin;
      if (!vendorState && matchedVendor.state) vendorState = matchedVendor.state;
    }

    const stateObj = matchStateAndCode(vendorState, vendorGstin);
    vendorState = stateObj.formatted;
    const vendorStateCode = stateObj.code;
    const resolvedVendorId = body.vendorId || (matchedVendor ? String(matchedVendor._id) : '');

    let newDoc: any;
    try {
      newDoc = await PurchaseDocument.create({
        docType,
        docNumber,
        vendorId: resolvedVendorId,
        vendorName,
        vendorPhone,
        vendorGstin,
        vendorAddress,
        vendorState,
        vendorStateCode,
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
      if (docType === 'PURCHASE_BILL') {
        for (const roll of adjustedItems) {
          if (roll.variantName) {
            await Product.updateOne(
              { _id: roll.productId, 'variants.name': roll.variantName },
              { $inc: { 'variants.$.quantity': -roll.quantity, quantity: -roll.quantity } }
            );
          } else {
            await Product.updateOne(
              { _id: roll.productId },
              { $inc: { quantity: -roll.quantity } }
            );
          }
        }
      } else if (docType === 'PURCHASE_RETURN') {
        for (const roll of adjustedItems) {
          if (roll.variantName) {
            await Product.updateOne(
              { _id: roll.productId, 'variants.name': roll.variantName },
              { $inc: { 'variants.$.quantity': roll.quantity, quantity: roll.quantity } }
            );
          } else {
            await Product.updateOne(
              { _id: roll.productId },
              { $inc: { quantity: roll.quantity } }
            );
          }
        }
      }
      throw createErr;
    }

    if (resolvedVendorId && (docType === 'PURCHASE_BILL' || docType === 'PURCHASE_RETURN')) {
      const balanceChange = docType === 'PURCHASE_RETURN' ? grandTotal : -balanceAmount;
      await Party.findByIdAndUpdate(resolvedVendorId, { $inc: { currentBalance: balanceChange } });
    }

    if (docType === 'PURCHASE_BILL' && Number(paidAmount || 0) > 0) {
      try {
        await PaymentTransaction.create({
          paymentType: 'PAYMENT_OUT',
          partyId: resolvedVendorId,
          partyName: vendorName,
          partyPhone: vendorPhone,
          amount: Number(paidAmount),
          paymentMode: body.paymentMethod || 'CASH',
          referenceNo: body.referenceNo || 'INITIAL_BILL_PAYMENT',
          docId: String(newDoc._id),
          docNumber,
          notes: `Initial payout for Purchase Bill #${docNumber}`,
        });
      } catch (payErr) {
        console.error('Warning: Failed to create initial PaymentTransaction for purchase:', payErr);
      }
    }

    await captureServerEvent(req, 'purchase_document_created', {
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

    if (action === 'convert_to_bill' && docId) {
      const poDoc = await PurchaseDocument.findById(docId);
      if (!poDoc) {
        return NextResponse.json({ success: false, message: 'PO document not found.' }, { status: 404 });
      }

      const prefix = generateDocPrefix('PURCHASE_BILL');
      const billNumber = await generateNextDocNumber(PurchaseDocument, prefix);

      for (const item of poDoc.items) {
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

      const billDoc = await PurchaseDocument.create({
        docType: 'PURCHASE_BILL',
        docNumber: billNumber,
        vendorId: poDoc.vendorId,
        vendorName: poDoc.vendorName,
        vendorPhone: poDoc.vendorPhone,
        vendorGstin: poDoc.vendorGstin,
        vendorAddress: poDoc.vendorAddress,
        vendorState: poDoc.vendorState,
        vendorStateCode: poDoc.vendorStateCode,
        items: poDoc.items,
        subtotal: poDoc.subtotal,
        totalGst: poDoc.totalGst,
        grandTotal: poDoc.grandTotal,
        paidAmount: 0,
        balanceAmount: poDoc.grandTotal,
        paymentStatus: 'Pending',
        status: 'Active',
        notes: `Converted from PO #${poDoc.docNumber}`,
      });

      if (poDoc.vendorId) {
        await Party.findByIdAndUpdate(poDoc.vendorId, {
          $inc: { currentBalance: -billDoc.balanceAmount },
        });
      }

      poDoc.status = 'Converted';
      poDoc.convertedToDocId = String(billDoc._id);
      await poDoc.save();

      return NextResponse.json({ success: true, data: billDoc });
    }

    return NextResponse.json({ success: false, message: 'Invalid action.' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
