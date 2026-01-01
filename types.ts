
export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  type: 'Product' | 'Service';
}

export interface InvoiceData {
  invoiceNumber: string;
  date: string;
  dueDate: string;
  senderName: string;
  senderCompany: string;
  senderEmail: string;
  senderAddress: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  clientAddress: string;
  items: LineItem[];
  notes: string;
  taxRate: number;
  currency: string;
  logo?: string;
  signature?: string;
}

export type InvoiceAction = 
  | { type: 'UPDATE_FIELD'; field: keyof Omit<InvoiceData, 'items' | 'logo' | 'signature'>; value: string | number }
  | { type: 'ADD_ITEM' }
  | { type: 'UPDATE_ITEM'; id: string; field: keyof LineItem; value: string | number }
  | { type: 'REMOVE_ITEM'; id: string }
  | { type: 'SET_DATA'; data: Partial<InvoiceData> }
  | { type: 'SET_IMAGE'; field: 'logo' | 'signature'; value: string | undefined };
