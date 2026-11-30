'use client';

import React, { useState, useEffect } from 'react';
import {
  Trash2,
  CheckCircle2,
  UserPlus,
  X,
  Edit3,
  FileText,
  Sparkles,
  Lock,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  AlertCircle,
} from 'lucide-react';
import PartyModal from '../shared/PartyModal';
import { DEFAULT_COMPANY_STATE, INDIAN_GST_STATES, matchStateAndCode } from '@/lib/gstStateCodes';

interface SaleInvoiceFormProps {
  docType: 'SALE_INVOICE' | 'QUOTATION' | 'PROFORMA' | 'SALE_ORDER' | 'SALE_RETURN';
  products: any[];
  initialData?: any;
  onClose: () => void;
  onSuccess: () => void;
}

export default function SaleInvoiceForm({
  docType,
  products,
  initialData,
  onClose,
  onSuccess,
}: SaleInvoiceFormProps) {
  const isEditMode = Boolean(initialData);
  const currentRevision = Number(initialData?.revisionNumber || 0);
  const nextRevision = currentRevision + 1;

  const [parties, setParties] = useState<any[]>([]);
  const [selectedPartyId, setSelectedPartyId] = useState(
    initialData?.partyId?._id || initialData?.partyId || ''
  );
  const [customerName, setCustomerName] = useState(
    initialData?.customerName || 'Walk-in Customer'
  );
  const [customerPhone, setCustomerPhone] = useState(
    initialData?.customerPhone || '9876543210'
  );
  const [customerEmail, setCustomerEmail] = useState(
    initialData?.customerEmail || ''
  );
  const [billingAddress, setBillingAddress] = useState(
    initialData?.billingAddress || initialData?.shippingAddress || ''
  );
  const [customerGstin, setCustomerGstin] = useState(
    initialData?.gstin || initialData?.customerGstin || initialData?.partyId?.gstin || ''
  );
  const [customerState, setCustomerState] = useState(
    initialData?.state || initialData?.customerState || initialData?.partyId?.state || DEFAULT_COMPANY_STATE
  );

  const handleGstinChange = (val: string) => {
    const upper = val.toUpperCase().trim();
    setCustomerGstin(upper);
    if (upper.length >= 2) {
      const resolved = matchStateAndCode('', upper);
      if (resolved) {
        setCustomerState(resolved.formatted);
      }
    }
  };
  const [showAdditionalDetails, setShowAdditionalDetails] = useState(
    Boolean(initialData?.customerEmail || initialData?.billingAddress || initialData?.gstin)
  );

  const [items, setItems] = useState<any[]>(() => {
    if (initialData?.items && Array.isArray(initialData.items) && initialData.items.length > 0) {
      return initialData.items.map((i: any) => {
        const qty = Number(i.quantity || i.qty || 1);
        const price = Number(i.price || 0);
        const gst = Number(i.gst || 0);
        const lineSubtotal = Number(i.lineSubtotal !== undefined ? i.lineSubtotal : price * qty);
        const lineGst = Number(i.lineGst !== undefined ? i.lineGst : (lineSubtotal * gst) / 100);
        const lineTotal = Number(i.lineTotal !== undefined ? i.lineTotal : lineSubtotal + lineGst);
        return {
          productId: i.productId?._id || i.productId || '',
          name: i.name || i.productName || 'Item',
          variantName: i.variantName || '',
          hsnCode: i.hsnCode || '',
          price,
          quantity: qty,
          gst,
          lineSubtotal,
          lineGst,
          lineTotal,
        };
      });
    }
    return [];
  });
  const [paidAmount, setPaidAmount] = useState(
    initialData ? String(initialData.paidAmount ?? 0) : '0'
  );
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'UPI' | 'BANK_TRANSFER' | 'CHEQUE' | 'CREDIT'>(
    initialData?.paymentMethod || 'CASH'
  );
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [revisionReason, setRevisionReason] = useState(initialData?.revisionReason || '');

  const [isPartyModalOpen, setIsPartyModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [nextDocNumber, setNextDocNumber] = useState('');
  const [customDocNumber, setCustomDocNumber] = useState('');
  const [isEditingDocNumber, setIsEditingDocNumber] = useState(false);
  const [loadingDocNumber, setLoadingDocNumber] = useState(false);

  useEffect(() => {
    fetch('/api/billing/parties?type=CUSTOMER')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.data)) {
          setParties(data.data);
          if (isEditMode) {
            const cleanPhone = customerPhone ? String(customerPhone).replace(/\D/g, '') : '';
            const p = data.data.find((x: any) =>
              (selectedPartyId && (String(x._id) === String(selectedPartyId) || String(x._id) === String(selectedPartyId?._id))) ||
              (cleanPhone && String(x.phone).replace(/\D/g, '') === cleanPhone)
            );
            if (p) {
              if (!billingAddress && p.address) setBillingAddress(p.address);
              if (!customerGstin && p.gstin) setCustomerGstin(p.gstin);
              if (p.state) setCustomerState(matchStateAndCode(p.state, p.gstin).formatted);
              setShowAdditionalDetails(true);
            }
          }
        }
      })
      .catch(() => {});

    if (!isEditMode && docType === 'SALE_INVOICE') {
      setLoadingDocNumber(true);
      fetch('/api/billing/sales?action=next_number')
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.nextDocNumber) {
            setNextDocNumber(data.nextDocNumber);
          }
        })
        .catch(() => {})
        .finally(() => setLoadingDocNumber(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docType, isEditMode]);

  const handleSelectParty = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const pId = e.target.value;
    setSelectedPartyId(pId);
    if (pId) {
      const p = parties.find((x) => x._id === pId);
      if (p) {
        setCustomerName(p.name);
        setCustomerPhone(p.phone);
        setCustomerEmail(p.email || '');
        setBillingAddress(p.address || '');
        setCustomerGstin(p.gstin || '');
        const resolved = matchStateAndCode(p.state, p.gstin);
        setCustomerState(resolved.formatted);
        setShowAdditionalDetails(true);
      }
    }
  };

  const handleAddItem = (productId: string) => {
    const p = products.find((x) => x._id === productId);
    if (!p) return;

    const variant = p.variants && p.variants.length > 0 ? p.variants[0] : null;
    const price = variant ? Number(variant.price) : Number(p.price);
    const gst = Number(p.gst || 0);
    const qty = 1;

    const lineSubtotal = price * qty;
    const lineGst = (lineSubtotal * gst) / 100;
    const lineTotal = lineSubtotal + lineGst;

    setItems([
      ...items,
      {
        productId: p._id,
        name: p.name,
        variantName: variant ? variant.name : '',
        hsnCode: p.hsnCode || '',
        price,
        quantity: qty,
        gst,
        lineSubtotal,
        lineGst,
        lineTotal,
      },
    ]);
  };

  const handleUpdateItem = (index: number, field: string, val: any) => {
    const updated = [...items];
    const item = { ...updated[index], [field]: val };

    const qty = Number(item.quantity || 1);
    const price = Number(item.price || 0);
    const gst = Number(item.gst || 0);

    item.lineSubtotal = price * qty;
    item.lineGst = (item.lineSubtotal * gst) / 100;
    item.lineTotal = item.lineSubtotal + item.lineGst;

    updated[index] = item;
    setItems(updated);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const subtotal = items.reduce((s, i) => s + (i.lineSubtotal || 0), 0);
  const totalGst = items.reduce((s, i) => s + (i.lineGst || 0), 0);
  const grandTotal = items.reduce((s, i) => s + (i.lineTotal || 0), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || items.length === 0) {
      setError('Customer name and at least 1 item are required.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');

      const stateResolved = matchStateAndCode(customerState, customerGstin);

      if (isEditMode) {
        const res = await fetch('/api/billing/sales', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'edit_document',
            docId: initialData._id,
            partyId: selectedPartyId,
            customerName,
            customerPhone,
            customerEmail,
            billingAddress,
            shippingAddress: billingAddress,
            gstin: customerGstin,
            state: stateResolved.formatted,
            stateCode: stateResolved.code,
            items,
            paidAmount: Number(paidAmount || 0),
            paymentMethod,
            notes,
            revisionReason: revisionReason.trim() || undefined,
          }),
        });

        const data = await res.json();
        if (data.success) {
          onSuccess();
          onClose();
        } else {
          setError(data.message || 'Failed to save revision.');
        }
      } else {
        const res = await fetch('/api/billing/sales', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            docType,
            partyId: selectedPartyId,
            customerName,
            customerPhone,
            customerEmail,
            billingAddress,
            shippingAddress: billingAddress,
            gstin: customerGstin,
            state: stateResolved.formatted,
            stateCode: stateResolved.code,
            items,
            paidAmount: Number(paidAmount || 0),
            paymentMethod,
            notes,
            customDocNumber: isEditingDocNumber && customDocNumber.trim() ? customDocNumber.trim() : undefined,
          }),
        });

        const data = await res.json();
        if (data.success) {
          onSuccess();
          onClose();
        } else {
          setError(data.message || 'Failed to save sales document.');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Server error saving sales document.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-xs overflow-hidden">
      <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[94vh] flex flex-col border border-[#E8EDF2] shadow-2xl overflow-hidden relative">
        {/* 1. Sticky Modal Header */}
        <div className="px-6 py-4 border-b border-[#E8EDF2] flex items-center justify-between shrink-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#ED3500]/10 text-[#ED3500] flex items-center justify-center font-bold">
              {isEditMode ? <Edit3 className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-extrabold text-lg text-[#163B5C]">
                  {isEditMode ? `Edit ${docType.replace('_', ' ')}` : `Create New ${docType.replace('_', ' ')}`}
                </h3>
                {isEditMode && initialData?.docNumber && (
                  <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded-lg bg-slate-100 text-[#163B5C] border border-slate-200">
                    #{initialData.docNumber}
                  </span>
                )}
                {isEditMode ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-100 text-purple-800 border border-purple-300 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-purple-600" />
                    Rev {nextRevision} (Draft)
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
                    New Entry
                  </span>
                )}
              </div>
              <p className="text-xs text-[#64748B] mt-0.5">
                {isEditMode
                  ? `Editing Document #${initialData.docNumber}. Saving will increment revision count to Rev ${nextRevision} with audit trail.`
                  : 'Specify customer party, products, tax, and payment status.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2. Scrollable Form Body */}
        <form
          id="sale-invoice-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5"
        >
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {isEditMode ? (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-50/70 via-indigo-50/30 to-white border border-purple-200/80 space-y-3 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <span className="font-extrabold text-xs text-[#163B5C]">Document Number:</span>
                  <span className="font-mono font-black text-xs text-purple-900 bg-white px-2.5 py-0.5 rounded-md border border-purple-200 shadow-2xs">
                    {initialData.docNumber}
                  </span>
                  <span className="text-[10px] text-slate-500 hidden sm:inline">
                    (Permanent document ID)
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-500 font-semibold">
                    Current: <strong className="text-slate-700 font-mono">Rev {currentRevision}</strong>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-purple-500" />
                  <span className="font-black text-purple-800 bg-purple-100/90 px-2 py-0.5 rounded-md border border-purple-300 font-mono">
                    New: Rev {nextRevision}
                  </span>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-black text-purple-950 uppercase tracking-wider mb-1 flex items-center justify-between">
                  <span>Revision Reason / Remarks (Audit Trail)</span>
                  <span className="text-[10px] text-purple-600 font-normal">Optional</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Price adjustment, quantity updated per customer call, item replacement"
                  value={revisionReason}
                  onChange={(e) => setRevisionReason(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-purple-200 bg-white text-xs font-semibold text-[#163B5C] outline-hidden focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all placeholder:text-slate-400"
                />
              </div>
            </div>
          ) : (
            docType === 'SALE_INVOICE' && (
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FFF8F5] border border-[#ED3500]/25 text-xs shadow-2xs">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-[#163B5C]">Sale Invoice No:</span>
                  {isEditingDocNumber ? (
                    <input
                      type="text"
                      placeholder="e.g. INV-1001"
                      value={customDocNumber}
                      onChange={(e) => setCustomDocNumber(e.target.value)}
                      className="px-3 py-1 rounded-lg border border-[#ED3500] font-mono font-bold text-xs bg-white text-[#163B5C] outline-hidden"
                    />
                  ) : (
                    <span className="font-mono font-extrabold text-[#ED3500] bg-white px-3 py-1 rounded-lg border border-[#E8EDF2] shadow-2xs">
                      {loadingDocNumber ? 'Calculating...' : (nextDocNumber || 'Auto-generated')}
                    </span>
                  )}
                  {!isEditingDocNumber && (
                    <span className="text-[10px] text-[#64748B] hidden sm:inline">
                      (Auto-sequenced from Admin settings)
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!isEditingDocNumber && !customDocNumber) {
                      setCustomDocNumber(nextDocNumber);
                    }
                    setIsEditingDocNumber(!isEditingDocNumber);
                  }}
                  className="text-[11px] font-bold text-[#ED3500] hover:underline"
                >
                  {isEditingDocNumber ? 'Use Auto Sequence' : 'Custom Bill Number'}
                </button>
              </div>
            )
          )}

          {/* Customer Party Section */}
          <div className="p-4 rounded-2xl bg-[#FFFCFB] border border-[#E8EDF2] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-[#163B5C] uppercase tracking-wider flex items-center gap-1.5">
                Customer Information
              </span>
              <button
                type="button"
                onClick={() => setIsPartyModalOpen(true)}
                className="text-xs font-bold text-[#ED3500] hover:underline flex items-center gap-1"
              >
                <UserPlus className="w-3.5 h-3.5" /> + New Customer Party
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Link Party Account
                </label>
                <select
                  value={selectedPartyId}
                  onChange={handleSelectParty}
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF2] text-xs font-semibold bg-white focus:border-[#ED3500] outline-hidden transition-all"
                >
                  <option value="">-- Direct / Walk-in Customer --</option>
                  {parties.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} ({p.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Customer Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF2] text-xs font-semibold bg-white focus:border-[#ED3500] outline-hidden transition-all"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Mobile Phone *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Mobile Phone"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF2] text-xs font-semibold bg-white focus:border-[#ED3500] outline-hidden transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Billing / Shipping Address
                </label>
                <input
                  type="text"
                  placeholder="Street, City, State, Pincode"
                  value={billingAddress}
                  onChange={(e) => setBillingAddress(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF2] text-xs font-semibold bg-white focus:border-[#ED3500] outline-hidden transition-all"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  State & State Code *
                </label>
                <select
                  value={customerState}
                  onChange={(e) => setCustomerState(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF2] text-xs font-semibold bg-white focus:border-[#ED3500] outline-hidden transition-all"
                >
                  {INDIAN_GST_STATES.map((s) => (
                    <option key={s.code} value={s.formatted}>
                      {s.formatted}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowAdditionalDetails(!showAdditionalDetails)}
                className="text-[11px] font-bold text-slate-500 hover:text-[#163B5C] flex items-center gap-1 transition-colors"
              >
                {showAdditionalDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                {showAdditionalDetails ? 'Hide additional GSTIN & Email' : '+ Add GSTIN & Email'}
              </button>

              {showAdditionalDetails && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 mt-2 border-t border-[#E8EDF2]">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                      Customer GSTIN (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 37AAAAA0000A1Z5"
                      value={customerGstin}
                      onChange={(e) => handleGstinChange(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-[#E8EDF2] text-xs font-semibold bg-white focus:border-[#ED3500] outline-hidden transition-all uppercase font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      placeholder="customer@email.com"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-[#E8EDF2] text-xs font-semibold bg-white focus:border-[#ED3500] outline-hidden transition-all"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Line Items Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-black text-[#163B5C] uppercase tracking-wider">
                  Line Items & Products
                </h4>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                  {items.length} {items.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      handleAddItem(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  className="h-9 px-3 rounded-xl border border-[#ED3500]/50 text-xs font-bold text-[#ED3500] bg-[#FFF8F5] hover:bg-[#FFF0EB] outline-hidden transition-all cursor-pointer"
                >
                  <option value="">+ Add Product Item to Bill...</option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} — ₹{p.price} ({p.quantity ?? 0} in stock)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {items.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-[#E8EDF2] rounded-2xl text-xs text-[#64748B] bg-slate-50/50">
                No items added yet. Select a product from the dropdown above to add items to this {docType.replace('_', ' ')}.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-[#E8EDF2] shadow-2xs">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-[#E8EDF2] text-[#64748B] font-extrabold uppercase text-[10.5px]">
                      <th className="p-3">Product Item</th>
                      <th className="p-3 w-32">HSN / SAC</th>
                      <th className="p-3 w-28">Price (₹)</th>
                      <th className="p-3 w-24">Qty</th>
                      <th className="p-3 w-24">GST %</th>
                      <th className="p-3 text-right w-32">Total (₹)</th>
                      <th className="p-3 w-10 text-center"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8EDF2] bg-white">
                    {items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-3">
                          <span className="font-bold text-[#163B5C] block text-xs">{item.name}</span>
                          {item.variantName && (
                            <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded text-[9.5px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                              {item.variantName}
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          <input
                            type="text"
                            placeholder="e.g. 121190"
                            value={item.hsnCode || ''}
                            onChange={(e) => handleUpdateItem(idx, 'hsnCode', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-[#E2E8F0] text-xs font-semibold font-mono bg-white focus:border-[#ED3500] outline-hidden"
                          />
                        </td>
                        <td className="p-3">
                          <input
                            type="number"
                            step="any"
                            value={item.price}
                            onChange={(e) => handleUpdateItem(idx, 'price', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-[#E2E8F0] text-xs font-semibold bg-white focus:border-[#ED3500] outline-hidden"
                          />
                        </td>
                        <td className="p-3">
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleUpdateItem(idx, 'quantity', e.target.value)}
                            className="w-full h-8 px-2.5 rounded-lg border border-[#E2E8F0] text-xs font-semibold bg-white focus:border-[#ED3500] outline-hidden"
                          />
                        </td>
                        <td className="p-3">
                          <select
                            value={item.gst}
                            onChange={(e) => handleUpdateItem(idx, 'gst', e.target.value)}
                            className="w-full h-8 px-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold bg-white focus:border-[#ED3500] outline-hidden"
                          >
                            <option value="0">0%</option>
                            <option value="5">5%</option>
                            <option value="12">12%</option>
                            <option value="18">18%</option>
                            <option value="28">28%</option>
                          </select>
                        </td>
                        <td className="p-3 text-right font-black text-[#163B5C] font-mono">
                          ₹{item.lineTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="p-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(idx)}
                            className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Totals & Payment Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#FFFCFB] border border-[#E8EDF2] shadow-2xs">
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase block">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e: any) => setPaymentMethod(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF2] text-xs font-semibold bg-white focus:border-[#ED3500] outline-hidden"
                >
                  <option value="CASH">Cash Payment</option>
                  <option value="UPI">Online UPI (GPay / PhonePe / Paytm)</option>
                  <option value="BANK_TRANSFER">Bank Transfer / NEFT / RTGS</option>
                  <option value="CHEQUE">Cheque Payment</option>
                  <option value="CREDIT">On Credit (Due Later)</option>
                </select>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Paid Amount (₹)</label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPaidAmount(grandTotal.toFixed(2))}
                      className="text-[10px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200 transition-colors"
                    >
                      Paid in Full
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaidAmount('0')}
                      className="text-[10px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 px-2 py-0.5 rounded border border-slate-200 transition-colors"
                    >
                      Zero / Unpaid
                    </button>
                  </div>
                </div>
                <input
                  type="number"
                  step="any"
                  placeholder="0"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#E8EDF2] text-xs font-semibold bg-white focus:border-[#ED3500] outline-hidden"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                  Invoice Notes / Remarks (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Thanks for your business, delivery instructions..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl border border-[#E8EDF2] text-xs font-semibold bg-white focus:border-[#ED3500] outline-hidden"
                />
              </div>
            </div>

            <div className="space-y-2.5 text-xs text-right self-center bg-white p-3.5 rounded-xl border border-[#E8EDF2]">
              <div className="flex justify-between items-center text-slate-600">
                <span>Subtotal (Taxable):</span>
                <span className="font-mono font-bold text-slate-800">
                  ₹{subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-600">
                <span>GST Tax:</span>
                <span className="font-mono font-bold text-slate-800">
                  ₹{totalGst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between items-center text-base font-black text-[#ED3500] pt-2 border-t border-[#E8EDF2]">
                <span>Grand Total:</span>
                <span className="font-mono text-lg">
                  ₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between items-center font-bold text-xs pt-1 border-t border-dotted border-slate-200">
                <span className="text-slate-600">Amount Paid:</span>
                <span className="font-mono text-emerald-600 font-bold">
                  ₹{Number(paidAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between items-center font-black text-sm">
                <span className={grandTotal - Number(paidAmount || 0) > 0.01 ? 'text-rose-600' : 'text-emerald-700'}>
                  Balance Due:
                </span>
                <span
                  className={`font-mono ${
                    grandTotal - Number(paidAmount || 0) > 0.01 ? 'text-rose-600' : 'text-emerald-700'
                  }`}
                >
                  ₹{Math.max(0, grandTotal - Number(paidAmount || 0)).toLocaleString('en-IN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>
          </div>
        </form>

        {/* 3. Sticky Modal Footer */}
        <div className="px-6 py-4 border-t border-[#E8EDF2] flex items-center justify-between shrink-0 bg-[#FFFCFB] z-10">
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-semibold">Total:</span>
              <span className="font-mono font-black text-slate-800 text-sm">
                ₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-slate-300">|</span>
              <span className="text-slate-500 font-semibold">Due:</span>
              <span
                className={`font-mono font-bold text-xs ${
                  grandTotal - Number(paidAmount || 0) > 0.01 ? 'text-rose-600' : 'text-emerald-700'
                }`}
              >
                ₹{Math.max(0, grandTotal - Number(paidAmount || 0)).toLocaleString('en-IN', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#E8EDF2] hover:bg-slate-50 font-bold text-xs text-[#64748B] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="sale-invoice-form"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-[#ED3500] hover:bg-[#D02E00] text-white font-extrabold text-xs uppercase tracking-wider shadow-md shadow-[#ED3500]/20 hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              {isSubmitting
                ? 'Saving...'
                : isEditMode
                ? `Save & Apply Revision (Rev ${nextRevision})`
                : `Save & Issue ${docType.replace('_', ' ')}`}
            </button>
          </div>
        </div>
      </div>

      {isPartyModalOpen && (
        <PartyModal
          defaultType="CUSTOMER"
          onClose={() => setIsPartyModalOpen(false)}
          onSuccess={(p) => {
            setParties([...parties, p]);
            setSelectedPartyId(p._id);
            setCustomerName(p.name);
            setCustomerPhone(p.phone);
            setCustomerEmail(p.email || '');
            setBillingAddress(p.address || '');
            setCustomerGstin(p.gstin || '');
            if (p.state) setCustomerState(matchStateAndCode(p.state, p.gstin).formatted);
          }}
        />
      )}
    </div>
  );
}
