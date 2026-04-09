import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Building2, 
  Palette, 
  Ticket, 
  Save, 
  RotateCcw, 
  Upload, 
  Image as ImageIcon,
  Phone,
  Mail,
  MapPin,
  Coins,
  Type,
  CheckCircle2,
  Trash2,
  Database,
  Download,
  FileJson,
  AlertTriangle
} from 'lucide-react';
import { AppSettings, BackupData, Member, MemberMembership, MembershipPlan, Product, Category, Sale, CashSession } from '../types';
import { downloadBackup, validateBackup } from '../lib/backupUtils';

interface SettingsProps {
  settings: AppSettings;
  onSave: (settings: AppSettings) => void;
  onReset: () => void;
  // Data for backup
  members: Member[];
  memberships: MemberMembership[];
  plans: MembershipPlan[];
  products: Product[];
  categories: Category[];
  sales: Sale[];
  cashSessions: CashSession[];
  onRestore: (data: BackupData) => void;
}

export const Settings = ({ 
  settings, 
  onSave, 
  onReset,
  members,
  memberships,
  plans,
  products,
  categories,
  sales,
  cashSessions,
  onRestore
}: SettingsProps) => {
  const [localSettings, setLocalSettings] = useState<AppSettings>(settings);
  const [activeTab, setActiveTab] = useState<'business' | 'theme' | 'ticket' | 'backup'>('business');
  const [showSuccess, setShowSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importFileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const backupData: BackupData = {
      meta: {
        version: '1.0.0',
        createdAt: new Date().toISOString(),
        app: 'GYM-POS'
      },
      members,
      memberships,
      plans,
      products,
      categories,
      sales,
      cashSessions,
      settings
    };
    downloadBackup(backupData);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!confirm('¿Estás seguro de importar este respaldo? Se SOBRESCRIBIRÁN todos los datos actuales del sistema (clientes, ventas, configuración, etc.). Esta acción no se puede deshacer.')) {
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        const validation = validateBackup(json);
        
        if (validation.isValid && validation.data) {
          onRestore(validation.data);
          alert('Respaldo restaurado con éxito. La aplicación se actualizará con los nuevos datos.');
          window.location.reload(); // Refresh to ensure all states are clean
        } else {
          alert(`Error de validación: ${validation.error}`);
        }
      } catch (error) {
        alert('Error al procesar el archivo. Asegúrate de que sea un archivo JSON válido.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleInputChange = (section: keyof AppSettings, field: string, value: any) => {
    setLocalSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleInputChange('business', 'logo', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = () => {
    handleInputChange('business', 'logo', undefined);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!localSettings.business.name.trim()) {
      alert('El nombre del negocio es obligatorio');
      return;
    }
    onSave(localSettings);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Configuración</h2>
          <p className="text-slate-500 text-sm">Personaliza tu sistema y datos del negocio</p>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Restaurar
          </button>
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all"
          >
            <Save className="w-4 h-4" />
            Guardar Cambios
          </button>
        </div>
      </div>

      {showSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl flex items-center gap-3"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span className="text-sm font-bold">Configuración guardada correctamente</span>
        </motion.div>
      )}

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar Tabs */}
        <div className="w-full md:w-64 space-y-2">
          {[
            { id: 'business', label: 'Negocio', icon: Building2 },
            { id: 'theme', label: 'Personalización', icon: Palette },
            { id: 'ticket', label: 'Tickets', icon: Ticket },
            { id: 'backup', label: 'Respaldo', icon: Database },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === tab.id 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-500 hover:bg-white hover:shadow-sm'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-white rounded-2xl border border-slate-100 shadow-sm p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {activeTab === 'business' && (
              <div className="space-y-6">
                <div className="flex flex-col items-center gap-4 p-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                  {localSettings.business.logo ? (
                    <div className="relative group">
                      <img 
                        src={localSettings.business.logo} 
                        alt="Logo" 
                        className="w-32 h-32 object-contain rounded-xl bg-white p-2 shadow-sm"
                      />
                      <button
                        type="button"
                        onClick={removeLogo}
                        className="absolute -top-2 -right-2 p-1.5 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-32 h-32 bg-white rounded-xl flex items-center justify-center border border-slate-200">
                      <ImageIcon className="w-10 h-10 text-slate-300" />
                    </div>
                  )}
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleLogoUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors shadow-sm"
                  >
                    <Upload className="w-4 h-4" />
                    {localSettings.business.logo ? 'Cambiar Logo' : 'Subir Logo'}
                  </button>
                  <p className="text-[10px] text-slate-400 font-medium">Recomendado: PNG o JPG cuadrado, máx 500KB</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Building2 className="w-3 h-3" /> Nombre del Negocio *
                    </label>
                    <input
                      type="text"
                      value={localSettings.business.name}
                      onChange={(e) => handleInputChange('business', 'name', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                      placeholder="Ej. Iron Gym"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Type className="w-3 h-3" /> Eslogan
                    </label>
                    <input
                      type="text"
                      value={localSettings.business.slogan || ''}
                      onChange={(e) => handleInputChange('business', 'slogan', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                      placeholder="Ej. Tu mejor versión"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Phone className="w-3 h-3" /> Teléfono
                    </label>
                    <input
                      type="tel"
                      value={localSettings.business.phone}
                      onChange={(e) => handleInputChange('business', 'phone', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                      placeholder="123 456 7890"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Mail className="w-3 h-3" /> Correo Electrónico
                    </label>
                    <input
                      type="email"
                      value={localSettings.business.email}
                      onChange={(e) => handleInputChange('business', 'email', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                      placeholder="contacto@gym.com"
                    />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <MapPin className="w-3 h-3" /> Dirección
                    </label>
                    <input
                      type="text"
                      value={localSettings.business.address}
                      onChange={(e) => handleInputChange('business', 'address', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                      placeholder="Calle Principal #123, Ciudad"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Coins className="w-3 h-3" /> Moneda
                    </label>
                    <select
                      value={localSettings.business.currency}
                      onChange={(e) => handleInputChange('business', 'currency', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                    >
                      <option value="MXN">MXN - Peso Mexicano</option>
                      <option value="USD">USD - Dólar Estadounidense</option>
                      <option value="EUR">EUR - Euro</option>
                      <option value="COP">COP - Peso Colombiano</option>
                      <option value="ARS">ARS - Peso Argentino</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Type className="w-3 h-3" /> Alias / Nombre Corto
                    </label>
                    <input
                      type="text"
                      value={localSettings.business.alias || ''}
                      onChange={(e) => handleInputChange('business', 'alias', e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500 transition-all"
                      placeholder="Ej. Iron"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'theme' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Color Principal</label>
                    <div className="flex items-center gap-4">
                      <input
                        type="color"
                        value={localSettings.theme.primaryColor}
                        onChange={(e) => handleInputChange('theme', 'primaryColor', e.target.value)}
                        className="w-16 h-16 rounded-xl cursor-pointer border-none p-0 overflow-hidden"
                      />
                      <div className="flex-1">
                        <input
                          type="text"
                          value={localSettings.theme.primaryColor}
                          onChange={(e) => handleInputChange('theme', 'primaryColor', e.target.value)}
                          className="w-full px-4 py-2 bg-slate-50 border-none rounded-xl text-sm font-mono font-bold"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Color Secundario</label>
                    <div className="flex items-center gap-4">
                      <input
                        type="color"
                        value={localSettings.theme.secondaryColor}
                        onChange={(e) => handleInputChange('theme', 'secondaryColor', e.target.value)}
                        className="w-16 h-16 rounded-xl cursor-pointer border-none p-0 overflow-hidden"
                      />
                      <div className="flex-1">
                        <input
                          type="text"
                          value={localSettings.theme.secondaryColor}
                          onChange={(e) => handleInputChange('theme', 'secondaryColor', e.target.value)}
                          className="w-full px-4 py-2 bg-slate-50 border-none rounded-xl text-sm font-mono font-bold"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                  <h4 className="text-sm font-bold text-slate-800 mb-4">Vista Previa de Botones</h4>
                  <div className="flex flex-wrap gap-4">
                    <button 
                      type="button"
                      style={{ backgroundColor: localSettings.theme.primaryColor }}
                      className="px-6 py-2 text-white rounded-xl text-xs font-bold shadow-lg opacity-90"
                    >
                      Botón Principal
                    </button>
                    <button 
                      type="button"
                      style={{ backgroundColor: localSettings.theme.secondaryColor }}
                      className="px-6 py-2 text-white rounded-xl text-xs font-bold shadow-lg opacity-90"
                    >
                      Botón Secundario
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white rounded-lg shadow-sm">
                      <Palette className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">Modo Oscuro</p>
                      <p className="text-[10px] text-slate-400 font-medium">Cambia la apariencia del sistema</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleInputChange('theme', 'darkMode', !localSettings.theme.darkMode)}
                    className={`w-12 h-6 rounded-full transition-colors relative ${
                      localSettings.theme.darkMode ? 'bg-indigo-600' : 'bg-slate-300'
                    }`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${
                      localSettings.theme.darkMode ? 'left-7' : 'left-1'
                    }`} />
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'ticket' && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Ticket className="w-3 h-3" /> Mensaje al final del ticket
                  </label>
                  <textarea
                    value={localSettings.ticket.footerMessage}
                    onChange={(e) => handleInputChange('ticket', 'footerMessage', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500 transition-all resize-none"
                    placeholder="Ej. ¡Gracias por tu preferencia! Vuelve pronto."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { id: 'showLogo', label: 'Mostrar Logo en Ticket', field: 'showLogo' },
                    { id: 'showAddress', label: 'Mostrar Dirección en Ticket', field: 'showAddress' },
                    { id: 'showPhone', label: 'Mostrar Teléfono en Ticket', field: 'showPhone' },
                  ].map((opt) => (
                    <div key={opt.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                      <span className="text-sm font-bold text-slate-700">{opt.label}</span>
                      <button
                        type="button"
                        onClick={() => handleInputChange('ticket', opt.field as any, !((localSettings.ticket as any)[opt.field]))}
                        className={`w-10 h-5 rounded-full transition-colors relative ${
                          (localSettings.ticket as any)[opt.field] ? 'bg-indigo-600' : 'bg-slate-300'
                        }`}
                      >
                        <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${
                          (localSettings.ticket as any)[opt.field] ? 'left-5.5' : 'left-0.5'
                        }`} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                  <h4 className="text-sm font-bold text-slate-800 mb-4">Vista Previa de Ticket</h4>
                  <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 max-w-[250px] mx-auto font-mono text-[10px] space-y-2">
                    <div className="text-center space-y-1">
                      {localSettings.ticket.showLogo && localSettings.business.logo && (
                        <img src={localSettings.business.logo} alt="Logo" className="w-10 h-10 mx-auto object-contain" />
                      )}
                      <p className="font-bold text-xs">{localSettings.business.name}</p>
                      {localSettings.ticket.showAddress && <p>{localSettings.business.address}</p>}
                      {localSettings.ticket.showPhone && <p>Tel: {localSettings.business.phone}</p>}
                    </div>
                    <div className="border-t border-dashed border-slate-300 pt-2">
                      <div className="flex justify-between">
                        <span>PRODUCTO X1</span>
                        <span>$100.00</span>
                      </div>
                    </div>
                    <div className="border-t border-dashed border-slate-300 pt-2 font-bold flex justify-between">
                      <span>TOTAL</span>
                      <span>$100.00</span>
                    </div>
                    <div className="text-center pt-4 italic">
                      {localSettings.ticket.footerMessage}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'backup' && (
              <div className="space-y-8">
                <div className="p-6 bg-indigo-50 rounded-3xl border border-indigo-100 flex flex-col md:flex-row items-center gap-6">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm shrink-0">
                    <Database className="w-8 h-8 text-indigo-600" />
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <h4 className="text-lg font-black text-slate-900">Exportar Datos</h4>
                    <p className="text-sm text-slate-500">Descarga una copia completa de toda tu información (clientes, ventas, inventario y configuración) en un archivo JSON.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExport}
                    className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all"
                  >
                    <Download className="w-5 h-5" />
                    Exportar JSON
                  </button>
                </div>

                <div className="p-6 bg-white rounded-3xl border-2 border-dashed border-slate-200 flex flex-col md:flex-row items-center gap-6">
                  <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center shrink-0">
                    <FileJson className="w-8 h-8 text-slate-400" />
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <h4 className="text-lg font-black text-slate-900">Importar Respaldo</h4>
                    <p className="text-sm text-slate-500">Restaura tu información desde un archivo de respaldo previamente exportado. <span className="text-red-500 font-bold">Esto reemplazará todos los datos actuales.</span></p>
                  </div>
                  <div>
                    <input
                      type="file"
                      ref={importFileRef}
                      onChange={handleImport}
                      accept=".json"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => importFileRef.current?.click()}
                      className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl font-bold shadow-lg shadow-slate-200 hover:bg-slate-800 transition-all"
                    >
                      <Upload className="w-5 h-5" />
                      Seleccionar Archivo
                    </button>
                  </div>
                </div>

                <div className="p-6 bg-amber-50 rounded-3xl border border-amber-100 flex items-start gap-4">
                  <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-1" />
                  <div className="space-y-2">
                    <h5 className="font-bold text-amber-900">Información Importante</h5>
                    <ul className="text-sm text-amber-800 space-y-1 list-disc pl-4">
                      <li>Los respaldos son archivos de texto en formato JSON.</li>
                      <li>No intentes modificar el archivo manualmente ya que podría corromperse.</li>
                      <li>Al importar, el sistema se reiniciará para aplicar los cambios.</li>
                      <li>Se recomienda realizar un respaldo antes de cada importación importante.</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
