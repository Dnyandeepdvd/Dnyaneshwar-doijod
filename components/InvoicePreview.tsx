import React from 'react';
import { InvoiceData, CURRENCIES } from '../types';

interface InvoicePreviewProps {
  data: InvoiceData;
}

export const InvoicePreview: React.FC<InvoicePreviewProps> = ({ data }) => {
  const currencySymbol = CURRENCIES.find(c => c.code === data.currency)?.symbol || '$';
  
  const subtotal = data.items.reduce((acc, item) => acc + (item.quantity * item.rate), 0);
  const taxAmount = (subtotal * data.taxRate) / 100;
  const total = subtotal + taxAmount;

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white shadow-lg print:shadow-none w-full max-w-[21cm] min-h-[29.7cm] mx-auto p-12 relative text-slate-800 print-container" id="invoice-preview">
      {/* Header */}
      <div className="flex justify-between items-start mb-16">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-2">INVOICE</h1>
          <p className="text-slate-500">#{data.invoiceNumber || '000001'}</p>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-semibold mb-1">{data.senderName || 'Your Business Name'}</h2>
          <div className="text-slate-600 text-sm whitespace-pre-line">
            {data.senderAddress || '123 Business Rd\nCity, Country 10001'}
          </div>
          <p className="text-slate-600 text-sm mt-2">{data.senderEmail}</p>
        </div>
      </div>

      {/* Bill To & Details */}
      <div className="flex justify-between mb-16">
        <div>
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Bill To</h3>
          <p className="font-semibold text-lg text-slate-900">{data.clientName || 'Client Name'}</p>
          <div className="text-slate-600 text-sm whitespace-pre-line mt-1">
            {data.clientAddress || '456 Client St\nCity, Country 20002'}
          </div>
          <p className="text-slate-600 text-sm mt-2">{data.clientEmail}</p>
        </div>
        <div className="text-right space-y-2">
          <div>
            <span className="text-slate-400 text-sm mr-4">Date</span>
            <span className="font-medium">{formatDate(data.date)}</span>
          </div>
          <div>
            <span className="text-slate-400 text-sm mr-4">Due Date</span>
            <span className="font-medium">{formatDate(data.dueDate)}</span>
          </div>
          <div className="pt-2">
            <div className="inline-block bg-slate-100 rounded px-3 py-1 text-sm font-semibold text-slate-700">
               {data.currency}
            </div>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="mb-12">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-slate-100">
              <th className="text-left py-3 text-sm font-semibold text-slate-500 uppercase tracking-wider w-1/2">Description</th>
              <th className="text-right py-3 text-sm font-semibold text-slate-500 uppercase tracking-wider">Qty</th>
              <th className="text-right py-3 text-sm font-semibold text-slate-500 uppercase tracking-wider">Rate</th>
              <th className="text-right py-3 text-sm font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {data.items.map((item) => (
              <tr key={item.id} className="border-b border-slate-50">
                <td className="py-4 text-slate-800 font-medium">
                  {item.description || 'Item description'}
                </td>
                <td className="py-4 text-right text-slate-600">{item.quantity}</td>
                <td className="py-4 text-right text-slate-600">{currencySymbol}{item.rate.toFixed(2)}</td>
                <td className="py-4 text-right text-slate-800 font-semibold">
                  {currencySymbol}{(item.quantity * item.rate).toFixed(2)}
                </td>
              </tr>
            ))}
            {data.items.length === 0 && (
                <tr className="border-b border-slate-50">
                    <td className="py-8 text-center text-slate-400 italic" colSpan={4}>
                        Add items to see them listed here
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="flex justify-end mb-16">
        <div className="w-64 space-y-3">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span className="font-medium">{currencySymbol}{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Tax ({data.taxRate}%)</span>
            <span className="font-medium">{currencySymbol}{taxAmount.toFixed(2)}</span>
          </div>
          <div className="border-t-2 border-slate-100 pt-3 flex justify-between items-center">
            <span className="text-lg font-bold text-slate-900">Total</span>
            <span className="text-xl font-bold text-blue-600">{currencySymbol}{total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Footer / Notes */}
      <div className="grid grid-cols-2 gap-12 border-t border-slate-100 pt-8">
        <div>
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Notes</h3>
          <p className="text-sm text-slate-600 whitespace-pre-line">
            {data.notes || 'No additional notes.'}
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Terms & Conditions</h3>
          <p className="text-sm text-slate-600 whitespace-pre-line">
            {data.terms || 'Payment due on receipt.'}
          </p>
        </div>
      </div>
      
      {/* Branding Footer */}
      <div className="absolute bottom-8 left-0 w-full text-center">
        <p className="text-xs text-slate-300">Generated by InvoiceFlow AI</p>
      </div>
    </div>
  );
};