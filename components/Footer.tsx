'use client';

import React from 'react';
import Link from 'next/link';
import { MapPin, MessageCircle, Facebook, Instagram, Youtube } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#FFFFFF] border-t border-[#D1FAE5] pt-12 pb-8 px-4 sm:px-6 lg:px-8 mt-16">
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/logo.jpg"
                alt="Earthleaf ORGANICS PRIVATE LIMITED Logo"
                className="w-10 h-10 object-contain rounded-xl shadow-xs border border-[#D1FAE5]"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <div>
                <h3 className="font-extrabold text-base text-[#064E3B]">
                  Earthleaf ORGANICS PRIVATE LIMITED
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
                title="Follow Earthleaf Organics on Facebook"
                aria-label="Follow Earthleaf Organics on Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://www.instagram.com/beeshubfarmland"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-xl bg-pink-50 text-pink-600 border border-pink-200 flex items-center justify-center hover:bg-pink-600 hover:text-white transition-all shadow-xs"
                title="Follow Earthleaf Organics on Instagram"
                aria-label="Follow Earthleaf Organics on Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://www.youtube.com/@BeesHubFarmlandPvtLtd"
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-xl bg-red-50 text-red-600 border border-red-200 flex items-center justify-center hover:bg-red-600 hover:text-white transition-all shadow-xs"
                title="Follow Earthleaf Organics on YouTube"
                aria-label="Follow Earthleaf Organics on YouTube"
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
              <strong className="text-[#064E3B] block font-semibold">Earthleaf ORGANICS PRIVATE LIMITED</strong>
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
            <strong className="text-[#064E3B]">Earthleaf ORGANICS PRIVATE LIMITED</strong> © {new Date().getFullYear()}. All Rights Reserved.
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <span className="font-semibold text-[#064E3B]">GSTIN: 33AAOCB0453D1Z3</span>
            <span>•</span>
            <a
              href={`https://wa.me/917695946750?text=${encodeURIComponent('Hello! I came from the Earthleaf Organics website (earthleaforganics.com) and would like to inquire about website development & IT services.')}`}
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
  );
}
