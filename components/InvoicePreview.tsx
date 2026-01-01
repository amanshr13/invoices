
import React from 'react';
import { InvoiceData } from '../types';
import { CURRENCIES } from '../constants';

interface InvoicePreviewProps {
  data: InvoiceData;
  containerId: string;
}

const InvoicePreview: React.FC<InvoicePreviewProps> = ({ data, containerId }) => {
  const subtotal = data.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
  const taxAmount = (subtotal * data.taxRate) / 100;
  const total = subtotal + taxAmount;
  const currencySymbol = CURRENCIES.find(c => c.code === data.currency)?.symbol || '$';

  return (
    <div 
      id={containerId} 
      className="bg-white p-10 md:p-16 shadow-none md:shadow-2xl rounded-none md:rounded-lg mx-auto"
      style={{ minHeight: '1056px', width: '100%', maxWidth: '816px', color: '#1e293b' }}
    >
      <div className="absolute top-0 right-0 w-1/3 h-2 bg-indigo-600"></div>

      <div className="flex justify-between items-start mb-16">
        <div>
          {/* Removed Commercial Document badge as requested */}
          <h1 className="text-5xl font-black text-slate-900 tracking-tightest">INVOICE</h1>
          <p className="text-slate-500 mt-2 font-bold tracking-widest text-sm uppercase">No. {data.invoiceNumber}</p>
        </div>
        <div className="text-right">
          {/* Display uploaded business logo in place of the blue icon */}
          {data.logo && (
             <img src={data.logo} alt="Business Logo" className="h-20 object-contain ml-auto mb-4" />
          )}
          
          <p className="font-black text-slate-900 text-xl leading-tight">{data.senderCompany || data.senderName || 'Sender Name'}</p>
          <p className="text-slate-500 whitespace-pre-wrap max-w-[240px] mt-2 text-sm leading-relaxed">{data.senderAddress}</p>
          <p className="text-indigo-600 font-bold text-sm mt-1">{data.senderEmail}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-12 mb-16 pt-12 border-t border-slate-100">
        <div>
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Recipient</h3>
          <p className="font-black text-slate-900 text-lg leading-tight">{data.clientName || 'Valued Client'}</p>
          {data.clientCompany && <p className="text-slate-600 font-bold mt-1">{data.clientCompany}</p>}
          <p className="text-slate-500 whitespace-pre-wrap mt-2 text-sm leading-relaxed">{data.clientAddress}</p>
        </div>
        <div className="text-right flex flex-col items-end space-y-4">
          <div>
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Issue Date</h3>
            <p className="text-slate-900 font-black">{data.date}</p>
          </div>
          <div>
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Payment Deadline</h3>
            <p className="text-slate-900 font-black">{data.dueDate}</p>
          </div>
        </div>
      </div>

      <div className="mb-16">
        <table className="w-full">
          <thead>
            <tr className="border-b-4 border-slate-900 text-left">
              <th className="py-4 text-[10px] font-black text-slate-900 uppercase tracking-widest">Description</th>
              <th className="py-4 text-[10px] font-black text-slate-900 uppercase tracking-widest w-24 text-center">Type</th>
              <th className="py-4 text-[10px] font-black text-slate-900 uppercase tracking-widest w-20 text-center">Qty</th>
              <th className="py-4 text-[10px] font-black text-slate-900 uppercase tracking-widest w-32 text-right">Price</th>
              <th className="py-4 text-[10px] font-black text-slate-900 uppercase tracking-widest w-32 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.items.map((item) => (
              <tr key={item.id}>
                <td className="py-6 pr-4">
                  <p className="text-slate-900 font-black leading-tight">{item.description || 'Untitled Item'}</p>
                </td>
                <td className="py-6 text-center">
                  <span className={`text-[9px] px-2.5 py-1 rounded font-black uppercase tracking-wider ${item.type === 'Service' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-700'}`}>
                    {item.type}
                  </span>
                </td>
                <td className="py-6 text-center text-slate-600 font-bold">{item.quantity}</td>
                <td className="py-6 text-right text-slate-600 font-bold">
                  {currencySymbol}{item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>
                <td className="py-6 text-right text-slate-900 font-black">
                  {currencySymbol}{(item.quantity * item.unitPrice).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end pt-8 border-t-2 border-slate-50 mb-20">
        <div className="w-full md:w-80 space-y-4">
          <div className="flex justify-between items-center px-2">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Subtotal</span>
            <span className="font-bold text-slate-900">{currencySymbol}{subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>
          {data.taxRate > 0 && (
            <div className="flex justify-between items-center px-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tax ({data.taxRate}%)</span>
              <span className="font-bold text-slate-900">{currencySymbol}{taxAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
          )}
          <div className="flex justify-between items-center bg-slate-900 text-white p-6 rounded-2xl shadow-xl shadow-slate-200">
            <span className="text-xs font-black uppercase tracking-[0.2em]">Grand Total</span>
            <span className="text-3xl font-black">{currencySymbol}{total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-4">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Notes & Terms</h4>
          <p className="text-slate-500 text-xs leading-relaxed whitespace-pre-wrap font-medium">{data.notes || 'Default payment terms apply.'}</p>
        </div>
        <div className="text-right flex flex-col justify-end">
          <div className="mb-4">
            {data.signature ? (
              <img src={data.signature} alt="Authorized Signature" className="h-16 object-contain ml-auto mb-2" />
            ) : (
              <div className="w-32 h-px bg-slate-200 ml-auto mb-2"></div>
            )}
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Authorized Signature</p>
          </div>
          <p className="text-[10px] text-slate-400 font-medium">Thank you for your valued partnership.</p>
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;
