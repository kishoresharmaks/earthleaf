'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  Search,
  CheckCircle2,
  X,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Truck,
  RefreshCw,
  Eye,
  SlidersHorizontal,
  Leaf,
  CreditCard,
  QrCode,
  Smartphone,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  PackageCheck,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Facebook,
  Instagram,
  Youtube,
  Home,
} from 'lucide-react';

interface ProductVariant {
  _id?: string;
  name: string;
  mrp: number;
  price: number;
  quantity: number;
  discount?: number;
}

interface Product {
  _id: string;
  name: string;
  description: string;
  image: string;
  mrp: number;
  price: number;
  discount: number;
  quantity: number;
  gst: number;
  category: string;
  variants?: ProductVariant[];
  createdAt?: string;
}

interface CategoryItem {
  _id: string;
  name: string;
}

interface BannerItem {
  _id: string;
  title: string;
  image: string;
  link?: string;
}

interface CartItem {
  product: Product;
  selectedVariant?: ProductVariant;
  quantity: number;
}

interface TrackedOrder {
  _id: string;
  orderId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  pincode: string;
  items: Array<{ name: string; price: number; quantity: number; gst: number; image?: string }>;
  subtotal: number;
  totalGst: number;
  totalAmount: number;
  paymentMethod: 'COD' | 'UPI';
  paymentStatus: 'Pending' | 'Paid' | 'Failed';
  transactionId?: string;
  status: 'Pending' | 'Processing' | 'Completed' | 'Cancelled';
  createdAt: string;
}

export default function ProductsCatalogPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Customer Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modals & Drawers State
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [highlightedProductId, setHighlightedProductId] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<any | null>(null);

  // Order Tracking Modal State
  const [isTrackModalOpen, setIsTrackModalOpen] = useState(false);
  const [trackQuery, setTrackQuery] = useState('');
  const [trackedOrders, setTrackedOrders] = useState<TrackedOrder[]>([]);
  const [isSearchingOrders, setIsSearchingOrders] = useState(false);
  const [trackSearched, setTrackSearched] = useState(false);

  // Customer Checkout Form
  const [checkoutForm, setCheckoutForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    shippingAddress: '',
    pincode: '',
    paymentMethod: 'UPI' as 'COD' | 'UPI',
    transactionId: '',
  });

  const [merchantUpiId, setMerchantUpiId] = useState(
    process.env.NEXT_PUBLIC_MERCHANT_UPI_ID || 'earthleaforganics@upi'
  );
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [formError, setFormError] = useState('');

  // Payment Gateway Settings State
  const [paymentSettings, setPaymentSettings] = useState({ enableUPI: true, enableCOD: true });

  // Hero Banners State
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [loadingBanners, setLoadingBanners] = useState(true);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  const fetchBanners = async () => {
    try {
      setLoadingBanners(true);
      const res = await fetch('/api/banners');
      const data = await res.json();
      if (data.success) {
        setBanners(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingBanners(false);
    }
  };

  const fetchPaymentSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.success && data.data) {
        const settings = {
          enableUPI: data.data.enableUPI ?? true,
          enableCOD: data.data.enableCOD ?? true,
        };
        setPaymentSettings(settings);

        setCheckoutForm((prev) => {
          if (!settings.enableUPI && prev.paymentMethod === 'UPI' && settings.enableCOD) {
            return { ...prev, paymentMethod: 'COD' };
          }
          if (!settings.enableCOD && prev.paymentMethod === 'COD' && settings.enableUPI) {
            return { ...prev, paymentMethod: 'UPI' };
          }
          return prev;
        });
      }
    } catch (err) {
      console.error('Failed to fetch payment settings:', err);
    }
  };

  useEffect(() => {
    fetchBanners();
    fetchPaymentSettings();
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentBannerIndex((prev) => (prev + 1) % banners.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [banners.length]);

  // 1. Restore Session State from localStorage on Mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('earthleaf_cart');
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCart(parsed);
        }
      }

      const savedForm = localStorage.getItem('earthleaf_checkout_form');
      if (savedForm) {
        setCheckoutForm((prev) => ({ ...prev, ...JSON.parse(savedForm) }));
      }

      const wasCheckoutOpen = localStorage.getItem('earthleaf_checkout_open');
      if (wasCheckoutOpen === 'true') {
        setIsCheckoutOpen(true);
      }
    } catch (err) {
      console.error('Error restoring session state:', err);
    }
  }, []);

  // 2. Persist Cart to localStorage
  useEffect(() => {
    try {
      if (cart.length > 0) {
        localStorage.setItem('earthleaf_cart', JSON.stringify(cart));
      } else {
        localStorage.removeItem('earthleaf_cart');
      }
    } catch (err) { }
  }, [cart]);

  // 3. Persist Checkout Form & Modal state
  useEffect(() => {
    try {
      localStorage.setItem('earthleaf_checkout_form', JSON.stringify(checkoutForm));
      localStorage.setItem('earthleaf_checkout_open', isCheckoutOpen ? 'true' : 'false');
    } catch (err) { }
  }, [checkoutForm, isCheckoutOpen]);

  // Fetch Dynamic Categories
  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      if (data.success) {
        setCategories(data.data);
      }
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  // Fetch Dynamic Products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const url = new URL('/api/products', window.location.origin);
      if (searchQuery) url.searchParams.append('search', searchQuery);
      if (selectedCategory !== 'All') url.searchParams.append('category', selectedCategory);

      const res = await fetch(url.toString());
      const data = await res.json();
      if (data.success) {
        setProducts(data.data);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const catParam = urlParams.get('category');
      if (catParam) {
        setSelectedCategory(catParam);
      }
      const trackParam = urlParams.get('track');
      if (trackParam === 'true') {
        setIsTrackModalOpen(true);
      }
    }
  }, []);

  useEffect(() => {
    setCurrentPage(1);
    fetchProducts();
  }, [searchQuery, selectedCategory]);

  // Handle URL product link auto-open and highlight
  useEffect(() => {
    if (typeof window === 'undefined' || products.length === 0) return;

    const urlParams = new URLSearchParams(window.location.search);
    let targetId = urlParams.get('product');

    if (!targetId && window.location.hash.startsWith('#product-')) {
      targetId = window.location.hash.replace('#product-', '');
    }

    if (targetId) {
      const foundProduct = products.find((p) => p._id === targetId);
      if (foundProduct) {
        setSelectedProduct(foundProduct);
        setHighlightedProductId(foundProduct._id);

        setTimeout(() => {
          const elem = document.getElementById(`product-${targetId}`);
          if (elem) {
            elem.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 350);
      }
    }
  }, [products]);

  // Handle Customer Order Tracking Search
  const handleSearchTracking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackQuery.trim()) return;

    try {
      setIsSearchingOrders(true);
      setTrackSearched(true);
      const res = await fetch(`/api/orders/track?query=${encodeURIComponent(trackQuery.trim())}`);
      const data = await res.json();
      if (data.success) {
        setTrackedOrders(data.data);
      } else {
        setTrackedOrders([]);
      }
    } catch (err) {
      console.error('Error tracking order:', err);
    } finally {
      setIsSearchingOrders(false);
    }
  };

  // Selected Variant State per Product
  const [selectedVariants, setSelectedVariants] = useState<{ [productId: string]: ProductVariant }>({});

  const handleSelectVariant = (productId: string, variant: ProductVariant) => {
    setSelectedVariants((prev) => ({ ...prev, [productId]: variant }));
  };

  // Toast Message State
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  // Cart Management with Variant Support
  const addToCart = (product: Product, quantityToAdd = 1, customVariant?: ProductVariant) => {
    const activeVariant =
      customVariant ||
      selectedVariants[product._id] ||
      (product.variants && product.variants.length > 0 ? product.variants[0] : undefined);

    const activeStock = activeVariant ? activeVariant.quantity : product.quantity;

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) =>
          item.product._id === product._id &&
          ((!item.selectedVariant && !activeVariant) ||
            item.selectedVariant?.name === activeVariant?.name)
      );

      if (existingIndex > -1) {
        const newQty = prevCart[existingIndex].quantity + quantityToAdd;
        if (newQty > activeStock) {
          alert(`Sorry, only ${activeStock} items available for ${activeVariant ? activeVariant.name : 'this product'}.`);
          return prevCart;
        }
        const updated = [...prevCart];
        updated[existingIndex] = { ...updated[existingIndex], quantity: newQty };
        return updated;
      } else {
        if (quantityToAdd > activeStock) {
          alert(`Sorry, only ${activeStock} items available in stock.`);
          return prevCart;
        }
        return [...prevCart, { product, selectedVariant: activeVariant, quantity: quantityToAdd }];
      }
    });

    const label = activeVariant ? `${product.name} (${activeVariant.name})` : product.name;
    showToast(`Added "${label}" to cart! 🛒`);
  };

  const updateCartQty = (productId: string, variantName: string | undefined, newQty: number) => {
    if (newQty <= 0) {
      removeFromCart(productId, variantName);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.product._id === productId && item.selectedVariant?.name === variantName) {
          const maxStock = item.selectedVariant ? item.selectedVariant.quantity : item.product.quantity;
          if (newQty > maxStock) {
            alert(`Only ${maxStock} units available.`);
            return item;
          }
          return { ...item, quantity: newQty };
        }
        return item;
      })
    );
  };

  const removeFromCart = (productId: string, variantName?: string) => {
    setCart((prevCart) =>
      prevCart.filter(
        (item) => !(item.product._id === productId && item.selectedVariant?.name === variantName)
      )
    );
  };

  // Calculations
  const cartSubtotal = cart.reduce(
    (sum, item) =>
      sum + (item.selectedVariant ? item.selectedVariant.price : item.product.price) * item.quantity,
    0
  );
  const cartGstTotal = cart.reduce(
    (sum, item) => {
      const unitPrice = item.selectedVariant ? item.selectedVariant.price : item.product.price;
      const gstRate = item.product.gst !== undefined ? item.product.gst : 0;
      return sum + ((unitPrice * item.quantity) * gstRate) / 100;
    },
    0
  );
  const cartGrandTotal = Math.round(cartSubtotal + cartGstTotal);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Filtering, Sorting & Pagination
  const filteredProducts = products.filter((p) => {
    if (!selectedCategory || selectedCategory === 'All') return true;
    const catLower = selectedCategory.toLowerCase().trim();
    const pCatLower = (p.category || '').toLowerCase().trim();
    const pNameLower = (p.name || '').toLowerCase().trim();
    return pCatLower === catLower || pNameLower.includes(catLower) || catLower.includes(pCatLower);
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage) || 1;
  const paginatedProducts = sortedProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Copy UPI ID helper
  const handleCopyUpi = () => {
    navigator.clipboard.writeText(merchantUpiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  // UPI Intent URL
  const upiIntentUrl = `upi://pay?pa=${encodeURIComponent(merchantUpiId)}&pn=${encodeURIComponent('EARTH LEAF ORGANICS PRIVATE LIMITED')}&am=${cartGrandTotal}&cu=INR&tn=${encodeURIComponent('Earth Leaf Organics Order')}`;
  const qrCodeImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiIntentUrl)}`;

  // Handle Order Submit
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (
      !checkoutForm.customerName ||
      !checkoutForm.customerPhone ||
      !checkoutForm.customerEmail ||
      !checkoutForm.shippingAddress ||
      !checkoutForm.pincode
    ) {
      setFormError('Please fill in all required customer details.');
      return;
    }

    if (!paymentSettings.enableUPI && !paymentSettings.enableCOD) {
      setFormError('Checkout is currently disabled as all payment options are disabled by store administration.');
      return;
    }

    if (checkoutForm.paymentMethod === 'UPI' && !paymentSettings.enableUPI) {
      setFormError('Online UPI Payment option is currently disabled by store administration. Please choose Cash on Delivery.');
      return;
    }

    if (checkoutForm.paymentMethod === 'COD' && !paymentSettings.enableCOD) {
      setFormError('Cash on Delivery payment option is currently disabled by store administration. Please choose Online UPI.');
      return;
    }

    if (checkoutForm.paymentMethod === 'UPI' && !checkoutForm.transactionId.trim()) {
      setFormError('Please enter your 12-digit UPI Reference / UTR Number after completing payment.');
      return;
    }

    try {
      setSubmittingOrder(true);
      const payload = {
        ...checkoutForm,
        items: cart.map((item) => ({
          productId: item.product._id,
          name: item.selectedVariant ? `${item.product.name} (${item.selectedVariant.name})` : item.product.name,
          variantName: item.selectedVariant ? item.selectedVariant.name : '',
          price: item.selectedVariant ? item.selectedVariant.price : item.product.price,
          quantity: item.quantity,
          gst: item.product.gst !== undefined ? item.product.gst : 0,
          image: item.product.image,
        })),
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        setOrderSuccess(data.data);
        setCart([]);
        setIsCheckoutOpen(false);
        setIsCartOpen(false);

        try {
          localStorage.removeItem('earthleaf_cart');
          localStorage.removeItem('earthleaf_checkout_form');
          localStorage.removeItem('earthleaf_checkout_open');
        } catch (e) { }

        fetchProducts();
      } else {
        setFormError(data.message || 'Failed to place order.');
      }
    } catch (err: any) {
      setFormError(err.message || 'Network error occurred while submitting order.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const getWhatsAppSupportLink = (order: any) => {
    if (!order) return 'https://wa.me/919578784431';
    const itemsList = order.items
      ? order.items.map((it: any) => `• ${it.name} x ${it.quantity} (₹${(it.price * it.quantity).toLocaleString('en-IN')})`).join('\n')
      : '';

    const text = `Hello Earth Leaf Organics Team 👋,

I need support regarding my order:

🆔 *Order ID:* ${order.orderId || ''}
👤 *Name:* ${order.customerName || ''}
${order.customerPhone ? `📞 *Phone:* ${order.customerPhone}\n` : ''}${order.shippingAddress ? `📍 *Address:* ${order.shippingAddress} - ${order.pincode || ''}\n` : ''}
🛒 *Items Ordered:*
${itemsList}

💰 *Total Amount:* ₹${order.totalAmount ? order.totalAmount.toLocaleString('en-IN') : 0}
💳 *Payment Mode:* ${order.paymentMethod === 'UPI' ? 'Online UPI' : 'Cash on Delivery'} (${order.paymentStatus || 'Pending'})
${order.transactionId ? `🔢 *UTR / Ref:* ${order.transactionId}\n` : ''}${order.status ? `📦 *Status:* ${order.status}\n` : ''}
Please assist me with this order. Thank you!`;

    return `https://wa.me/919578784431?text=${encodeURIComponent(text)}`;
  };

  const getWhatsAppProductShareLink = (product: Product, variant?: ProductVariant) => {
    const selectedVar = variant || (product.variants && product.variants.length > 0 ? product.variants[0] : undefined);
    const price = selectedVar ? selectedVar.price : product.price;
    const mrp = selectedVar ? selectedVar.mrp : product.mrp;
    const variantName = selectedVar ? ` (${selectedVar.name})` : '';
    const discount = selectedVar
      ? selectedVar.mrp > selectedVar.price
        ? Math.round(((selectedVar.mrp - selectedVar.price) / selectedVar.mrp) * 100)
        : 0
      : product.discount;

    const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://earthleaforganics.com';
    const productUrl = `${baseUrl}/product/${product._id}`;

    const text = `🌿 *${product.name}${variantName}*

💰 *Price:* ₹${price.toLocaleString('en-IN')}${mrp > price ? ` (MRP: ~₹${mrp.toLocaleString('en-IN')}~ - ${discount}% OFF)` : ''}
🏷️ *Category:* ${product.category || 'Pure Organic Produce'}
✨ *Highlight:* 100% Pure & Fresh Organic Harvest directly from Earth Leaf Organics.

🛒 *View Product & Order Online:*
${productUrl}

— *EARTH LEAF ORGANICS PRIVATE LIMITED*`;

    return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  };



  const dynamicCategoryList = ['All', ...categories.map((c) => c.name)];

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F4FBF7] text-[#064E3B]">
      {/* Top Banner Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#D1FAE5] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 group">
            <img
              src="/logo.jpg"
              alt="EARTH LEAF ORGANICS PRIVATE LIMITED Logo"
              className="w-10 h-10 object-contain rounded-xl shadow-xs border border-[#D1FAE5] group-hover:scale-105 transition-transform"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
            <div>
              <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-[#064E3B]">
                Earth Leaf <span className="text-[#059669]">Organics</span>
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-[#059669] font-bold -mt-1">
                Pvt Ltd
              </span>
            </div>
          </Link>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-6 text-xs font-bold uppercase tracking-wider text-[#064E3B]">
            <Link href="/" className="hover:text-[#059669] flex items-center gap-1">
              <Home className="w-3.5 h-3.5 text-[#059669]" /> Home
            </Link>
            <Link href="/products" className="text-[#059669] border-b-2 border-[#059669] pb-0.5 font-black">
              Store Catalog
            </Link>
            <button onClick={() => setIsTrackModalOpen(true)} className="hover:text-[#059669]">
              Track Order
            </button>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-sm hidden lg:block relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#059669]" />
            <input
              type="text"
              placeholder="Search Moringa powders, capsules, teas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-[#ECFDF5] border border-[#A7F3D0] rounded-full text-sm focus:outline-none focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20 transition-all text-[#064E3B] placeholder-[#059669]/60"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#059669] hover:text-[#064E3B]"
              >
                Clear
              </button>
            )}
          </div>

          {/* Header Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsTrackModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-full border border-[#A7F3D0] hover:border-[#059669] text-[#064E3B] font-semibold text-xs transition-all bg-white"
            >
              <Truck className="w-4 h-4 text-[#059669]" />
              <span className="hidden sm:inline">Track Order</span>
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm shadow-md shadow-[#059669]/20 transition-all"
            >
              <ShoppingBag className="w-5 h-5" />
              <span>Cart</span>
              {cartItemCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-white text-[#059669] text-xs font-black flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search input */}
        <div className="lg:hidden px-4 pb-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#059669]" />
            <input
              type="text"
              placeholder="Search organic produce..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2 bg-[#ECFDF5] border border-[#A7F3D0] rounded-full text-sm focus:outline-none focus:border-[#059669]"
            />
          </div>
        </div>
      </header>

      {/* Main Product Catalog Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-8">
        {/* Page Header */}
        <div className="space-y-2 text-center max-w-2xl mx-auto">
          <span className="px-3 py-1 rounded-full bg-[#E6F4EA] text-[#059669] text-xs font-extrabold uppercase tracking-widest">
            100% Certified Organic Superfood Catalog
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-[#064E3B] tracking-tight">
            Explore All Earth Leaf Organics Products
          </h1>
          <p className="text-sm text-[#047857]/80 leading-relaxed">
            Freshly harvested Moringa powders, raw farm honey, daily herbal capsules, and natural botanical wellness products delivered nationwide.
          </p>
        </div>

        {/* Categories & Sorting Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0 w-full sm:w-auto scrollbar-none">
            {dynamicCategoryList.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${selectedCategory === cat
                  ? 'bg-[#059669] text-white shadow-md shadow-[#059669]/20'
                  : 'bg-white border border-[#D1FAE5] text-[#064E3B] hover:text-[#059669] hover:border-[#059669]/30'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto text-sm text-[#047857]">
            <span>
              Showing <strong className="text-[#064E3B]">{paginatedProducts.length}</strong> of{' '}
              <strong className="text-[#064E3B]">{sortedProducts.length}</strong> items
            </span>
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#059669]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-white border border-[#D1FAE5] rounded-lg px-3 py-1.5 text-xs font-medium text-[#064E3B] focus:outline-none focus:border-[#059669]"
              >
                <option value="newest">Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-80 rounded-2xl bg-white border border-[#D1FAE5] animate-pulse p-4 space-y-4"
              >
                <div className="h-44 bg-[#ECFDF5] rounded-xl"></div>
                <div className="h-4 bg-[#ECFDF5] rounded w-3/4"></div>
                <div className="h-4 bg-[#ECFDF5] rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-3xl border border-[#D1FAE5] max-w-lg mx-auto p-8 space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center mx-auto">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-[#064E3B]">No products available</h3>
            <p className="text-sm text-[#047857]/80">
              No products have been added yet or match your filter.
            </p>
            {searchQuery || selectedCategory !== 'All' ? (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="px-5 py-2.5 rounded-full bg-[#059669] text-white font-medium text-xs hover:bg-[#047857] transition-colors"
              >
                Reset Filters
              </button>
            ) : null}
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
              {paginatedProducts.map((product) => {
                const activeVariant =
                  selectedVariants[product._id] ||
                  (product.variants && product.variants.length > 0 ? product.variants[0] : undefined);

                const displayPrice = activeVariant ? activeVariant.price : product.price;
                const displayMrp = activeVariant ? activeVariant.mrp : product.mrp;
                const displayDiscount = activeVariant
                  ? activeVariant.mrp > activeVariant.price
                    ? Math.round(((activeVariant.mrp - activeVariant.price) / activeVariant.mrp) * 100)
                    : 0
                  : product.discount;

                const activeStock = activeVariant ? activeVariant.quantity : product.quantity;
                const isOutOfStock = activeStock <= 0;
                const gstRate = product.gst !== undefined ? product.gst : 0;

                const isHighlighted = highlightedProductId === product._id;

                return (
                  <div
                    key={product._id}
                    id={`product-${product._id}`}
                    className={`group bg-white rounded-2xl border overflow-hidden transition-all duration-500 flex flex-col justify-between ${
                      isHighlighted
                        ? 'border-[#059669] ring-4 ring-[#059669]/40 shadow-2xl scale-[1.02] bg-[#ECFDF5]'
                        : 'border-[#D1FAE5] hover:shadow-xl hover:border-[#059669]/40'
                    }`}
                  >
                    <div>
                      <div className="relative aspect-square bg-[#ECFDF5] overflow-hidden">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => {
                            (e.target as HTMLElement).setAttribute(
                              'src',
                              'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80'
                            );
                          }}
                        />
                        <div className="absolute top-2 left-2 right-2 flex items-start justify-between pointer-events-none">
                          <div className="flex flex-col gap-1 pointer-events-auto">
                            {isHighlighted && (
                              <span className="px-2 py-0.5 rounded-md bg-[#10B981] text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wide shadow-sm animate-pulse">
                                ✨ Shared Item
                              </span>
                            )}
                            {displayDiscount > 0 && (
                              <span className="px-2 py-0.5 rounded-md bg-[#059669] text-white text-[10px] sm:text-xs font-extrabold uppercase tracking-wide shadow-sm">
                                {displayDiscount}% OFF
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded-md bg-white/90 backdrop-blur-xs text-[#064E3B] text-[9px] sm:text-[10px] font-bold flex items-center gap-1 shadow-xs">
                              <CheckCircle2 className="w-3 h-3 text-[#10B981]" /> Organic
                            </span>
                          </div>
                          <a
                            href={getWhatsAppProductShareLink(product, activeVariant)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pointer-events-auto p-1.5 rounded-full bg-white/90 hover:bg-[#10B981] text-[#10B981] hover:text-white shadow-md backdrop-blur-xs transition-all flex items-center justify-center"
                            title={`Share ${product.name} on WhatsApp`}
                            aria-label={`Share ${product.name} on WhatsApp`}
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </a>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedProduct(product);
                          }}
                          className="absolute bottom-2 right-2 z-10 p-2 rounded-full bg-white/90 hover:bg-[#059669] hover:text-white text-[#064E3B] transition-all shadow-md backdrop-blur-xs flex items-center justify-center border border-[#D1FAE5]"
                          title="Quick View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="p-3 sm:p-5 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#059669] line-clamp-1">
                            {product.category || 'General'}
                          </span>
                          <span className="text-[10px] font-semibold text-[#047857]">
                            {gstRate === 0 ? '0% GST' : `${gstRate}% GST`}
                          </span>
                        </div>

                        <h3
                          onClick={() => setSelectedProduct(product)}
                          className="font-bold text-xs sm:text-base text-[#064E3B] line-clamp-2 hover:text-[#059669] cursor-pointer transition-colors leading-snug"
                        >
                          {product.name}
                        </h3>

                        {product.variants && product.variants.length > 0 && (
                          <div className="pt-1 space-y-1">
                            <span className="text-[10px] font-bold text-[#047857] uppercase block">
                              Option / Weight:
                            </span>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {product.variants.map((v) => {
                                const isSelected = activeVariant?.name === v.name;
                                return (
                                  <button
                                    key={v.name}
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSelectVariant(product._id, v);
                                    }}
                                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border transition-all ${
                                      isSelected
                                        ? 'bg-[#059669] text-white border-[#059669] shadow-xs'
                                        : 'bg-white text-[#064E3B] border-[#D1FAE5] hover:border-[#059669]/50'
                                    }`}
                                  >
                                    {v.name}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        <div className="text-[10px] sm:text-xs pt-0.5">
                          {isOutOfStock ? (
                            <span className="text-rose-600 font-bold">Out of Stock</span>
                          ) : (
                            <span className="text-[#10B981] font-semibold flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
                              In Stock ({activeStock})
                            </span>
                          )}
                        </div>

                        <div className="pt-1 flex items-baseline gap-2">
                          <span className="text-base sm:text-xl font-black text-[#059669]">
                            ₹{displayPrice.toLocaleString('en-IN')}
                          </span>
                          {displayMrp > displayPrice && (
                            <span className="text-[10px] sm:text-xs text-[#047857]/60 line-through font-medium">
                              ₹{displayMrp.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="p-3 sm:p-5 pt-0 flex items-center gap-2">
                      <button
                        disabled={isOutOfStock}
                        onClick={() => addToCart(product, 1, activeVariant)}
                        className={`flex-1 py-2 sm:py-2.5 px-3 rounded-xl font-bold text-[11px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${isOutOfStock
                          ? 'bg-[#E8EDF2] text-[#64748B] cursor-not-allowed'
                          : 'bg-[#059669] hover:bg-[#047857] text-white shadow-md hover:shadow-lg shadow-[#059669]/20 active:scale-95'
                          }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        {isOutOfStock ? 'Sold Out' : `Add ${activeVariant ? `(${activeVariant.name})` : 'to Bag'}`}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProduct(product);
                        }}
                        className="p-2 sm:p-2.5 rounded-xl bg-[#ECFDF5] hover:bg-[#059669] text-[#059669] hover:text-white border border-[#A7F3D0] transition-all flex items-center justify-center shrink-0 shadow-2xs"
                        title={`Quick View ${product.name}`}
                        aria-label={`Quick View ${product.name}`}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <a
                        href={getWhatsAppProductShareLink(product, activeVariant)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 sm:p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-600 hover:text-white border border-emerald-200 transition-all flex items-center justify-center shrink-0 shadow-2xs"
                        title={`Share ${product.name} on WhatsApp`}
                        aria-label={`Share ${product.name} on WhatsApp`}
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-6 border-t border-[#D1FAE5] text-xs text-[#047857]">
                <span>
                  Page <strong className="text-[#064E3B]">{currentPage}</strong> of{' '}
                  <strong className="text-[#064E3B]">{totalPages}</strong>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => {
                      setCurrentPage((p) => Math.max(p - 1, 1));
                      window.scrollTo({ top: 300, behavior: 'smooth' });
                    }}
                    className="px-4 py-2 rounded-xl border border-[#D1FAE5] bg-white font-bold text-[#064E3B] disabled:opacity-40 hover:bg-[#ECFDF5] transition-all flex items-center gap-1 shadow-xs"
                  >
                    <ChevronLeft className="w-4 h-4 text-[#059669]" /> Previous
                  </button>
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => {
                      setCurrentPage((p) => Math.min(p + 1, totalPages));
                      window.scrollTo({ top: 300, behavior: 'smooth' });
                    }}
                    className="px-4 py-2 rounded-xl border border-[#D1FAE5] bg-white font-bold text-[#064E3B] disabled:opacity-40 hover:bg-[#ECFDF5] transition-all flex items-center gap-1 shadow-xs"
                  >
                    Next <ChevronRight className="w-4 h-4 text-[#059669]" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-[#FFFFFF] border-t border-[#D1FAE5] pt-12 pb-8 px-4 sm:px-6 lg:px-8 mt-16">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <img
                  src="/logo.jpg"
                  alt="EARTH LEAF ORGANICS PRIVATE LIMITED Logo"
                  className="w-10 h-10 object-contain rounded-xl shadow-xs border border-[#D1FAE5]"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
                <div>
                  <h3 className="font-extrabold text-base text-[#064E3B]">
                    EARTH LEAF ORGANICS PRIVATE LIMITED
                  </h3>
                  <span className="text-[10px] uppercase tracking-widest text-[#059669] font-bold">
                    Pure & Organic Moringa Goods
                  </span>
                </div>
              </div>
              <p className="text-xs text-[#047857] leading-relaxed">
                Directly from authentic farmlands to your doorstep. Committed to freshness, pure quality produce, and GST-compliant fair trade.
              </p>

              <div className="flex items-center gap-3 pt-1">
                <span className="text-xs font-bold text-[#064E3B]">Follow Us:</span>
                <a
                  href="https://www.facebook.com/Beeshubfarmland/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center hover:bg-emerald-600 hover:text-white transition-all shadow-xs"
                  title="Follow Earth Leaf Organics on Facebook"
                  aria-label="Follow Earth Leaf Organics on Facebook"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href="https://www.instagram.com/beeshubfarmland"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-xl bg-pink-50 text-pink-600 border border-pink-200 flex items-center justify-center hover:bg-pink-600 hover:text-white transition-all shadow-xs"
                  title="Follow Earth Leaf Organics on Instagram"
                  aria-label="Follow Earth Leaf Organics on Instagram"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href="https://www.youtube.com/@BeesHubFarmlandPvtLtd"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-xl bg-red-50 text-red-600 border border-red-200 flex items-center justify-center hover:bg-red-600 hover:text-white transition-all shadow-xs"
                  title="Follow Earth Leaf Organics on YouTube"
                  aria-label="Follow Earth Leaf Organics on YouTube"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-sm text-[#064E3B] uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#059669]" /> Registered Office Address
              </h4>
              <p className="text-xs text-[#047857] leading-relaxed">
                <strong className="text-[#064E3B] block font-semibold">EARTH LEAF ORGANICS PRIVATE LIMITED</strong>
                2/26-1, Muhilanvilai, Monikettipottal, nagercoil,<br />
                Kanyakumari District, <br />
                Tamil Nadu - 629501<br />
                <strong className="text-[#064E3B] font-semibold">GSTIN: 33AAOCB0453D1Z3</strong>
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-sm text-[#064E3B] uppercase tracking-wider flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-[#10B981]" /> Customer Support & Orders
              </h4>
              <div className="space-y-2">
                <a
                  href="https://wa.me/919578784431"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#10B981]/10 hover:bg-[#10B981]/20 text-[#10B981] font-bold text-xs border border-[#10B981]/20 transition-all"
                >
                  <MessageCircle className="w-4 h-4" /> WhatsApp Us: +91 95787 84431
                </a>
                <p className="text-[11px] text-[#047857]">
                  Online UPI Payment Gateway & Cash on Delivery Available Nationwide.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-[#D1FAE5] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#047857]">
            <div>
              <strong className="text-[#064E3B]">EARTH LEAF ORGANICS PRIVATE LIMITED</strong> © {new Date().getFullYear()}. All Rights Reserved.
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              <span className="font-semibold text-[#064E3B]">GSTIN: 33AAOCB0453D1Z3</span>
              <span>•</span>
              <a
                href={`https://wa.me/917695946750?text=${encodeURIComponent('Hello! I came from the Earth Leaf Organics website (earthleaforganics.com) and would like to inquire about website development & IT services.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#059669] transition-all font-medium flex items-center gap-1.5 bg-white px-3 py-1 rounded-lg border border-[#D1FAE5] shadow-2xs"
                title="Contact Website Developer"
              >
                <span className="text-[#059669] font-bold">⚡ Designed & Developed with Excellence</span>
              </a>
            </div>
          </div>
        </div>
      </footer>

      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#064E3B] text-white px-5 py-3 rounded-full shadow-2xl border border-white/20 text-xs font-bold flex items-center gap-2.5 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {cartItemCount > 0 && !isCartOpen && !isCheckoutOpen && (
        <div className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:right-6 sm:max-w-md z-40 animate-slideUp">
          <div className="bg-[#064E3B]/95 backdrop-blur-md text-white p-3.5 sm:p-4 rounded-2xl shadow-2xl border border-white/10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative bg-[#059669] p-2.5 rounded-xl text-white shadow-md">
                <ShoppingBag className="w-5 h-5" />
                <span className="absolute -top-2 -right-2 bg-white text-[#059669] text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#064E3B]">
                  {cartItemCount}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-emerald-200 uppercase font-bold tracking-wider block">
                  {cartItemCount} {cartItemCount === 1 ? 'Item' : 'Items'} Selected
                </span>
                <span className="text-base font-black text-white">
                  ₹{cartGrandTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-xs uppercase tracking-wider shadow-md shadow-[#059669]/30 transition-all flex items-center gap-1.5 shrink-0"
            >
              <span>View Cart & Checkout</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 1. Quick View Details Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#D1FAE5] overflow-hidden max-h-[90vh] flex flex-col sm:flex-row">
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/90 hover:bg-[#059669] hover:text-white text-[#064E3B] transition-all shadow-md"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="sm:w-1/2 relative bg-[#ECFDF5] min-h-[250px] sm:min-h-full">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="w-full h-full object-cover"
              />
              {selectedProduct.discount > 0 && (
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#059669] text-white text-xs font-black uppercase tracking-wider shadow-md">
                  {selectedProduct.discount}% OFF
                </span>
              )}
            </div>

            <div className="sm:w-1/2 p-6 sm:p-8 space-y-4 overflow-y-auto flex flex-col justify-between">
              <div className="space-y-3">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#059669] px-2.5 py-1 rounded-md bg-[#ECFDF5] border border-[#A7F3D0]">
                  {selectedProduct.category || 'Organic Harvest'}
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-[#064E3B]">{selectedProduct.name}</h3>
                <p className="text-xs text-[#047857]/80 leading-relaxed">{selectedProduct.description}</p>

                {/* Variants Selection */}
                {selectedProduct.variants && selectedProduct.variants.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    <span className="text-xs font-bold text-[#064E3B]">Select Package / Weight:</span>
                    <div className="flex flex-wrap gap-2">
                      {selectedProduct.variants.map((v) => {
                        const activeVar = selectedVariants[selectedProduct._id] || selectedProduct.variants![0];
                        const isSel = activeVar?.name === v.name;
                        return (
                          <button
                            key={v.name}
                            type="button"
                            onClick={() => handleSelectVariant(selectedProduct._id, v)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                              isSel
                                ? 'bg-[#059669] text-white border-[#059669] shadow-sm'
                                : 'bg-white text-[#064E3B] border-[#D1FAE5] hover:border-[#059669]'
                            }`}
                          >
                            {v.name} - ₹{v.price}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Pricing Display */}
                <div className="pt-2 flex items-baseline gap-3">
                  {(() => {
                    const activeVar = selectedVariants[selectedProduct._id] || (selectedProduct.variants?.length ? selectedProduct.variants[0] : null);
                    const pPrice = activeVar ? activeVar.price : selectedProduct.price;
                    const pMrp = activeVar ? activeVar.mrp : selectedProduct.mrp;
                    return (
                      <>
                        <span className="text-3xl font-black text-[#059669]">₹{pPrice.toLocaleString('en-IN')}</span>
                        {pMrp > pPrice && (
                          <span className="text-sm line-through text-[#047857]/50 font-bold">₹{pMrp.toLocaleString('en-IN')}</span>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>

              <div className="pt-4 border-t border-[#D1FAE5]">
                <button
                  type="button"
                  onClick={() => {
                    const activeVar = selectedVariants[selectedProduct._id] || (selectedProduct.variants?.length ? selectedProduct.variants[0] : undefined);
                    addToCart(selectedProduct, 1, activeVar);
                    setSelectedProduct(null);
                    setIsCartOpen(true);
                  }}
                  className="w-full py-3.5 px-4 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-[#059669]/25 flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add To Harvest Bag</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Cart Drawer Modal */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between border-l border-[#D1FAE5]">
            <div className="p-6 border-b border-[#D1FAE5] flex items-center justify-between bg-[#F4FBF7]">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#059669]" />
                <h3 className="font-extrabold text-lg text-[#064E3B]">Your Organic Bag</h3>
                <span className="px-2 py-0.5 rounded-full bg-[#059669] text-white text-xs font-bold">
                  {cartItemCount}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="p-2 rounded-full hover:bg-emerald-100 text-[#064E3B] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 flex-1 overflow-y-auto space-y-4">
              {cart.length === 0 ? (
                <div className="py-16 text-center space-y-4">
                  <ShoppingBag className="w-12 h-12 text-[#059669] mx-auto opacity-30" />
                  <p className="text-sm font-bold text-[#064E3B]">Your harvest bag is empty</p>
                  <p className="text-xs text-[#047857]/70">Explore our organic Moringa produce catalog and add items.</p>
                </div>
              ) : (
                cart.map((item) => {
                  const itemPrice = item.selectedVariant ? item.selectedVariant.price : item.product.price;
                  return (
                    <div
                      key={`${item.product._id}-${item.selectedVariant?.name || 'default'}`}
                      className="p-4 rounded-2xl bg-[#F4FBF7] border border-[#D1FAE5] flex items-center gap-3"
                    >
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-16 h-16 rounded-xl object-cover border border-[#D1FAE5]"
                      />
                      <div className="flex-1 space-y-1">
                        <h4 className="font-bold text-xs text-[#064E3B] line-clamp-1">{item.product.name}</h4>
                        {item.selectedVariant && (
                          <span className="text-[10px] font-bold text-[#059669] block">
                            Option: {item.selectedVariant.name}
                          </span>
                        )}
                        <div className="text-xs font-black text-[#059669]">₹{itemPrice.toLocaleString('en-IN')}</div>
                      </div>

                      <div className="flex items-center gap-1 bg-white border border-[#D1FAE5] rounded-lg p-1">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.product._id, item.selectedVariant?.name, item.quantity - 1)}
                          className="p-1 text-[#064E3B] hover:text-[#059669]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.product._id, item.selectedVariant?.name, item.quantity + 1)}
                          className="p-1 text-[#064E3B] hover:text-[#059669]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.product._id, item.selectedVariant?.name)}
                        className="p-2 text-rose-500 hover:text-rose-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t border-[#D1FAE5] bg-white space-y-4">
                <div className="space-y-1.5 text-xs text-[#047857]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-bold">₹{cartSubtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Organic GST Taxes</span>
                    <span className="font-bold">₹{cartGstTotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-base font-black text-[#064E3B] pt-2 border-t border-[#D1FAE5]">
                    <span>Grand Total</span>
                    <span className="text-[#059669]">₹{cartGrandTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    setIsCheckoutOpen(true);
                  }}
                  className="w-full py-4 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-[#059669]/30 flex items-center justify-center gap-2"
                >
                  <span>Proceed To Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. Checkout Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#D1FAE5] overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-[#D1FAE5] bg-[#F4FBF7] flex items-center justify-between">
              <h3 className="font-black text-lg text-[#064E3B] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#059669]" /> Express Organic Checkout
              </h3>
              <button
                type="button"
                onClick={() => setIsCheckoutOpen(false)}
                className="p-2 rounded-full hover:bg-emerald-100 text-[#064E3B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePlaceOrder} className="p-6 space-y-6 overflow-y-auto flex-1">
              {formError && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#064E3B]">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={checkoutForm.customerName}
                    onChange={(e) => setCheckoutForm({ ...checkoutForm, customerName: e.target.value })}
                    className="w-full p-3 rounded-xl bg-[#F4FBF7] border border-[#D1FAE5] text-xs focus:outline-none focus:border-[#059669]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#064E3B]">Mobile Phone Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="10-digit phone number"
                    value={checkoutForm.customerPhone}
                    onChange={(e) => setCheckoutForm({ ...checkoutForm, customerPhone: e.target.value })}
                    className="w-full p-3 rounded-xl bg-[#F4FBF7] border border-[#D1FAE5] text-xs focus:outline-none focus:border-[#059669]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#064E3B]">Email Address (Optional)</label>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={checkoutForm.customerEmail}
                    onChange={(e) => setCheckoutForm({ ...checkoutForm, customerEmail: e.target.value })}
                    className="w-full p-3 rounded-xl bg-[#F4FBF7] border border-[#D1FAE5] text-xs focus:outline-none focus:border-[#059669]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#064E3B]">Delivery Pincode *</label>
                  <input
                    type="text"
                    required
                    placeholder="6-digit pincode"
                    value={checkoutForm.pincode}
                    onChange={(e) => setCheckoutForm({ ...checkoutForm, pincode: e.target.value })}
                    className="w-full p-3 rounded-xl bg-[#F4FBF7] border border-[#D1FAE5] text-xs focus:outline-none focus:border-[#059669]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#064E3B]">Full Delivery Address *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="House No, Street, Landmark, City..."
                  value={checkoutForm.shippingAddress}
                  onChange={(e) => setCheckoutForm({ ...checkoutForm, shippingAddress: e.target.value })}
                  className="w-full p-3 rounded-xl bg-[#F4FBF7] border border-[#D1FAE5] text-xs focus:outline-none focus:border-[#059669]"
                />
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-[#064E3B]">Payment Option</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setCheckoutForm({ ...checkoutForm, paymentMethod: 'UPI' })}
                    className={`p-4 rounded-2xl border text-left space-y-1 transition-all ${
                      checkoutForm.paymentMethod === 'UPI'
                        ? 'bg-[#ECFDF5] border-[#059669] ring-2 ring-[#059669]/20'
                        : 'bg-white border-[#D1FAE5]'
                    }`}
                  >
                    <span className="font-extrabold text-xs text-[#064E3B] block">Online UPI / GPay / PhonePe</span>
                    <span className="text-[10px] text-[#047857]/80">Instant Order Confirmation</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCheckoutForm({ ...checkoutForm, paymentMethod: 'COD' })}
                    className={`p-4 rounded-2xl border text-left space-y-1 transition-all ${
                      checkoutForm.paymentMethod === 'COD'
                        ? 'bg-[#ECFDF5] border-[#059669] ring-2 ring-[#059669]/20'
                        : 'bg-white border-[#D1FAE5]'
                    }`}
                  >
                    <span className="font-extrabold text-xs text-[#064E3B] block">Cash on Delivery (COD)</span>
                    <span className="text-[10px] text-[#047857]/80">Pay Upon Home Delivery</span>
                  </button>
                </div>
              </div>

              {checkoutForm.paymentMethod === 'UPI' && (
                <div className="p-5 rounded-3xl bg-[#ECFDF5] border border-[#A7F3D0] space-y-4 animate-fadeIn">
                  <div className="flex items-center justify-between border-b border-[#A7F3D0] pb-3">
                    <div className="flex items-center gap-2">
                      <QrCode className="w-5 h-5 text-[#059669]" />
                      <span className="font-extrabold text-xs uppercase tracking-wider text-[#064E3B]">
                        Unified UPI Payment Gateway
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#059669] text-white text-[10px] font-black uppercase tracking-wider">
                      Instant Pay
                    </span>
                  </div>

                  {/* Official VPA */}
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold text-[#047857] block">Official Merchant UPI VPA ID:</span>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#A7F3D0]">
                      <span className="font-mono font-bold text-xs text-[#064E3B]">{merchantUpiId}</span>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="px-3 py-1 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-[11px] font-bold transition-all flex items-center gap-1 shadow-xs"
                      >
                        {copiedUpi ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedUpi ? 'Copied VPA' : 'Copy VPA'}</span>
                      </button>
                    </div>
                  </div>

                  {/* QR Code & Mobile App Buttons */}
                  <div className="p-4 rounded-2xl bg-white border border-[#A7F3D0] flex flex-col sm:flex-row items-center gap-4">
                    <div className="p-2 rounded-xl bg-white border border-[#D1FAE5] shadow-sm shrink-0 text-center">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                          `upi://pay?pa=${encodeURIComponent(merchantUpiId)}&pn=${encodeURIComponent(
                            'EARTH LEAF ORGANICS PRIVATE LIMITED'
                          )}&am=${cartGrandTotal}&cu=INR&tn=${encodeURIComponent('Earth Leaf Organics Order')}`
                        )}`}
                        alt="Scan UPI QR Code to Pay"
                        className="w-36 h-36 object-contain mx-auto"
                      />
                      <span className="text-[10px] text-[#047857] font-bold block pt-1">
                        Scan with GPay / PhonePe / Paytm
                      </span>
                    </div>

                    <div className="flex-1 space-y-3 w-full text-center sm:text-left">
                      <div>
                        <span className="text-xs font-bold text-[#047857] block">Amount to Pay:</span>
                        <span className="text-2xl font-black text-[#059669]">₹{cartGrandTotal.toLocaleString('en-IN')}</span>
                      </div>

                      <p className="text-[11px] text-[#047857]/80">
                        Click below to open your mobile UPI app directly:
                      </p>

                      <div className="grid grid-cols-2 gap-2">
                        <a
                          href={upiIntentUrl}
                          className="p-2.5 rounded-xl bg-[#ECFDF5] hover:bg-[#059669] text-[#059669] hover:text-white border border-[#A7F3D0] text-[11px] font-bold text-center transition-all flex items-center justify-center gap-1.5 shadow-xs"
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>Open GPay / UPI</span>
                        </a>
                        <a
                          href={upiIntentUrl}
                          className="p-2.5 rounded-xl bg-[#ECFDF5] hover:bg-[#059669] text-[#059669] hover:text-white border border-[#A7F3D0] text-[11px] font-bold text-center transition-all flex items-center justify-center gap-1.5 shadow-xs"
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>PhonePe / Paytm</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* UTR Reference Input */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#064E3B] block">
                      Enter 12-Digit UPI UTR / Reference No. *
                    </label>
                    <input
                      type="text"
                      required={checkoutForm.paymentMethod === 'UPI'}
                      placeholder="e.g. 428901928374 (From Payment Receipt)"
                      value={checkoutForm.transactionId}
                      onChange={(e) => setCheckoutForm({ ...checkoutForm, transactionId: e.target.value })}
                      className="w-full p-3 rounded-xl bg-white border border-[#A7F3D0] text-xs font-mono focus:outline-none focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20"
                    />
                    <span className="text-[10px] text-[#047857]/70 block">
                      Enter UTR / Ref ID received after paying on GPay / PhonePe / Paytm.
                    </span>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-[#D1FAE5] flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#047857]">Grand Total</span>
                  <div className="text-2xl font-black text-[#059669]">₹{cartGrandTotal.toLocaleString('en-IN')}</div>
                </div>

                <button
                  type="submit"
                  disabled={submittingOrder}
                  className="px-8 py-4 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-black text-xs uppercase tracking-wider shadow-xl shadow-[#059669]/30 disabled:opacity-50"
                >
                  {submittingOrder ? 'Processing Order...' : 'Place Order Now'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Order Success Confirmation Modal */}
      {orderSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl border border-[#D1FAE5] text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center mx-auto border-2 border-[#A7F3D0]">
              <PackageCheck className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full bg-[#ECFDF5] text-[#059669] text-xs font-black uppercase tracking-wider border border-[#A7F3D0]">
                Order Confirmed!
              </span>
              <h3 className="text-2xl font-black text-[#064E3B]">Thank You For Your Order!</h3>
              <p className="text-xs text-[#047857]">
                Order ID: <strong className="text-[#064E3B]">{orderSuccess.orderId}</strong>
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F4FBF7] border border-[#D1FAE5] text-xs space-y-2 text-[#047857]">
              <div className="flex justify-between">
                <span>Customer:</span>
                <strong className="text-[#064E3B]">{orderSuccess.customerName}</strong>
              </div>
              <div className="flex justify-between">
                <span>Total Amount:</span>
                <strong className="text-[#059669]">₹{orderSuccess.totalAmount}</strong>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <a
                href={getWhatsAppSupportLink(orderSuccess)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 rounded-2xl bg-[#10B981] hover:bg-[#059669] text-white font-black text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Confirm Order via WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => setOrderSuccess(null)}
                className="w-full py-3 px-4 rounded-2xl bg-[#ECFDF5] text-[#064E3B] font-bold text-xs uppercase tracking-wider hover:bg-[#D1FAE5]"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Order Tracking Modal */}
      {isTrackModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#D1FAE5] space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#D1FAE5] pb-4">
              <h3 className="text-xl font-black text-[#064E3B] flex items-center gap-2">
                <Truck className="w-5 h-5 text-[#059669]" /> Track Organic Order
              </h3>
              <button type="button" onClick={() => setIsTrackModalOpen(false)} className="p-2 rounded-full hover:bg-emerald-100">
                <X className="w-5 h-5 text-[#064E3B]" />
              </button>
            </div>

            <form onSubmit={handleSearchTracking} className="space-y-3">
              <label className="text-xs font-bold text-[#064E3B]">Enter Phone Number or Order ID:</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="e.g. 9578784431 or ORD-1001"
                  value={trackQuery}
                  onChange={(e) => setTrackQuery(e.target.value)}
                  className="flex-1 p-3 rounded-xl bg-[#F4FBF7] border border-[#D1FAE5] text-xs focus:outline-none focus:border-[#059669]"
                />
                <button
                  type="submit"
                  disabled={isSearchingOrders}
                  className="px-5 py-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs uppercase tracking-wider"
                >
                  {isSearchingOrders ? 'Searching...' : 'Search'}
                </button>
              </div>
            </form>

            {trackSearched && (
              <div className="space-y-4 pt-2">
                {trackedOrders.length === 0 ? (
                  <p className="text-center text-xs text-[#047857]/80 py-4">No matching orders found for "{trackQuery}".</p>
                ) : (
                  trackedOrders.map((ord) => (
                    <div key={ord._id} className="p-4 rounded-2xl bg-[#F4FBF7] border border-[#D1FAE5] space-y-3 text-xs">
                      <div className="flex justify-between items-center font-bold">
                        <span className="text-[#064E3B]">{ord.orderId}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] text-[10px] border border-[#A7F3D0]">
                          Status: {ord.status || 'Processing'}
                        </span>
                      </div>
                      <div className="text-[#047857]/80 space-y-1">
                        <div>Customer: {ord.customerName} ({ord.customerPhone})</div>
                        <div>Total: ₹{ord.totalAmount} ({ord.paymentMethod})</div>
                        <div>Address: {ord.shippingAddress}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
