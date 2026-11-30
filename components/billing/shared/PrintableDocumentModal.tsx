'use client';

import React, { useState, useEffect } from 'react';
import { X, Printer, Share2 } from 'lucide-react';
import { numberToWords } from '@/lib/companyConfig';
import { useCompanyConfig } from '@/hooks/useCompanyConfig';
import { DEFAULT_COMPANY_STATE, matchStateAndCode } from '@/lib/gstStateCodes';

interface PrintableDocumentModalProps {
  document?: any;
  doc?: any;
  onClose: () => void;
}

export default function PrintableDocumentModal({
  document: documentProp,
  doc: docProp,
  onClose,
}: PrintableDocumentModalProps) {
  const doc = documentProp || docProp;
  const company = useCompanyConfig();

  const [printMode, setPrintMode] = useState<'A4' | 'THERMAL'>('A4');
  const [matchedParty, setMatchedParty] = useState<any | null>(null);

  useEffect(() => {
    const existingAddr =
      doc?.billingAddress ||
      doc?.shippingAddress ||
      doc?.vendorAddress ||
      doc?.address ||
      doc?.partyAddress ||
      doc?.party?.address ||
      doc?.partyId?.address;

    const phone = doc?.customerPhone || doc?.vendorPhone || doc?.partyPhone;
    const pId = doc?.partyId || doc?.vendorId;

    if (!existingAddr && (phone || pId)) {
      fetch('/api/billing/parties')
        .then((res) => res.json())
        .then((data) => {
          if (data.success && Array.isArray(data.data)) {
            const cleanPhone = phone ? String(phone).replace(/\D/g, '') : '';
            const found = data.data.find(
              (p: any) =>
                (pId && (String(p._id) === String(pId) || String(p._id) === String(pId?._id))) ||
                (cleanPhone && String(p.phone).replace(/\D/g, '') === cleanPhone)
            );
            if (found) {
              setMatchedParty(found);
            }
          }
        })
        .catch(() => {});
    }
  }, [doc]);

  const handlePrint = () => {
    window.print();
  };

  const getDocumentTitle = () => {
    if (!doc?.docType && !doc?.orderType && !doc?.paymentType) return 'Tax Invoice';
    const type = (doc.docType || doc.paymentType || doc.orderType || '').toUpperCase();
    if (type.includes('ESTIMATE') || type.includes('QUOTATION')) return 'Estimate';
    if (type.includes('PROFORMA')) return 'Proforma Invoice';
    if (type.includes('PAYMENT_IN') || type.includes('PAYMENT_RECEIVED')) return 'Payment-In';
    if (type.includes('PAYMENT_OUT') || type.includes('PAYMENT_PAID')) return 'Payment-Out';
    if (type.includes('CREDIT_NOTE') || type.includes('SALE_RETURN')) return 'Credit Note';
    if (type.includes('SALE_ORDER') || type === 'ORDER') return 'Sale Order';
    if (type.includes('PURCHASE_ORDER')) return 'Purchase Order';
    if (type.includes('PURCHASE')) return 'Purchase Invoice';
    if (type.includes('POS')) return 'Tax Invoice';
    return 'Tax Invoice';
  };

  const isRevised = Boolean(doc?.isRevised || (doc?.revisionNumber && doc.revisionNumber > 0));
  const revisionNumber = doc?.revisionNumber || 1;
  const baseDocTitle = getDocumentTitle();
  const docTitle = isRevised ? `Revised ${baseDocTitle}` : baseDocTitle;

  const formatCur = (val: number | string | undefined | null) => {
    const num = Number(val || 0);
    return '₹' + num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const grandTotalNum = Number(doc?.grandTotal || doc?.totalAmount || doc?.amount || 0);
  const totalGstNum = Number(doc?.totalGst !== undefined ? doc.totalGst : 0);
  const subtotalNum = Number(doc?.subtotal !== undefined ? doc.subtotal : grandTotalNum - totalGstNum);
  const discountNum = Number(doc?.discountAmount || doc?.discount || 0);

  const paidAmountNum = Number(
    doc?.paidAmount !== undefined
      ? doc.paidAmount
      : doc?.received !== undefined
      ? doc.received
      : doc?.paymentStatus === 'Paid' || doc?.paymentStatus === 'PAID' || doc?.paymentStatus === 'COMPLETED'
      ? grandTotalNum
      : 0
  );

  const balanceNum = Number(
    doc?.balanceAmount !== undefined ? doc.balanceAmount : Math.max(0, grandTotalNum - paidAmountNum)
  );

  const clientName =
    doc?.customerName ||
    doc?.vendorName ||
    doc?.partyName ||
    doc?.party?.name ||
    doc?.partyId?.name ||
    matchedParty?.name ||
    'Walk-in Customer';

  const clientPhone =
    doc?.customerPhone ||
    doc?.vendorPhone ||
    doc?.partyPhone ||
    doc?.party?.phone ||
    doc?.partyId?.phone ||
    matchedParty?.phone ||
    '';

  const clientAddress =
    doc?.billingAddress ||
    doc?.shippingAddress ||
    doc?.vendorAddress ||
    doc?.address ||
    doc?.partyAddress ||
    doc?.party?.address ||
    doc?.partyId?.address ||
    matchedParty?.address ||
    '';

  const clientGstin =
    doc?.gstin ||
    doc?.vendorGstin ||
    doc?.party?.gstin ||
    doc?.partyId?.gstin ||
    matchedParty?.gstin ||
    '';

  const fallbackState = company.state || DEFAULT_COMPANY_STATE;
  const rawClientState =
    doc?.state ||
    doc?.vendorState ||
    doc?.party?.state ||
    doc?.partyId?.state ||
    matchedParty?.state ||
    fallbackState;

  const clientStateObj = matchStateAndCode(rawClientState, clientGstin, fallbackState);
  const clientState = clientStateObj.formatted;
  const clientStateCode = clientStateObj.code;

  const companyStateCode = matchStateAndCode(fallbackState, company.gstin).code;
  const isInterState = Boolean(
    doc?.isInterState || (clientStateCode && companyStateCode && clientStateCode !== companyStateCode)
  );

  // Derive GST rate label if items share a uniform rate
  const itemRates: number[] = Array.isArray(doc?.items)
    ? doc.items
        .map((i: any) =>
          i.gst !== undefined
            ? Number(i.gst)
            : i.gstRate !== undefined
            ? Number(i.gstRate)
            : i.gstPercent !== undefined
            ? Number(i.gstPercent)
            : null
        )
        .filter((r: number | null): r is number => r !== null && !isNaN(r))
    : [];
  const uniqueRates = Array.from(new Set(itemRates));
  const uniformRate = uniqueRates.length === 1 ? uniqueRates[0] : null;
  const igstLabel = uniformRate !== null ? `IGST@${uniformRate}%` : 'IGST';
  const cgstLabel = uniformRate !== null ? `CGST@${uniformRate / 2}%` : 'CGST';
  const sgstLabel = uniformRate !== null ? `SGST@${uniformRate / 2}%` : 'SGST';

  const docDate = new Date(doc?.createdAt || doc?.date || Date.now());
  const docDateStr = docDate.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const docTimeStr = docDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

  const getWhatsappText = () => {
    let msg = `*${company.name || 'Earth Leaf Organics'}*\n`;
    msg += `Document: *${docTitle}*${isRevised ? ` (Rev ${revisionNumber})` : ''}\n`;
    msg += `Doc No: *${doc?.docNumber || doc?.invoiceNumber || doc?.orderId || doc?.referenceNo || '1'}*\n`;
    msg += `Date: ${docDateStr}\n`;
    if (isRevised && doc?.revisedAt) {
      msg += `Revision Date: ${new Date(doc.revisedAt).toLocaleDateString('en-IN')}\n`;
    }
    msg += `Party: ${clientName}\n`;
    msg += `--------------------------------\n`;
    doc?.items?.forEach((i: any, idx: number) => {
      const q = Number(i.quantity || i.qty || 1);
      const p = Number(i.price || i.purchasePrice || i.rate || 0);
      const t = Number(i.lineTotal || i.total || q * p);
      msg += `${idx + 1}. ${i.name || i.productName}${i.variantName ? ` (${i.variantName})` : ''} x ${q} = ${formatCur(t)}\n`;
    });
    msg += `--------------------------------\n`;
    msg += `Subtotal: ${formatCur(subtotalNum)}\n`;
    msg += `GST: ${formatCur(totalGstNum)}\n`;
    msg += `*Grand Total: ${formatCur(grandTotalNum)}*\n`;
    msg += `Balance Due: ${formatCur(balanceNum)}\n`;
    msg += `Payment Status: ${doc?.paymentStatus || (balanceNum <= 0 ? 'PAID' : 'PENDING')}\n`;
    msg += `Thank you for doing business with us! 🌿🌾`;
    return encodeURIComponent(msg);
  };

  return (
    <div id="printable-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xs overflow-hidden print:p-0 print:bg-white print:overflow-visible">
      <style jsx global>{`
        @media print {
          @page {
            margin: 0;
            size: ${printMode === 'THERMAL' ? '80mm auto' : 'A4 portrait'};
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }
          html, body {
            width: ${printMode === 'THERMAL' ? '80mm' : '100%'} !important;
            height: auto !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
            color: black !important;
            overflow: visible !important;
          }
          body * {
            visibility: hidden !important;
          }
          #printable-modal-backdrop,
          #printable-modal-dialog,
          #printable-modal-canvas {
            visibility: visible !important;
            position: static !important;
            display: block !important;
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
            max-height: none !important;
            height: auto !important;
            width: 100% !important;
            max-width: 100% !important;
            overflow: visible !important;
            padding: 0 !important;
            margin: 0 !important;
            inset: auto !important;
          }
          #printable-document-area,
          #printable-document-area * {
            visibility: visible !important;
          }
          #printable-document-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            display: block !important;
            width: ${printMode === 'THERMAL' ? '80mm' : '100%'} !important;
            max-width: ${printMode === 'THERMAL' ? '80mm' : '100%'} !important;
            padding: ${printMode === 'THERMAL' ? '3mm 4mm' : '12mm 15mm'} !important;
            margin: 0 !important;
            box-sizing: border-box !important;
            border: none !important;
            box-shadow: none !important;
            background: white !important;
            color: black !important;
            font-family: ${printMode === 'THERMAL' ? "Courier, 'Courier New', monospace" : 'Arial, Helvetica, sans-serif'} !important;
            font-size: ${printMode === 'THERMAL' ? '11px' : '12px'} !important;
            line-height: ${printMode === 'THERMAL' ? '1.3' : '1.4'} !important;
            z-index: 99999999 !important;
          }
          .print-control-bar,
          .print\\:hidden {
            display: none !important;
            visibility: hidden !important;
          }
          .pdf-print-flex {
            display: flex !important;
            justify-content: space-between !important;
            align-items: flex-start !important;
          }
          .pdf-print-grid {
            display: flex !important;
            justify-content: space-between !important;
          }
          .pdf-header-bg {
            background-color: #8F8DF5 !important;
            color: #ffffff !important;
          }
        }
      `}</style>

      <div id="printable-modal-dialog" className="bg-white rounded-3xl max-w-4xl w-full max-h-[94vh] flex flex-col border border-[#E8EDF2] shadow-2xl relative print:border-none print:shadow-none print:p-0 print:my-0 print:max-w-full print:max-h-none overflow-hidden">
        {/* Sticky Control Bar */}
        <div className="print-control-bar p-4 sm:p-5 border-b border-[#E8EDF2] flex items-center justify-between shrink-0 bg-white print:hidden z-10 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#8F8DF5]/15 text-[#7B78ED] flex items-center justify-center font-bold">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-[#163B5C]">
                {docTitle} — {doc?.docNumber || doc?.invoiceNumber || doc?.orderId || doc?.referenceNo}
              </h3>
              <p className="text-xs text-[#64748B]">
                {printMode === 'THERMAL' ? 'Thermal 80mm POS Receipt Slip' : 'Formal A4 Tax Invoice / PDF Template'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPrintMode(printMode === 'A4' ? 'THERMAL' : 'A4')}
              className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                printMode === 'THERMAL'
                  ? 'bg-[#163B5C] text-white border-[#163B5C]'
                  : 'border-[#E8EDF2] text-[#163B5C] hover:bg-gray-50'
              }`}
            >
              Format: {printMode === 'A4' ? '📄 A4 Format' : '🧾 Thermal 80mm'}
            </button>
            <a
              href={`https://wa.me/91${clientPhone}?text=${getWhatsappText()}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs"
            >
              <Share2 className="w-3.5 h-3.5" /> WhatsApp
            </a>
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 rounded-xl bg-[#7B78ED] hover:bg-[#6865D8] text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-[#7B78ED]/20"
            >
              <Printer className="w-3.5 h-3.5" /> {printMode === 'THERMAL' ? 'Print 80mm Slip' : 'Print PDF'}
            </button>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 text-[#64748B]">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Document Container */}
        <div id="printable-modal-canvas" className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-100/70 print:p-0 print:bg-white print:overflow-visible">
          {doc?.isDeleted && (
            <div className="max-w-3xl mx-auto mb-4 bg-rose-50 border-2 border-rose-300 text-rose-900 p-4 rounded-2xl flex items-start gap-3 print:hidden shadow-xs">
              <span className="text-2xl shrink-0">🗑️</span>
              <div className="text-xs space-y-1">
                <span className="font-extrabold text-sm block text-rose-950">ARCHIVED IN TRASH / VOIDED DOCUMENT</span>
                <p>
                  This document was moved to the Trash Bin
                  {doc.deletedAt ? ` on ${new Date(doc.deletedAt).toLocaleString('en-IN')}` : ''}
                  {doc.deletionReason ? ` (Reason: "${doc.deletionReason}")` : ''}.
                </p>
                <p className="text-rose-700">
                  Stock deductions and party balance liabilities have been reversed. This record is kept for historical audit purposes only.
                </p>
              </div>
            </div>
          )}

          <div
            id="printable-document-area"
            className={
              printMode === 'THERMAL'
                ? 'bg-white p-4 sm:p-5 rounded-2xl border border-gray-300 shadow-xl text-black font-mono max-w-[360px] mx-auto print:border-none print:shadow-none print:p-0 print:max-w-full'
                : 'bg-white p-8 sm:p-10 rounded-xl border border-gray-200 shadow-md text-slate-800 space-y-5 max-w-3xl mx-auto text-xs sm:text-sm font-sans print:border-none print:shadow-none print:p-0 print:max-w-full'
            }
          >
            {printMode === 'THERMAL' ? (
              /* DEDICATED 80MM THERMAL RECEIPT LAYOUT */
              <div className="space-y-3 text-black">
                {doc?.isDeleted && (
                  <div className="border border-red-600 bg-red-50 text-red-700 font-bold text-center text-[10px] py-1 px-2 rounded uppercase tracking-wider">
                    *** VOIDED / IN TRASH ***
                  </div>
                )}

                <div className="text-center pb-3 border-b border-dashed border-gray-400">
                  {company.logoUrl && (
                    <div className="flex justify-center mb-1.5">
                      <img
                        src={company.logoUrl}
                        alt={company.name}
                        className="w-12 h-12 object-contain rounded-full border border-gray-200"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  <h2 className="font-extrabold text-sm uppercase tracking-tight text-black leading-tight">
                    {company.name}
                  </h2>
                  {company.owner && (
                    <p className="text-[10px] font-semibold text-gray-700">{company.owner}</p>
                  )}
                  <p className="text-[9.5px] text-gray-600 leading-tight mt-0.5 max-w-[280px] mx-auto">
                    {company.address}
                  </p>
                  <div className="text-[9px] text-gray-600 mt-1 space-y-0.5">
                    {(company.fssai || company.iec) && (
                      <div>
                        {company.fssai && <span><strong>FSSAI:</strong> {company.fssai}</span>}
                        {company.fssai && company.iec && <span> | </span>}
                        {company.iec && <span><strong>IEC:</strong> {company.iec}</span>}
                      </div>
                    )}
                    {(company.gstin || company.state) && (
                      <div>
                        {company.gstin && <span><strong>GSTIN:</strong> {company.gstin}</span>}
                        {company.gstin && company.state && <span> | </span>}
                        {company.state && <span><strong>State:</strong> {company.state}</span>}
                      </div>
                    )}
                    {(company.phone || company.email) && (
                      <div>
                        {company.phone && <span><strong>Ph:</strong> {company.phone}</span>}
                        {company.phone && company.email && <span> | </span>}
                        {company.email && <span><strong>Email:</strong> {company.email}</span>}
                      </div>
                    )}
                    {company.certifications && (
                      <div className="font-semibold text-gray-700 text-[8.5px]">{company.certifications}</div>
                    )}
                  </div>

                  <div className="mt-2.5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-0.5 bg-black text-white font-bold text-[11px] uppercase tracking-wider rounded">
                      <span>{docTitle}</span>
                      {isRevised && (
                        <span className="bg-purple-600 text-white text-[9px] px-1.5 py-0.2 rounded font-black">
                          Rev {revisionNumber}
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Metadata & Client Info */}
                <div className="py-2.5 border-b border-dashed border-gray-400 text-[10.5px] space-y-1">
                  <div className="flex justify-between">
                    <span className="text-gray-600 font-medium">{baseDocTitle} No:</span>
                    <span className="font-bold font-mono">{doc?.docNumber || doc?.invoiceNumber || doc?.orderId || doc?.referenceNo || '1'}</span>
                  </div>
                  {isRevised && (
                    <div className="flex justify-between text-purple-700 font-bold">
                      <span>Revision:</span>
                      <span className="font-mono">
                        Rev {revisionNumber} {doc?.revisedAt ? `(${new Date(doc.revisedAt).toLocaleDateString('en-IN')})` : ''}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600 font-medium">Date & Time:</span>
                    <span className="font-mono">{docDateStr} {docTimeStr}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 font-medium">Place of Supply:</span>
                    <span>{clientState} (Code: {clientStateCode})</span>
                  </div>
                  {doc?.poNumber && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-medium">PO Number:</span>
                      <span className="font-mono">{doc.poNumber}</span>
                    </div>
                  )}

                  <div className="pt-2 mt-1 border-t border-dotted border-gray-300 space-y-0.5">
                    <div className="flex justify-between items-start">
                      <span className="text-gray-600 font-medium">
                        {docTitle.includes('Payment-In') || docTitle.includes('Receipt')
                          ? 'Received From:'
                          : docTitle.includes('Purchase')
                          ? 'Vendor / Supplier:'
                          : 'Bill To:'}
                      </span>
                      <span className="font-bold text-right uppercase max-w-[200px] break-words">{clientName}</span>
                    </div>
                    {clientAddress && (
                      <div className="text-[9.5px] text-gray-700 text-left pt-0.5 leading-tight">
                        <strong className="text-gray-900">Address: </strong>{clientAddress}
                      </div>
                    )}
                    {clientPhone && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Phone:</span>
                        <span className="font-mono">{clientPhone}</span>
                      </div>
                    )}
                    {clientGstin && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">GSTIN:</span>
                        <span className="font-mono font-semibold">{clientGstin}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600">State:</span>
                      <span className="font-medium">{clientState} (Code: {clientStateCode})</span>
                    </div>
                  </div>
                </div>

                {/* Items List */}
                <div className="py-2.5 border-b border-dashed border-gray-400">
                  <div className="flex justify-between text-[10px] font-black uppercase text-gray-800 pb-1 mb-2 border-b border-gray-300">
                    <span>ITEM / DESCRIPTION</span>
                    <span className="text-right">AMOUNT</span>
                  </div>

                  <div className="space-y-2.5">
                    {doc?.items && doc.items.length > 0 ? (
                      doc.items.map((item: any, idx: number) => {
                        const qty = Number(item.quantity || item.qty || 1);
                        const unitPrice = Number(item.price || item.purchasePrice || item.rate || 0);
                        const gstPct = item.gst !== undefined ? Number(item.gst) : item.gstRate !== undefined ? Number(item.gstRate) : item.gstPercent !== undefined ? Number(item.gstPercent) : 0;
                        const lineSubtotal = Number(item.lineSubtotal !== undefined ? item.lineSubtotal : qty * unitPrice);
                        const gstVal = Number(item.lineGst !== undefined ? item.lineGst : item.gstAmount !== undefined ? item.gstAmount : (lineSubtotal * gstPct) / 100);
                        const lineAmt = Number(item.lineTotal !== undefined ? item.lineTotal : item.total !== undefined ? item.total : lineSubtotal + gstVal);
                        const hsn = item.hsnCode || item.hsn || '-';
                        const unit = item.unit || 'Kg';
                        const itemName = item.name || item.productName || 'Item';
                        const variant = item.variantName || item.variant || '';

                        return (
                          <div key={idx} className="border-b border-dotted border-gray-200 pb-2 last:border-b-0 last:pb-0">
                            <div className="flex justify-between items-start gap-2">
                              <div className="font-bold text-slate-900 text-[11px] leading-snug">
                                <span>{idx + 1}. {itemName}</span>
                                {variant && <span className="text-slate-600 font-normal ml-1">({variant})</span>}
                              </div>
                              <div className="font-black font-mono text-[11.5px] text-black whitespace-nowrap text-right">
                                {formatCur(lineAmt)}
                              </div>
                            </div>
                            <div className="flex justify-between items-center text-[10px] text-gray-600 mt-0.5 font-mono">
                              <span>HSN: {hsn}</span>
                              <span>{qty} {unit} × {formatCur(unitPrice)}</span>
                            </div>
                            <div className="flex justify-between items-center text-[9px] text-gray-500 mt-0.5">
                              <span>Taxable: {formatCur(lineSubtotal)}</span>
                              <span>GST ({gstPct}%): {formatCur(gstVal)}</span>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="py-2 text-center text-gray-400 italic text-[11px]">
                        No line items recorded.
                      </div>
                    )}
                  </div>
                </div>

                {/* Totals & Tax Breakdown */}
                <div className="py-2.5 border-b border-dashed border-gray-400 text-[11px] space-y-1">
                  <div className="flex justify-between text-gray-700">
                    <span>Total Quantity:</span>
                    <span className="font-bold font-mono">
                      {doc?.items?.reduce((acc: number, i: any) => acc + Number(i.quantity || i.qty || 1), 0) || 0}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>Taxable Subtotal:</span>
                    <span className="font-mono font-medium">{formatCur(subtotalNum)}</span>
                  </div>

                  {isInterState ? (
                    <div className="flex justify-between text-gray-600 text-[10px]">
                      <span>{igstLabel}:</span>
                      <span className="font-mono">{formatCur(totalGstNum)}</span>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between text-gray-600 text-[10px]">
                        <span>{cgstLabel}:</span>
                        <span className="font-mono">{formatCur(totalGstNum / 2)}</span>
                      </div>
                      <div className="flex justify-between text-gray-600 text-[10px]">
                        <span>{sgstLabel}:</span>
                        <span className="font-mono">{formatCur(totalGstNum / 2)}</span>
                      </div>
                    </>
                  )}

                  <div className="flex justify-between text-gray-700">
                    <span>Total Tax (GST):</span>
                    <span className="font-mono font-medium">{formatCur(totalGstNum)}</span>
                  </div>

                  {discountNum > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount Applied:</span>
                      <span className="font-mono">-{formatCur(discountNum)}</span>
                    </div>
                  )}

                  <div className="pt-2 mt-1.5 border-t-2 border-black flex justify-between items-center text-black">
                    <span className="text-xs font-black uppercase tracking-wide">GRAND TOTAL:</span>
                    <span className="text-base font-black font-mono">{formatCur(grandTotalNum)}</span>
                  </div>
                </div>

                {/* Amount in Words & Settlement */}
                <div className="py-2.5 border-b border-dashed border-gray-400 text-[10px] space-y-1.5">
                  <div>
                    <span className="text-gray-500 uppercase text-[9px] block">Amount In Words:</span>
                    <p className="font-bold italic text-slate-800 leading-tight">
                      {numberToWords(grandTotalNum)}
                    </p>
                  </div>

                  <div className="pt-1.5 border-t border-dotted border-gray-300 space-y-1">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Payment Mode:</span>
                      <span className="font-bold uppercase">{doc?.paymentMethod || doc?.paymentMode || 'CASH'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Amount Paid:</span>
                      <span className="font-mono font-semibold">{formatCur(paidAmountNum)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Balance Due:</span>
                      <span className={`font-mono font-bold ${balanceNum > 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                        {formatCur(balanceNum)}
                      </span>
                    </div>
                  </div>
                </div>

                {company.bankAccountNo && (
                  <div className="py-2 border-b border-dashed border-gray-400 text-[9.5px] space-y-0.5">
                    <span className="font-bold text-gray-700 uppercase text-[9px] block">Bank Details for Direct Transfer:</span>
                    <div className="flex justify-between"><span className="text-gray-600">Bank Name:</span><span className="font-medium">{company.bankName}</span></div>
                    <div className="flex justify-between"><span className="text-gray-600">Account No:</span><span className="font-mono font-bold">{company.bankAccountNo}</span></div>
                    <div className="flex justify-between"><span className="text-gray-600">IFSC Code:</span><span className="font-mono font-bold">{company.bankIfsc}</span></div>
                    <div className="flex justify-between"><span className="text-gray-600">Holder:</span><span className="font-medium">{company.bankHolder}</span></div>
                    {company.upiId && (
                      <div className="flex justify-between"><span className="text-gray-600">UPI ID:</span><span className="font-mono">{company.upiId}</span></div>
                    )}
                  </div>
                )}

                <div className="pt-2 text-center text-[9.5px] text-gray-600 space-y-1">
                  <p className="font-medium">Thank you for doing business with us!</p>
                  <p className="text-[8.5px] text-gray-500">100% Pure Organic & Certified Agricultural Produce</p>
                  <div className="pt-2 mt-2 border-t border-dashed border-gray-300 flex justify-between items-end">
                    <div className="text-left text-[8.5px] text-gray-500">
                      <p>E. & O.E.</p>
                      <p>Goods once sold are not returnable</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-black text-[9px]">For {company.name}</p>
                      {company.signatureUrl && (
                        <div className="flex justify-end my-1">
                          <img
                            src={company.signatureUrl}
                            alt="E-Signature"
                            className="h-8 max-w-[100px] object-contain"
                          />
                        </div>
                      )}
                      <div className="mt-2 border-t border-gray-400 pt-0.5 text-[8px] font-semibold text-gray-700">
                        Authorized Signatory
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* FORMAL A4 TAX INVOICE / ESTIMATE LAYOUT */
              <>
                <div className="pdf-print-flex flex justify-between items-start border-b-2 border-[#8F8DF5] pb-4">
                  <div className="space-y-0.5 text-xs text-left">
                    {company.name && (
                      <h1 className="font-extrabold text-xl text-slate-900 uppercase tracking-tight">
                        {company.name}
                      </h1>
                    )}
                    {company.owner && <p className="font-semibold text-slate-700">{company.owner}</p>}
                    {company.address && <p className="text-[11px] text-slate-600 max-w-md leading-tight">{company.address}</p>}
                    {(company.fssai || company.iec) && (
                      <p className="text-[10px] text-slate-600">
                        {company.fssai && <span><strong>FSSAI :</strong> {company.fssai}</span>}
                        {company.fssai && company.iec && <span> &nbsp;|&nbsp; </span>}
                        {company.iec && <span><strong>IEC :</strong> {company.iec}</span>}
                      </p>
                    )}
                    {company.manufacturing && (
                      <p className="text-[10px] text-slate-600">
                        <strong>Manufacturing :</strong> {company.manufacturing}
                      </p>
                    )}
                    {(company.certifications || company.certificateTitle) && (
                      <p className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mt-1">
                        {company.certifications || company.certificateTitle}
                      </p>
                    )}
                    {(company.phone || company.email) && (
                      <p className="text-[11px] text-slate-600">
                        {company.phone && <span><strong>Phone no.:</strong> {company.phone}</span>}
                        {company.phone && company.email && <span> | </span>}
                        {company.email && <span><strong>Email:</strong> {company.email}</span>}
                      </p>
                    )}
                    {(company.gstin || company.state) && (
                      <p className="text-[11px] text-slate-700">
                        {company.gstin && <span><strong>GSTIN:</strong> {company.gstin}</span>}
                        {company.gstin && company.state && <span> | </span>}
                        {company.state && <span><strong>State:</strong> {company.state}</span>}
                      </p>
                    )}
                  </div>

                  <div className="text-right flex-shrink-0">
                    <img
                      src={company.logoUrl}
                      alt={company.name}
                      className="w-24 h-24 object-contain rounded-xl border border-slate-200"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  </div>
                </div>

                {doc?.isDeleted && (
                  <div className="border-2 border-rose-600 bg-rose-50 text-rose-800 font-black text-center text-xs py-1.5 px-3 rounded-lg my-2 uppercase tracking-widest">
                    *** VOIDED / ARCHIVED IN TRASH BIN ***
                    {doc.deletionReason ? ` — REASON: ${doc.deletionReason}` : ''}
                  </div>
                )}

                <div className="text-center my-3">
                  <div className="flex items-center justify-center gap-2">
                    <h2 className="font-serif font-bold text-2xl text-[#7B78ED] tracking-wide">
                      {docTitle.toUpperCase()}
                    </h2>
                    {isRevised && (
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-300 font-sans text-xs font-black uppercase tracking-wider">
                        Rev {revisionNumber}
                      </span>
                    )}
                  </div>
                  {isRevised && doc?.revisedAt && (
                    <p className="text-[11px] text-purple-700 font-medium mt-0.5">
                      Revised on {new Date(doc.revisedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}
                      {doc.revisionReason ? ` • Reason: ${doc.revisionReason}` : ''}
                    </p>
                  )}
                </div>

                <div className="pdf-print-grid flex justify-between gap-6 text-xs border-b border-slate-200 pb-4">
                  <div className="space-y-1 text-left w-1/2">
                    <span className="font-bold text-slate-900 block mb-1">
                      {docTitle.includes('Payment-In') || docTitle.includes('Receipt')
                        ? 'Received From'
                        : docTitle.includes('Purchase')
                        ? 'Vendor / Supplier'
                        : 'Bill To'}
                    </span>
                    <p className="font-bold text-slate-900 uppercase text-sm">{clientName}</p>
                    {clientAddress && (
                      <p className="text-slate-700 leading-tight">
                        <strong className="text-slate-800">Address: </strong>
                        {clientAddress}
                      </p>
                    )}
                    {clientPhone && (
                      <p className="text-slate-600">
                        <strong>Contact No.: </strong>{clientPhone}
                      </p>
                    )}
                    {clientGstin && (
                      <p className="text-slate-700 font-semibold">
                        <strong>GSTIN Number: </strong>{clientGstin}
                      </p>
                    )}
                    <p className="text-slate-600">
                      <strong>State: </strong>
                      <span className="font-semibold text-slate-900">{clientState}</span>
                      {' '}(State Code: <span className="font-mono font-bold text-slate-900">{clientStateCode}</span>)
                    </p>
                  </div>

                  <div className="text-right space-y-1 w-1/2">
                    <span className="font-bold text-slate-900 block mb-1">
                      {baseDocTitle} Details
                    </span>
                    <p><strong>{baseDocTitle} No.:</strong> {doc?.docNumber || doc?.invoiceNumber || doc?.orderId || doc?.referenceNo || '1'}</p>
                    {isRevised && (
                      <p className="text-purple-700 font-semibold">
                        <strong>Revision No.:</strong> Rev {revisionNumber}
                      </p>
                    )}
                    <p><strong>Original Date:</strong> {docDateStr}</p>
                    {isRevised && doc?.revisedAt && (
                      <p className="text-purple-700 font-semibold">
                        <strong>Revision Date:</strong> {new Date(doc.revisedAt).toLocaleDateString('en-IN')}
                      </p>
                    )}
                    <p><strong>Place of Supply:</strong> {clientState} (Code: {clientStateCode})</p>
                    {doc?.poNumber && <p><strong>PO Number:</strong> {doc.poNumber}</p>}
                    {doc?.poDate && <p><strong>PO Date:</strong> {new Date(doc.poDate).toLocaleDateString('en-IN')}</p>}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse border border-slate-200">
                    <thead>
                      <tr className="pdf-header-bg bg-[#8F8DF5] text-white font-bold text-[11px] uppercase">
                        <th className="py-2.5 px-3 border border-slate-300">#</th>
                        <th className="py-2.5 px-3 border border-slate-300">Item Name</th>
                        <th className="py-2.5 px-3 border border-slate-300 text-center">HSN/ SAC</th>
                        <th className="py-2.5 px-3 border border-slate-300 text-center">Quantity</th>
                        <th className="py-2.5 px-3 border border-slate-300 text-center">Unit</th>
                        <th className="py-2.5 px-3 border border-slate-300 text-right">Price/ Unit</th>
                        <th className="py-2.5 px-3 border border-slate-300 text-center">GST</th>
                        <th className="py-2.5 px-3 border border-slate-300 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {doc?.items && doc.items.length > 0 ? (
                        doc.items.map((item: any, idx: number) => {
                          const qty = Number(item.quantity || item.qty || 1);
                          const unitPrice = Number(item.price || item.purchasePrice || item.rate || 0);
                          const gstPct = item.gst !== undefined ? Number(item.gst) : item.gstRate !== undefined ? Number(item.gstRate) : item.gstPercent !== undefined ? Number(item.gstPercent) : 0;
                          const lineSubtotal = Number(item.lineSubtotal !== undefined ? item.lineSubtotal : qty * unitPrice);
                          const gstVal = Number(item.lineGst !== undefined ? item.lineGst : item.gstAmount !== undefined ? item.gstAmount : (lineSubtotal * gstPct) / 100);
                          const lineAmt = Number(item.lineTotal !== undefined ? item.lineTotal : item.total !== undefined ? item.total : lineSubtotal + gstVal);

                          return (
                            <tr key={idx} className="hover:bg-slate-50/50">
                              <td className="py-2.5 px-3 border border-slate-200 text-slate-500 font-medium">{idx + 1}</td>
                              <td className="py-2.5 px-3 border border-slate-200 font-bold text-slate-800">
                                {item.name || item.productName || 'Item'}
                                {item.variantName && (
                                  <span className="block text-[10px] text-slate-500 font-normal">({item.variantName})</span>
                                )}
                              </td>
                              <td className="py-2.5 px-3 border border-slate-200 text-center text-slate-600 font-mono">{item.hsnCode || item.hsn || '-'}</td>
                              <td className="py-2.5 px-3 border border-slate-200 text-center font-bold text-slate-800">{qty}</td>
                              <td className="py-2.5 px-3 border border-slate-200 text-center text-slate-600">{item.unit || 'Kg'}</td>
                              <td className="py-2.5 px-3 border border-slate-200 text-right text-slate-700">{formatCur(unitPrice)}</td>
                              <td className="py-2.5 px-3 border border-slate-200 text-center text-slate-600">
                                {formatCur(gstVal)}
                                <span className="block text-[10px] text-slate-400">({gstPct}%)</span>
                              </td>
                              <td className="py-2.5 px-3 border border-slate-200 text-right font-bold text-slate-900">{formatCur(lineAmt)}</td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={8} className="py-4 text-center text-slate-400 italic border border-slate-200">
                            No line items recorded for this document.
                          </td>
                        </tr>
                      )}

                      <tr className="border-t-2 border-slate-400 font-bold bg-slate-50">
                        <td colSpan={3} className="py-2.5 px-3 border border-slate-300 text-slate-900 font-extrabold">Total</td>
                        <td className="py-2.5 px-3 border border-slate-300 text-center text-slate-900 font-extrabold">
                          {doc?.items?.reduce((acc: number, i: any) => acc + Number(i.quantity || i.qty || 1), 0) || 0}
                        </td>
                        <td colSpan={2} className="border border-slate-300"></td>
                        <td className="py-2.5 px-3 border border-slate-300 text-center text-slate-900 font-extrabold">
                          {formatCur(totalGstNum)}
                        </td>
                        <td className="py-2.5 px-3 border border-slate-300 text-right text-slate-900 font-black text-sm">
                          {formatCur(grandTotalNum)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="pdf-print-grid flex justify-between gap-6 text-xs pt-2">
                  <div className="space-y-3 text-left w-1/2">
                    <div>
                      <span className="font-bold text-slate-900 block mb-1">Invoice Amount In Words</span>
                      <p className="text-slate-800 italic font-medium bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                        {numberToWords(grandTotalNum)}
                      </p>
                    </div>

                    <div>
                      <span className="font-bold text-slate-900 block mb-0.5">Terms And Conditions</span>
                      <p className="text-slate-600">{doc?.notes || 'Thank you for doing business with us.'}</p>
                    </div>

                    {company.bankAccountNo && (
                      <div className="pt-2 border-t border-slate-200 space-y-0.5">
                        <span className="font-bold text-slate-900 block mb-1">Pay To:</span>
                        <p className="text-slate-600"><strong>Bank Name:</strong> {company.bankName}</p>
                        <p className="text-slate-600"><strong>Bank Account No.:</strong> {company.bankAccountNo}</p>
                        <p className="text-slate-600"><strong>Bank IFSC code:</strong> {company.bankIfsc}</p>
                        <p className="text-slate-600"><strong>Account Holder&apos;s Name:</strong> {company.bankHolder}</p>
                        {company.upiId && <p className="text-slate-600"><strong>UPI ID:</strong> {company.upiId}</p>}
                      </div>
                    )}
                  </div>

                  <div className="space-y-4 w-1/2 flex flex-col justify-between">
                    <div className="space-y-1 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                      <div className="flex justify-between text-slate-600 py-0.5">
                        <span>Sub Total</span>
                        <span>{formatCur(subtotalNum)}</span>
                      </div>
                      {isInterState ? (
                        <div className="flex justify-between text-slate-600 py-0.5">
                          <span>{igstLabel}</span>
                          <span>{formatCur(totalGstNum)}</span>
                        </div>
                      ) : (
                        <>
                          <div className="flex justify-between text-slate-600 py-0.5">
                            <span>{sgstLabel}</span>
                            <span>{formatCur(totalGstNum / 2)}</span>
                          </div>
                          <div className="flex justify-between text-slate-600 py-0.5">
                            <span>{cgstLabel}</span>
                            <span>{formatCur(totalGstNum / 2)}</span>
                          </div>
                        </>
                      )}

                      {discountNum > 0 && (
                        <div className="flex justify-between text-emerald-700 py-0.5">
                          <span>Discount</span>
                          <span>-{formatCur(discountNum)}</span>
                        </div>
                      )}

                      <div className="pdf-header-bg flex justify-between text-sm font-black bg-[#8F8DF5] text-white p-2 rounded-lg my-1.5 shadow-2xs">
                        <span>Total</span>
                        <span>{formatCur(grandTotalNum)}</span>
                      </div>

                      <div className="flex justify-between text-slate-700 py-0.5">
                        <span>Received</span>
                        <span>{formatCur(paidAmountNum)}</span>
                      </div>
                      <div className="flex justify-between text-slate-700 py-0.5">
                        <span>Balance</span>
                        <span>{formatCur(balanceNum)}</span>
                      </div>
                      <div className="flex justify-between text-slate-700 py-0.5">
                        <span>Payment Mode</span>
                        <span className="font-semibold">{doc?.paymentMethod || doc?.paymentMode || 'Cash'}</span>
                      </div>
                    </div>

                    <div className="text-right pt-2 space-y-2">
                      <p className="font-bold text-slate-800 text-xs">For: {company.name}</p>
                      {company.signatureUrl ? (
                        <div className="flex justify-end py-1">
                          <img
                            src={company.signatureUrl}
                            alt="Authorized E-Signature"
                            className="h-12 max-w-[160px] object-contain"
                          />
                        </div>
                      ) : (
                        <div className="h-8" />
                      )}
                      <div className="inline-block border-t border-slate-400 pt-1 text-[11px] font-bold text-slate-700">
                        Authorized Signatory
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
