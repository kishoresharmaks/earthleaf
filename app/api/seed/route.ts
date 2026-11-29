import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Category from '@/models/Category';
import Product from '@/models/Product';
import { isAuthenticatedAdmin, unauthenticatedResponse } from '@/lib/authCheck';

export async function POST(request: Request) {
  if (!isAuthenticatedAdmin(request)) return unauthenticatedResponse();

  try {
    await connectToDatabase();

    // 1. Seed Categories
    const defaultCategories = [
      'Moringa Powder',
      'Moringa Capsules',
      'Herbal Teas',
      'Seed Oils',
      'Raw Honey',
      'Superfood Blends',
    ];

    for (const catName of defaultCategories) {
      await Category.updateOne(
        { name: catName },
        { $setOnInsert: { name: catName } },
        { upsert: true }
      );
    }

    // 2. Seed Initial Products if empty
    const count = await Product.countDocuments();
    if (count === 0) {
      const initialProducts = [
        {
          name: 'Organic Moringa Leaf Powder (80-Mesh Fine)',
          description: '100% pure organic Moringa oleifera leaves ground into an ultra-fine, nutrient-rich green powder. Hand-picked from sustainable Andhra Pradeshgroves to preserve 90+ essential nutrients, 46 antioxidants, and natural chlorophyll.',
          image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
          mrp: 399,
          price: 299,
          discount: 25,
          quantity: 100,
          gst: 5,
          category: 'Moringa Powder',
          variants: [
            { name: '250g Pack', mrp: 399, price: 299, quantity: 50, discount: 25 },
            { name: '500g Pack', mrp: 699, price: 499, quantity: 50, discount: 28 },
          ],
        },
        {
          name: 'Moringa Daily Capsules (500mg Extract)',
          description: '100% vegan daily Moringa capsules delivering concentrated leaf extract for instant stamina, immune fortification, and cellular vitality on the go.',
          image: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&w=800&q=80',
          mrp: 499,
          price: 349,
          discount: 30,
          quantity: 80,
          gst: 5,
          category: 'Moringa Capsules',
          variants: [
            { name: '60 Capsules', mrp: 499, price: 349, quantity: 40, discount: 30 },
            { name: '120 Capsules', mrp: 899, price: 599, quantity: 40, discount: 33 },
          ],
        },
        {
          name: 'Moringa & Lemongrass Herbal Infusion Tea',
          description: 'Hand-blended organic Moringa tea bags infused with natural lemongrass, tulsi, and ginger root. A calming, caffeine-free evening brew for natural detox and digestive ease.',
          image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
          mrp: 349,
          price: 249,
          discount: 28,
          quantity: 60,
          gst: 5,
          category: 'Herbal Teas',
          variants: [
            { name: '25 Tea Bags', mrp: 349, price: 249, quantity: 30, discount: 28 },
            { name: '50 Tea Bags', mrp: 599, price: 429, quantity: 30, discount: 28 },
          ],
        },
        {
          name: 'Cold-Pressed Moringa Seed Elixir Oil',
          description: '100% pure golden cold-pressed Moringa oleifera seed oil packed with Behenic acid and oleic antioxidants. Nourishes hair follicles, soothes scalp, and deeply hydrates radiant skin.',
          image: 'https://images.unsplash.com/photo-1608248597261-e4d34471ba21?auto=format&fit=crop&w=800&q=80',
          mrp: 699,
          price: 499,
          discount: 28,
          quantity: 40,
          gst: 5,
          category: 'Seed Oils',
          variants: [
            { name: '50ml Bottle', mrp: 699, price: 499, quantity: 20, discount: 28 },
            { name: '100ml Bottle', mrp: 1199, price: 849, quantity: 20, discount: 29 },
          ],
        },
        {
          name: 'Raw Moringa Blossom Organic Honey',
          description: 'Unfiltered raw organic honey gathered by bees foraging in organic Moringa groves. Naturally rich in active enzymes, flower nectar, and natural antioxidants.',
          image: 'https://images.unsplash.com/photo-1587049352847-81a56d773cae?auto=format&fit=crop&w=800&q=80',
          mrp: 549,
          price: 399,
          discount: 27,
          quantity: 50,
          gst: 5,
          category: 'Raw Honey',
          variants: [
            { name: '350g Glass Jar', mrp: 549, price: 399, quantity: 30, discount: 27 },
            { name: '700g Glass Jar', mrp: 999, price: 699, quantity: 20, discount: 30 },
          ],
        },
        {
          name: 'Moringa Immunity & Energy Superfood Blend',
          description: 'Synergistic blend of organic Moringa leaf powder, Amla extract, Spirulina, and Wheatgrass for maximum daily energy and seasonal immune shield.',
          image: 'https://images.unsplash.com/photo-1514733670139-4d87a1941d55?auto=format&fit=crop&w=800&q=80',
          mrp: 599,
          price: 449,
          discount: 25,
          quantity: 45,
          gst: 5,
          category: 'Superfood Blends',
          variants: [
            { name: '300g Tub', mrp: 599, price: 449, quantity: 25, discount: 25 },
            { name: '600g Tub', mrp: 1099, price: 799, quantity: 20, discount: 27 },
          ],
        },
      ];

      await Product.insertMany(initialProducts);
    }

    return NextResponse.json({
      success: true,
      message: 'Moringa initial seed completed successfully.',
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || 'Seed failed' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return POST(request);
}
