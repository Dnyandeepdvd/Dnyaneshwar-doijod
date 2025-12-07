import React, { useState, useEffect } from 'react';
import { InvoiceData, SavedInvoice } from './types';
import { InvoiceEditor } from './components/InvoiceEditor';
import { InvoicePreview } from './components/InvoicePreview';
import { Printer, FileDown, Rocket, Github, Save, FolderOpen, X, Trash2, Check, Clock, Moon, Sun } from 'lucide-react';

const INITIAL_DATA: InvoiceData = {
  invoiceNumber: 'INV-2024-001',
  date: new Date().toISOString().split('T')[0],
  dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  currency: 'USD',
  senderName: '',
  senderEmail: '',
  senderAddress: '',
  clientName: '',
  clientEmail: '',
  clientAddress: '',
  items: [
    { id: '1', description: 'Web Development Services', quantity: 40, rate: 100 },
    { id: '2', description: 'UI/UX Design Phase', quantity: 15, rate: 120 }
  ],
  taxRate: 10,
  notes: 'Thank you for your business. It was a pleasure working with you.',
  terms: 'Please pay within 14 days. Late payments are subject to a 5% fee.'
};

const App: React.FC = () => {
  const [data, setData] = useState<InvoiceData>(INITIAL_DATA);
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  
  // Persistence State
  const [savedInvoices, setSavedInvoices] = useState<SavedInvoice[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('invoiceflow_saves');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });
  
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('invoiceflow_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });
  
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isLoadModalOpen, setIsLoadModalOpen] = useState(false);
  const [saveName, setSaveName] = useState('');

  // Apply Theme
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('invoiceflow_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('invoiceflow_theme', 'light');
    }
  }, [isDarkMode]);

  const handlePrint = () => {
    window.print();
  };

  const handleSavePreset = () => {
    if (!saveName.trim()) return;
    
    const newPreset: SavedInvoice = {
      id: crypto.randomUUID(),
      name: saveName,
      lastModified: Date.now(),
      data: { ...data } // Deep copy ideally, but spread is ok for this structure
    };
    
    const updated = [newPreset, ...savedInvoices];
    setSavedInvoices(updated);
    localStorage.setItem('invoiceflow_saves', JSON.stringify(updated));
    setSaveName('');
    setIsSaveModalOpen(false);
  };

  const handleLoadPreset = (preset: SavedInvoice) => {
    setData(preset.data);
    setIsLoadModalOpen(false);
  };

  const handleDeletePreset = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedInvoices.filter(i => i.id !== id);
    setSavedInvoices(updated);
    localStorage.setItem('invoiceflow_saves', JSON.stringify(updated));
  };

  const formatDate = (ms: number) => {
    return new Date(ms).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row font-sans text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Sidebar / Editor - Hidden when printing */}
      <div className={`w-full md:w-1/2 lg:w-5/12 bg-slate-50 dark:bg-slate-900 flex flex-col h-screen no-print transition-colors duration-200 ${activeTab === 'preview' ? 'hidden md:flex' : 'flex'}`}>
        <header className="px-6 py-4 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center shrink-0 z-10 transition-colors duration-200">
          <div className="flex items-center gap-2">
             <div className="bg-blue-600 p-2 rounded-lg shadow-sm">
                <Rocket className="text-white w-5 h-5" />
             </div>
             <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight hidden sm:block">InvoiceFlow</h1>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>
            <button 
              onClick={() => setIsLoadModalOpen(true)}
              className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm font-medium"
              title="Saved Presets"
            >
              <FolderOpen size={18} />
              <span className="hidden sm:inline">Presets</span>
            </button>
            <button 
              onClick={() => setIsSaveModalOpen(true)}
              className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm font-medium"
              title="Save Preset"
            >
              <Save size={18} />
              <span className="hidden sm:inline">Save</span>
            </button>
          </div>
        </header>

        <div className="flex-grow overflow-hidden relative">
           <div className="h-full overflow-y-auto p-4 md:p-6 custom-scrollbar">
              <InvoiceEditor data={data} onChange={setData} />
           </div>
        </div>

        {/* Mobile Tab Switcher */}
        <div className="md:hidden bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 p-2 flex justify-around shrink-0">
           <button 
             onClick={() => setActiveTab('edit')}
             className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${activeTab === 'edit' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}
           >
             Editor
           </button>
           <button 
             onClick={() => setActiveTab('preview')}
             className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${activeTab === 'preview' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}
           >
             Preview
           </button>
        </div>
      </div>

      {/* Preview Area - Full screen when printing */}
      <div className={`w-full md:w-1/2 lg:w-7/12 bg-slate-200/50 dark:bg-slate-950 h-screen overflow-y-auto relative print:w-full print:bg-white print:h-auto print:overflow-visible transition-colors duration-200 ${activeTab === 'edit' ? 'hidden md:block' : 'block'}`}>
        
        {/* Floating Actions */}
        <div className="fixed top-4 right-6 flex gap-3 z-50 no-print">
            <button 
              onClick={handlePrint}
              className="bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 shadow-sm border border-slate-200 dark:border-slate-700 px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all"
            >
              <Printer size={18} />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button 
              onClick={handlePrint}
              className="bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/20 px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-all"
            >
              <FileDown size={18} />
              <span className="hidden sm:inline">Download PDF</span>
            </button>
        </div>

        <div className="p-4 md:p-8 lg:p-12 min-h-full flex items-start justify-center">
           <InvoicePreview data={data} />
        </div>
      </div>

      {/* Save Modal */}
      {isSaveModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200 border border-slate-200 dark:border-slate-700">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Save Preset</h3>
                <button onClick={() => setIsSaveModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  <X size={20} />
                </button>
              </div>
              <p className="text-slate-600 dark:text-slate-400 mb-4 text-sm">Give your invoice preset a name to easily load it later.</p>
              <input
                autoFocus
                placeholder="e.g., Client A Template"
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSavePreset()}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none mb-6 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
              />
              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setIsSaveModalOpen(false)}
                  className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg font-medium text-sm"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSavePreset}
                  disabled={!saveName.trim()}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <Check size={16} /> Save Preset
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Load Modal */}
      {isLoadModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[80vh] border border-slate-200 dark:border-slate-700">
            <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center shrink-0">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Saved Presets</h3>
              <button onClick={() => setIsLoadModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X size={20} />
              </button>
            </div>
            
            <div className="overflow-y-auto p-2">
              {savedInvoices.length === 0 ? (
                <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                  <FolderOpen size={48} className="mx-auto mb-3 text-slate-300 dark:text-slate-600" />
                  <p>No saved presets found.</p>
                  <p className="text-xs mt-1">Save your current invoice to see it here.</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {savedInvoices.map((invoice) => (
                    <div 
                      key={invoice.id}
                      onClick={() => handleLoadPreset(invoice)}
                      className="group flex items-center justify-between p-3 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg cursor-pointer transition-colors border border-transparent hover:border-blue-100 dark:hover:border-blue-800/50"
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 p-2 rounded-lg shrink-0">
                          <Rocket size={18} />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-medium text-slate-800 dark:text-slate-200 truncate">{invoice.name}</h4>
                          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                             <Clock size={12} />
                             <span>{formatDate(invoice.lastModified)}</span>
                             <span>•</span>
                             <span>{invoice.data.currency} {invoice.data.items.reduce((acc, i) => acc + (i.quantity * i.rate), 0).toFixed(0)}</span>
                          </div>
                        </div>
                      </div>
                      <button 
                        onClick={(e) => handleDeletePreset(invoice.id, e)}
                        className="p-2 text-slate-400 hover:text-red-600 dark:text-slate-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                        title="Delete Preset"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-700 text-center text-xs text-slate-500 dark:text-slate-400 shrink-0">
              Presets are saved to your browser's local storage.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;