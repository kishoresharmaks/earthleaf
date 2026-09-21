'use client';

import React, { useState } from 'react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { WhatsAppEnquiryModal } from './WhatsAppEnquiryModal';

interface WhatsAppFloatingButtonProps {
  productsList?: { _id?: string; name: string }[];
}

export function WhatsAppFloatingButton({ productsList = [] }: WhatsAppFloatingButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      {/* Floating Action Button */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2 group pointer-events-none">
        <span className="hidden sm:inline-block px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md text-[#064E3B] font-extrabold text-xs border border-[#A7F3D0] shadow-md group-hover:scale-105 transition-all pointer-events-auto">
          Chat with Us 💬
        </span>
        <button
          onClick={() => setIsModalOpen(true)}
          type="button"
          aria-label="Open WhatsApp Enquiry Form"
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#128C7E] text-white flex items-center justify-center shadow-2xl shadow-[#25D366]/40 hover:scale-110 active:scale-95 transition-all cursor-pointer border-2 border-white pointer-events-auto shrink-0"
        >
          <WhatsAppIcon className="w-6 h-6 sm:w-7 sm:h-7" />
        </button>
      </div>

      {/* WhatsApp Enquiry Modal */}
      <WhatsAppEnquiryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        productsList={productsList}
      />
    </>
  );
}

export default WhatsAppFloatingButton;
