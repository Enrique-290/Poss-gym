import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  Wallet, 
  CreditCard, 
  Landmark, 
  MoreHorizontal,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  Eye
} from 'lucide-react';
import { Sale, Member, PaymentMethod, AppSettings } from '../types';
import { TicketView } from '../components/TicketView';

interface ReportsProps {
  sales: Sale[];
  members: Member[];
  settings: AppSettings;
}

type DateFilter = 'today' | 'all';

export const Reports = ({ sales, members, settings }: ReportsProps) => {
  const [dateFilter, setDateFilter] = useState<DateFilter>('today');
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const currency = settings.business.currency;

  const formatPrice = (price: number) => {
    return `${currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '$'}${price.toFixed(2)}`;
  };

  const filteredSales = useMemo(() => {
    if (dateFilter === 'all') return sales;
    
    const today = new Date().toISOString().split('T')[0];
    return sales.filter(sale => sale.date.startsWith(today));
  }, [sales, dateFilter]);

  const summary = useMemo(() => {
    const total = filteredSales.reduce((sum, s) => sum + s.total, 0);
    const count = filteredSales.length;
    
    const byMethod = filteredSales.reduce((acc, sale) => {
      acc[sale.paymentMethod] = (acc[sale.paymentMethod] || 0) + sale.total;
      return acc;
    }, {} as Record<PaymentMethod, number>);

    return { total, count, byMethod };
  }, [filteredSales]);

  const paymentMethods: { id: PaymentMethod; label: string; icon: any; color: string; bg: string }[] = [
    { id: 'efectivo', label: 'Efectivo', icon: Wallet, color: 'text-green-600', bg: 'bg-green-50' },
    { id: 'tarjeta', label: 'Tarjeta', icon: CreditCard, color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 'transferencia', label: 'Transferencia', icon: Landmark, color: 'text-purple-600', bg: 'bg-purple-50' },
    { id: 'otro', label: 'Otro', icon: MoreHorizontal, color: 'text-slate-600', bg: 'bg-slate-50' },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Reporte de Ventas</h2>
          <p className="text-slate-500 text-sm">Resumen de ingresos y transacciones</p>
        </div>
        
        <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
          <button 
            onClick={() => setDateFilter('today')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              dateFilter === 'today' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            Hoy
          </button>
          <button 
            onClick={() => setDateFilter('all')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              dateFilter === 'all' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            Todos
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-indigo-50 p-3 rounded-xl">
              <TrendingUp className="w-6 h-6 text-indigo-600" />
            </div>
            <span className="flex items-center gap-1 text-xs font-bold text-green-500 bg-green-50 px-2 py-1 rounded-full">
              <ArrowUpRight className="w-3 h-3" /> 100%
            </span>
          </div>
          <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">Total Vendido</h3>
          <p className="text-3xl font-black text-slate-900 mt-1">{formatPrice(summary.total)}</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-50 p-3 rounded-xl">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">Transacciones</h3>
          <p className="text-3xl font-black text-slate-900 mt-1">{summary.count}</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-purple-50 p-3 rounded-xl">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <h3 className="text-slate-500 text-sm font-medium uppercase tracking-wider">Periodo</h3>
          <p className="text-xl font-bold text-slate-900 mt-1 capitalize">
            {dateFilter === 'today' ? 'Hoy' : 'Histórico Total'}
          </p>
        </motion.div>
      </div>

      {/* Payment Methods Breakdown */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {paymentMethods.map((method, i) => (
          <motion.div 
            key={method.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 + (i * 0.05) }}
            className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className={`${method.bg} p-2 rounded-lg`}>
                <method.icon className={`w-4 h-4 ${method.color}`} />
              </div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">{method.label}</span>
            </div>
            <p className="text-xl font-black text-slate-900">{formatPrice(summary.byMethod[method.id] || 0)}</p>
          </motion.div>
        ))}
      </div>

      {/* Sales List */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800 text-lg">Detalle de Ventas</h3>
          <div className="flex items-center gap-2 text-xs text-slate-400 font-bold uppercase">
            <Filter className="w-3 h-3" /> {filteredSales.length} Registros
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Folio</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Fecha / Hora</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Cliente</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Método</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Total</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Ticket</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    No hay ventas registradas en este periodo.
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale) => {
                  return (
                    <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs font-bold text-slate-900">{sale.id}</td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-900">{new Date(sale.date).toLocaleDateString()}</div>
                        <div className="text-[10px] text-slate-400">{new Date(sale.date).toLocaleTimeString()}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {sale.memberName}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[10px] font-bold uppercase px-2 py-1 bg-slate-100 rounded-lg text-slate-600">
                          {sale.paymentMethod}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-900">{formatPrice(sale.total)}</td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => setSelectedSale(sale)}
                          className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ticket Modal */}
      {selectedSale && (
        <TicketView 
          sale={selectedSale}
          member={members.find(m => m.id === selectedSale.memberId)}
          settings={settings}
          onClose={() => setSelectedSale(null)}
        />
      )}
    </div>
  );
};
