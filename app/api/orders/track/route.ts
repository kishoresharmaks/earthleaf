import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Order from '@/models/Order';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('query');

    if (!query || !query.trim() || query.trim().length < 4) {
      return NextResponse.json(
        { success: false, message: 'A valid phone number, email, or order ID is required to track order' },
        { status: 400 }
      );
    }

    const cleanQuery = query.trim();
    const escaped = escapeRegex(cleanQuery);

    // Use exact case-insensitive match to prevent wildcard regex enumeration of all orders
    const orders = await Order.find({
      isDeleted: { $ne: true },
      $or: [
        { customerPhone: cleanQuery },
        { customerEmail: { $regex: `^${escaped}$`, $options: 'i' } },
        { orderId: { $regex: `^${escaped}$`, $options: 'i' } },
      ],
    })
      .select('orderId customerName customerPhone shippingAddress pincode items totalAmount paymentMethod paymentStatus status createdAt')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return NextResponse.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to track order' },
      { status: 500 }
    );
  }
}
