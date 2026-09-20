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
      const existing = localStorage.getItem('earthleaf_cart');
      let cart = existing ? JSON.parse(existing) : [];
      const idx = cart.findIndex((item: any) => item.product._id === product._id);
      if (idx > -1) {
        cart[idx].quantity += 1;
      } else {
        cart.push({
          product: product,
          quantity: 1,
          selectedVariant: product.variants && product.variants.length > 0 ? product.variants[0] : undefined,
        });
      }
      localStorage.setItem('earthleaf_cart', JSON.stringify(cart));
      setToastMessage(`Added "${product.name}" to your harvest cart!`);
      setTimeout(() => setToastMessage(null), 3500);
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
      {/* Top Banner Notice */}
      <div className="bg-[#064E3B] text-white py-2 px-4 text-center text-xs font-bold flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-[#A7F3D0] animate-pulse" />
        <span>Fresh Harvest Festival: 100% Pure Organic Moringa Powder & Capsules Direct From Kanyakumari Farms!</span>
        <Link href="/products" className="underline hover:text-[#A7F3D0] transition-colors ml-1 font-extrabold">
          Shop Now &rarr;
        </Link>
      </div>

      {/* Main Header / Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#D1FAE5] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 group">
            <img
              src="/logo.jpg"
              alt="Earthleaf ORGANICS Logo"
              className="w-10 h-10 object-contain rounded-xl shadow-xs border border-[#D1FAE5] group-hover:scale-105 transition-transform"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
            <div>
              <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-[#064E3B]">
                Earthleaf <span className="text-[#059669]">Organics</span>
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-[#059669] font-bold -mt-1">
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
          <div className="flex items-center gap-3">
            <Link
              href="/products"
              className="hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] hover:bg-[#D1FAE5] text-[#064E3B] font-bold text-xs transition-all"
            >
              <Search className="w-4 h-4 text-[#059669]" />
              <span>Catalog</span>
            </Link>

            <Link
              href="/products"
              className="px-6 py-2.5 rounded-full bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-xs uppercase tracking-wider shadow-md shadow-[#059669]/20 transition-all flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Shop Harvest</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex items-center bg-cover bg-center bg-no-repeat py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 border-b border-[#D1FAE5] overflow-hidden" style={{ backgroundImage: "url('/moringa_hero_bg.png')" }}>
        {/* Dark Vignette Overlay on left side to ensure text contrast while keeping Moringa background crisp */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#021f17]/95 via-[#03291f]/85 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center w-full">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#059669] text-white text-xs font-black uppercase tracking-wider shadow-md">
              <Leaf className="w-4 h-4 text-emerald-300" />
              <span>100% PURE ORGANIC MORINGA</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15] drop-shadow-md">
              Private Label Moringa Products,{' '}
              <span className="text-[#34D399] inline-flex items-center gap-2">
                Direct From Farm <Leaf className="w-8 h-8 sm:w-10 sm:h-10 text-[#34D399] inline shrink-0" />
              </span>
            </h1>

            <p className="text-base sm:text-lg text-emerald-100/90 leading-relaxed max-w-2xl font-medium drop-shadow-xs">
              Nutrient-dense organic Moringa powders, herbal teas, cold-pressed seed oils & pure farm harvest crafted to naturally elevate your everyday energy, immunity, skin radiance & vital wellbeing.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <Link
                href="/products"
                className="px-7 py-3.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg hover:scale-105 transition-all flex items-center gap-2 border border-emerald-400/30"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Shop Fresh Formats</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>

              <a
                href="#quality-standards"
                className="px-6 py-3.5 rounded-xl bg-black/30 hover:bg-black/40 backdrop-blur-md border border-white/30 text-white font-bold text-xs sm:text-sm uppercase tracking-wider transition-all flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Farm Standards</span>
              </a>
            </div>

            {/* Quality Badges */}
            <div className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto lg:mx-0">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-black/35 backdrop-blur-md border border-white/15 text-white">
                <div className="w-10 h-10 rounded-full border border-emerald-400/40 bg-emerald-950/70 flex items-center justify-center text-emerald-400 shrink-0">
                  <Leaf className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-black block text-white">FSSAI Certified</span>
                  <span className="text-[10px] text-emerald-200/80">Licensed & Safe</span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-2xl bg-black/35 backdrop-blur-md border border-white/15 text-white">
                <div className="w-10 h-10 rounded-full border border-emerald-400/40 bg-emerald-950/70 flex items-center justify-center text-emerald-400 shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-black block text-white">ISO 9001:2015</span>
                  <span className="text-[10px] text-emerald-200/80">Quality Verified</span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-2xl bg-black/35 backdrop-blur-md border border-white/15 text-white">
                <div className="w-10 h-10 rounded-full border border-emerald-400/40 bg-emerald-950/70 flex items-center justify-center text-emerald-400 shrink-0">
                  <Sun className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-black block text-white">Shade Dried</span>
                  <span className="text-[10px] text-emerald-200/80">Preserves Freshness</span>
                </div>
              </div>
            </div>
          </div>

          {/* Hero Right Media Card */}
          <div className="lg:col-span-5 relative">
            <div className="rounded-3xl overflow-hidden shadow-2xl bg-white border border-emerald-100">
              {/* Top Image Container */}
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80"
                  alt="Organic Moringa Salad & Produce"
                  className="w-full h-full object-cover"
                />
                {/* Top Left Floating Tag */}
                <div className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md text-[#064E3B] text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-md border border-emerald-100">
                  <Leaf className="w-3.5 h-3.5 text-[#059669]" />
                  <span>Pure • Natural • Organic</span>
                </div>
              </div>

              {/* Card Content Area */}
              <div className="p-6 space-y-4 bg-white">
                <span className="px-3 py-1 rounded-full bg-[#059669] text-white text-[10px] font-black uppercase tracking-widest inline-block shadow-xs">
                  100% PURE SUPERFOOD HARVEST
                </span>

                <h3 className="text-2xl font-black text-[#064E3B] tracking-tight">
                  Organic Moringa Oleifera
                </h3>

                <p className="text-xs text-gray-600 leading-relaxed font-medium">
                  Hand-picked leaves from sustainable Kanyakumari groves, shade-dried to retain 100% heat-sensitive bio-nutrients.
                </p>

                {/* Bottom Feature Pills */}
                <div className="pt-2 border-t border-gray-100 grid grid-cols-3 gap-2 text-center text-xs font-extrabold text-[#064E3B]">
                  <div className="flex items-center gap-1.5 p-2 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0]">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                    <div className="text-left leading-tight">
                      <span className="block text-[10px] font-black text-[#064E3B]">Zero Chemicals</span>
                      <span className="block text-[8px] text-[#047857] font-bold">100% Clean Organic</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 p-2 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] justify-center">
                    <Droplet className="w-4 h-4 text-[#059669] shrink-0" />
                    <span className="text-[10px] font-black text-[#064E3B]">46 Antioxidants</span>
                  </div>

                  <div className="flex items-center gap-1.5 p-2 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] justify-center">
                    <Droplet className="w-4 h-4 text-[#059669] shrink-0" />
                    <span className="text-[10px] font-black text-[#064E3B]">18 Amino Acids</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Feature Strip */}
      <div className="bg-white py-6 border-b border-[#D1FAE5] px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-emerald-100">
          <div className="flex items-center justify-center gap-4 pt-4 md:pt-0">
            <Leaf className="w-8 h-8 text-[#059669]" />
            <div>
              <h4 className="font-extrabold text-sm text-[#064E3B]">From Our Farms to Your Table</h4>
              <p className="text-xs text-gray-500 font-medium">Ethical • Sustainable • Traceable</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 pt-4 md:pt-0 md:pl-6">
            <ShieldCheck className="w-8 h-8 text-[#059669]" />
            <div>
              <h4 className="font-extrabold text-sm text-[#064E3B]">Pure. Natural. Safe.</h4>
              <p className="text-xs text-gray-500 font-medium">No Additives. No Preservatives.</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 pt-4 md:pt-0 md:pl-6">
            <Truck className="w-8 h-8 text-[#059669]" />
            <div>
              <h4 className="font-extrabold text-sm text-[#064E3B]">Nationwide Shipping</h4>
              <p className="text-xs text-gray-500 font-medium">Freshness Delivered</p>
            </div>
          </div>
        </div>
      </div>

      {/* Nutritive Impact Showcase */}
      <section id="moringa-benefits" className="py-16 bg-white border-b border-[#D1FAE5] px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="px-3.5 py-1 rounded-full bg-[#ECFDF5] text-[#059669] text-xs font-black uppercase tracking-widest border border-[#A7F3D0]">
              Nutritional Powerhouse
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#064E3B]">
              Why Moringa is Called The "Miracle Tree"
            </h2>
            <p className="text-sm text-[#047857]/80">
              Moringa oleifera contains more essential vitamins and minerals per gram than most common superfoods.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="p-5 rounded-2xl bg-[#F4FBF7] border border-[#D1FAE5] text-center space-y-2 hover:shadow-md transition-shadow">
              <div className="text-3xl sm:text-4xl font-black text-[#059669]">7×</div>
              <h4 className="font-extrabold text-xs text-[#064E3B]">Vitamin C</h4>
              <p className="text-[11px] text-[#047857]/70">More than fresh Oranges for immune defence</p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F4FBF7] border border-[#D1FAE5] text-center space-y-2 hover:shadow-md transition-shadow">
              <div className="text-3xl sm:text-4xl font-black text-[#059669]">4×</div>
              <h4 className="font-extrabold text-xs text-[#064E3B]">Calcium</h4>
              <p className="text-[11px] text-[#047857]/70">More than Cow's Milk for bone strength</p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F4FBF7] border border-[#D1FAE5] text-center space-y-2 hover:shadow-md transition-shadow">
              <div className="text-3xl sm:text-4xl font-black text-[#059669]">4×</div>
              <h4 className="font-extrabold text-xs text-[#064E3B]">Vitamin A</h4>
              <p className="text-[11px] text-[#047857]/70">More than Carrots for eye & skin health</p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F4FBF7] border border-[#D1FAE5] text-center space-y-2 hover:shadow-md transition-shadow">
              <div className="text-3xl sm:text-4xl font-black text-[#059669]">3×</div>
              <h4 className="font-extrabold text-xs text-[#064E3B]">Potassium</h4>
              <p className="text-[11px] text-[#047857]/70">More than Bananas for electrolyte balance</p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F4FBF7] border border-[#D1FAE5] text-center space-y-2 hover:shadow-md transition-shadow col-span-2 sm:col-span-1">
              <div className="text-3xl sm:text-4xl font-black text-[#059669]">46</div>
              <h4 className="font-extrabold text-xs text-[#064E3B]">Antioxidants</h4>
              <p className="text-[11px] text-[#047857]/70">Combats free radicals & cellular stress</p>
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

          {/* Dynamic Categories Tab Bar - Flex Wrap Centered (No Clipping) */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-5xl mx-auto py-2 px-4">
            <button
              onClick={() => setSelectedCategory('All')}
              className={`px-5 py-3 rounded-2xl text-xs font-extrabold uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 ${selectedCategory === 'All'
                ? 'bg-[#059669] text-white shadow-lg shadow-[#059669]/30 scale-105 ring-2 ring-[#059669]/20'
                : 'bg-white border border-[#D1FAE5] text-[#064E3B] hover:bg-[#ECFDF5]'
                }`}
            >
              <Leaf className="w-4 h-4 text-emerald-400" />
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
                  className={`px-5 py-3 rounded-2xl text-xs font-extrabold uppercase tracking-wider transition-all flex items-center gap-2 shrink-0 ${isActive
                    ? 'bg-[#059669] text-white shadow-lg shadow-[#059669]/30 scale-105 ring-2 ring-[#059669]/20'
                    : 'bg-white border border-[#D1FAE5] text-[#064E3B] hover:bg-[#ECFDF5]'
                    }`}
                >
                  <Tag className="w-4 h-4 text-emerald-400" />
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
                    {displayedProducts.map((product) => (
                      <div
                        key={product._id}
                        className="bg-white rounded-3xl border border-[#D1FAE5] shadow-lg hover:shadow-2xl transition-all duration-300 p-6 flex flex-col justify-between group relative overflow-hidden"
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
                          {product.discount > 0 && (
                            <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#059669] text-white text-[10px] font-black uppercase tracking-wider shadow-md">
                              {product.discount}% OFF
                            </span>
                          )}
                          <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[#064E3B] text-[10px] font-extrabold uppercase tracking-wider border border-[#D1FAE5]">
                            {product.category || 'Organic Harvest'}
                          </span>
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

                          {/* Variants List if Available */}
                          {product.variants && product.variants.length > 0 && (
                            <div className="pt-2 flex flex-wrap gap-1.5">
                              {product.variants.map((v: any, i: number) => (
                                <span
                                  key={i}
                                  className="px-2.5 py-1 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[10px] font-bold text-[#064E3B]"
                                >
                                  {v.name} - ₹{v.price}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Pricing & Add to Cart Action */}
                        <div className="pt-4 mt-4 border-t border-[#D1FAE5] flex items-center justify-between gap-3">
                          <div>
                            <div className="flex items-baseline gap-2">
                              <span className="text-2xl font-black text-[#059669]">₹{product.price}</span>
                              {product.mrp > product.price && (
                                <span className="text-xs line-through text-[#047857]/50 font-bold">₹{product.mrp}</span>
                              )}
                            </div>
                            {product.mrp > product.price && (
                              <span className="text-[10px] text-[#059669] font-extrabold block">
                                Save ₹{product.mrp - product.price}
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
                    ))}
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
                Featured Earthleaf Organics Products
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
              Read how Earthleaf Organics Moringa products have enhanced daily energy and health routines.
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
                "Adding Earthleaf Moringa Powder to my morning smoothie has completely replaced my afternoon coffee. Constant clean energy with zero jitters!"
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
              href="https://wa.me/919578784431"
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

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#064E3B] text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-[#059669] flex items-center gap-3 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-[#A7F3D0] shrink-0" />
          <span className="text-xs font-bold">{toastMessage}</span>
          <Link
            href="/products"
            className="ml-2 px-3.5 py-1.5 rounded-xl bg-[#059669] text-white text-[11px] font-black uppercase tracking-wider hover:bg-[#047857] transition-colors shrink-0"
          >
            View Cart
          </Link>
        </div>
      )}
    </div>
  );
}
