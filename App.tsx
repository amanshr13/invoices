
import React, { useState, useReducer, useCallback, useRef } from 'react';
import { InvoiceData, InvoiceAction, LineItem } from './types';
import { INITIAL_INVOICE_DATA, CURRENCIES } from './constants';
import InvoicePreview from './components/InvoicePreview';
import { parseInvoicePrompt, generateNotes } from './services/geminiService';

const invoiceReducer = (state: InvoiceData, action: InvoiceAction): InvoiceData => {
  switch (action.type) {
    case 'UPDATE_FIELD':
      return { ...state, [action.field]: action.value };
    case 'ADD_ITEM':
      return {
        ...state,
        items: [
          ...state.items,
          { id: Math.random().toString(36).substr(2, 9), description: '', quantity: 1, unitPrice: 0, type: 'Product' }
        ]
      };
    case 'UPDATE_ITEM':
      return {
        ...state,
        items: state.items.map(item =>
          item.id === action.id ? { ...item, [action.field]: action.value } : item
        )
      };
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.id)
      };
    case 'SET_DATA':
      return { ...state, ...action.data };
    case 'SET_IMAGE':
      return { ...state, [action.field]: action.value };
    default:
      return state;
  }
};

const App: React.FC = () => {
  const [state, dispatch] = useReducer(invoiceReducer, INITIAL_INVOICE_DATA);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const sigInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'logo' | 'signature') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        dispatch({ type: 'SET_IMAGE', field, value: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownloadPdf = useCallback(() => {
    const element = document.getElementById('invoice-render-target');
    if (!element) return;
    
    const opt = {
      margin: 0,
      filename: `Invoice_${state.invoiceNumber}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    // @ts-ignore
    window.html2pdf().from(element).set(opt).save();
  }, [state.invoiceNumber]);

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Invoice_${state.invoiceNumber}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleMagicFill = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiLoading(true);
    const parsedData = await parseInvoicePrompt(aiPrompt);
    if (parsedData.items) {
      const itemsWithIds = parsedData.items.map(item => ({
        ...item,
        id: Math.random().toString(36).substr(2, 9)
      })) as LineItem[];
      dispatch({ type: 'SET_DATA', data: { ...parsedData, items: itemsWithIds } });
    } else {
      dispatch({ type: 'SET_DATA', data: parsedData });
    }
    setIsAiLoading(false);
    setAiPrompt('');
  };

  const handleAiNotes = async () => {
    setIsAiLoading(true);
    const notes = await generateNotes(state);
    dispatch({ type: 'UPDATE_FIELD', field: 'notes', value: notes });
    setIsAiLoading(false);
  };

  const inputClass = "w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 font-medium placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none shadow-sm cursor-pointer";
  const labelClass = "block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5 ml-1";

  return (
    <div className="min-h-screen bg-[#fcfdfe] flex flex-col">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 px-6 py-4 flex justify-between items-center shadow-sm no-print">
        <div className="flex items-center">
          <span className="text-2xl font-[900] text-black tracking-tightest uppercase leading-none">INVOICE</span>
        </div>
        <div className="flex items-center space-x-3">
          <button 
            onClick={handleDownloadJson}
            className="px-4 py-2 text-sm font-bold text-slate-600 hover:text-slate-900 transition-colors"
          >
            Export JSON
          </button>
          <button 
            onClick={handleDownloadPdf}
            className="px-6 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all shadow-md active:scale-95"
          >
            Download PDF
          </button>
        </div>
      </header>

      <main className="flex-1 container mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* Editor Side */}
        <div className="space-y-8 no-print overflow-y-auto max-h-[calc(100vh-120px)] pb-12 pr-2 custom-scrollbar">
          
          {/* Brand Assets Section */}
          <section className="bg-white border-2 border-indigo-50 p-6 rounded-3xl shadow-sm space-y-4">
             <h2 className="text-xs font-black text-indigo-600 uppercase tracking-[0.2em] mb-4 flex items-center">
              <span className="mr-2">📁</span> Brand Assets
            </h2>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className={labelClass}>Business Logo</label>
                <div 
                  onClick={() => logoInputRef.current?.click()}
                  className="h-32 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-all overflow-hidden bg-white"
                >
                  {state.logo ? (
                    <img src={state.logo} className="h-full w-full object-contain p-2" alt="Logo preview" />
                  ) : (
                    <>
                      <svg className="w-8 h-8 text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Upload Logo</span>
                    </>
                  )}
                </div>
                <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'logo')} />
                {state.logo && <button onClick={() => dispatch({type: 'SET_IMAGE', field: 'logo', value: undefined})} className="text-[10px] text-red-500 font-bold mt-2 uppercase tracking-tighter">Remove</button>}
              </div>
              <div>
                <label className={labelClass}>Authorized Signature</label>
                <div 
                  onClick={() => sigInputRef.current?.click()}
                  className="h-32 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-all overflow-hidden bg-white"
                >
                  {state.signature ? (
                    <img src={state.signature} className="h-full w-full object-contain p-2" alt="Signature preview" />
                  ) : (
                    <>
                      <svg className="w-8 h-8 text-slate-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Upload Sign</span>
                    </>
                  )}
                </div>
                <input ref={sigInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, 'signature')} />
                {state.signature && <button onClick={() => dispatch({type: 'SET_IMAGE', field: 'signature', value: undefined})} className="text-[10px] text-red-500 font-bold mt-2 uppercase tracking-tighter">Remove</button>}
              </div>
            </div>
          </section>

          {/* AI Magic Section */}
          <section className="bg-white border-2 border-indigo-50 p-6 rounded-3xl shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
               <svg className="w-20 h-20 text-indigo-600" fill="currentColor" viewBox="0 0 24 24"><path d="M7.5 5.6L10 7 8.6 4.5 10 2 7.5 3.4 5 2l1.4 2.5L5 7zm12 9.8L17 14l1.4 2.5L17 19l2.5-1.4L22 19l-1.4-2.5L22 14zM22 2l-2.5 1.4L17 2l1.4 2.5L17 7l2.5-1.4L22 7l-1.4-2.5zm-7.63 5.29c-.39-.39-1.02-.39-1.41 0L1.29 18.96c-.39.39-.39 1.02 0 1.41l2.34 2.34c.39.39 1.02.39 1.41 0L16.7 11.05c.39-.39.39-1.02 0-1.41l-2.33-2.35zm-1.03 5.49l-2.12-2.12 2.44-2.44 2.12 2.12-2.44 2.44z"/></svg>
            </div>
            <h2 className="text-xs font-black text-indigo-600 uppercase tracking-[0.2em] mb-4 flex items-center">
              <span className="mr-2">✨</span> AI Smart Fill
            </h2>
            <div className="flex flex-col space-y-4 relative z-10">
              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Describe your invoice (e.g. '5 hours of consulting for Acme Corp at $100/hr')"
                className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white text-slate-900 font-medium placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 outline-none transition-all h-24 text-sm"
              />
              <button 
                onClick={handleMagicFill}
                disabled={isAiLoading || !aiPrompt}
                className="w-full py-3 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-100 disabled:opacity-50 transition-all active:scale-95"
              >
                {isAiLoading ? 'Synthesizing...' : 'Populate Invoice'}
              </button>
            </div>
          </section>

          {/* Form Content */}
          <div className="space-y-10">
            
            {/* Header Details */}
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-4">Document Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={labelClass}>Invoice Number</label>
                  <input 
                    value={state.invoiceNumber}
                    onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'invoiceNumber', value: e.target.value })}
                    className={inputClass}
                    placeholder="INV-0000"
                  />
                </div>
                <div>
                  <label className={labelClass}>Currency</label>
                  <select 
                    value={state.currency}
                    onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'currency', value: e.target.value })}
                    className={inputClass}
                  >
                    {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Issue Date</label>
                  <input 
                    type="date"
                    value={state.date}
                    onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'date', value: e.target.value })}
                    onClick={(e) => e.currentTarget.showPicker()}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Due Date</label>
                  <input 
                    type="date"
                    value={state.dueDate}
                    onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'dueDate', value: e.target.value })}
                    onClick={(e) => e.currentTarget.showPicker()}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Parties */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-4">From (Sender)</h3>
                <div>
                  <label className={labelClass}>Full Name</label>
                  <input placeholder="Your Name" value={state.senderName} onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'senderName', value: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Company Name</label>
                  <input placeholder="Your Company" value={state.senderCompany} onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'senderCompany', value: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Business Address</label>
                  <textarea placeholder="Street, City, Zip" value={state.senderAddress} onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'senderAddress', value: e.target.value })} className={`${inputClass} h-24 resize-none`} />
                </div>
              </div>

              <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-4">Bill To (Client)</h3>
                <div>
                  <label className={labelClass}>Client Name</label>
                  <input placeholder="Contact Name" value={state.clientName} onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'clientName', value: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Client Company</label>
                  <input placeholder="Acme Inc." value={state.clientCompany} onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'clientCompany', value: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Client Address</label>
                  <textarea placeholder="Client Office Address" value={state.clientAddress} onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'clientAddress', value: e.target.value })} className={`${inputClass} h-24 resize-none`} />
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
              <div className="flex justify-between items-center border-b border-slate-50 pb-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Line Items</h3>
                <button 
                  onClick={() => dispatch({ type: 'ADD_ITEM' })}
                  className="px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-black uppercase tracking-wider hover:bg-indigo-100 transition-colors flex items-center"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
                  Add Row
                </button>
              </div>
              
              <div className="space-y-4">
                {state.items.map((item) => (
                  <div key={item.id} className="grid grid-cols-12 gap-3 p-4 bg-slate-50/50 rounded-2xl group relative transition-all border border-transparent hover:border-slate-200">
                    <div className="col-span-12 md:col-span-5">
                      <label className={labelClass}>Description</label>
                      <input 
                        value={item.description}
                        onChange={(e) => dispatch({ type: 'UPDATE_ITEM', id: item.id, field: 'description', value: e.target.value })}
                        className={inputClass}
                        placeholder="Service/Product name"
                      />
                    </div>
                    <div className="col-span-4 md:col-span-2">
                      <label className={labelClass}>Type</label>
                      <select 
                        value={item.type}
                        onChange={(e) => dispatch({ type: 'UPDATE_ITEM', id: item.id, field: 'type', value: e.target.value as 'Product' | 'Service' })}
                        className={inputClass}
                      >
                        <option value="Product">Product</option>
                        <option value="Service">Service</option>
                      </select>
                    </div>
                    <div className="col-span-3 md:col-span-2">
                      <label className={labelClass}>Qty</label>
                      <input 
                        type="number"
                        value={item.quantity}
                        onChange={(e) => dispatch({ type: 'UPDATE_ITEM', id: item.id, field: 'quantity', value: Number(e.target.value) })}
                        className={`${inputClass} text-center`}
                      />
                    </div>
                    <div className="col-span-5 md:col-span-3">
                      <label className={labelClass}>Unit Price</label>
                      <input 
                        type="number"
                        value={item.unitPrice}
                        onChange={(e) => dispatch({ type: 'UPDATE_ITEM', id: item.id, field: 'unitPrice', value: Number(e.target.value) })}
                        className={`${inputClass} text-right`}
                      />
                    </div>
                    <button 
                      onClick={() => dispatch({ type: 'REMOVE_ITEM', id: item.id })}
                      className="absolute -right-3 -top-3 opacity-0 group-hover:opacity-100 transition-opacity bg-white border border-red-100 p-2 text-red-500 hover:bg-red-50 rounded-full shadow-lg"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Extras */}
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className={labelClass}>Notes & Terms</label>
                    <button 
                      onClick={handleAiNotes}
                      className="text-[10px] font-black uppercase text-indigo-600 tracking-wider hover:underline"
                    >
                      ✨ AI Polish
                    </button>
                  </div>
                  <textarea 
                    value={state.notes}
                    onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'notes', value: e.target.value })}
                    className={`${inputClass} h-32 resize-none`}
                    placeholder="Payment terms, bank details..."
                  />
                </div>
                <div>
                  <label className={labelClass}>Tax Rate (%)</label>
                  <div className="relative">
                    <input 
                      type="number"
                      value={state.taxRate}
                      onChange={(e) => dispatch({ type: 'UPDATE_FIELD', field: 'taxRate', value: Number(e.target.value) })}
                      className={`${inputClass} pl-10`}
                    />
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Preview Side */}
        <div className="sticky top-24 hidden lg:block overflow-y-auto max-h-[calc(100vh-120px)] custom-scrollbar pb-12 pr-2">
           <div className="scale-[0.85] origin-top rounded-3xl overflow-hidden shadow-2xl shadow-indigo-100">
             <InvoicePreview data={state} containerId="invoice-render-target" />
           </div>
        </div>

        {/* Mobile Preview Modal */}
        <div className="lg:hidden fixed bottom-8 left-1/2 -translate-x-1/2 z-40 no-print">
            <button 
              onClick={() => {
                const preview = document.getElementById('mobile-preview');
                preview?.classList.toggle('hidden');
              }}
              className="px-8 py-4 bg-slate-900 text-white rounded-full shadow-2xl font-black text-xs uppercase tracking-[0.2em] flex items-center space-x-3 active:scale-95 transition-transform"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
              <span>Preview</span>
            </button>
        </div>

        <div id="mobile-preview" className="hidden fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 lg:hidden p-4 overflow-y-auto pt-20 no-print">
            <div className="flex justify-end mb-4 sticky top-0 z-10">
               <button 
                onClick={() => document.getElementById('mobile-preview')?.classList.add('hidden')}
                className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-xl active:scale-90 transition-transform"
               >
                 <svg className="w-6 h-6 text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
               </button>
            </div>
            <InvoicePreview data={state} containerId="invoice-render-target-mobile" />
        </div>

        {/* Hidden Preview for PDF Generation */}
        <div className="fixed -left-[10000px] top-0 pointer-events-none">
           <InvoicePreview data={state} containerId="invoice-render-target" />
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e5e7eb;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #d1d5db;
        }
        ::placeholder {
          color: #94a3b8;
          opacity: 1;
        }
        /* Maximum contrast date picker indicator */
        input[type="date"]::-webkit-calendar-picker-indicator {
          cursor: pointer;
          display: block;
          width: 24px;
          height: 24px;
          padding: 6px;
          border-radius: 8px;
          background-color: #0f172a; /* Near-black background */
          border: 1px solid #0f172a;
          /* Force icon to be white for high visibility on dark background */
          filter: invert(1) brightness(2); 
          opacity: 1;
          transition: all 0.2s;
        }
        input[type="date"]::-webkit-calendar-picker-indicator:hover {
          background-color: #4f46e5;
          border-color: #4f46e5;
          filter: none; /* Icon returns to black if background is light, but here we keep it simple */
          transform: scale(1.1);
        }
        input[type="date"] {
          position: relative;
        }
      `}</style>
    </div>
  );
};

export default App;
