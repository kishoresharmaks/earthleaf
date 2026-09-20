'use client';

import React, { useState, useEffect } from 'react';
import { X, User, Phone, Mail, Package, MessageSquare, Send, CheckCircle } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';

interface WhatsAppEnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultProduct?: string;
  productsList?: { _id?: string; name: string }[];
}

export function WhatsAppEnquiryModal({
  isOpen,
  onClose,
  defaultProduct = '',
  productsList = [],
}: WhatsAppEnquiryModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(defaultProduct);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Default product options fallback
  const defaultOptions = [
    'Moringa Leaf Powder (Ultra-Fine 80-Mesh)',
    'Moringa Daily Capsules (500mg Pure Leaf Extract)',
    'Moringa Herbal Infusions Tea',
    'Moringa Seed Elixir Oil (Cold-Pressed)',
    'Moringa Blossom Honey (Raw Organic)',
    'Private Label / OEM Bulk Moringa Request',
    'General Inquiry',
  ];

  const availableProducts =
    productsList.length > 0
      ? Array.from(new Set([...productsList.map((p) => p.name), ...defaultOptions]))
      : defaultOptions;

  useEffect(() => {
    if (defaultProduct) {
      setSelectedProduct(defaultProduct);
    } else if (!selectedProduct && availableProducts.length > 0) {
      setSelectedProduct(availableProducts[0]);
    }
  }, [defaultProduct, availableProducts]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 8) {
      setError('Please enter a valid phone / WhatsApp number.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    const targetPhone = '916303801082';

    const formattedMessage = `🌿 *NEW PRODUCT ENQUIRY - EARTH LEAF ORGANICS* 🌿

👤 *Full Name:* ${name.trim()}
📞 *Phone Number:* ${phone.trim()}
📧 *Email Address:* ${email.trim()}
📦 *Product Interested:* ${selectedProduct || 'General Inquiry'}
💬 *Message:* ${message.trim() ? message.trim() : 'I would like to inquire about pricing, availability, and ordering details.'}

— *Sent via Earth Leaf Organics Website*`;

    const whatsappUrl = `https://api.whatsapp.com/send?phone=${targetPhone}&text=${encodeURIComponent(
      formattedMessage
    )}`;

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#D1FAE5] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#064E3B] via-[#047857] to-[#059669] text-white p-6 relative">
          <button
            onClick={onClose}
            type="button"
            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-[#25D366] text-white flex items-center justify-center shadow-md">
              <WhatsAppIcon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-xl leading-tight">WhatsApp Product Enquiry</h3>
              <p className="text-xs text-emerald-100 font-medium">
                Connect directly with Earth Leaf Organics
              </p>
            </div>
          </div>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Name Field */}
          <div>
            <label className="block text-xs font-bold text-[#064E3B] uppercase tracking-wider mb-1.5">
              Full Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#059669] absolute left-3.5 top-3.5" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#A7F3D0] focus:ring-2 focus:ring-[#059669] focus:border-[#059669] bg-[#F4FBF7] text-[#064E3B] font-medium outline-none transition-all"
              />
            </div>
          </div>

          {/* Grid: Phone & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Phone Number Field */}
            <div>
              <label className="block text-xs font-bold text-[#064E3B] uppercase tracking-wider mb-1.5">
                WhatsApp Phone <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#059669] absolute left-3.5 top-3.5" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#A7F3D0] focus:ring-2 focus:ring-[#059669] focus:border-[#059669] bg-[#F4FBF7] text-[#064E3B] font-medium outline-none transition-all"
                />
              </div>
            </div>

            {/* Email Field */}
            <div>
              <label className="block text-xs font-bold text-[#064E3B] uppercase tracking-wider mb-1.5">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#059669] absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#A7F3D0] focus:ring-2 focus:ring-[#059669] focus:border-[#059669] bg-[#F4FBF7] text-[#064E3B] font-medium outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Product Dropdown */}
          <div>
            <label className="block text-xs font-bold text-[#064E3B] uppercase tracking-wider mb-1.5">
              Select Product <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Package className="w-4 h-4 text-[#059669] absolute left-3.5 top-3.5" />
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#A7F3D0] focus:ring-2 focus:ring-[#059669] focus:border-[#059669] bg-[#F4FBF7] text-[#064E3B] font-semibold outline-none transition-all appearance-none cursor-pointer"
              >
                {availableProducts.map((prod, idx) => (
                  <option key={idx} value={prod}>
                    {prod}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Message Field */}
          <div>
            <label className="block text-xs font-bold text-[#064E3B] uppercase tracking-wider mb-1.5">
              Enquiry Message / Requirements
            </label>
            <div className="relative">
              <MessageSquare className="w-4 h-4 text-[#059669] absolute left-3.5 top-3.5" />
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us your quantity requirements, questions, or custom order requests..."
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#A7F3D0] focus:ring-2 focus:ring-[#059669] focus:border-[#059669] bg-[#F4FBF7] text-[#064E3B] font-medium outline-none transition-all resize-none"
              />
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-2xl bg-[#25D366] hover:bg-[#128C7E] text-white font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-[#25D366]/25 transition-all flex items-center justify-center gap-2.5 group cursor-pointer"
            >
              <WhatsAppIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span>Send Enquiry via WhatsApp</span>
            </button>
            <p className="text-[11px] text-center text-[#047857] mt-2 font-medium">
              Clicking will open WhatsApp with your enquiry details.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default WhatsAppEnquiryModal;
