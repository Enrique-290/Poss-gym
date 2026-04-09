import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wallet, 
  Lock, 
  Unlock, 
  History, 
  ArrowRight, 
  DollarSign, 
  CreditCard, 
  Landmark, 
  MoreHorizontal,
  Plus,
  X,
  CheckCircle2,
  Calendar,
  Clock
} from 'lucide-react';
import { CashSession, PaymentMethod, AppSettings } from '../types';

interface CashManagementProps {
  sessions: CashSession[];
  activeSession?: CashSession;
  settings: AppSettings;
  onOpen: (amount: number) => void;
  onClose: () => void;
}

export const CashManagement = ({ sessions, activeSession, settings, onOpen, onClose }: CashManagementProps) => {
  const [isOpeningModalOpen, setIsOpeningModalOpen] = useState(false);
  const [initialAmount, setInitialAmount] = useState<string>('');
  const currency = settings.business.currency;

  const formatPrice = (price: number) => {
    return `${currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '$'}${price.toFixed(2)}`;
  };

  const handleOpenCash = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(initialAmount);
    if (isNaN(amount) || amount < 0) {
      alert('Por favor ingresa un monto válido');
      return;
    }
    onOpen(amount);
    setIsOpeningModalOpen(false);
    setInitialAmount('');
  };

  const paymentMethods: { id: PaymentMethod; label: string; icon: any; color: string; bg: string }[] = [
    { id: 'efectivo', label: 'Efectivo', icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50' },
    { id: 'tarjeta', label: 'Tarjeta', icon: CreditCard, color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 'transferencia', label: 'Transferencia', icon: Landmark, color: 'text-purple-600', bg: 'bg-purple-50' },
    { id: 'otro', label: 'Otro', icon: MoreHorizontal, color: 'text-slate-600', bg: 'bg-slate-50' },
  ];

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Control de Caja</h2>
          <p className="text-slate-500 text-sm">Administra tus turnos y flujos de efectivo.</p>
        </div>
        
        {!activeSession ? (
          <button 
            onClick={() => setIsOpeningModalOpen(true)}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all"
          >
            <Unlock className="w-5 h-5" /> Abrir Caja
          </button>
        ) : (
          <button 
            onClick={() => {
              if (confirm('¿Estás seguro de cerrar la caja actual?')) {
                onClose();
              }
            }}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-2xl font-bold shadow-lg shadow-red-200 hover:bg-red-700 transition-all"
          >
            <Lock className="w-5 h-5" /> Cerrar Caja
          </button>
        )}
      </div>

      {/* Active Session Status */}
      {activeSession ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden"
        >
          <div className="p-6 bg-indigo-600 text-white flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
                <Unlock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-indigo-100 text-xs font-bold uppercase tracking-wider">Caja Abierta</p>
                <h3 className="text-xl font-black">Turno Actual: {activeSession.id}</h3>
              </div>
            </div>
            <div className="text-right">
              <p className="text-indigo-100 text-xs font-bold uppercase tracking-wider">Iniciado el</p>
              <p className="font-bold">{new Date(activeSession.openingDate).toLocaleString()}</p>
            </div>
          </div>
          
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-1">
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Monto Inicial</p>
              <p className="text-2xl font-black text-slate-900">{formatPrice(activeSession.initialAmount)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Ventas Totales</p>
              <p className="text-2xl font-black text-indigo-600">{formatPrice(activeSession.totalSales)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Ventas Realizadas</p>
              <p className="text-2xl font-black text-slate-900">{activeSession.salesCount}</p>
            </div>
            <div className="space-y-1">
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Esperado en Caja</p>
              <p className="text-2xl font-black text-green-600">{formatPrice(activeSession.initialAmount + activeSession.totalSales)}</p>
            </div>
          </div>

          <div className="px-8 pb-8">
            <div className="bg-slate-50 rounded-2xl p-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
              {paymentMethods.map(method => (
                <div key={method.id} className="flex items-center gap-3">
                  <div className={`${method.bg} p-2 rounded-xl`}>
                    <method.icon className={`w-4 h-4 ${method.color}`} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">{method.label}</p>
                    <p className="text-sm font-black text-slate-700">{formatPrice(activeSession.salesByMethod[method.id] || 0)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      ) : (
        <div className="bg-white p-12 rounded-3xl border border-dashed border-slate-200 text-center space-y-4">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
            <Lock className="w-10 h-10 text-slate-300" />
          </div>
          <div className="max-w-xs mx-auto">
            <h3 className="text-xl font-bold text-slate-800">Caja Cerrada</h3>
            <p className="text-slate-500 text-sm mt-2">Debes abrir caja antes de comenzar a registrar ventas en el punto de venta.</p>
          </div>
          <button 
            onClick={() => setIsOpeningModalOpen(true)}
            className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all"
          >
            Abrir Caja Ahora
          </button>
        </div>
      )}

      {/* History Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-slate-400" />
          <h3 className="font-bold text-slate-800">Historial de Cierres</h3>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">ID / Fecha</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Monto Inicial</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Ventas</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Total Esperado</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sessions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                      No hay registros de caja previos.
                    </td>
                  </tr>
                ) : (
                  sessions.map((session) => (
                    <tr key={session.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-slate-900">{session.id}</span>
                          <span className="text-[10px] text-slate-500 flex items-center gap-1">
                            <Calendar className="w-3 h-3" /> {new Date(session.openingDate).toLocaleDateString()}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 font-medium">
                        {formatPrice(session.initialAmount)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-indigo-600">{formatPrice(session.totalSales)}</span>
                          <span className="text-[10px] text-slate-400">{session.salesCount} ventas</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-black text-slate-900">
                        {formatPrice(session.initialAmount + session.totalSales)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          session.status === 'open' 
                            ? 'bg-green-50 text-green-600' 
                            : 'bg-slate-100 text-slate-500'
                        }`}>
                          {session.status === 'open' ? 'Abierta' : 'Cerrada'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Opening Modal */}
      <AnimatePresence>
        {isOpeningModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-indigo-600 text-white">
                <div className="flex items-center gap-2">
                  <Unlock className="w-5 h-5" />
                  <h3 className="font-bold">Apertura de Caja</h3>
                </div>
                <button onClick={() => setIsOpeningModalOpen(false)} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleOpenCash} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Monto Inicial en Efectivo</label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input 
                      type="number" 
                      step="0.01"
                      placeholder="0.00"
                      autoFocus
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl text-xl font-black transition-all outline-none"
                      value={initialAmount}
                      onChange={(e) => setInitialAmount(e.target.value)}
                      required
                    />
                  </div>
                  <p className="text-[10px] text-slate-400">Ingresa la cantidad de efectivo con la que inicias el turno.</p>
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsOpeningModalOpen(false)}
                    className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
                  >
                    Abrir Caja
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
