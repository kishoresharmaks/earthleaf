'use client';

import React from 'react';
import Link from 'next/link';
import Footer from '@/components/Footer';
import {
  Leaf,
  ShoppingBag,
  ShieldCheck,
  CheckCircle2,
  Award,
  ArrowRight,
  Sun,
  Zap,
  HeartPulse,
  Activity,
  Sparkles,
  Search,
  Check,
  Clock,
  ArrowLeft,
  BookOpen,
} from 'lucide-react';

export default function MoringaPowderBenefitsPage() {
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
            <Link href="/" className="hover:text-[#059669] transition-colors">
              Home
            </Link>
            <Link href="/moringa-powder-benefits" className="text-[#059669] border-b-2 border-[#059669] pb-0.5">
              Moringa Benefits
            </Link>
            <a href="/#botanical-formats" className="hover:text-[#059669] transition-colors">
              Formats
            </a>
            <a href="/#quality-standards" className="hover:text-[#059669] transition-colors">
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

      {/* Hero / Header Section */}
      <section className="bg-gradient-to-b from-[#ECFDF5] to-[#F4FBF7] border-b border-[#D1FAE5] py-10 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#059669] hover:text-[#047857] mb-6 uppercase tracking-wider"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#059669]/10 text-[#059669] font-bold text-xs uppercase tracking-wider mb-4">
            <BookOpen className="w-3.5 h-3.5" /> Comprehensive Health Guide
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#064E3B] tracking-tight leading-tight mb-4">
            Moringa Powder Benefits: Uses, Nutrition & Health Advantages
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#047857]">
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" /> Feb 6, 2026
            </span>
            <span>•</span>
            <span>Nutrition & Health</span>
            <span>•</span>
            <span className="text-[#059669] font-bold">Earth Leaf Organics Guide</span>
          </div>
        </div>
      </section>

      {/* Main Blog Article Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16 flex-grow">
        {/* Article Image Banner */}
        <div className="mb-10 rounded-2xl overflow-hidden shadow-lg border border-[#D1FAE5]">
          <img
            src="/images/blog-moringa.jpg"
            alt="Moringa Powder Benefits"
            className="w-full h-auto object-cover max-h-[480px]"
          />
        </div>

        {/* Intro */}
        <div className="prose prose-emerald max-w-none text-[#064E3B]">
          <p className="text-base sm:text-lg leading-relaxed text-[#047857]">
            In recent years, moringa powder has gained attention as a powerful natural supplement known for its impressive nutritional profile and wide-ranging health benefits. Derived from the dried leaves of the <em>Moringa oleifera</em> tree, often called the “drumstick tree” or “miracle tree,” moringa has been used in traditional medicine for centuries.
          </p>

          <p className="text-base sm:text-lg leading-relaxed text-[#047857] mt-4">
            Today, modern research and growing health awareness have brought moringa powder benefits into the spotlight. From supporting immunity and digestion to improving energy levels and overall wellness, moringa powder is increasingly becoming a part of everyday health routines.
          </p>

          <p className="text-base sm:text-lg leading-relaxed text-[#047857] mt-4">
            This guide explores everything you need to know about moringa powder, its uses, nutritional value, health advantages, and when to consult a doctor.
          </p>

          {/* Section 1 */}
          <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] mt-10 mb-4 flex items-center gap-2 border-b border-[#D1FAE5] pb-2">
            <Leaf className="w-6 h-6 text-[#059669]" /> What Is Moringa Powder?
          </h2>
          <p className="text-base leading-relaxed text-[#047857]">
            Moringa powder is made by drying and finely grinding the leaves of the moringa tree. These leaves are packed with essential vitamins, minerals, antioxidants, and plant-based compounds that support overall health.
          </p>
          <p className="text-base leading-relaxed text-[#047857] mt-3">
            Unlike many synthetic supplements, moringa powder is 100% natural, free from chemicals, and suitable for daily consumption when taken in recommended amounts.
          </p>

          {/* Section 2 */}
          <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] mt-10 mb-4 flex items-center gap-2 border-b border-[#D1FAE5] pb-2">
            <Sparkles className="w-6 h-6 text-[#059669]" /> Nutritional Value of Moringa Powder
          </h2>
          <p className="text-base leading-relaxed text-[#047857]">
            One of the biggest reasons behind the popularity of moringa powder benefits is its exceptional nutritional density. Moringa leaves contain:
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 mb-6 list-none p-0">
            {[
              'High-quality plant protein',
              'Vitamin A for eye and skin health',
              'Vitamin C to boost immunity',
              'Calcium for bone strength',
              'Iron to support healthy blood levels',
              'Potassium for heart and muscle function',
              'Powerful antioxidants like quercetin and chlorogenic acid',
            ].map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 bg-[#ECFDF5] p-3 rounded-xl border border-[#A7F3D0] text-xs sm:text-sm font-semibold text-[#064E3B]"
              >
                <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="text-base leading-relaxed text-[#047857]">
            This rich nutritional composition makes moringa powder a valuable addition to a balanced diet.
          </p>

          {/* Section 3 */}
          <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] mt-10 mb-6 border-b border-[#D1FAE5] pb-2">
            Top Moringa Powder Benefits for Health
          </h2>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-[#D1FAE5] shadow-xs">
              <h3 className="text-xl font-bold text-[#064E3B] mb-2 flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#059669]" /> 1. Boosts Immunity Naturally
              </h3>
              <p className="text-sm sm:text-base text-[#047857]">
                Moringa powder is rich in antioxidants and vitamin C, which help strengthen the immune system. Regular consumption may help the body fight infections, reduce inflammation, and protect against seasonal illnesses.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#D1FAE5] shadow-xs">
              <h3 className="text-xl font-bold text-[#064E3B] mb-2 flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#059669]" /> 2. Supports Energy Levels and Reduces Fatigue
              </h3>
              <p className="text-sm sm:text-base text-[#047857]">
                Unlike caffeine-based energy boosters, moringa powder provides sustained energy by nourishing the body with essential nutrients. Iron and magnesium help improve oxygen circulation and reduce tiredness, making it beneficial for people experiencing fatigue or weakness.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#D1FAE5] shadow-xs">
              <h3 className="text-xl font-bold text-[#064E3B] mb-2 flex items-center gap-2">
                <Leaf className="w-5 h-5 text-[#059669]" /> 3. Improves Digestive Health
              </h3>
              <p className="text-sm sm:text-base text-[#047857]">
                One of the lesser-known moringa powder benefits is its positive effect on digestion. The natural fiber content supports gut health, improves bowel movement, and may help relieve issues like bloating and constipation.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#D1FAE5] shadow-xs">
              <h3 className="text-xl font-bold text-[#064E3B] mb-2 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#059669]" /> 4. Helps Regulate Blood Sugar Levels
              </h3>
              <p className="text-sm sm:text-base text-[#047857]">
                Moringa powder may help stabilize blood sugar levels by improving insulin sensitivity. This makes it beneficial for individuals with diabetes or those at risk of developing high blood sugar levels, when consumed under medical guidance.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#D1FAE5] shadow-xs">
              <h3 className="text-xl font-bold text-[#064E3B] mb-2 flex items-center gap-2">
                <HeartPulse className="w-5 h-5 text-[#059669]" /> 5. Supports Heart Health
              </h3>
              <p className="text-sm sm:text-base text-[#047857]">
                Moringa contains compounds that may help lower cholesterol levels and reduce oxidative stress, both of which are essential for maintaining heart health. Regular intake may support healthy blood pressure and reduce cardiovascular risk factors.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#D1FAE5] shadow-xs">
              <h3 className="text-xl font-bold text-[#064E3B] mb-2 flex items-center gap-2">
                <Sun className="w-5 h-5 text-[#059669]" /> 6. Promotes Healthy Skin and Hair
              </h3>
              <p className="text-sm sm:text-base text-[#047857]">
                Thanks to its antioxidant and anti-inflammatory properties, moringa powder helps improve skin health by reducing oxidative damage. Vitamin A and E contribute to clearer skin, while essential nutrients strengthen hair roots and promote growth.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#D1FAE5] shadow-xs">
              <h3 className="text-xl font-bold text-[#064E3B] mb-2 flex items-center gap-2">
                <Award className="w-5 h-5 text-[#059669]" /> 7. Aids Weight Management
              </h3>
              <p className="text-sm sm:text-base text-[#047857]">
                Moringa powder can support weight management by improving metabolism, reducing inflammation, and promoting better digestion. Its high nutrient content also helps control unhealthy cravings.
              </p>
            </div>
          </div>

          {/* Section 4 */}
          <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] mt-10 mb-4 border-b border-[#D1FAE5] pb-2">
            Uses of Moringa Powder
          </h2>
          <p className="text-base leading-relaxed text-[#047857]">
            Moringa powder is versatile and easy to include in daily routines. Common uses include:
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 mb-6 list-none p-0">
            {[
              'Mixing with warm water or herbal tea',
              'Adding to smoothies, juices, or shakes',
              'Sprinkling over salads, soups, or cooked vegetables',
              'Consuming with honey or lemon for better taste',
            ].map((use, idx) => (
              <li
                key={idx}
                className="flex items-center gap-2.5 bg-white p-3.5 rounded-xl border border-[#D1FAE5] text-sm font-medium text-[#064E3B]"
              >
                <div className="w-2 h-2 rounded-full bg-[#059669]" />
                <span>{use}</span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-[#047857] italic">
            It is generally recommended to start with small quantities (1/2 to 1 teaspoon daily) and gradually increase intake as advised by a healthcare professional.
          </p>

          {/* Section 5 */}
          <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] mt-10 mb-4 border-b border-[#D1FAE5] pb-2">
            Who Can Benefit from Moringa Powder?
          </h2>
          <p className="text-base leading-relaxed text-[#047857]">
            Moringa powder benefits a wide range of individuals, including:
          </p>
          <ul className="space-y-2 mt-3 mb-6 list-none p-0">
            {[
              'People with low energy or nutritional deficiencies',
              'Individuals looking to improve immunity naturally',
              'Those managing diabetes or cholesterol (with medical supervision)',
              'Elderly individuals requiring nutrient-rich supplements',
              'People seeking plant-based nutritional support',
            ].map((person, idx) => (
              <li key={idx} className="flex items-center gap-2 text-sm sm:text-base text-[#064E3B] font-medium">
                <Check className="w-4 h-4 text-[#059669] shrink-0" />
                <span>{person}</span>
              </li>
            ))}
          </ul>

          {/* Section 6 */}
          <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] mt-10 mb-4 border-b border-[#D1FAE5] pb-2">
            Are There Any Side Effects of Moringa Powder?
          </h2>
          <p className="text-base leading-relaxed text-[#047857]">
            Moringa powder is generally safe when consumed in moderation. However, excessive intake may lead to mild side effects such as:
          </p>
          <ul className="list-disc list-inside text-sm sm:text-base text-[#047857] space-y-1 my-3">
            <li>Digestive discomfort</li>
            <li>Nausea</li>
            <li>Lowered blood pressure or blood sugar levels</li>
          </ul>
          <p className="text-sm sm:text-base text-[#047857]">
            Pregnant or breastfeeding women, as well as individuals on medication for diabetes, blood pressure, or thyroid disorders, should consult a doctor before using moringa powder.
          </p>

          {/* Section 7 */}
          <h2 className="text-2xl sm:text-3xl font-bold text-[#064E3B] mt-10 mb-4 border-b border-[#D1FAE5] pb-2">
            When Should You Consult a Doctor?
          </h2>
          <p className="text-base leading-relaxed text-[#047857]">You should seek medical advice if you:</p>
          <ul className="list-disc list-inside text-sm sm:text-base text-[#047857] space-y-1 my-3">
            <li>Have an existing medical condition</li>
            <li>Are on long-term medication</li>
            <li>Experience allergic reactions or digestive issues after consumption</li>
            <li>Plan to use moringa powder as a supplement for managing a health condition</li>
          </ul>

          {/* Conclusion & CTA Card */}
          <div className="mt-12 bg-gradient-to-br from-[#064E3B] to-[#047857] text-white p-8 rounded-3xl shadow-xl border border-[#A7F3D0]/30 text-center sm:text-left relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-2xl font-extrabold mb-3">Experience Pure Organic Moringa</h3>
              <p className="text-emerald-100 text-sm sm:text-base mb-6 leading-relaxed max-w-2xl">
                Earth Leaf Organics brings you shade-dried, 100% organic, ultra-fine Moringa Leaf Powder sourced directly from certified organic groves. Elevate your daily health routine naturally.
              </p>
              <div className="flex flex-wrap gap-4 items-center justify-center sm:justify-start">
                <Link
                  href="/products"
                  className="px-6 py-3 rounded-full bg-[#059669] hover:bg-[#10B981] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg transition-all inline-flex items-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" /> Shop Organic Moringa
                </Link>
                <Link
                  href="/#moringa-benefits"
                  className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider transition-all border border-white/20"
                >
                  Explore All Benefits
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
