import React, { useState } from 'react';
import { InvoiceData, LineItem, CURRENCIES } from '../types';
import { Plus, Trash2, Wand2, Sparkles, AlertCircle } from 'lucide-react';
import { generateInvoiceTerms, enhanceDescription } from '../services/geminiService';

interface InvoiceEditorProps {
  data: InvoiceData;
  onChange: (data: InvoiceData) => void;
}

export const InvoiceEditor: React.FC<InvoiceEditorProps> = ({ data, onChange }) => {
  const [isGeneratingTerms, setIsGeneratingTerms] = useState(false);
  const [enhancingItemId, setEnhancingItemId] = useState<string | null>(null);

  const handleChange = (field: keyof InvoiceData, value: any) => {
    onChange({ ...data, [field]: value });
  };

  const handleItemChange = (id: string, field: keyof LineItem, value: any) => {
    const newItems = data.items.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    );
    handleChange('items', newItems);
  };

  const addItem = () => {
    const newItem: LineItem = {
      id: crypto.randomUUID(),
      description: '',
      quantity: 1,
      rate: 0
    };
    handleChange('items', [...data.items, newItem]);
  };

  const removeItem = (id: string) => {
    handleChange('items', data.items.filter(item => item.id !== id));
  };

  const handleGenerateTerms = async () => {
    setIsGeneratingTerms(true);
    const terms = await generateInvoiceTerms(data.notes || "Standard professional services");
    handleChange('terms', terms);
    setIsGeneratingTerms(false);
  };

  const handleEnhanceItem = async (id: string, currentDesc: string) => {
    if (!currentDesc) return;
    setEnhancingItemId(id);
    const enhanced = await enhanceDescription(currentDesc);
    handleItemChange(id, 'description', enhanced.trim());
    setEnhancingItemId(null);
  };

  return (
    <div className="space-y-8 p-6 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 h-full overflow-y-auto transition-colors duration-200">
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <span className="w-8 h-8 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-lg flex items-center justify-center text-sm">1</span>
          Invoice Details
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Invoice Number</label>
            <input
              type="text"
              value={data.invoiceNumber}
              onChange={(e) => handleChange('invoiceNumber', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Currency</label>
            <select
              value={data.currency}
              onChange={(e) => handleChange('currency', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              {CURRENCIES.map(c => (
                <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Date</label>
            <input
              type="date"
              value={data.date}
              onChange={(e) => handleChange('date', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Due Date</label>
            <input
              type="date"
              value={data.dueDate}
              onChange={(e) => handleChange('dueDate', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
        </div>
      </div>

      <hr className="border-slate-100 dark:border-slate-700" />

      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
           <span className="w-8 h-8 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-lg flex items-center justify-center text-sm">2</span>
           From & To
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Sender (You)</h3>
            <input
              placeholder="Your Name / Business"
              value={data.senderName}
              onChange={(e) => handleChange('senderName', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
            <input
              placeholder="Email"
              type="email"
              value={data.senderEmail}
              onChange={(e) => handleChange('senderEmail', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
            <textarea
              placeholder="Address"
              value={data.senderAddress}
              onChange={(e) => handleChange('senderAddress', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-20 resize-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Client</h3>
            <input
              placeholder="Client Name"
              value={data.clientName}
              onChange={(e) => handleChange('clientName', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
            <input
              placeholder="Client Email"
              type="email"
              value={data.clientEmail}
              onChange={(e) => handleChange('clientEmail', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
            <textarea
              placeholder="Client Address"
              value={data.clientAddress}
              onChange={(e) => handleChange('clientAddress', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-20 resize-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
        </div>
      </div>

      <hr className="border-slate-100 dark:border-slate-700" />

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <span className="w-8 h-8 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-lg flex items-center justify-center text-sm">3</span>
            Items
          </h2>
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
             <AlertCircle size={14} /> AI enhancement available
          </div>
        </div>
        
        <div className="space-y-3">
          {data.items.map((item) => (
            <div key={item.id} className="flex gap-2 items-start group">
              <div className="flex-grow space-y-1">
                 <div className="flex gap-2">
                    <input
                      placeholder="Description"
                      value={item.description}
                      onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                    <button 
                      onClick={() => handleEnhanceItem(item.id, item.description)}
                      disabled={enhancingItemId === item.id || !item.description}
                      className={`p-2 text-slate-400 dark:text-slate-500 hover:text-purple-600 dark:hover:text-purple-400 transition-colors rounded-lg border border-transparent hover:border-purple-100 dark:hover:border-purple-900 hover:bg-purple-50 dark:hover:bg-purple-900/30 ${enhancingItemId === item.id ? 'animate-pulse text-purple-600 dark:text-purple-400' : ''}`}
                      title="Enhance with AI"
                    >
                      <Sparkles size={18} />
                    </button>
                 </div>
              </div>
              <div className="w-20">
                <input
                  type="number"
                  placeholder="Qty"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <div className="w-24">
                <input
                  type="number"
                  placeholder="Rate"
                  value={item.rate}
                  onChange={(e) => handleItemChange(item.id, 'rate', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>
              <button
                onClick={() => removeItem(item.id)}
                className="p-2 text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors mt-0.5"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
          <button
            onClick={addItem}
            className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 px-3 py-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors w-full justify-center border border-dashed border-blue-200 dark:border-blue-800"
          >
            <Plus size={16} /> Add Line Item
          </button>
        </div>
      </div>

      <div className="space-y-4">
         <div className="flex items-center gap-4">
             <div className="w-1/2">
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Tax Rate (%)</label>
                <input
                  type="number"
                  value={data.taxRate}
                  onChange={(e) => handleChange('taxRate', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
             </div>
         </div>
      </div>

      <hr className="border-slate-100 dark:border-slate-700" />

      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <span className="w-8 h-8 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-lg flex items-center justify-center text-sm">4</span>
            Notes & Terms
        </h2>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Notes</label>
            <textarea
              placeholder="Thanks for your business!"
              value={data.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-20 resize-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-400">Terms & Conditions</label>
                <button
                    onClick={handleGenerateTerms}
                    disabled={isGeneratingTerms}
                    className="flex items-center gap-1.5 text-xs font-medium text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/30 px-2 py-1 rounded transition-colors"
                >
                    {isGeneratingTerms ? (
                        <span className="animate-spin">⏳</span>
                    ) : (
                        <Wand2 size={14} />
                    )}
                    Generate with AI
                </button>
            </div>
            <textarea
              placeholder="Payment terms..."
              value={data.terms}
              onChange={(e) => handleChange('terms', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-24 resize-none bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>
        </div>
      </div>
    </div>
  );
};