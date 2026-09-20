import type { Metadata } from "next";
import { Outfit, Inter } from "next/font/google";
import PostHogInit from "@/components/PostHogInit";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Earthleaf ORGANICS PRIVATE LIMITED — Pure Honey & Organic Farm Produce",
  description:
    "Buy 100% pure organic honey, natural spices, and farm produce directly from Earthleaf ORGANICS PRIVATE LIMITED, Kanyakumari. Fast nationwide delivery, GST-compliant billing, Instant UPI & COD.",
  keywords: [
    "Earthleaf ORGANICS PRIVATE LIMITED",
    "Earthleaf Organics",
    "Earthleaf",
    "Pure Organic Honey",
    "Farm Fresh Honey Kanyakumari",
    "Organic Spices Tamil Nadu",
    "Natural Honey Online Store",
    "Kanyakumari Farmlands",
  ],
  authors: [{ name: "Earthleaf ORGANICS PRIVATE LIMITED" }],
  creator: "Earthleaf ORGANICS PRIVATE LIMITED",
  publisher: "Earthleaf ORGANICS PRIVATE LIMITED",
  icons: {
    icon: "/logo.jpg",
    apple: "/logo.jpg",
  },
  openGraph: {
    title: "Earthleaf ORGANICS PRIVATE LIMITED — Pure & Fresh Organic Produce",
    description:
      "Handpicked pure honey, organic spices, and farm-fresh harvest delivered directly from Kanyakumari farmlands to your home.",
    url: "https://earthleaforganics.com",
    siteName: "Earthleaf ORGANICS PRIVATE LIMITED",
    images: [
      {
        url: "/logo.jpg",
        width: 800,
        height: 800,
        alt: "Earthleaf ORGANICS PRIVATE LIMITED Official Logo",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Earthleaf ORGANICS PRIVATE LIMITED",
    description: "Pure honey & organic farm produce delivered direct from farmlands.",
    images: ["/logo.jpg"],
  },
  metadataBase: new URL("https://earthleaforganics.com"),
  alternates: {
    canonical: "https://earthleaforganics.com",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable}`}>
      <head>
        <link rel="icon" href="/logo.jpg" type="image/jpeg" />
        <link rel="apple-touch-icon" href="/logo.jpg" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Store",
              "name": "Earthleaf ORGANICS PRIVATE LIMITED",
              "image": "https://earthleaforganics.com/logo.jpg",
              "@id": "https://earthleaforganics.com",
              "url": "https://earthleaforganics.com",
              "telephone": "+919578784431",
              "priceRange": "₹₹",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "2/26-1, Muhilanvilai, Monikettipottal, nagercoil",
                "addressLocality": "Kanyakumari District",
                "addressRegion": "Tamil Nadu",
                "postalCode": "629501",
                "addressCountry": "IN"
              },
              "sameAs": [
                "https://www.facebook.com/Beeshubfarmland/",
                "https://www.instagram.com/beeshubfarmland",
                "https://www.youtube.com/@BeesHubFarmlandPvtLtd"
              ]
            })
          }}
        />
        <script
          type="text/javascript"
          dangerouslySetInnerHTML={{
            __html: `(function(i,m,p,a,c,t){c.ire_o=p;c[p]=c[p]||function(){(c[p].a=c[p].a||[]).push(arguments)};t=a.createElement(m);var z=a.getElementsByTagName(m)[0];t.async=1;t.src=i;z.parentNode.insertBefore(t,z)})('https://utt.impactcdn.com/P-A7805805-7b0f-4744-b530-9e416581216c1.js','script','impactStat',document,window);impactStat('transformLinks');impactStat('trackImpression');`,
          }}
        />
      </head>
      <body className="min-h-screen bg-[#FFFCFB] text-[#163B5C] antialiased flex flex-col justify-between">
        <PostHogInit />
        {children}
      </body>
    </html>
  );
}
