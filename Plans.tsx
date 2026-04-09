import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, ShieldCheck, Star, Plus, Edit2, Trash2, X, Calendar, DollarSign, FileText } from 'lucide-react';
import { MembershipPlan, AppSettings } from '../types';

interface PlansProps {
  plans: MembershipPlan[];
  settings: AppSettings;
  onAdd: (plan: MembershipPlan) => void;
  onUpdate: (id: string, updates: Partial<MembershipPlan>) => void;
  onDelete: (id: string) => void;
}

export const Plans = ({ plans, settings, onAdd, onUpdate, onDelete }: PlansProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  const currency = settings.business.currency;

  const formatPrice = (price: number) => {
    return `${currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '$'}${price.toFixed(2)}`;
  };
  const [formData, setFormData] = useState({
    name: '',
    durationInDays: 30,
    price: 0,
    description: '',
    color: 'bg-indigo-500'
  });

  const handleOpenModal = (plan?: MembershipPlan) => {
    if (plan) {
      setEditingPlan(plan);
      setFormData({
        name: plan.name,
        durationInDays: plan.durationInDays,
        price: plan.price,
        description: plan.description || '',
        color: plan.color || 'bg-indigo-500'
      });
    } else {
      setEditingPlan(null);
      setFormData({
        name: '',
        durationInDays: 30,
        price: 0,
        description: '',
        color: 'bg-indigo-500'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      alert('El nombre es obligatorio');
      return;
    }
    if (formData.durationInDays < 1) {
      alert('La duración debe ser de al menos 1 día');
      return;
    }
    if (formData.price < 0) {
      alert('El precio no puede ser negativo');
      return;
    }

    if (editingPlan) {
      onUpdate(editingPlan.id, formData);
    } else {
      onAdd({
        id: `plan_${Date.now()}`,
        ...formData
      });
    }
    setIsModalOpen(false);
  };

  const colors = [
    'bg-slate-500', 'bg-blue-500', 'bg-indigo-500', 'bg-purple-600', 
    'bg-pink-500', 'bg-rose-500', 'bg-orange-500', 'bg-amber-500'
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-3xl font-black text-slate-900">Tipos de Membresía</h3>
          <p className="text-slate-500">Configura los planes que ofreces en tu gimnasio.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-200"
        >
          <Plus className="w-5 h-5" /> Nuevo Plan
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan, i) => (
          <motion.div 
            key={plan.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col group"
          >
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div className={`${plan.color || 'bg-indigo-500'} w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg`}>
                  {plan.durationInDays <= 1 ? <Zap className="w-6 h-6" /> : plan.durationInDays <= 30 ? <ShieldCheck className="w-6 h-6" /> : <Star className="w-6 h-6" />}
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => handleOpenModal(plan)}
                    className="p-2 bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => {
                      if(confirm('¿Estás seguro de eliminar este plan?')) onDelete(plan.id);
                    }}
                    className="p-2 bg-slate-50 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <h4 className="text-xl font-bold text-slate-900 mb-1">{plan.name}</h4>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-4">
                {plan.durationInDays} Días de Vigencia
              </p>
              
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-4xl font-black text-slate-900">{formatPrice(plan.price)}</span>
              </div>
              
              {plan.description && (
                <p className="text-sm text-slate-500 line-clamp-2 mb-4">
                  {plan.description}
                </p>
              )}
            </div>
            <div className="px-8 py-4 bg-slate-50 border-t border-slate-100 mt-auto">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                <Calendar className="w-3 h-3" />
                <span>Vigencia: {plan.durationInDays} días</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Modal for Add/Edit */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
                <h3 className="text-xl font-black text-slate-900">
                  {editingPlan ? 'Editar Plan' : 'Nuevo Plan de Membresía'}
                </h3>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Nombre del Plan</label>
                    <div className="relative">
                      <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input 
                        required
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="Ej: Mensualidad Pro"
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Duración (Días)</label>
                      <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input 
                          required
                          type="number"
                          min="1"
                          value={formData.durationInDays}
                          onChange={(e) => setFormData({...formData, durationInDays: parseInt(e.target.value)})}
                          className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-all"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Precio ({currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '$'})</label>
                      <div className="relative">
                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input 
                          required
                          type="number"
                          step="0.01"
                          min="0"
                          value={formData.price}
                          onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value)})}
                          className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Descripción (Opcional)</label>
                    <textarea 
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      placeholder="Detalles del plan..."
                      rows={3}
                      className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-all resize-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Color Distintivo</label>
                    <div className="flex flex-wrap gap-3">
                      {colors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setFormData({...formData, color})}
                          className={`w-8 h-8 rounded-full ${color} transition-all ${
                            formData.color === color ? 'ring-4 ring-slate-200 scale-110' : 'hover:scale-110'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-200"
                  >
                    {editingPlan ? 'Guardar Cambios' : 'Crear Plan'}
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
