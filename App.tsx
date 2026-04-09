import { useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  ShoppingCart, 
  Settings, 
  Bell, 
  LogOut, 
  Menu,
  CreditCard as CardIcon,
  History,
  Package,
  Calendar,
  BarChart3,
  Wallet as CashIcon,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useGymData } from './hooks/useGymData';
import { usePWAInstall } from './hooks/usePWAInstall';
import { Dashboard } from './views/Dashboard';
import { Members } from './views/Members';
import { POS } from './views/POS';
import { Plans } from './views/Plans';
import { SalesHistory } from './views/SalesHistory';
import { Inventory } from './views/Inventory';
import { Memberships } from './views/Memberships';
import { Reports } from './views/Reports';
import { CashManagement } from './views/CashManagement';
import { Settings as SettingsView } from './views/Settings';
import { AddMemberModal } from './components/AddMemberModal';
import { TicketView } from './components/TicketView';
import { PaymentMethod, Sale, AppSettings } from './types';

type View = 'dashboard' | 'members' | 'pos' | 'sales' | 'plans' | 'inventory' | 'memberships' | 'reports' | 'cash' | 'settings';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [lastSale, setLastSale] = useState<Sale | null>(null);

  const { isInstallable, handleInstallClick } = usePWAInstall();

  const {
    members,
    products,
    plans,
    categories,
    assignedMemberships,
    cart,
    sales,
    settings,
    addMember,
    updateMember,
    deleteMember,
    addProduct,
    updateProduct,
    deleteProduct,
    addPlan,
    updatePlan,
    deletePlan,
    assignMembership,
    addCategory,
    updateCategory,
    deleteCategory,
    addToCart,
    removeFromCart,
    processSale,
    cashSessions,
    activeSession,
    openCashSession,
    closeCashSession,
    setSettings,
    resetSettings,
    restoreBackup
  } = useGymData();

  const handleCheckout = (paymentMethod: PaymentMethod) => {
    const result = processSale(selectedCustomerId, paymentMethod);
    
    if (result.success && result.sale) {
      setLastSale(result.sale);
      setSelectedCustomerId(null);
    } else {
      alert(`Error: ${result.message}`);
    }
  };

  const businessName = settings.business.alias || settings.business.name;

  return (
    <div className={`min-h-screen bg-slate-50 flex font-sans text-slate-900 ${settings.theme.darkMode ? 'dark' : ''}`}>
      {/* Sidebar Overlay for Mobile */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ 
          width: isSidebarOpen ? 260 : (window.innerWidth > 768 ? 80 : 0),
          x: isSidebarOpen || window.innerWidth > 768 ? 0 : -260
        }}
        className={`bg-white border-r border-slate-200 flex flex-col fixed md:sticky top-0 h-screen z-50 transition-all duration-300 ${
          isSidebarOpen ? 'w-[260px]' : 'w-0 md:w-[80px]'
        }`}
      >
        <div className="p-6 flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 overflow-hidden"
            style={{ backgroundColor: settings.theme.primaryColor }}
          >
            {settings.business.logo ? (
              <img src={settings.business.logo} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <LayoutDashboard className="text-white w-6 h-6" />
            )}
          </div>
          {isSidebarOpen && <h1 className="font-black text-xl tracking-tight text-slate-900 truncate">{businessName}</h1>}
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'members', label: 'Miembros', icon: Users },
            { id: 'pos', label: 'Punto de Venta', icon: ShoppingCart },
            { id: 'cash', label: 'Control de Caja', icon: CashIcon },
            { id: 'memberships', label: 'Membresías', icon: Calendar },
            { id: 'reports', label: 'Reportes', icon: BarChart3 },
            { id: 'inventory', label: 'Inventario', icon: Package },
            { id: 'sales', label: 'Historial Ventas', icon: History },
            { id: 'plans', label: 'Tipos de Planes', icon: CardIcon },
            { id: 'settings', label: 'Configuración', icon: Settings },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setCurrentView(item.id as View);
                if (window.innerWidth <= 768) setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                currentView === item.id 
                  ? 'bg-indigo-50 text-indigo-600 font-bold' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {isSidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-2">
          {isInstallable && (
            <button 
              onClick={handleInstallClick}
              className="w-full flex items-center gap-3 px-4 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
            >
              <Download className="w-5 h-5 shrink-0" />
              {isSidebarOpen && <span>Instalar App</span>}
            </button>
          )}
          <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all">
            <LogOut className="w-5 h-5 shrink-0" />
            {isSidebarOpen && <span>Cerrar Sesión</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-white border-b border-slate-200 h-20 flex items-center justify-between px-6 sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5 text-slate-500" />
            </button>
            <div className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden" style={{ backgroundColor: settings.theme.primaryColor }}>
              {settings.business.logo ? (
                <img src={settings.business.logo} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <LayoutDashboard className="text-white w-5 h-5" />
              )}
            </div>
            <h2 className="font-bold text-slate-800 text-lg capitalize truncate max-w-[150px] sm:max-w-none">{currentView === 'dashboard' ? businessName : currentView}</h2>
          </div>

          <div className="flex items-center gap-4">
            {isInstallable && (
              <button 
                onClick={handleInstallClick}
                className="md:hidden flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white rounded-full text-[10px] font-bold shadow-sm"
              >
                <Download className="w-3 h-3" />
                Instalar
              </button>
            )}
            <div className="hidden sm:flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs font-medium text-slate-600">Sistema Online</span>
            </div>
            <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-all relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
            </button>
            <div className="h-8 w-[1px] bg-slate-200 mx-2" />
            <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setCurrentView('settings')}>
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{businessName}</p>
                <p className="text-xs text-slate-500">Administrador</p>
              </div>
              <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center border-2 border-transparent group-hover:border-indigo-100 transition-all overflow-hidden">
                {settings.business.logo ? (
                  <img src={settings.business.logo} alt="Admin" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <img src="https://picsum.photos/seed/admin/100/100" alt="Admin" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                )}
              </div>
            </div>
          </div>
        </header>

        {/* View Content */}
        <div className="p-6 max-w-[1600px] mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {currentView === 'dashboard' && (
                <Dashboard 
                  members={members} 
                  sales={sales} 
                  products={products}
                  memberships={assignedMemberships}
                  activeSession={activeSession}
                  settings={settings}
                />
              )}
              {currentView === 'members' && (
                <Members 
                  members={members} 
                  plans={plans} 
                  sales={sales}
                  memberships={assignedMemberships}
                  onAddMember={() => setIsAddMemberModalOpen(true)} 
                  onUpdateMember={updateMember}
                  onDeleteMember={deleteMember}
                />
              )}
              {currentView === 'pos' && (
                <POS 
                  products={products}
                  plans={plans}
                  categories={categories}
                  members={members}
                  cart={cart}
                  selectedCustomerId={selectedCustomerId}
                  isCashOpen={!!activeSession}
                  settings={settings}
                  onAddToCart={addToCart}
                  onRemoveFromCart={removeFromCart}
                  onCheckout={handleCheckout}
                  onSelectCustomer={setSelectedCustomerId}
                  onAddNewCustomer={() => setIsAddMemberModalOpen(true)}
                  onGoToCash={() => setCurrentView('cash')}
                />
              )}
              {currentView === 'inventory' && (
                <Inventory 
                  products={products}
                  categories={categories}
                  onAddProduct={addProduct}
                  onUpdateProduct={updateProduct}
                  onDeleteProduct={deleteProduct}
                  onAddCategory={addCategory}
                  onUpdateCategory={updateCategory}
                  onDeleteCategory={deleteCategory}
                />
              )}
              {currentView === 'sales' && (
                <SalesHistory 
                  sales={sales}
                  members={members}
                  settings={settings}
                />
              )}
              {currentView === 'reports' && (
                <Reports 
                  sales={sales}
                  members={members}
                  settings={settings}
                />
              )}
              {currentView === 'memberships' && (
                <Memberships 
                  memberships={assignedMemberships}
                  members={members}
                  plans={plans}
                  onAssign={assignMembership}
                />
              )}
              {currentView === 'cash' && (
                <CashManagement 
                  sessions={cashSessions}
                  activeSession={activeSession}
                  settings={settings}
                  onOpen={openCashSession}
                  onClose={closeCashSession}
                />
              )}
              {currentView === 'plans' && (
                <Plans 
                  plans={plans} 
                  settings={settings}
                  onAdd={addPlan}
                  onUpdate={updatePlan}
                  onDelete={deletePlan}
                />
              )}
              {currentView === 'settings' && (
                <SettingsView 
                  settings={settings}
                  onSave={setSettings}
                  onReset={resetSettings}
                  members={members}
                  memberships={assignedMemberships}
                  plans={plans}
                  products={products}
                  categories={categories}
                  sales={sales}
                  cashSessions={cashSessions}
                  onRestore={restoreBackup}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <AddMemberModal 
        isOpen={isAddMemberModalOpen}
        onClose={() => setIsAddMemberModalOpen(false)}
        onAdd={addMember}
        plans={plans}
      />

      {lastSale && (
        <TicketView 
          sale={lastSale}
          member={members.find(m => m.id === lastSale.memberId)}
          settings={settings}
          onClose={() => setLastSale(null)}
        />
      )}
    </div>
  );
}
