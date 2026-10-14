'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MapPin, MessageCircle, Instagram, ExternalLink, Map } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { WhatsAppEnquiryModal } from './WhatsAppEnquiryModal';

export default function Footer() {
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
  const companyName = process.env.NEXT_PUBLIC_COMPANY_NAME || 'Earth Leaf Organics';
  const companyAddress = process.env.NEXT_PUBLIC_COMPANY_ADDRESS || '';
  const companyGstin = process.env.NEXT_PUBLIC_COMPANY_GSTIN || '';
  const companyPhone = process.env.NEXT_PUBLIC_COMPANY_PHONE || '6303801082';

  return (
    <footer className="bg-[#FFFFFF] border-t border-[#D1FAE5] pt-12 pb-8 px-4 sm:px-6 lg:px-8 mt-16">
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/logo.jpg"
                alt="Earth Leaf Organics Logo"
                className="w-10 h-10 object-contain rounded-xl shadow-xs border border-[#D1FAE5]"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <div>
                <h3 className="font-extrabold text-base text-[#064E3B]">
                  Earth Leaf Organics
                </h3>
                <span className="text-[10px] uppercase tracking-widest text-[#059669] font-bold">
                  Pure & Organic Moringa Goods
                </span>
              </div>
            </div>
            <p className="text-xs text-[#047857] leading-relaxed">
              Directly from authentic farmlands to your doorstep. Committed to freshness, pure quality produce, and GST-compliant fair trade.
            </p>

            <div className="flex items-center gap-3 pt-1 flex-wrap">
              <a
                href="https://www.instagram.com/earth_leaf_organics?stkn=MWw1dXN3aDRxOXl1bg=="
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-emerald-500/10 hover:from-pink-500/20 hover:to-emerald-500/20 text-[#064E3B] hover:text-[#059669] font-bold text-xs border border-pink-500/20 transition-all shadow-xs"
              >
                <Instagram className="w-4 h-4 text-pink-600" />
                <span>@earth_leaf_organics</span>
              </a>

              <a
                href="https://share.google/pDzaNRt1ksGZ7e1uF"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#059669]/10 hover:bg-[#059669]/20 text-[#064E3B] hover:text-[#059669] font-bold text-xs border border-[#059669]/20 transition-all shadow-xs"
              >
                <Map className="w-4 h-4 text-[#059669]" />
                <span>Google Maps Location</span>
                <ExternalLink className="w-3 h-3 text-[#059669]" />
              </a>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-sm text-[#064E3B] uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#059669]" /> Registered Office Address
            </h4>
            <p className="text-xs text-[#047857] leading-relaxed">
              <strong className="text-[#064E3B] block font-semibold">{companyName}</strong>
              {companyAddress && <>{companyAddress}<br /></>}
              {companyGstin && <strong className="text-[#064E3B] font-semibold">GSTIN: {companyGstin}</strong>}
            </p>
            <a
              href="https://share.google/pDzaNRt1ksGZ7e1uF"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669] hover:underline pt-1"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Get Directions on Google Maps</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-sm text-[#064E3B] uppercase tracking-wider flex items-center gap-2">
              <WhatsAppIcon className="w-4 h-4 text-[#25D366]" /> Customer Support & Orders
            </h4>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setIsEnquiryModalOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#064E3B] hover:text-[#059669] font-bold text-xs border border-[#25D366]/30 transition-all cursor-pointer shadow-2xs"
              >
                <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
                <span>WhatsApp Us: +91 {companyPhone}</span>
              </button>
              <p className="text-[11px] text-[#047857]">
                Online UPI Payment Gateway & Cash on Delivery Available Nationwide.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-[#D1FAE5] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#047857]">
          <div>
            <strong className="text-[#064E3B]">{companyName}</strong> © {new Date().getFullYear()}. All Rights Reserved.
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            {companyGstin && (
              <>
                <span className="font-semibold text-[#064E3B]">GSTIN: {companyGstin}</span>
                <span>•</span>
              </>
            )}
            <Link href="/moringa-powder-benefits" className="hover:text-[#059669] font-semibold text-[#064E3B] transition-colors">
              Moringa Benefits Guide
            </Link>
            <span>•</span>
            <a
              href={`https://wa.me/917695946750?text=${encodeURIComponent('Hello! I came from the Earth Leaf Organics website (Earth Leaforganics.com) and would like to inquire about website development & IT services.')}`}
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

      <WhatsAppEnquiryModal
        isOpen={isEnquiryModalOpen}
        onClose={() => setIsEnquiryModalOpen(false)}
      />
    </footer>
  );
}
