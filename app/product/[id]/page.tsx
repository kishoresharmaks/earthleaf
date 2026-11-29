import type { Metadata } from 'next';
import connectToDatabase from '@/lib/db';
import Product from '@/models/Product';
import ProductClientRedirect from './ProductClientRedirect';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { id } = await params;
    await connectToDatabase();
    const product = await Product.findById(id).lean();
    if (!product) {
      return {
        title: 'Product Not Found — Earth Leaf Organics ',
      };
    }

    const priceText = product.price ? `₹${product.price.toLocaleString('en-IN')}` : '';
    const mrpText = product.mrp && product.mrp > product.price ? ` (MRP: ₹${product.mrp.toLocaleString('en-IN')})` : '';

    const title = `${product.name} — Earth Leaf Organics `;
    const description = `Buy ${product.name} online for ${priceText}${mrpText}. 100% pure organic produce direct from farmlands. Express delivery & GST billing.`;

    return {
      title,
      description,
      openGraph: {
        title: `${product.name} | Earth Leaf Organics`,
        description,
        url: `https://earthleaforganics.com/product/${id}`,
        siteName: 'Earth Leaf Organics ',
        images: product.image
          ? [
            {
              url: product.image,
              width: 800,
              height: 800,
              alt: product.name,
            },
          ]
          : [{ url: '/logo.jpg' }],
        locale: 'en_IN',
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title: `${product.name} — Earth Leaf Organics`,
        description,
        images: product.image ? [product.image] : ['/logo.jpg'],
      },
    };
  } catch (error) {
    return {
      title: 'Earth Leaf Organics — Pure Organic Produce',
    };
  }
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  return <ProductClientRedirect id={id} />;
}
