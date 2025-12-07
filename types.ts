export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  date: string;
  dueDate: string;
  currency: string;
  
  senderName: string;
  senderEmail: string;
  senderAddress: string;
  
  clientName: string;
  clientEmail: string;
  clientAddress: string;
  
  items: LineItem[];
  taxRate: number;
  notes: string;
  terms: string;
}

export interface SavedInvoice {
  id: string;
  name: string;
  lastModified: number;
  data: InvoiceData;
}

export const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'CAD', symbol: '$' },
  { code: 'AUD', symbol: '$' },
  { code: 'JPY', symbol: '¥' },
  { code: 'INR', symbol: '₹' },
];