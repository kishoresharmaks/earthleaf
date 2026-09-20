'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Footer from '@/components/Footer';
import {
  Leaf,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Award,
  ArrowRight,
  Sun,
  Zap,
  HeartPulse,
  Smile,
  Activity,
  Droplet,
  Coffee,
  Pill,
  Package,
  Truck,
  MessageCircle,
  Star,
  ChevronRight,
  Clock,
  Search,
  Check,
  MapPin,
  Facebook,
  Instagram,
  Youtube,
  Phone,
  Mail,
  RefreshCw,
  Calculator,
  Tag,
  Plus,
  Eye,
  X,
} from 'lucide-react';

export default function MoringaLandingPage() {
  const [activeFormat, setActiveFormat] = useState('powder');
  const [selectedGoal, setSelectedGoal] = useState<'energy' | 'immunity' | 'skin' | 'digestion'>('energy');
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<{ _id: string; name: string }[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [selectedVariants, setSelectedVariants] = useState<{ [productId: string]: any }>({});
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [lastAddedItem, setLastAddedItem] = useState<string | null>(null);

  const handleSelectVariant = (productId: string, variant: any) => {
    setSelectedVariants((prev) => ({ ...prev, [productId]: variant }));
  };

  const updateCartState = () => {
    try {
      const existing = localStorage.getItem('Earth Leaf_cart');
      const parsed = existing ? JSON.parse(existing) : [];
      setCartItems(Array.isArray(parsed) ? parsed : []);
    } catch (e) {
      setCartItems([]);
    }
  };

  useEffect(() => {
    updateCartState();
    window.addEventListener('storage', updateCartState);
    return () => window.removeEventListener('storage', updateCartState);
  }, []);

  const cartItemCount = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const cartGrandTotal = cartItems.reduce((sum, item) => {
    const price = item.selectedVariant?.price ?? item.product?.price ?? 0;
    return sum + price * (item.quantity || 1);
  }, 0);

  useEffect(() => {
    async function loadData() {
      try {
        setLoadingProducts(true);
        const [resProd, resCat] = await Promise.all([
          fetch('/api/products').then((r) => r.json()).catch(() => ({ success: false })),
          fetch('/api/categories').then((r) => r.json()).catch(() => ({ success: false })),
        ]);

        if (resProd.success && Array.isArray(resProd.data)) {
          setAllProducts(resProd.data);
          setFeaturedProducts(resProd.data.slice(0, 4));
        }
        if (resCat.success && Array.isArray(resCat.data)) {
          setCategories(resCat.data);
        }
      } catch (e) {
        console.error('Failed to load botanical data:', e);
      } finally {
        setLoadingProducts(false);
      }
    }
    loadData();
  }, []);

  const handleAddToCart = (product: any, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      const chosenVariant =
        selectedVariants[product._id] ||
        (product.variants && product.variants.length > 0 ? product.variants[0] : undefined);

      const existing = localStorage.getItem('Earth Leaf_cart');
      let cart = existing ? JSON.parse(existing) : [];

      const idx = cart.findIndex(
        (item: any) =>
          item.product._id === product._id &&
          ((!item.selectedVariant && !chosenVariant) ||
            item.selectedVariant?.name === chosenVariant?.name)
      );

      if (idx > -1) {
        cart[idx].quantity += 1;
      } else {
        cart.push({
          product: product,
          quantity: 1,
          selectedVariant: chosenVariant,
        });
      }
      localStorage.setItem('Earth Leaf_cart', JSON.stringify(cart));
      setCartItems(cart);
      const variantLabel = chosenVariant ? ` (${chosenVariant.name})` : '';
      const msg = `Added "${product.name}${variantLabel}" to your harvest cart!`;
      setLastAddedItem(msg);
      setToastMessage(msg);
    } catch (err) {
      console.error('Failed to update cart', err);
    }
  };

  const formatList = [
    {
      id: 'powder',
      title: 'Moringa Leaf Powder',
      subtitle: 'Shade-Dried, Ultra-Fine 80-Mesh',
      desc: '100% pure organic Moringa oleifera leaves ground into an ultra-fine, nutrient-rich green powder. Perfect for smoothies, green juices, and morning wellness shots.',
      icon: Leaf,
      badge: 'Bestseller',
      benefits: ['90+ Essential Nutrients', 'Rich in Chlorophyll', 'Easy Smoothie Mix'],
      image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'capsules',
      title: 'Moringa Daily Capsules',
      subtitle: 'Concentrated 500mg Pure Leaf Extract',
      desc: 'Convenient 100% vegan capsules offering daily standardized Moringa nutrition on the go. Designed for effortless digestion and fast nutrient uptake.',
      icon: Pill,
      badge: 'Convenient Daily',
      benefits: ['100% Pure Leaf Extract', 'Easy Daily Swallow', 'Travel Friendly'],
      image: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'tea',
      title: 'Moringa Herbal Infusions',
      subtitle: 'Antioxidant-Rich Wellness Tea',
      desc: 'Hand-blended organic Moringa tea bags infused with natural lemongrass, tulsi, and ginger. A caffeine-free evening brew for soothing calm & detox.',
      icon: Coffee,
      badge: 'Caffeine-Free',
      benefits: ['Natural Detox Brew', 'Soothing Evening Ritual', 'Zero Artificial Flavors'],
      image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'oil',
      title: 'Moringa Seed Elixir Oil',
      subtitle: 'Cold-Pressed Pure Botanical Oil',
      desc: 'Golden cold-pressed Moringa oleifera seed oil packed with Behenic acid & oleic antioxidants. Deeply hydrates hair, scalp, and radiant skin.',
      icon: Droplet,
      badge: 'Cold-Pressed',
      benefits: ['Deep Scalp Nourishment', 'Glowing Skin Hydration', '100% Pure Extraction'],
      image: 'https://images.unsplash.com/photo-1608248597261-e4d34471ba21?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 'honey',
      title: 'Moringa Blossom Honey',
      subtitle: 'Raw Organic Farm Harvest',
      desc: 'Unfiltered raw organic honey gathered by honeybees foraging in organic Moringa groves. Infused with natural Moringa flower nectar and enzymes.',
      icon: Sparkles,
      badge: 'Raw Farm Harvest',
      benefits: ['Unfiltered Raw Honey', 'Natural Enzyme Active', 'Moringa Nectar Infused'],
      image: 'https://images.unsplash.com/photo-1587049352847-81a56d773cae?auto=format&fit=crop&w=800&q=80',
    },
  ];

  const goalData = {
    energy: {
      title: 'Natural Energy & Stamina',
      desc: 'Non-jittery, sustained vitality powered by plant-based Iron, Magnesium, and B-Complex vitamins.',
      dosage: '1 Scoop (3-5g) Powder or 2 Capsules',
      timing: 'Morning with breakfast or pre-workout smoothie',
      recommendedProduct: 'Moringa Organic Leaf Powder',
    },
    immunity: {
      title: 'Immune Defence & Vitality',
      desc: 'Packed with 7x Vitamin C of oranges and 46 antioxidants to strengthen cellular health.',
      dosage: '2 Capsules or 1 Warm Cup Moringa Infusion',
      timing: 'Daily mid-day wellness drink',
      recommendedProduct: 'Moringa Daily Capsules & Herbal Tea',
    },
    skin: {
      title: 'Glowing Skin & Anti-Aging',
      desc: 'Promotes collagen synthesis and combats oxidative stress with Vitamin E, A & essential amino acids.',
      dosage: '3-5 drops Moringa Elixir Oil + 1 tsp Powder',
      timing: 'Morning smoothie + Evening facial massage',
      recommendedProduct: 'Moringa Seed Elixir Oil',
    },
    digestion: {
      title: 'Gut Health & Natural Detox',
      desc: 'Rich in dietary fiber and anti-inflammatory compounds that calm digestion and flush toxins naturally.',
      dosage: '1 Cup Warm Moringa Tea before bed',
      timing: '30 mins after dinner',
      recommendedProduct: 'Moringa Herbal Infusions Tea',
    },
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F4FBF7] text-[#064E3B] font-sans antialiased">
      {/* Main Header / Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#D1FAE5] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[4.5rem] py-2 sm:h-20 sm:py-0 flex items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
            <img
              src="/logo.jpg"
              alt="Earth Leaf Organics"
              className="w-9 h-9 sm:w-10 sm:h-10 object-contain rounded-xl shadow-xs border border-[#D1FAE5] group-hover:scale-105 transition-transform shrink-0"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
            <div className="min-w-0">
              <span className="font-extrabold text-base sm:text-2xl tracking-tight text-[#064E3B] whitespace-nowrap block">
                Earth Leaf <span className="text-[#059669]">Organics</span>
              </span>
              <span className="block text-[9px] sm:text-[10px] uppercase tracking-widest text-[#059669] font-bold -mt-0.5 sm:-mt-1 whitespace-nowrap">
                Superfood Pioneer
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7 text-xs font-bold uppercase tracking-wider text-[#064E3B]">
            <Link href="/" className="text-[#059669] border-b-2 border-[#059669] pb-0.5">
              Home
            </Link>
            <a href="#moringa-benefits" className="hover:text-[#059669] transition-colors">
              Moringa Benefits
            </a>
            <a href="#botanical-formats" className="hover:text-[#059669] transition-colors">
              Formats
            </a>
            <a href="#quality-standards" className="hover:text-[#059669] transition-colors">
              Farm Standards
            </a>
            <Link href="/products" className="hover:text-[#059669] transition-colors font-extrabold">
              Store Catalog
            </Link>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/products"
              className="hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] hover:bg-[#D1FAE5] text-[#064E3B] font-bold text-xs transition-all"
            >
              <Search className="w-4 h-4 text-[#059669]" />
              <span>Catalog</span>
            </Link>

            <Link
              href="/products"
              className="px-3.5 py-2 sm:px-6 sm:py-2.5 rounded-full bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-[11px] sm:text-xs uppercase tracking-wider shadow-md shadow-[#059669]/20 transition-all flex items-center gap-1.5 shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Shop Harvest</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[85vh] lg:min-h-[90vh] flex items-center bg-cover bg-center bg-no-repeat py-10 sm:py-16 lg:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#D1FAE5] overflow-hidden" style={{ backgroundImage: "url('/moringa_hero_bg.png')" }}>
        {/* Subtle left vignette overlay to guarantee high text contrast while leaving the right background 100% clear & sharp */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#011a14]/95 via-[#011a14]/70 to-transparent z-0" />

        {/* Top-Right Floating Badge (Factory & Export Connect) */}


        <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center w-full">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left pt-2 lg:pt-0">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#059669]/90 backdrop-blur-md border border-emerald-400/40 text-white text-[10px] sm:text-xs font-black uppercase tracking-wider shadow-lg shadow-emerald-950/40">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-300 animate-pulse" />
              <span>EARTH LEAF ORGANICS • GLOBAL MORINGA EXPORTER</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.12] drop-shadow-lg">
              India's Premier <br className="hidden sm:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#34D399] via-[#6EE7B7] to-emerald-200">
                Global Moringa Exporter
              </span>{' '}
              & Private Label Facility
            </h1>

            <p className="text-sm sm:text-lg text-emerald-100/90 leading-relaxed max-w-2xl font-medium drop-shadow-md mx-auto lg:mx-0">
              Nutrient-dense organic Moringa powders, herbal teas, cold-pressed seed oils & farm harvests. Manufactured in GMP & ISO 9001:2015 certified facilities with zero preservatives.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-2">
              <Link
                href="/products"
                className="px-5 py-3 sm:px-7 sm:py-3.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-xl shadow-emerald-900/50 hover:scale-105 transition-all flex items-center gap-2 border border-emerald-400/40"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Explore Store Catalog</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>

              <a
                href="https://wa.me/916303801082?text=Hello%21%20I%20want%20to%20inquire%20about%20bulk%20Moringa%20manufacturing."
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 sm:px-6 sm:py-3.5 rounded-xl bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/25 text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-all flex items-center gap-2 hover:border-emerald-400/50"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>Factory & Bulk Inquiry</span>
              </a>
            </div>

            {/* Certification Badges & Logos */}
            <div className="pt-6 space-y-2">
              <span className="text-[11px] font-black uppercase tracking-widest text-emerald-300/90 block text-center lg:text-left drop-shadow-xs">
                Certified Manufacturing & Export Facility:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 max-w-2xl mx-auto lg:mx-0">
                <div className="flex items-center gap-2.5 p-2 sm:p-2.5 rounded-2xl bg-black/45 backdrop-blur-md border border-white/20 text-white shadow-xl hover:border-emerald-400/50 hover:bg-black/60 transition-all group">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform overflow-hidden">
                    <img src="/certifications/gmp.png" alt="Good Manufacturing Practice (GMP) Certified" className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] sm:text-xs font-black block text-white leading-tight truncate">GMP Practice</span>
                    <span className="text-[9px] sm:text-[10px] text-emerald-200/90 font-bold block truncate">Certified Standard</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 p-2 sm:p-2.5 rounded-2xl bg-black/45 backdrop-blur-md border border-white/20 text-white shadow-xl hover:border-emerald-400/50 hover:bg-black/60 transition-all group">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform overflow-hidden">
                    <img src="/certifications/iso.png" alt="ISO 9001 Certified" className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] sm:text-xs font-black block text-white leading-tight truncate">ISO Certified</span>
                    <span className="text-[9px] sm:text-[10px] text-emerald-200/90 font-bold block truncate">9001:2015</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 p-2 sm:p-2.5 rounded-2xl bg-black/45 backdrop-blur-md border border-white/20 text-white shadow-xl hover:border-emerald-400/50 hover:bg-black/60 transition-all group">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform overflow-hidden">
                    <img src="/certifications/fda.png" alt="FDA Registered Facility" className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] sm:text-xs font-black block text-white leading-tight truncate">FDA Facility</span>
                    <span className="text-[9px] sm:text-[10px] text-emerald-200/90 font-bold block truncate">Registered</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 p-2 sm:p-2.5 rounded-2xl bg-black/45 backdrop-blur-md border border-white/20 text-white shadow-xl hover:border-emerald-400/50 hover:bg-black/60 transition-all group">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform overflow-hidden">
                    <img src="/certifications/fssc22000.png" alt="FSSC 22000 Food Safety" className="w-full h-full object-contain" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] sm:text-xs font-black block text-white leading-tight truncate">FSSC 22000</span>
                    <span className="text-[9px] sm:text-[10px] text-emerald-200/90 font-bold block truncate">Food Safety</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Empty right area to leave background image fully visible */}
          <div className="hidden lg:block lg:col-span-5 pointer-events-none" />
        </div>
      </section>

      {/* Bottom Feature Strip */}
      <div className="bg-white py-6 border-b border-[#D1FAE5] px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 divide-y md:divide-y-0 md:divide-x divide-emerald-100">
          <div className="pt-2 md:pt-0 pb-2 md:pb-0 flex items-center justify-center">
            <div className="w-full max-w-[280px] sm:max-w-xs md:max-w-none flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center shrink-0 shadow-xs">
                <Leaf className="w-5 h-5 text-[#059669]" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-[#064E3B] leading-tight">From Our Farms to Your Table</h4>
                <p className="text-xs text-gray-500 font-medium mt-0.5">Ethical • Sustainable • Traceable</p>
              </div>
            </div>
          </div>

          <div className="pt-4 md:pt-0 pb-2 md:pb-0 md:pl-6 flex items-center justify-center">
            <div className="w-full max-w-[280px] sm:max-w-xs md:max-w-none flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center shrink-0 shadow-xs">
                <ShieldCheck className="w-5 h-5 text-[#059669]" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-[#064E3B] leading-tight">Pure. Natural. Safe.</h4>
                <p className="text-xs text-gray-500 font-medium mt-0.5">No Additives. No Preservatives.</p>
              </div>
            </div>
          </div>

          <div className="pt-4 md:pt-0 pb-2 md:pb-0 md:pl-6 flex items-center justify-center">
            <div className="w-full max-w-[280px] sm:max-w-xs md:max-w-none flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center shrink-0 shadow-xs">
                <Truck className="w-5 h-5 text-[#059669]" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-[#064E3B] leading-tight">Nationwide Shipping</h4>
                <p className="text-xs text-gray-500 font-medium mt-0.5">Freshness Delivered</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Nutritive Impact Showcase */}
      <section id="moringa-benefits" className="py-16 sm:py-20 bg-gradient-to-b from-white via-[#F4FBF7] to-white border-b border-[#D1FAE5] px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        {/* Subtle decorative background blur element */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#A7F3D0]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto space-y-12 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-3.5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#ECFDF5] text-[#059669] text-xs font-black uppercase tracking-widest border border-[#A7F3D0] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-[#059669]" />
              <span>Nutritional Powerhouse • Per 100g Gram-for-Gram</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#064E3B] tracking-tight">
              Why Moringa is Called The{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#059669] via-[#047857] to-[#10B981] whitespace-nowrap">
                "Miracle Tree"
              </span>
            </h2>
            <p className="text-sm sm:text-base text-[#047857]/80 leading-relaxed font-medium max-w-2xl mx-auto">
              Moringa oleifera contains more essential vitamins, bio-available minerals, and active antioxidants per gram than traditional superfoods.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
            {/* Card 1: Vitamin C */}
            <div className="group relative p-6 rounded-3xl bg-gradient-to-b from-white to-[#F0FDF4] border border-[#A7F3D0]/70 shadow-sm hover:shadow-xl hover:shadow-[#059669]/10 hover:-translate-y-1.5 hover:border-[#059669]/40 transition-all duration-300 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-2xl bg-[#059669]/10 border border-[#059669]/20 flex items-center justify-center text-[#059669] group-hover:bg-[#059669] group-hover:text-white transition-all shadow-2xs">
                    <Sun className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#059669] text-[10px] font-extrabold uppercase border border-[#A7F3D0]/60">
                    vs. Oranges
                  </span>
                </div>
                <div>
                  <div className="text-4xl sm:text-5xl font-black text-[#059669] tracking-tight drop-shadow-2xs">
                    7×
                  </div>
                  <h4 className="font-extrabold text-base text-[#064E3B] mt-1">Vitamin C</h4>
                </div>
                <p className="text-xs text-[#047857]/75 leading-relaxed font-medium">
                  More plant Vitamin C than fresh oranges for natural immunity & collagen synthesis.
                </p>
              </div>
            </div>

            {/* Card 2: Calcium */}
            <div className="group relative p-6 rounded-3xl bg-gradient-to-b from-white to-[#F0FDF4] border border-[#A7F3D0]/70 shadow-sm hover:shadow-xl hover:shadow-[#059669]/10 hover:-translate-y-1.5 hover:border-[#059669]/40 transition-all duration-300 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-2xl bg-[#059669]/10 border border-[#059669]/20 flex items-center justify-center text-[#059669] group-hover:bg-[#059669] group-hover:text-white transition-all shadow-2xs">
                    <Activity className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#059669] text-[10px] font-extrabold uppercase border border-[#A7F3D0]/60">
                    vs. Milk
                  </span>
                </div>
                <div>
                  <div className="text-4xl sm:text-5xl font-black text-[#059669] tracking-tight drop-shadow-2xs">
                    4×
                  </div>
                  <h4 className="font-extrabold text-base text-[#064E3B] mt-1">Calcium</h4>
                </div>
                <p className="text-xs text-[#047857]/75 leading-relaxed font-medium">
                  More bio-available calcium than cow's milk for bone strength & density.
                </p>
              </div>
            </div>

            {/* Card 3: Vitamin A */}
            <div className="group relative p-6 rounded-3xl bg-gradient-to-b from-white to-[#F0FDF4] border border-[#A7F3D0]/70 shadow-sm hover:shadow-xl hover:shadow-[#059669]/10 hover:-translate-y-1.5 hover:border-[#059669]/40 transition-all duration-300 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-2xl bg-[#059669]/10 border border-[#059669]/20 flex items-center justify-center text-[#059669] group-hover:bg-[#059669] group-hover:text-white transition-all shadow-2xs">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#059669] text-[10px] font-extrabold uppercase border border-[#A7F3D0]/60">
                    vs. Carrots
                  </span>
                </div>
                <div>
                  <div className="text-4xl sm:text-5xl font-black text-[#059669] tracking-tight drop-shadow-2xs">
                    4×
                  </div>
                  <h4 className="font-extrabold text-base text-[#064E3B] mt-1">Vitamin A</h4>
                </div>
                <p className="text-xs text-[#047857]/75 leading-relaxed font-medium">
                  More Beta-Carotene than carrots supporting radiant skin & vision clarity.
                </p>
              </div>
            </div>

            {/* Card 4: Potassium */}
            <div className="group relative p-6 rounded-3xl bg-gradient-to-b from-white to-[#F0FDF4] border border-[#A7F3D0]/70 shadow-sm hover:shadow-xl hover:shadow-[#059669]/10 hover:-translate-y-1.5 hover:border-[#059669]/40 transition-all duration-300 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-2xl bg-[#059669]/10 border border-[#059669]/20 flex items-center justify-center text-[#059669] group-hover:bg-[#059669] group-hover:text-white transition-all shadow-2xs">
                    <Zap className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#059669] text-[10px] font-extrabold uppercase border border-[#A7F3D0]/60">
                    vs. Bananas
                  </span>
                </div>
                <div>
                  <div className="text-4xl sm:text-5xl font-black text-[#059669] tracking-tight drop-shadow-2xs">
                    3×
                  </div>
                  <h4 className="font-extrabold text-base text-[#064E3B] mt-1">Potassium</h4>
                </div>
                <p className="text-xs text-[#047857]/75 leading-relaxed font-medium">
                  More electrolyte potassium than bananas for muscle recovery & heart balance.
                </p>
              </div>
            </div>

            {/* Card 5: Antioxidants */}
            <div className="group relative p-6 rounded-3xl bg-gradient-to-b from-white to-[#F0FDF4] border border-[#A7F3D0]/70 shadow-sm hover:shadow-xl hover:shadow-[#059669]/10 hover:-translate-y-1.5 hover:border-[#059669]/40 transition-all duration-300 flex flex-col justify-between sm:col-span-2 lg:col-span-1">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-2xl bg-[#059669]/10 border border-[#059669]/20 flex items-center justify-center text-[#059669] group-hover:bg-[#059669] group-hover:text-white transition-all shadow-2xs">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#059669] text-[10px] font-extrabold uppercase border border-[#A7F3D0]/60">
                    Bio-active
                  </span>
                </div>
                <div>
                  <div className="text-4xl sm:text-5xl font-black text-[#059669] tracking-tight drop-shadow-2xs">
                    46
                  </div>
                  <h4 className="font-extrabold text-base text-[#064E3B] mt-1">Antioxidants</h4>
                </div>
                <p className="text-xs text-[#047857]/75 leading-relaxed font-medium">
                  Natural polyphenols & flavonoids combating oxidative stress & cellular damage.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Botanical Formats & Dynamic Categories Showcase */}
      <section id="botanical-formats" className="py-16 bg-[#F4FBF7] border-b border-[#D1FAE5] px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="px-3.5 py-1 rounded-full bg-[#D1FAE5] text-[#047857] text-xs font-black uppercase tracking-widest border border-[#A7F3D0]">
              Organic Harvest Formats
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#064E3B]">
              Browse Moringa By Botanical Category
            </h2>
            <p className="text-sm text-[#047857]/80">
              Select a category to view pure organic Moringa powders, daily capsules, herbal infusions, seed elixirs & honey.
            </p>
          </div>

          {/* Dynamic Categories Tab Bar - Horizontal Scrollable on Mobile & Centered on Desktop */}
          <div className="flex items-center gap-2.5 max-w-5xl mx-auto py-2 px-4 overflow-x-auto scrollbar-none no-scrollbar w-full sm:flex-wrap sm:justify-center">
            <button
              onClick={() => setSelectedCategory('All')}
              className={`px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl text-xs font-extrabold uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 whitespace-nowrap ${selectedCategory === 'All'
                ? 'bg-[#059669] text-white shadow-lg shadow-[#059669]/30 scale-105 ring-2 ring-[#059669]/20'
                : 'bg-white border border-[#D1FAE5] text-[#064E3B] hover:bg-[#ECFDF5]'
                }`}
            >
              <Leaf className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>All Formats</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${selectedCategory === 'All' ? 'bg-white/20 text-white' : 'bg-[#ECFDF5] text-[#059669]'
                }`}>
                {allProducts.length}
              </span>
            </button>

            {categories.map((cat) => {
              const isActive = selectedCategory.toLowerCase() === cat.name.toLowerCase();
              const catProductCount = allProducts.filter((p) =>
                p.category?.toLowerCase() === cat.name.toLowerCase() ||
                p.name?.toLowerCase().includes(cat.name.toLowerCase()) ||
                cat.name.toLowerCase().includes(p.category?.toLowerCase() || '')
              ).length;

              return (
                <button
                  key={cat._id}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl text-xs font-extrabold uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 whitespace-nowrap ${isActive
                    ? 'bg-[#059669] text-white shadow-lg shadow-[#059669]/30 scale-105 ring-2 ring-[#059669]/20'
                    : 'bg-white border border-[#D1FAE5] text-[#064E3B] hover:bg-[#ECFDF5]'
                    }`}
                >
                  <Tag className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{cat.name}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-white/20 text-white' : 'bg-[#ECFDF5] text-[#059669]'
                    }`}>
                    {catProductCount}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Category Filtered Products Display */}
          {(() => {
            const filteredProducts = allProducts.filter((p) => {
              if (selectedCategory === 'All') return true;
              const catLower = selectedCategory.toLowerCase();
              const pCatLower = (p.category || '').toLowerCase();
              const pNameLower = (p.name || '').toLowerCase();
              return pCatLower === catLower || pNameLower.includes(catLower) || catLower.includes(pCatLower);
            });

            if (loadingProducts) {
              return (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="h-64 rounded-3xl bg-emerald-100/50 animate-pulse border border-[#D1FAE5]" />
                  ))}
                </div>
              );
            }

            if (filteredProducts.length > 0) {
              const displayedProducts = filteredProducts.slice(0, 3);

              return (
                <div className="space-y-8 animate-fadeIn">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {displayedProducts.map((product) => {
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

                      return (
                        <div
                          key={product._id}
                          className="bg-white rounded-3xl border border-[#D1FAE5] shadow-lg hover:shadow-2xl transition-all duration-300 p-6 flex flex-col justify-between group relative overflow-hidden cursor-pointer"
                          onClick={() => setSelectedProduct(product)}
                        >
                          {/* Top Badges & Image */}
                          <div className="relative aspect-square rounded-2xl overflow-hidden bg-[#ECFDF5] mb-5 border border-[#A7F3D0]">
                            <img
                              src={product.image || 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80'}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                  'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80';
                              }}
                            />
                            {displayDiscount > 0 && (
                              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#059669] text-white text-[10px] font-black uppercase tracking-wider shadow-md">
                                {displayDiscount}% OFF
                              </span>
                            )}
                            <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[#064E3B] text-[10px] font-extrabold uppercase tracking-wider border border-[#D1FAE5]">
                              {product.category || 'Organic Harvest'}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedProduct(product);
                              }}
                              className="absolute bottom-3 right-3 z-10 p-2.5 rounded-full bg-white/95 hover:bg-[#059669] hover:text-white text-[#064E3B] transition-all shadow-md backdrop-blur-xs flex items-center justify-center border border-[#D1FAE5]"
                              title="Quick View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Info & Description */}
                          <div className="space-y-3 flex-1">
                            <div className="flex items-center gap-1 text-amber-400 text-xs">
                              <Star className="w-3.5 h-3.5 fill-amber-400" />
                              <Star className="w-3.5 h-3.5 fill-amber-400" />
                              <Star className="w-3.5 h-3.5 fill-amber-400" />
                              <Star className="w-3.5 h-3.5 fill-amber-400" />
                              <Star className="w-3.5 h-3.5 fill-amber-400" />
                              <span className="text-[#047857] text-[11px] font-bold ml-1">4.9/5 Pure Harvest</span>
                            </div>

                            <h3 className="font-extrabold text-xl text-[#064E3B] group-hover:text-[#059669] transition-colors line-clamp-1">
                              {product.name}
                            </h3>

                            <p className="text-xs text-[#047857]/80 leading-relaxed line-clamp-2">
                              {product.description}
                            </p>

                            {/* Variants Selection List */}
                            {product.variants && product.variants.length > 0 && (
                              <div className="pt-2 space-y-1.5" onClick={(e) => e.stopPropagation()}>
                                <span className="text-[10px] font-extrabold text-[#047857] uppercase tracking-wider block">
                                  Select Package / Weight:
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                  {product.variants.map((v: any, i: number) => {
                                    const isSelected = activeVariant?.name === v.name;
                                    return (
                                      <button
                                        key={i}
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleSelectVariant(product._id, v);
                                        }}
                                        className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${isSelected
                                          ? 'bg-[#059669] text-white border-[#059669] shadow-sm'
                                          : 'bg-[#ECFDF5] text-[#064E3B] border-[#A7F3D0] hover:border-[#059669]'
                                          }`}
                                      >
                                        {v.name} - ₹{v.price}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Pricing & Add to Cart Action */}
                          <div className="pt-4 mt-4 border-t border-[#D1FAE5] flex items-center justify-between gap-3">
                            <div>
                              <div className="flex items-baseline gap-2">
                                <span className="text-2xl font-black text-[#059669]">₹{displayPrice?.toLocaleString('en-IN')}</span>
                                {displayMrp > displayPrice && (
                                  <span className="text-xs line-through text-[#047857]/50 font-bold">₹{displayMrp?.toLocaleString('en-IN')}</span>
                                )}
                              </div>
                              {displayMrp > displayPrice && (
                                <span className="text-[10px] text-[#059669] font-extrabold block">
                                  Save ₹{displayMrp - displayPrice}
                                </span>
                              )}
                            </div>

                            <button
                              onClick={(e) => handleAddToCart(product, e)}
                              className="px-5 py-3 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-black text-xs uppercase tracking-wider shadow-md shadow-[#059669]/20 hover:scale-105 transition-all flex items-center gap-2"
                            >
                              <ShoppingBag className="w-4 h-4" />
                              <span>Add</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* View All Category Products Navigation Button */}
                  <div className="pt-4 text-center">
                    <Link
                      href={
                        selectedCategory === 'All'
                          ? '/products'
                          : `/products?category=${encodeURIComponent(selectedCategory)}`
                      }
                      className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-[#059669]/25 hover:scale-105 transition-all"
                    >
                      <span>
                        View All {selectedCategory === 'All' ? 'Harvest' : selectedCategory} Products ({filteredProducts.length})
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            }

            return (
              <div className="p-12 rounded-3xl bg-white border border-[#D1FAE5] text-center space-y-4 max-w-lg mx-auto">
                <Leaf className="w-12 h-12 text-[#059669] mx-auto opacity-40" />
                <h4 className="text-lg font-black text-[#064E3B]">No products found in "{selectedCategory}"</h4>
                <p className="text-xs text-[#047857]/80">Explore all organic harvest items available in our store catalog.</p>
                <button
                  onClick={() => setSelectedCategory('All')}
                  className="px-6 py-2.5 rounded-xl bg-[#059669] text-white text-xs font-black uppercase tracking-wider"
                >
                  View All Products
                </button>
              </div>
            );
          })()}
        </div>
      </section>

      {/* Wellness Need Focus Section */}
      <section className="py-16 bg-white border-b border-[#D1FAE5] px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="px-3.5 py-1 rounded-full bg-[#ECFDF5] text-[#059669] text-xs font-black uppercase tracking-widest border border-[#A7F3D0]">
              Targeted Wellness Outcomes
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#064E3B]">
              Formulated for Every Wellness Goal
            </h2>
            <p className="text-sm text-[#047857]/80">
              Discover how incorporating organic Moringa daily helps address specific health priorities naturally.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-3xl bg-[#F4FBF7] border border-[#D1FAE5] space-y-4 hover:shadow-lg transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#059669]/10 text-[#059669] flex items-center justify-center font-bold">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-[#064E3B]">Clean Energy & Stamina</h3>
              <p className="text-xs text-[#047857]/80 leading-relaxed">
                Elevate day-long physical & mental energy without synthetic caffeine spikes or sugar crashes.
              </p>
              <Link href="/products" className="text-xs font-extrabold text-[#059669] flex items-center gap-1 hover:underline pt-2">
                Shop Energy Products &rarr;
              </Link>
            </div>

            <div className="p-6 rounded-3xl bg-[#F4FBF7] border border-[#D1FAE5] space-y-4 hover:shadow-lg transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#059669]/10 text-[#059669] flex items-center justify-center font-bold">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-[#064E3B]">Immunity Fortification</h3>
              <p className="text-xs text-[#047857]/80 leading-relaxed">
                Potent natural Vitamin C and 46 antioxidants strengthen cellular immunity and seasonal resilience.
              </p>
              <Link href="/products" className="text-xs font-extrabold text-[#059669] flex items-center gap-1 hover:underline pt-2">
                Shop Immunity Range &rarr;
              </Link>
            </div>

            <div className="p-6 rounded-3xl bg-[#F4FBF7] border border-[#D1FAE5] space-y-4 hover:shadow-lg transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#059669]/10 text-[#059669] flex items-center justify-center font-bold">
                <HeartPulse className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-[#064E3B]">Detox & Gut Ease</h3>
              <p className="text-xs text-[#047857]/80 leading-relaxed">
                Rich dietary fiber and natural bio-compounds soothe the gut lining and support smooth daily digestion.
              </p>
              <Link href="/products" className="text-xs font-extrabold text-[#059669] flex items-center gap-1 hover:underline pt-2">
                Shop Digestive Range &rarr;
              </Link>
            </div>

            <div className="p-6 rounded-3xl bg-[#F4FBF7] border border-[#D1FAE5] space-y-4 hover:shadow-lg transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#059669]/10 text-[#059669] flex items-center justify-center font-bold">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-[#064E3B]">Skin Glow & Anti-Aging</h3>
              <p className="text-xs text-[#047857]/80 leading-relaxed">
                Nourishes hair follicles and skin cells from within with plant-based amino acids & Vitamin E.
              </p>
              <Link href="/products" className="text-xs font-extrabold text-[#059669] flex items-center gap-1 hover:underline pt-2">
                Shop Radiance Elixirs &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Superfood Products Showcase */}
      <section className="py-16 bg-[#ECFDF5] border-b border-[#D1FAE5] px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="px-3.5 py-1 rounded-full bg-white text-[#059669] text-xs font-black uppercase tracking-widest border border-[#A7F3D0]">
                Fresh Harvest Collection
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#064E3B]">
                Featured Earth Leaf Organics Products
              </h2>
            </div>
            <Link
              href="/products"
              className="px-6 py-3 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-xs uppercase tracking-wider shadow-md transition-all flex items-center gap-2 shrink-0"
            >
              <span>View Full Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-80 bg-white rounded-3xl animate-pulse p-4 space-y-4">
                  <div className="h-40 bg-[#D1FAE5] rounded-2xl"></div>
                  <div className="h-4 bg-[#D1FAE5] rounded w-3/4"></div>
                  <div className="h-4 bg-[#D1FAE5] rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((p) => (
                <div
                  key={p._id}
                  className="bg-white rounded-3xl border border-[#D1FAE5] p-4 flex flex-col justify-between hover:shadow-xl transition-all group"
                >
                  <div>
                    <div className="aspect-square rounded-2xl overflow-hidden bg-[#F4FBF7] relative mb-3">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#059669] text-white text-[10px] font-black uppercase">
                        Organic
                      </span>
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#059669]">
                      {p.category || 'Moringa Superfood'}
                    </span>
                    <h4 className="font-bold text-base text-[#064E3B] line-clamp-1 group-hover:text-[#059669] transition-colors">
                      {p.name}
                    </h4>
                    <p className="text-xs text-[#047857]/70 line-clamp-2 mt-1">{p.description}</p>
                  </div>

                  <div className="pt-4 border-t border-[#D1FAE5] mt-4 flex items-center justify-between">
                    <div>
                      <span className="text-base font-black text-[#059669]">
                        ₹{p.price?.toLocaleString('en-IN')}
                      </span>
                      {p.mrp > p.price && (
                        <span className="text-[11px] text-[#047857]/60 line-through ml-1">
                          ₹{p.mrp.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                    <Link
                      href={`/products?product=${p._id}`}
                      className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-extrabold uppercase tracking-wider shadow-sm transition-all"
                    >
                      Buy Now
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>



      {/* Farm Standards & Quality Certification Section */}
      <section id="quality-standards" className="py-16 bg-[#F4FBF7] border-b border-[#D1FAE5] px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="px-3.5 py-1 rounded-full bg-[#D1FAE5] text-[#047857] text-xs font-black uppercase tracking-widest border border-[#A7F3D0]">
              Uncompromising Quality Standards
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#064E3B]">
              From Kanyakumari Soil To Your Kitchen
            </h2>
            <p className="text-sm text-[#047857]/80">
              We manage the complete organic chain — sustainable farming, low-heat processing, hygienic packaging, and certified lab testing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-3xl border border-[#D1FAE5] p-6 space-y-4 shadow-sm hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#059669]/10 text-[#059669] flex items-center justify-center font-bold">
                <Leaf className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-[#064E3B]">1. Organic Cultivation</h3>
              <p className="text-xs text-[#047857]/80 leading-relaxed">
                Grown in mineral-dense Kanyakumari soil without synthetic pesticides, chemical fertilizers, or GMO modifications.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-[#D1FAE5] p-6 space-y-4 shadow-sm hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#059669]/10 text-[#059669] flex items-center justify-center font-bold">
                <Sun className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-[#064E3B]">2. Low-Heat Shade Drying</h3>
              <p className="text-xs text-[#047857]/80 leading-relaxed">
                Leaves are dried at controlled ambient temperatures to preserve heat-sensitive Chlorophyll, Vitamin C & active enzymes.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-[#D1FAE5] p-6 space-y-4 shadow-sm hover:shadow-md transition-all">
              <div className="w-12 h-12 rounded-2xl bg-[#059669]/10 text-[#059669] flex items-center justify-center font-bold">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-[#064E3B]">3. Lab Certified Purity</h3>
              <p className="text-xs text-[#047857]/80 leading-relaxed">
                Every harvest batch is verified for heavy metals, micro-contaminants, and potency under FSSAI & ISO standard protocols.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Testimonials Section */}
      <section className="py-16 bg-white border-b border-[#D1FAE5] px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="px-3.5 py-1 rounded-full bg-[#ECFDF5] text-[#059669] text-xs font-black uppercase tracking-widest border border-[#A7F3D0]">
              Real Customer Stories
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#064E3B]">
              Loved by Thousands of Wellness Seekers
            </h2>
            <p className="text-sm text-[#047857]/80">
              Read how Earth Leaf Organics Moringa products have enhanced daily energy and health routines.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl bg-[#F4FBF7] border border-[#D1FAE5] space-y-4">
              <div className="flex items-center gap-1 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-[#047857] leading-relaxed italic">
                "Adding Earth Leaf Moringa Powder to my morning smoothie has completely replaced my afternoon coffee. Constant clean energy with zero jitters!"
              </p>
              <div className="pt-2 border-t border-[#D1FAE5]">
                <strong className="text-xs font-black text-[#064E3B] block">Priya Ramanathan</strong>
                <span className="text-[10px] text-[#059669] font-bold">Verified Buyer • Chennai</span>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-[#F4FBF7] border border-[#D1FAE5] space-y-4">
              <div className="flex items-center gap-1 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-[#047857] leading-relaxed italic">
                "The Moringa Daily Capsules are so easy to take. My digestion and skin tone have noticeably improved within just 3 weeks of daily use."
              </p>
              <div className="pt-2 border-t border-[#D1FAE5]">
                <strong className="text-xs font-black text-[#064E3B] block">Vikramaditya S.</strong>
                <span className="text-[10px] text-[#059669] font-bold">Verified Buyer • Bengaluru</span>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-[#F4FBF7] border border-[#D1FAE5] space-y-4">
              <div className="flex items-center gap-1 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-[#047857] leading-relaxed italic">
                "Raw Moringa Blossom Honey is the purest honey I have tasted in India. Fast delivery to Mumbai in 3 days with safe GST invoice."
              </p>
              <div className="pt-2 border-t border-[#D1FAE5]">
                <strong className="text-xs font-black text-[#064E3B] block">Neha Kulkarni</strong>
                <span className="text-[10px] text-[#059669] font-bold">Verified Buyer • Mumbai</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call To Action Banner */}
      <section className="py-16 bg-gradient-to-br from-[#064E3B] to-[#047857] text-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <span className="px-3.5 py-1 rounded-full bg-[#059669] text-white text-xs font-black uppercase tracking-widest">
            Experience Pure Farm Freshness
          </span>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
            Ready to Transform Your Daily Health Routine?
          </h2>
          <p className="text-sm sm:text-base text-emerald-100 max-w-2xl mx-auto leading-relaxed">
            Order 100% certified organic Moringa oleifera products online today. Nationwide express shipping, instant UPI payments, and Cash on Delivery available.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              href="/products"
              className="px-8 py-4 rounded-2xl bg-white hover:bg-[#ECFDF5] text-[#064E3B] font-black text-xs uppercase tracking-widest shadow-2xl transition-all flex items-center gap-2"
            >
              <ShoppingBag className="w-5 h-5 text-[#059669]" />
              <span>Explore Store Catalog &rarr;</span>
            </Link>

            <a
              href="https://wa.me/916303801082"
              target="_blank"
              rel="noopener noreferrer"
              className="px-7 py-4 rounded-2xl bg-[#10B981] hover:bg-[#0E9F6E] text-white font-black text-xs uppercase tracking-wider transition-all shadow-lg flex items-center gap-2"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Order via WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Comprehensive Footer */}
      <Footer />

      {/* Quick View Details Popup Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#D1FAE5] overflow-hidden max-h-[90vh] flex flex-col sm:flex-row"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/90 hover:bg-[#059669] hover:text-white text-[#064E3B] transition-all shadow-md"
              title="Close Popup"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="sm:w-1/2 relative bg-[#ECFDF5] min-h-[250px] sm:min-h-full">
              <img
                src={selectedProduct.image || 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80'}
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
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#059669] px-2.5 py-1 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] inline-block">
                  {selectedProduct.category || 'Organic Harvest'}
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-[#064E3B]">{selectedProduct.name}</h3>
                <p className="text-xs text-[#047857]/80 leading-relaxed">{selectedProduct.description}</p>

                {/* Variants Selection */}
                {selectedProduct.variants && selectedProduct.variants.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <span className="text-xs font-bold text-[#064E3B]">Select Package / Weight:</span>
                    <div className="flex flex-wrap gap-2">
                      {selectedProduct.variants.map((v: any, i: number) => {
                        const activeVar = selectedVariants[selectedProduct._id] || selectedProduct.variants![0];
                        const isSel = activeVar?.name === v.name;
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => handleSelectVariant(selectedProduct._id, v)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${isSel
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
                        <span className="text-3xl font-black text-[#059669]">₹{pPrice?.toLocaleString('en-IN')}</span>
                        {pMrp > pPrice && (
                          <span className="text-sm line-through text-[#047857]/50 font-bold">₹{pMrp?.toLocaleString('en-IN')}</span>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>

              <div className="pt-4 border-t border-[#D1FAE5]">
                <button
                  type="button"
                  onClick={(e) => {
                    handleAddToCart(selectedProduct, e);
                    setSelectedProduct(null);
                  }}
                  className="w-full py-3.5 rounded-2xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-[#059669]/30 transition-all flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add To Harvest Cart</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Persistent Sticky Bottom Cart Bar - Stays pinned whenever items are in cart */}
      {cartItemCount > 0 && (
        <div className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:right-6 sm:max-w-xl z-50 animate-slideUp">
          <div className="bg-[#064E3B] text-white p-3.5 sm:p-4 rounded-2xl shadow-2xl border border-[#059669] flex items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative bg-[#059669] p-2.5 rounded-xl text-white shadow-md shrink-0">
                <ShoppingBag className="w-5 h-5" />
                <span className="absolute -top-2 -right-2 bg-white text-[#059669] text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#064E3B]">
                  {cartItemCount}
                </span>
              </div>
              <div className="min-w-0">
                {lastAddedItem ? (
                  <span className="text-xs font-bold text-white block truncate">
                    {lastAddedItem}
                  </span>
                ) : (
                  <span className="text-xs font-bold text-white block truncate">
                    {cartItemCount} {cartItemCount === 1 ? 'Item' : 'Items'} in Harvest Cart
                  </span>
                )}
                <span className="text-[11px] text-emerald-200 font-extrabold block mt-0.5">
                  Total: ₹{cartGrandTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <Link
              href="/products"
              className="px-4 py-2.5 sm:px-5 sm:py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-xs uppercase tracking-wider shadow-md shadow-[#059669]/30 transition-all flex items-center gap-1.5 shrink-0 whitespace-nowrap"
            >
              <span>View Cart</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
