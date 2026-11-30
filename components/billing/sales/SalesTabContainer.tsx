'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Printer, RefreshCw, FileText, IndianRupee, Trash2, Settings as SettingsIcon, Check, X, Edit, RotateCcw } from 'lucide-react';
import SaleInvoiceForm from './SaleInvoiceForm';
import PaymentInModal from './PaymentInModal';
import PrintableDocumentModal from '../shared/PrintableDocumentModal';

interface SalesTabContainerProps {
  products: any[];
}

export default function SalesTabContainer({ products }: SalesTabContainerProps) {
  const [subTab, setSubTab] = useState<'SALE_INVOICE' | 'QUOTATION' | 'PROFORMA' | 'SALE_ORDER' | 'SALE_RETURN' | 'PAYMENT_IN' | 'TRASH'>('SALE_INVOICE');
  const [documents, setDocuments] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<any | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedDocForPrint, setSelectedDocForPrint] = useState<any | null>(null);
  const [selectedDocForPayment, setSelectedDocForPayment] = useState<any | null>(null);

  // Starting Bill Number Settings Modal State
  const [isNumberSettingsOpen, setIsNumberSettingsOpen] = useState(false);
  const [billSettings, setBillSettings] = useState({
    startingBillNumber: '',
    billNumberPrefix: 'INV-',
    useCustomStartingBillNumber: false,
  });
  const [nextPreview, setNextPreview] = useState('');
  const [savingBillSettings, setSavingBillSettings] = useState(false);
  const [billSettingsSuccess, setBillSettingsSuccess] = useState('');
  const [billSettingsError, setBillSettingsError] = useState('');

  const fetchSalesData = useCallback(async () => {
    try {
      setLoading(true);
      if (subTab === 'PAYMENT_IN') {
        const res = await fetch('/api/billing/payments?paymentType=PAYMENT_IN');
        const data = await res.json();
        if (data.success) setPayments(data.data);
      } else {
        const res = await fetch(`/api/billing/sales?docType=${subTab}`);
        const data = await res.json();
        if (data.success) setDocuments(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [subTab]);

  useEffect(() => {
    fetchSalesData();
  }, [fetchSalesData]);

  const handleConvertToInvoice = async (docId: string) => {
    if (!confirm('Convert this document to an official Sale Invoice now? (Stock will be deducted)')) return;

    try {
      const res = await fetch('/api/billing/sales', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'convert_to_invoice', docId }),
      });
      const data = await res.json();
      if (data.success) {
        alert(`Successfully converted to Sale Invoice #${data.data.docNumber}`);
        fetchSalesData();
      } else {
        alert(data.message || 'Conversion failed.');
      }
    } catch (err: any) {
      alert(err.message || 'Error converting document.');
    }
  };

  const handleDeleteDocument = async (docId: string, docNumber: string, docType: string) => {
    const reason = prompt(
      `Move ${docType?.replace('_', ' ')} #${docNumber} to Trash?\n\n• Document will be archived in the Trash Bin.\n• Line items stock will be returned to inventory.\n• Customer balance will be adjusted.\n\nEnter deletion reason (optional):`,
      'Customer cancelled / Billing correction'
    );
    if (reason === null) return;

    try {
      const res = await fetch(`/api/billing/sales?id=${docId}&reason=${encodeURIComponent(reason.trim())}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        fetchSalesData();
      } else {
        alert(data.message || 'Failed to move document to trash.');
      }
    } catch (err: any) {
      alert(err.message || 'Error moving document to trash.');
    }
  };

  const handleRestoreDocument = async (docId: string, docNumber: string) => {
    if (!confirm(`Restore document #${docNumber} from Trash back to Active status?\n\n(Stock will be deducted and customer balance re-applied)`)) return;
    try {
      const res = await fetch('/api/billing/sales', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'restore_trash', docId }),
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message || 'Document restored successfully.');
        fetchSalesData();
      } else {
        alert(data.message || 'Failed to restore document.');
      }
    } catch (err: any) {
      alert(err.message || 'Error restoring document.');
    }
  };

  const handlePermanentDelete = async (docId: string, docNumber: string) => {
    if (!confirm(`⚠️ PERMANENT DELETE WARNING:\n\nAre you sure you want to permanently purge document #${docNumber} from the database? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/billing/sales?id=${docId}&permanent=true`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        fetchSalesData();
      } else {
        alert(data.message || 'Failed to purge document.');
      }
    } catch (err: any) {
      alert(err.message || 'Error purging document.');
    }
  };

  const fetchBillSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.success && data.data) {
        setBillSettings({
          startingBillNumber:
            data.data.startingBillNumber !== null && data.data.startingBillNumber !== undefined
              ? String(data.data.startingBillNumber)
              : '',
          billNumberPrefix: data.data.billNumberPrefix ?? 'INV-',
          useCustomStartingBillNumber: data.data.useCustomStartingBillNumber ?? false,
        });
        if (data.data.nextInvoiceNumber) {
          setNextPreview(data.data.nextInvoiceNumber);
        }
      }
    } catch {
      // ignore
    }
  };

  const handleOpenNumberSettings = () => {
    fetchBillSettings();
    setBillSettingsSuccess('');
    setBillSettingsError('');
    setIsNumberSettingsOpen(true);
  };

  const handleSaveBillSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBillSettingsSuccess('');
    setBillSettingsError('');
    try {
      setSavingBillSettings(true);
      const rawNum = billSettings.startingBillNumber.trim();
      let startingNum: number | null = null;
      if (rawNum) {
        const parsed = parseInt(rawNum, 10);
        if (isNaN(parsed) || parsed < 1) {
          setBillSettingsError('Please provide a valid starting number greater than 0.');
          setSavingBillSettings(false);
          return;
        }
        startingNum = parsed;
      } else if (billSettings.useCustomStartingBillNumber) {
        setBillSettingsError('Please enter a starting bill number.');
        setSavingBillSettings(false);
        return;
      }

      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startingBillNumber: startingNum,
          billNumberPrefix: billSettings.billNumberPrefix.trim(),
          useCustomStartingBillNumber: billSettings.useCustomStartingBillNumber,
          startingBillNumberPadLength: rawNum ? rawNum.length : 0,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setBillSettingsSuccess('Starting bill number settings saved!');
        if (data.data?.nextInvoiceNumber) {
          setNextPreview(data.data.nextInvoiceNumber);
        }
        setTimeout(() => {
          setBillSettingsSuccess('');
          setIsNumberSettingsOpen(false);
        }, 1200);
      } else {
        setBillSettingsError(data.message || 'Failed to update settings');
      }
    } catch (err: any) {
      setBillSettingsError(err.message || 'Server error updating settings');
    } finally {
      setSavingBillSettings(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-Tab Navigation Bar */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2 border-b border-[#E8EDF2] scrollbar-none">
        <div className="flex items-center gap-2 shrink-0">
          {[
            { id: 'SALE_INVOICE', label: 'Sale Invoices' },
            { id: 'QUOTATION', label: 'Quotations / Estimates' },
            { id: 'PROFORMA', label: 'Proforma Invoices' },
            { id: 'SALE_ORDER', label: 'Sale Orders' },
            { id: 'SALE_RETURN', label: 'Sales Returns (Credit Notes)' },
            { id: 'PAYMENT_IN', label: 'Payment In Ledger' },
            { id: 'TRASH', label: '🗑️ Trash' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
                subTab === tab.id
                  ? tab.id === 'TRASH'
                    ? 'bg-rose-700 text-white shadow-xs'
                    : 'bg-[#163B5C] text-white shadow-xs'
                  : 'bg-white border border-[#E8EDF2] text-[#64748B] hover:text-[#163B5C]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {subTab === 'SALE_INVOICE' && (
            <button
              onClick={handleOpenNumberSettings}
              className="px-3 py-2 rounded-xl bg-white border border-[#E8EDF2] hover:border-[#ED3500] text-[#163B5C] hover:text-[#ED3500] font-bold text-xs flex items-center gap-1.5 shadow-2xs whitespace-nowrap transition-colors"
              title="Setup Starting Bill Number"
            >
              <SettingsIcon className="w-3.5 h-3.5 text-[#ED3500]" />
              <span className="hidden sm:inline">Starting Bill No</span>
              <span className="sm:hidden">Bill No</span>
            </button>
          )}

          {subTab === 'PAYMENT_IN' ? (
            <button
              onClick={() => setIsPaymentModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-xs whitespace-nowrap"
            >
              <IndianRupee className="w-4 h-4" /> + Record Payment In
            </button>
          ) : subTab === 'TRASH' ? (
            <div className="px-3.5 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-1.5 shadow-2xs">
              <Trash2 className="w-3.5 h-3.5" />
              <span>Trash Bin ({documents.length} archived)</span>
            </div>
          ) : (
            <button
              onClick={() => {
                setEditingDoc(null);
                setIsFormOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-[#ED3500] hover:bg-[#D02E00] text-white font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-xs whitespace-nowrap"
            >
              <Plus className="w-4 h-4" /> Create {subTab.replace('_', ' ')}
            </button>
          )}
        </div>
      </div>

      {/* Main Table Content */}
      {loading ? (
        <div className="py-20 text-center">
          <RefreshCw className="w-8 h-8 text-[#ED3500] animate-spin mx-auto" />
        </div>
      ) : subTab === 'PAYMENT_IN' ? (
        payments.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-3xl border border-[#E8EDF2] p-8 space-y-3">
            <IndianRupee className="w-12 h-12 text-[#64748B] mx-auto opacity-40" />
            <h3 className="text-lg font-bold text-[#163B5C]">No Payment In records found</h3>
            <p className="text-xs text-[#64748B]">Click above to record customer payments.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#E8EDF2] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#FFFCFB] border-b border-[#E8EDF2] text-[#64748B] font-bold uppercase">
                    <th className="p-4">Date</th>
                    <th className="p-4">Customer Name</th>
                    <th className="p-4">Payment Mode</th>
                    <th className="p-4">Ref / UTR No</th>
                    <th className="p-4">Linked Invoice</th>
                    <th className="p-4 text-right">Amount Received</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EDF2]">
                  {payments.map((p) => (
                    <tr key={p._id} className="hover:bg-[#FFFCFB]/80">
                      <td className="p-4 font-semibold text-[#64748B]">
                        {new Date(p.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="p-4 font-bold text-[#163B5C]">{p.partyName}</td>
                      <td className="p-4 font-bold text-slate-700">{p.paymentMode}</td>
                      <td className="p-4 font-mono text-gray-500">{p.referenceNo || '—'}</td>
                      <td className="p-4 font-bold text-[#ED3500]">{p.docNumber || 'Direct Payment'}</td>
                      <td className="p-4 text-right font-black text-emerald-600 text-sm">
                        + ₹{p.amount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : subTab === 'TRASH' ? (
        documents.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-3xl border border-[#E8EDF2] p-8 space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-[#163B5C]">Trash Bin is Empty</h3>
            <p className="text-xs text-[#64748B] max-w-md mx-auto">
              No deleted invoices or orders in trash. When unpaid documents are deleted, they are safely archived here with their deletion reasons and can be restored at any time.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-rose-200 overflow-hidden shadow-xs">
            <div className="bg-rose-50/70 px-4 py-3 border-b border-rose-100 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-rose-800 font-bold">
                <Trash2 className="w-4 h-4 text-rose-600" />
                <span>Trash Bin & Audit Log ({documents.length} archived record{documents.length > 1 ? 's' : ''})</span>
              </div>
              <span className="text-[11px] text-rose-700 hidden sm:inline">
                Unpaid documents only. Physical inventory was returned and customer balances adjusted.
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[850px]">
                <thead>
                  <tr className="bg-[#FFFCFB] border-b border-[#E8EDF2] text-[#64748B] font-bold uppercase">
                    <th className="p-4">Document / Source</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Deleted On & Reason</th>
                    <th className="p-4">Original Amount</th>
                    <th className="p-4">Unpaid Balance</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rose-100">
                  {documents.map((d) => (
                    <tr key={d._id} className="hover:bg-rose-50/30 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-[#163B5C] font-mono">{d.docNumber}</span>
                          <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-slate-100 text-slate-700 border border-slate-200">
                            {d.docType?.replace('_', ' ')}
                          </span>
                          {d.orderSource && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-amber-50 text-amber-800 border border-amber-300">
                              {d.orderSource}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-[#64748B] block mt-0.5">
                          Created: {new Date(d.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="font-bold text-[#163B5C] block">{d.customerName}</span>
                        <span className="text-[11px] text-[#64748B]">{d.customerPhone}</span>
                      </td>
                      <td className="p-4 max-w-xs">
                        <div className="font-semibold text-rose-700 text-xs">
                          {d.deletedAt ? new Date(d.deletedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Recently'}
                        </div>
                        <div className="text-[11px] text-slate-600 italic mt-0.5 truncate" title={d.deletionReason}>
                          &ldquo;{d.deletionReason || 'Moved to trash'}&rdquo;
                        </div>
                      </td>
                      <td className="p-4 font-black text-[#163B5C]">
                        ₹{d.grandTotal?.toLocaleString('en-IN')}
                      </td>
                      <td className="p-4 font-bold text-rose-600">
                        ₹{d.balanceAmount?.toLocaleString('en-IN')}
                      </td>
                      <td className="p-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => handleRestoreDocument(d._id, d.docNumber)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 font-bold text-xs transition-colors inline-flex items-center gap-1 shadow-2xs"
                          title="Restore to active documents and restore inventory stock"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Restore
                        </button>

                        <button
                          onClick={() => setSelectedDocForPrint(d)}
                          className="px-2.5 py-1 rounded-lg bg-[#FFFCFB] border border-[#E8EDF2] hover:border-[#ED3500] font-bold text-[#163B5C] text-xs inline-flex items-center gap-1"
                          title="View Document Details"
                        >
                          <Printer className="w-3.5 h-3.5" /> View
                        </button>

                        <button
                          onClick={() => handlePermanentDelete(d._id, d.docNumber)}
                          className="px-2.5 py-1 rounded-lg bg-rose-100 hover:bg-rose-700 text-rose-800 hover:text-white border border-rose-300 font-bold text-xs transition-colors inline-flex items-center gap-1 shadow-2xs"
                          title="Permanently remove from database (Cannot be undone)"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Purge
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : documents.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-3xl border border-[#E8EDF2] p-8 space-y-3">
          <FileText className="w-12 h-12 text-[#64748B] mx-auto opacity-40" />
          <h3 className="text-lg font-bold text-[#163B5C]">No {subTab.replace('_', ' ')} records</h3>
          <p className="text-xs text-[#64748B]">Click button above to issue your first {subTab}.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#E8EDF2] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[750px]">
              <thead>
                <tr className="bg-[#FFFCFB] border-b border-[#E8EDF2] text-[#64748B] font-bold uppercase">
                  <th className="p-4">Doc No & Date</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Grand Total</th>
                  <th className="p-4">Balance</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EDF2]">
                {documents.map((d) => (
                  <tr key={d._id} className="hover:bg-[#FFFCFB]/80 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-extrabold text-[#163B5C]">{d.docNumber}</span>
                        {d.orderSource && (
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase border ${
                              d.orderSource === 'POS'
                                ? 'bg-amber-50 text-amber-800 border-amber-300'
                                : 'bg-blue-50 text-blue-800 border-blue-300'
                            }`}
                          >
                            {d.orderSource}
                          </span>
                        )}
                        {(d.isRevised || (d.revisionNumber && d.revisionNumber > 0)) && (
                          <span
                            className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-purple-100 text-purple-800 border border-purple-300"
                            title={d.revisionReason ? `Revised (${d.revisionReason})` : `Revision ${d.revisionNumber || 1}`}
                          >
                            Rev {d.revisionNumber || 1}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#64748B] block mt-0.5">
                        {new Date(d.createdAt).toLocaleDateString('en-IN')}
                        {(d.isRevised || (d.revisionNumber && d.revisionNumber > 0)) && d.revisedAt && (
                          <span className="text-purple-600 ml-1.5 font-semibold">
                            (Rev: {new Date(d.revisedAt).toLocaleDateString('en-IN')})
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="font-bold text-[#163B5C] block">{d.customerName}</span>
                      <span className="text-[11px] text-[#64748B]">{d.customerPhone}</span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                          d.status === 'Converted'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold ${
                          d.paymentStatus === 'Paid'
                            ? 'bg-emerald-500 text-white'
                            : d.paymentStatus === 'Partial'
                            ? 'bg-amber-500 text-white'
                            : 'bg-rose-500 text-white'
                        }`}
                      >
                        {d.paymentStatus}
                      </span>
                    </td>
                    <td className="p-4 font-black text-[#163B5C]">
                      ₹{d.grandTotal?.toLocaleString('en-IN')}
                    </td>
                    <td className="p-4 font-bold text-rose-600">
                      ₹{d.balanceAmount?.toLocaleString('en-IN')}
                    </td>
                    <td className="p-4 text-right space-x-2">
                      {(d.docType === 'SALE_INVOICE' || d.docType === 'SALE_ORDER' || d.docType === 'QUOTATION' || d.docType === 'PROFORMA') &&
                        d.status !== 'Cancelled' && d.status !== 'Converted' && (
                          <button
                            onClick={() => {
                              setEditingDoc(d);
                              setIsFormOpen(true);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold border border-blue-200 text-xs transition-colors inline-flex items-center gap-1"
                            title={`Edit ${d.docType.replace('_', ' ')} #${d.docNumber}`}
                          >
                            <Edit className="w-3.5 h-3.5" /> Edit
                          </button>
                        )}

                      {(d.docType === 'QUOTATION' || d.docType === 'PROFORMA' || d.docType === 'SALE_ORDER') &&
                        d.status !== 'Converted' && (
                          <button
                            onClick={() => handleConvertToInvoice(d._id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold border border-emerald-200"
                            title="Convert to Sale Invoice"
                          >
                            Convert to Invoice ➔
                          </button>
                        )}

                      {d.paymentStatus !== 'Paid' && d.status !== 'Cancelled' && d.status !== 'Converted' && (
                        <button
                          onClick={() => {
                            setSelectedDocForPayment(d);
                            setIsPaymentModalOpen(true);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-xs transition-all"
                          title={d.docType === 'SALE_INVOICE' ? 'Record customer payment for this invoice' : 'Record advance payment for this document'}
                        >
                          <IndianRupee className="w-3.5 h-3.5 inline mr-0.5" />{' '}
                          {d.docType === 'SALE_INVOICE' ? 'Record Pay' : 'Record Advance'}
                        </button>
                      )}

                      <button
                        onClick={() => setSelectedDocForPrint(d)}
                        className="px-2.5 py-1 rounded-lg bg-[#FFFCFB] border border-[#E8EDF2] hover:border-[#ED3500] font-bold text-[#163B5C]"
                      >
                        <Printer className="w-3.5 h-3.5 inline mr-1" /> Print
                      </button>

                      {d.status !== 'Converted' && d.status !== 'Cancelled' && d.paymentStatus !== 'Paid' && (
                        <button
                          onClick={() => handleDeleteDocument(d._id, d.docNumber, d.docType)}
                          className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 font-bold text-xs transition-colors inline-flex items-center gap-1"
                          title={`Move unpaid ${d.docType?.replace('_', ' ')} #${d.docNumber} to Trash`}
                        >
                          <Trash2 className="w-3.5 h-3.5 inline mr-1" /> Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Form Modals */}
      {isFormOpen && (
        <SaleInvoiceForm
          docType={editingDoc ? editingDoc.docType : (subTab as any)}
          products={products}
          initialData={editingDoc}
          onClose={() => {
            setIsFormOpen(false);
            setEditingDoc(null);
          }}
          onSuccess={() => {
            setIsFormOpen(false);
            setEditingDoc(null);
            fetchSalesData();
          }}
        />
      )}

      {isPaymentModalOpen && (
        <PaymentInModal
          linkedDoc={selectedDocForPayment}
          onClose={() => {
            setIsPaymentModalOpen(false);
            setSelectedDocForPayment(null);
          }}
          onSuccess={fetchSalesData}
        />
      )}

      {selectedDocForPrint && (
        <PrintableDocumentModal
          document={selectedDocForPrint}
          onClose={() => setSelectedDocForPrint(null)}
        />
      )}

      {/* Starting Bill Number Settings Modal */}
      {isNumberSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-6 border border-[#E8EDF2] shadow-2xl relative my-8">
            <button
              type="button"
              onClick={() => setIsNumberSettingsOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-gray-100 text-[#64748B]"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="font-extrabold text-xl text-[#163B5C] flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#ED3500]" /> Starting Bill Number Setup
              </h3>
              <p className="text-xs text-[#64748B] mt-1">
                Configure the starting number for sale invoices. Invoices will begin numbering from this setup number.
              </p>
            </div>

            {billSettingsSuccess && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>{billSettingsSuccess}</span>
              </div>
            )}

            {billSettingsError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 text-rose-800 border border-rose-200 text-xs font-bold">
                {billSettingsError}
              </div>
            )}

            <form onSubmit={handleSaveBillSettings} className="space-y-5">
              <div className="p-4 rounded-2xl border border-[#E8EDF2] bg-[#FFFCFB] flex items-center justify-between gap-4">
                <div>
                  <h4 className="font-extrabold text-xs text-[#163B5C]">Enable Starting Bill Number</h4>
                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    Start counting from configured number without daily reset
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={billSettings.useCustomStartingBillNumber}
                    onChange={(e) =>
                      setBillSettings({ ...billSettings, useCustomStartingBillNumber: e.target.checked })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#ED3500]"></div>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#163B5C]">
                    Starting Bill Number *
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="e.g. 1001"
                    value={billSettings.startingBillNumber}
                    onChange={(e) =>
                      setBillSettings({ ...billSettings, startingBillNumber: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#E8EDF2] text-xs font-mono font-bold focus:border-[#ED3500] outline-hidden"
                  />
                  <p className="text-[10px] text-[#64748B]">e.g. 1001, 500, or 1</p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#163B5C]">
                    Prefix (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. INV- or empty"
                    value={billSettings.billNumberPrefix}
                    onChange={(e) =>
                      setBillSettings({ ...billSettings, billNumberPrefix: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#E8EDF2] text-xs font-mono font-bold focus:border-[#ED3500] outline-hidden"
                  />
                  <p className="text-[10px] text-[#64748B]">Leave empty for pure number</p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#FFF8F5] border border-[#ED3500]/20 flex items-center justify-between">
                <span className="text-xs font-bold text-[#163B5C]">Next Invoice:</span>
                <span className="font-mono font-extrabold text-sm text-[#ED3500] bg-white px-3 py-1 rounded-xl border border-[#ED3500]/30">
                  {billSettings.useCustomStartingBillNumber && billSettings.startingBillNumber
                    ? `${billSettings.billNumberPrefix || ''}${billSettings.startingBillNumber}`
                    : nextPreview || 'BH-INV-YYYYMMDD-0001'}
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsNumberSettingsOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[#E8EDF2] text-xs font-bold text-[#64748B] hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingBillSettings}
                  className="flex-1 py-2.5 rounded-xl bg-[#ED3500] hover:bg-[#D02E00] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md shadow-[#ED3500]/20"
                >
                  {savingBillSettings ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Save Settings'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
