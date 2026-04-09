import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Calendar, 
  User, 
  CreditCard, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  Filter,
  Plus,
  X,
  ArrowRight
} from 'lucide-react';
import { MemberMembership, Member, MembershipPlan, MembershipStatus } from '../types';

interface MembershipsProps {
  memberships: MemberMembership[];
  members: Member[];
  plans: MembershipPlan[];
  onAssign: (memberId: string, planId: string) => void;
}

export const Memberships = ({ memberships, members, plans, onAssign }: MembershipsProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<MembershipStatus | 'all'>('all');
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  
  const [assignData, setAssignData] = useState({
    memberId: '',
    planId: ''
  });

  const filteredMemberships = memberships.filter(m => {
    const matchesSearch = 
      m.memberName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.planName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || m.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status: MembershipStatus) => {
    switch (status) {
      case 'activa': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'próxima a vencer': return <AlertCircle className="w-4 h-4 text-orange-500" />;
      case 'vencida': return <XCircle className="w-4 h-4 text-red-500" />;
    }
  };

  const getStatusStyles = (status: MembershipStatus) => {
    switch (status) {
      case 'activa': return 'bg-green-50 text-green-700 border-green-100';
      case 'próxima a vencer': return 'bg-orange-50 text-orange-700 border-orange-100';
      case 'vencida': return 'bg-red-50 text-red-700 border-red-100';
    }
  };

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignData.memberId || !assignData.planId) {
      alert('Por favor selecciona un miembro y un plan');
      return;
    }
    onAssign(assignData.memberId, assignData.planId);
    setIsAssignModalOpen(false);
    setAssignData({ memberId: '', planId: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-3xl font-black text-slate-900">Membresías Asignadas</h3>
          <p className="text-slate-500">Control de vigencias y estados de tus clientes.</p>
        </div>
        <button 
          onClick={() => setIsAssignModalOpen(true)}
          className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-200"
        >
          <Plus className="w-5 h-5" /> Asignar Membresía
        </button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center text-green-600">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Activas</span>
          </div>
          <p className="text-3xl font-black text-slate-900">
            {memberships.filter(m => m.status === 'activa').length}
          </p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center text-orange-600">
              <AlertCircle className="w-5 h-5" />
            </div>
            <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Por Vencer</span>
          </div>
          <p className="text-3xl font-black text-slate-900">
            {memberships.filter(m => m.status === 'próxima a vencer').length}
          </p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center text-red-600">
              <XCircle className="w-5 h-5" />
            </div>
            <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Vencidas</span>
          </div>
          <p className="text-3xl font-black text-slate-900">
            {memberships.filter(m => m.status === 'vencida').length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input 
            type="text"
            placeholder="Buscar por miembro o plan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as MembershipStatus | 'all')}
            className="bg-slate-50 border-none rounded-xl px-4 py-2 text-sm font-bold text-slate-600 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">Todos los Estados</option>
            <option value="activa">Activas</option>
            <option value="próxima a vencer">Próximas a Vencer</option>
            <option value="vencida">Vencidas</option>
          </select>
        </div>
      </div>

      {/* Memberships List */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Miembro</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Plan</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Vigencia</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Estado</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Precio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredMemberships.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <CreditCard className="w-12 h-12 opacity-20" />
                      <p className="font-bold">No se encontraron membresías</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredMemberships.map((m) => (
                  <motion.tr 
                    key={m.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-slate-50/50 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600">
                          <User className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-slate-900">{m.memberName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-600">{m.planName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <Calendar className="w-3 h-3" />
                          <span>{new Date(m.startDate).toLocaleDateString()}</span>
                          <ArrowRight className="w-3 h-3" />
                          <span className="font-bold text-slate-700">{new Date(m.endDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400">
                          <Clock className="w-3 h-3" />
                          <span>Vence en {Math.ceil((new Date(m.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} días</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${getStatusStyles(m.status)}`}>
                        {getStatusIcon(m.status)}
                        {m.status}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-black text-slate-900">${m.price.toFixed(2)}</span>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Assign Modal */}
      <AnimatePresence>
        {isAssignModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAssignModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-xl font-black text-slate-900">Asignar Membresía</h3>
                <button onClick={() => setIsAssignModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleAssign} className="p-6 space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Seleccionar Miembro</label>
                    <select 
                      required
                      value={assignData.memberId}
                      onChange={(e) => setAssignData({...assignData, memberId: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="">Elegir Miembro...</option>
                      {members.map(m => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Seleccionar Plan</label>
                    <select 
                      required
                      value={assignData.planId}
                      onChange={(e) => setAssignData({...assignData, planId: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="">Elegir Plan...</option>
                      {plans.map(p => (
                        <option key={p.id} value={p.id}>{p.name} (${p.price} - {p.durationInDays} días)</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsAssignModalOpen(false)}
                    className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-200"
                  >
                    Asignar Ahora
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
