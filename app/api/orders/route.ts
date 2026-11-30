import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/db';
import Order from '@/models/Order';
import Product from '@/models/Product';
import Party from '@/models/Party';
import Settings from '@/models/Settings';
import { isAuthenticatedAdmin, unauthenticatedResponse } from '@/lib/authCheck';
import { captureServerEvent, captureServerException } from '@/lib/posthog-server';

export async function GET(request: Request) {
  if (!isAuthenticatedAdmin(request)) return unauthenticatedResponse();

  try {
    await connectToDatabase();
    const orders = await Order.find({ isDeleted: { $ne: true } }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, count: orders.length, data: orders });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();

    const {
      customerName,
      customerPhone,
      customerEmail,
      shippingAddress,
      pincode,
      items,
      paymentMethod,
      transactionId,
    } = body;

    const cleanName = typeof customerName === 'string' ? customerName.trim() : '';
    const cleanPhone = typeof customerPhone === 'string' ? customerPhone.trim() : '';
    const cleanEmail = typeof customerEmail === 'string' ? customerEmail.trim() : '';
    const cleanAddress = typeof shippingAddress === 'string' ? shippingAddress.trim() : '';
    const cleanPincode = typeof pincode === 'string' ? pincode.trim() : '';
    const cleanTxnId = typeof transactionId === 'string' ? transactionId.trim() : '';

    if (
      !cleanName ||
      !cleanPhone ||
      !cleanAddress ||
      !cleanPincode ||
      !items ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        { success: false, message: 'Customer details and at least one order item are required.' },
        { status: 400 }
      );
    }

    if (!/^\d{10}$/.test(cleanPhone)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid 10-digit mobile phone number.' },
        { status: 400 }
      );
    }

    if (!/^\d{6}$/.test(cleanPincode)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid 6-digit delivery pincode.' },
        { status: 400 }
      );
    }

    // Enforce admin payment gateway settings server-side
    const settings = await Settings.findOne({ key: 'global' }).lean();
    const enableUPI = settings ? (settings.enableUPI ?? true) : true;
    const enableCOD = settings ? (settings.enableCOD ?? true) : true;

    if (paymentMethod !== 'UPI' && paymentMethod !== 'COD') {
      return NextResponse.json(
        { success: false, message: 'Invalid payment method selected.' },
        { status: 400 }
      );
    }

    if (paymentMethod === 'COD' && !enableCOD) {
      return NextResponse.json(
        { success: false, message: 'Cash on Delivery is currently disabled by store administration.' },
        { status: 400 }
      );
    }

    if (paymentMethod === 'UPI' && !enableUPI) {
      return NextResponse.json(
        { success: false, message: 'Online UPI Payment is currently disabled by store administration.' },
        { status: 400 }
      );
    }

    if (paymentMethod === 'UPI' && !cleanTxnId) {
      return NextResponse.json(
        { success: false, message: 'UPI Reference / UTR Number is required for UPI payments.' },
        { status: 400 }
      );
    }

    // Authoritative server-side price, GST, and inventory calculation
    let subtotal = 0;
    let totalGst = 0;
    const verifiedItems: any[] = [];
    const stockDecrements: { productId: string; quantity: number }[] = [];

    for (const item of items) {
      const itemQty = Number(item?.quantity);
      if (!Number.isInteger(itemQty) || itemQty < 1 || itemQty > 1000) {
        return NextResponse.json(
          { success: false, message: 'Invalid item quantity.' },
          { status: 400 }
        );
      }

      if (!item?.productId || !mongoose.Types.ObjectId.isValid(String(item.productId))) {
        return NextResponse.json(
          { success: false, message: 'Invalid product identifier in order items.' },
          { status: 400 }
        );
      }

      const product = await Product.findById(item.productId).lean() as any;
      if (!product) {
        return NextResponse.json(
          { success: false, message: 'One or more products in your cart are no longer available.' },
          { status: 400 }
        );
      }

      const requestedVariantName = typeof item.variantName === 'string' ? item.variantName.trim() : '';
      let unitPrice = Number(product.price) || 0;
      let resolvedVariantName = '';

      if (requestedVariantName && Array.isArray(product.variants)) {
        const matchedVariant = product.variants.find(
          (v: any) => v.name === requestedVariantName
        );
        if (matchedVariant) {
          unitPrice = Number(matchedVariant.price) || unitPrice;
          resolvedVariantName = matchedVariant.name;
        }
      }

      const itemGstRate = product.gst !== undefined ? Number(product.gst) : 0;
      const itemSubtotal = unitPrice * itemQty;
      const itemGstAmount = (itemSubtotal * itemGstRate) / 100;

      subtotal += itemSubtotal;
      totalGst += itemGstAmount;

      verifiedItems.push({
        productId: String(product._id),
        name: resolvedVariantName ? `${product.name} (${resolvedVariantName})` : product.name,
        variantName: resolvedVariantName,
        hsnCode: product.hsnCode || '',
        price: unitPrice,
        quantity: itemQty,
        gst: itemGstRate,
        image: product.image || '',
      });

      stockDecrements.push({ productId: String(product._id), quantity: itemQty });
    }

    for (const dec of stockDecrements) {
      await Product.findByIdAndUpdate(dec.productId, {
        $inc: { quantity: -dec.quantity },
      });
    }

    subtotal = Math.round(subtotal);
    totalGst = Math.round(totalGst);
    const totalAmount = subtotal + totalGst;

    // Generate collision-safe sequential order ID starting from ORD-1001
    const recentOrders = await Order.find({ orderId: /^ORD-\d+$/ })
      .select('orderId')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    let maxSeq = 1000;
    for (const o of recentOrders) {
      const num = parseInt(String(o.orderId).replace('ORD-', ''), 10);
      if (!Number.isNaN(num) && num > maxSeq) maxSeq = num;
    }
    const orderId = `ORD-${maxSeq + 1}`;

    const method = paymentMethod;
    // Online UPI & COD orders start as 'Pending' until manually verified by Admin
    const pStatus = 'Pending';

    const newOrder = await Order.create({
      orderId,
      customerName: cleanName,
      customerPhone: cleanPhone,
      customerEmail: cleanEmail,
      shippingAddress: cleanAddress,
      pincode: cleanPincode,
      items: verifiedItems,
      subtotal,
      totalGst,
      totalAmount,
      paymentMethod: method,
      paymentStatus: pStatus,
      transactionId: method === 'UPI' ? cleanTxnId : '',
      status: 'Pending',
    });

    // Auto-sync Customer into Party Directory for billing & accounting
    if (cleanPhone && cleanPhone !== '0000000000') {
      try {
        await Party.findOneAndUpdate(
          { phone: cleanPhone },
          {
            $setOnInsert: { partyType: 'CUSTOMER', openingBalance: 0, currentBalance: 0 },
            $set: {
              name: cleanName,
              phone: cleanPhone,
              ...(cleanEmail ? { email: cleanEmail } : {}),
              address: `${cleanAddress}, ${cleanPincode}`,
            },
          },
          { upsert: true, new: true }
        );
      } catch (partyErr) {
        console.error('Failed to sync party', partyErr);
      }
    }

    await captureServerEvent(request, 'online_order_placed', {
      order_id: orderId,
      item_count: verifiedItems.length,
      total_amount: totalAmount,
      payment_method: method,
    }, `order:${String(newOrder._id)}`);

    return NextResponse.json(
      { success: true, message: 'Order created successfully', data: newOrder },
      { status: 201 }
    );
  } catch (error: any) {
    await captureServerException(request, error, 'online-checkout');
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to place order' },
      { status: 500 }
    );
  }
}
