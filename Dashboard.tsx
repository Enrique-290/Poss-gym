import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  ShoppingCart, 
  TrendingUp, 
  Clock, 
  Package, 
  Calendar, 
  AlertTriangle, 
  Wallet,
  CreditCard,
  Landmark,
  MoreHorizontal,
  ArrowRight,
  CheckCircle2,
  XCircle,
  BarChart3,
  Box
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Member, Sale, Product, MemberMembership, CashSession, PaymentMethod, DashboardMetrics, DashboardAlert, AppSettings } from '../types';

interface DashboardProps {
  members: Member[];
  sales: Sale[];
  products: Product[];
  memberships: MemberMembership[];
  activeSession: CashSession | null;
  settings: AppSettings;
}

type TimeFilter = 'today' | '7days' | 'all';

export const Dashboard = ({ members, sales, products, memberships, activeSession, settings }: DashboardProps) => {
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('today');
  const currency = settings.business.currency;

  const formatPrice = (price: number) => {
    return `${currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '$'}${price.toFixed(2)}`;
  };

  const filteredSales = useMemo(() => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    return sales.filter(sale => {
      if (timeFilter === 'today') return sale.date.startsWith(today);
      if (timeFilter === '7days') return new Date(sale.date) >= sevenDaysAgo;
      return true;
    });
  }, [sales, timeFilter]);

  const metrics = useMemo((): DashboardMetrics => {
    const periodTotal = filteredSales.reduce((sum, s) => sum + s.total, 0);
    const overallTotal = sales.reduce((sum, s) => sum + s.total, 0);
    const lowStockCount = products.filter(p => p.stock > 0 && p.stock <= p.minStock).length;
    const outOfStockCount = products.filter(p => p.stock === 0).length;
    const activeMemberships = memberships.filter(m => m.status === 'activa' || m.status === 'próxima a vencer').length;

    return {
      periodTotal,
      periodCount: filteredSales.length,
      overallTotal,
      totalClients: members.length,
      totalProducts: products.length,
      activeMemberships,
      lowStockCount,
      outOfStockCount
    };
  }, [filteredSales, sales, products, memberships, members]);

  const paymentSummary = useMemo(() => {
    return filteredSales.reduce((acc, sale) => {
      acc[sale.paymentMethod] = (acc[sale.paymentMethod] || 0) + sale.total;
      return acc;
    }, {} as Record<PaymentMethod, number>);
  }, [filteredSales]);

  const alerts = useMemo((): DashboardAlert[] => {
    const list: DashboardAlert[] = [];
    
    if (metrics.outOfStockCount > 0) {
      list.push({
        type: 'error',
        message: `${metrics.outOfStockCount} productos agotados`,
        icon: XCircle,
        color: 'text-red-600',
        bg: 'bg-red-50'
      });
    }

    if (metrics.lowStockCount > 0) {
      list.push({
        type: 'warning',
        message: `${metrics.lowStockCount} productos con bajo stock`,
        icon: AlertTriangle,
        color: 'text-orange-600',
        bg: 'bg-orange-50'
      });
    }

    const expiring = memberships.filter(m => m.status === 'próxima a vencer');
    if (expiring.length > 0) {
      list.push({
        type: 'info',
        message: `${expiring.length} membresías por vencer`,
        icon: Calendar,
        color: 'text-blue-600',
        bg: 'bg-blue-50'
      });
    }

    if (!activeSession) {
      list.push({
        type: 'warning',
        message: 'Caja cerrada',
        icon: Wallet,
        color: 'text-slate-600',
        bg: 'bg-slate-50'
      });
    }

    return list;
  }, [metrics, memberships, activeSession]);

  const recentSales = useMemo(() => {
    return [...sales]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [sales]);

  const chartData = useMemo(() => {
    const days = ['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab'];
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d;
    });

    return last7Days.map(date => {
      const dateStr = date.toISOString().split('T')[0];
      const daySales = sales
        .filter(s => s.date.startsWith(dateStr))
        .reduce((sum, s) => sum + s.total, 0);
      
      return {
        name: days[date.getDay()],
        sales: daySales
      };
    });
  }, [sales]);

  const paymentMethodIcons: Record<PaymentMethod, any> = {
    efectivo: Wallet,
    tarjeta: CreditCard,
    transferencia: Landmark,
    otro: MoreHorizontal
  };

  const getFilterLabel = () => {
    if (timeFilter === 'today') return 'Hoy';
    if (timeFilter === '7days') return 'Últimos 7 Días';
    return 'Todo el Tiempo';
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Panel de Control</h2>
          <p className="text-slate-500 text-sm">Métricas reales basadas en tu actividad</p>
        </div>
        
        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
          {(['today', '7days', 'all'] as TimeFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => setTimeFilter(f)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                timeFilter === f ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              {f === 'today' ? 'Hoy' : f === '7days' ? '7 Días' : 'Todo'}
            </button>
          ))}
        </div>
      </div>

      {/* Alerts Section */}
      {alerts.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {alerts.map((alert, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className={`${alert.bg} ${alert.color} p-3 rounded-xl border border-current/10 flex items-center gap-3`}
            >
              <alert.icon className="w-5 h-5 shrink-0" />
              <span className="text-xs font-bold tracking-tight">{alert.message}</span>
            </motion.div>
          ))}
        </div>
      )}

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-50 p-3 rounded-xl">
              <ShoppingCart className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-full uppercase">{getFilterLabel()}</span>
          </div>
          <h3 className="text-slate-500 text-xs font-bold uppercase tracking-widest">Ventas</h3>
          <p className="text-3xl font-black text-slate-900 mt-1">{metrics.periodCount}</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-50 p-3 rounded-xl">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-[10px] font-black text-green-600 bg-green-50 px-2 py-1 rounded-full uppercase">{getFilterLabel()}</span>
          </div>
          <h3 className="text-slate-500 text-xs font-bold uppercase tracking-widest">Recaudado</h3>
          <p className="text-3xl font-black text-slate-900 mt-1">{formatPrice(metrics.periodTotal)}</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-purple-50 p-3 rounded-xl">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <h3 className="text-slate-500 text-xs font-bold uppercase tracking-widest">Clientes Totales</h3>
          <p className="text-3xl font-black text-slate-900 mt-1">{metrics.totalClients}</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-orange-50 p-3 rounded-xl">
              <Calendar className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <h3 className="text-slate-500 text-xs font-bold uppercase tracking-widest">Membresías Activas</h3>
          <p className="text-3xl font-black text-slate-900 mt-1">{metrics.activeMemberships}</p>
        </motion.div>
      </div>

      {/* Secondary Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 p-6 rounded-2xl shadow-lg flex items-center justify-between">
          <div>
            <h3 className="text-slate-400 text-xs font-bold uppercase tracking-widest">Total Histórico</h3>
            <p className="text-2xl font-black text-white mt-1">{formatPrice(metrics.overallTotal)}</p>
          </div>
          <div className="bg-white/10 p-3 rounded-xl">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <h3 className="text-slate-500 text-xs font-bold uppercase tracking-widest">Productos</h3>
            <p className="text-2xl font-black text-slate-900 mt-1">{metrics.totalProducts}</p>
          </div>
          <div className="bg-slate-50 p-3 rounded-xl">
            <Package className="w-6 h-6 text-slate-400" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <h3 className="text-slate-500 text-xs font-bold uppercase tracking-widest">Bajo Stock</h3>
            <p className={`text-2xl font-black mt-1 ${metrics.lowStockCount > 0 ? 'text-orange-600' : 'text-slate-900'}`}>
              {metrics.lowStockCount}
            </p>
          </div>
          <div className={`${metrics.lowStockCount > 0 ? 'bg-orange-50' : 'bg-slate-50'} p-3 rounded-xl transition-colors`}>
            <Box className={`w-6 h-6 ${metrics.lowStockCount > 0 ? 'text-orange-600' : 'text-slate-400'}`} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800">Ventas de la Semana</h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="sales" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-6">Métodos de Pago</h3>
          <div className="space-y-4">
            {(['efectivo', 'tarjeta', 'transferencia', 'otro'] as PaymentMethod[]).map((method) => {
              const amount = paymentSummary[method] || 0;
              const percentage = metrics.periodTotal > 0 ? (amount / metrics.periodTotal) * 100 : 0;
              const Icon = paymentMethodIcons[method];
              
              return (
                <div key={method} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-slate-50 rounded-lg">
                        <Icon className="w-4 h-4 text-slate-500" />
                      </div>
                      <span className="font-bold text-slate-700 capitalize">{method}</span>
                    </div>
                    <span className="font-black text-slate-900">{formatPrice(amount)}</span>
                  </div>
                  <div className="h-2 bg-slate-50 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      className="h-full bg-indigo-500 rounded-full"
                    />
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="mt-8 p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Estado de Caja</span>
              <div className={`w-2 h-2 rounded-full ${activeSession ? 'bg-green-500' : 'bg-slate-400'}`} />
            </div>
            <p className="text-sm font-bold text-indigo-900">
              {activeSession ? `Abierta: ${formatPrice(activeSession.initialAmount + activeSession.totalSales)}` : 'Cerrada'}
            </p>
          </div>
        </div>
      </div>

      {/* Recent Sales */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800">Ventas Recientes</h3>
          <button className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:underline">
            Ver historial <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Folio</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Cliente</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Método</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Fecha</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {recentSales.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    No hay ventas recientes.
                  </td>
                </tr>
              ) : (
                recentSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs font-bold text-slate-900">{sale.id}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 truncate max-w-[150px]">{sale.memberName}</td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] font-bold uppercase px-2 py-1 bg-slate-100 rounded-lg text-slate-600">
                        {sale.paymentMethod}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {new Date(sale.date).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right font-black text-slate-900">
                      {formatPrice(sale.total)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
