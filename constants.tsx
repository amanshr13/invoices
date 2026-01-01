
import { InvoiceData } from './types';

export const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'INR', symbol: '₹' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'JPY', symbol: '¥' },
  { code: 'CAD', symbol: 'CA$' },
];

export const INITIAL_INVOICE_DATA: InvoiceData = {
  invoiceNumber: 'INV-' + Math.floor(Math.random() * 100000).toString().padStart(5, '0'),
  date: new Date().toISOString().split('T')[0],
  dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  senderName: '',
  senderCompany: '',
  senderEmail: '',
  senderAddress: '',
  clientName: '',
  clientCompany: '',
  clientEmail: '',
  clientAddress: '',
  items: [
    { id: '1', description: 'Web Development Services', quantity: 1, unitPrice: 1500, type: 'Service' as const }
  ],
  notes: 'Thank you for your business!',
  taxRate: 0,
  currency: 'USD',
  logo: undefined,
  signature: undefined
};
