import React from 'react';
import { motion } from 'motion/react';
import { X, Printer, CheckCircle2 } from 'lucide-react';
import { Sale, Member, AppSettings } from '../types';

interface TicketViewProps {
  sale: Sale;
  member?: Member;
  settings: AppSettings;
  onClose: () => void;
}

export const TicketView = ({ sale, member, settings, onClose }: TicketViewProps) => {
  const handlePrint = () => {
    window.print();
  };

  const { business, ticket } = settings;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm print:bg-white print:p-0">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh] print:shadow-none print:rounded-none print:max-w-none print:max-h-none print:static"
      >
        {/* Header - Hidden on print */}
        <div 
          className="p-4 border-b border-slate-100 flex items-center justify-between text-white print:hidden"
          style={{ backgroundColor: settings.theme.primaryColor }}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            <h3 className="font-bold">Comprobante de Venta</h3>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={handlePrint}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors flex items-center gap-2 text-sm font-bold"
            >
              <Printer className="w-4 h-4" /> Imprimir
            </button>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Ticket Content */}
        <div className="flex-1 overflow-y-auto p-8 font-mono text-sm print:overflow-visible print:p-4">
          <div className="text-center space-y-2 mb-8">
            {ticket.showLogo && business.logo && (
              <img src={business.logo} alt="Logo" className="w-16 h-16 mx-auto object-contain mb-2" />
            )}
            <h1 className="text-2xl font-black tracking-tighter text-slate-900">{business.name}</h1>
            {business.slogan && <p className="text-slate-500 text-[10px]">{business.slogan}</p>}
            
            <div className="text-[10px] text-slate-500 mt-2">
              {ticket.showAddress && business.address && <p>{business.address}</p>}
              {ticket.showPhone && business.phone && <p>Tel: {business.phone}</p>}
              {business.email && <p>{business.email}</p>}
            </div>
            
            <div className="w-full border-b border-dashed border-slate-300 my-4" />
          </div>

          <div className="space-y-1 mb-6">
            <div className="flex justify-between">
              <span className="text-slate-500">Folio:</span>
              <span className="font-bold text-slate-900">{sale.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Fecha:</span>
              <span className="text-slate-900">{new Date(sale.date).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Hora:</span>
              <span className="text-slate-900">{new Date(sale.date).toLocaleTimeString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Cliente:</span>
              <span className="text-slate-900 truncate max-w-[200px]">{sale.memberName}</span>
            </div>
          </div>

          <div className="w-full border-b border-dashed border-slate-300 my-4" />

          <div className="space-y-4 mb-8">
            <div className="grid grid-cols-12 gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              <span className="col-span-6">Descripción</span>
              <span className="col-span-2 text-center">Cant</span>
              <span className="col-span-4 text-right">Subtotal</span>
            </div>
            {sale.items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 text-xs">
                <div className="col-span-6 flex flex-col">
                  <span className="font-bold text-slate-900 truncate">{item.name}</span>
                  <span className="text-[10px] text-slate-400">${item.price.toFixed(2)} c/u</span>
                </div>
                <span className="col-span-2 text-center text-slate-600">x{item.quantity}</span>
                <span className="col-span-4 text-right font-bold text-slate-900">
                  ${(item.quantity * item.price).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="w-full border-b border-dashed border-slate-300 my-4" />

          <div className="space-y-2">
            <div className="flex justify-between text-lg font-black text-slate-900">
              <span>TOTAL</span>
              <span>${sale.total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Método de Pago:</span>
              <span className="font-bold text-slate-900 uppercase">{sale.paymentMethod}</span>
            </div>
          </div>

          <div className="mt-12 text-center space-y-4">
            <p className="text-[10px] text-slate-400 italic">{ticket.footerMessage}</p>
            <div className="flex justify-center">
              <div className="w-32 h-1 bg-slate-100 rounded-full" />
            </div>
          </div>
        </div>

        {/* Footer - Hidden on print */}
        <div className="p-6 bg-slate-50 border-t border-slate-100 print:hidden">
          <button 
            onClick={onClose}
            className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-all"
          >
            Cerrar Ticket
          </button>
        </div>
      </motion.div>

      {/* Print Styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * {
            visibility: hidden;
          }
          .print\\:bg-white, .print\\:bg-white * {
            visibility: visible;
          }
          .print\\:bg-white {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          @page {
            margin: 0;
            size: auto;
          }
        }
      `}} />
    </div>
  );
};
