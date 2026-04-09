import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, Package, CreditCard, UserCircle, Plus, X, CreditCard as CardIcon, Wallet, Landmark, MoreHorizontal, Filter, Lock } from 'lucide-react';
import { Product, MembershipPlan, SaleItem, Member, PaymentMethod, Category, AppSettings } from '../types';

interface POSProps {
  products: Product[];
  plans: MembershipPlan[];
  categories: Category[];
  members: Member[];
  cart: SaleItem[];
  selectedCustomerId: string | null;
  isCashOpen: boolean;
  settings: AppSettings;
  onAddToCart: (item: Product | MembershipPlan, type: 'product' | 'plan') => void;
  onRemoveFromCart: (productId: string, type: 'product' | 'plan') => void;
  onCheckout: (paymentMethod: PaymentMethod) => void;
  onSelectCustomer: (id: string | null) => void;
  onAddNewCustomer: () => void;
  onGoToCash: () => void;
}

export const POS = ({
  products,
  plans,
  categories,
  members,
  cart,
  selectedCustomerId,
  isCashOpen,
  settings,
  onAddToCart,
  onRemoveFromCart,
  onCheckout,
  onSelectCustomer,
  onAddNewCustomer,
  onGoToCash
}: POSProps) => {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('efectivo');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const currency = settings.business.currency;

  const formatPrice = (price: number) => {
    return `${currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '$'}${price.toFixed(2)}`;
  };

  const paymentMethods: { id: PaymentMethod; label: string; icon: any }[] = [
    { id: 'efectivo', label: 'Efectivo', icon: Wallet },
    { id: 'tarjeta', label: 'Tarjeta', icon: CreditCard },
    { id: 'transferencia', label: 'Transf.', icon: Landmark },
    { id: 'otro', label: 'Otro', icon: MoreHorizontal },
  ];

  const filteredProducts = products.filter(p => 
    selectedCategory === 'all' || p.category === selectedCategory
  );

  return (
    <div className="relative">
      {/* Cash Closed Overlay */}
      {!isCashOpen && (
        <div className="absolute inset-0 z-40 bg-slate-50/80 backdrop-blur-md flex items-center justify-center rounded-3xl border-2 border-dashed border-slate-200">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-12 rounded-3xl shadow-2xl border border-slate-100 text-center max-w-md space-y-6"
          >
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto">
              <Lock className="w-10 h-10 text-red-500" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-slate-900">Caja Cerrada</h3>
              <p className="text-slate-500">No puedes realizar ventas mientras la caja esté cerrada. Por favor, abre el turno primero.</p>
            </div>
            <button 
              onClick={onGoToCash}
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
            >
              Ir a Control de Caja
            </button>
          </motion.div>
        </div>
      )}

      <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 h-full ${!isCashOpen ? 'pointer-events-none' : ''}`}>
      {/* Product & Plans Catalog */}
      <div className="lg:col-span-2 space-y-8">
        {/* Customer Selection */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <UserCircle className="w-5 h-5 text-indigo-600" /> Seleccionar Cliente
          </h3>
          <div className="flex gap-3">
            <select 
              className="flex-1 bg-slate-50 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
              value={selectedCustomerId || ''}
              onChange={(e) => onSelectCustomer(e.target.value || null)}
            >
              <option value="">Cliente General</option>
              {members.map(member => (
                <option key={member.id} value={member.id}>{member.name}</option>
              ))}
            </select>
            <button 
              onClick={onAddNewCustomer}
              className="bg-slate-100 text-slate-600 px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-200 transition-colors"
            >
              Nuevo Cliente
            </button>
          </div>
        </div>

        {/* Subscriptions Section in POS */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-xl flex items-center gap-2">
              <CardIcon className="w-5 h-5 text-indigo-600" /> Membresías
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {plans.map((plan) => (
              <motion.div 
                key={plan.id}
                whileHover={{ y: -4 }}
                className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col border-l-4 border-l-indigo-500"
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-slate-900">{plan.name}</h4>
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">PLAN</span>
                </div>
                <p className="text-2xl font-black text-slate-900 mb-4">{formatPrice(plan.price)}</p>
                <button 
                  onClick={() => onAddToCart(plan, 'plan')}
                  className="w-full py-2 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Vender Plan
                </button>
              </motion.div>
            ))}
          </div>
        </section>

        <hr className="border-slate-100" />

        {/* Products Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 text-xl flex items-center gap-2">
              <Package className="w-5 h-5 text-indigo-600" /> Productos
            </h3>
            <div className="flex items-center gap-2">
              <Filter className="w-3 h-3 text-slate-400" />
              <select 
                className="bg-white border border-slate-200 rounded-full px-3 py-1 text-[10px] font-bold text-slate-600 focus:ring-1 focus:ring-indigo-500"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="all">Todos</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {filteredProducts.map((product) => {
              const isOutOfStock = product.stock <= 0;
              return (
                <motion.div 
                  key={product.id}
                  whileHover={!isOutOfStock ? { y: -4 } : {}}
                  className={`bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col ${isOutOfStock ? 'opacity-60' : ''}`}
                >
                  <div className="relative mb-4">
                    <img src={product.image} alt={product.name} className="w-full aspect-square object-cover rounded-xl" referrerPolicy="no-referrer" />
                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded-lg shadow-sm">
                      <span className="text-xs font-bold text-slate-900">{formatPrice(product.price)}</span>
                    </div>
                    {isOutOfStock && (
                      <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center rounded-xl">
                        <span className="bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded-lg uppercase">Sin Stock</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-slate-900 text-sm mb-1">{product.name}</h4>
                    <div className="flex items-center justify-between">
                      <p className="text-slate-500 text-[10px] uppercase tracking-wider font-bold">{product.category}</p>
                      <p className={`text-[10px] font-bold ${product.stock <= product.minStock ? 'text-orange-500' : 'text-slate-400'}`}>
                        Stock: {product.stock}
                      </p>
                    </div>
                  </div>
                  <button 
                    disabled={isOutOfStock}
                    onClick={() => onAddToCart(product, 'product')}
                    className={`mt-3 w-full py-2 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                      isOutOfStock 
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                        : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white'
                    }`}
                  >
                    <Plus className="w-4 h-4" /> {isOutOfStock ? 'Agotado' : 'Añadir'}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Cart / Checkout - Responsive Drawer for Mobile */}
      <AnimatePresence>
        {(isCartOpen || window.innerWidth > 1024) && (
          <>
            {/* Mobile Overlay */}
            {isCartOpen && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsCartOpen(false)}
                className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60] lg:hidden"
              />
            )}
            
            <motion.div 
              initial={window.innerWidth <= 1024 ? { y: '100%' } : { opacity: 0 }}
              animate={window.innerWidth <= 1024 ? { y: 0 } : { opacity: 1 }}
              exit={window.innerWidth <= 1024 ? { y: '100%' } : { opacity: 0 }}
              className={`bg-white rounded-t-3xl lg:rounded-2xl border border-slate-100 shadow-2xl lg:shadow-sm flex flex-col fixed bottom-0 left-0 right-0 lg:sticky lg:top-6 z-[70] lg:z-10 h-[85vh] lg:h-[calc(100vh-180px)] transition-all ${
                isCartOpen ? 'translate-y-0' : 'translate-y-full lg:translate-y-0'
              }`}
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-indigo-600" /> Venta Actual
                </h3>
                <div className="flex items-center gap-2">
                  <span className="bg-indigo-100 text-indigo-700 text-xs font-black px-2 py-1 rounded-lg">
                    {cart.length} ITEMS
                  </span>
                  <button 
                    onClick={() => setIsCartOpen(false)}
                    className="lg:hidden p-2 hover:bg-slate-100 rounded-full"
                  >
                    <X className="w-5 h-5 text-slate-400" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                <AnimatePresence mode="popLayout">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4 text-center">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
                        <Package className="w-8 h-8 opacity-20" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-600">Carrito Vacío</p>
                        <p className="text-xs">Selecciona productos o planes para comenzar</p>
                      </div>
                    </div>
                  ) : (
                    cart.map((item, idx) => {
                      const product = products.find(p => p.id === item.productId) || 
                                     plans.find(p => p.id === item.productId);
                      if (!product) return null;
                      
                      return (
                        <motion.div 
                          key={`${item.productId}-${item.type}-${idx}`}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100"
                        >
                          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm shrink-0">
                            {item.type === 'plan' ? <CardIcon className="w-5 h-5 text-indigo-500" /> : <Package className="w-5 h-5 text-slate-400" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">{product.name}</p>
                            <p className="text-[10px] text-slate-500 font-bold uppercase">{item.type === 'plan' ? 'Membresía' : 'Producto'}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-slate-900">{formatPrice(item.quantity * item.price)}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] font-bold text-slate-400">x{item.quantity}</span>
                              <button 
                                onClick={() => onRemoveFromCart(item.productId, item.type)}
                                className="text-red-400 hover:text-red-600 transition-colors"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </AnimatePresence>
              </div>
              
              {/* Payment Method Selection */}
              <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Método de Pago</p>
                <div className="grid grid-cols-4 gap-2">
                  {paymentMethods.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setPaymentMethod(method.id)}
                      className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all ${
                        paymentMethod === method.id 
                          ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' 
                          : 'bg-white border-slate-200 text-slate-500 hover:border-indigo-300'
                      }`}
                    >
                      <method.icon className="w-4 h-4" />
                      <span className="text-[9px] font-bold">{method.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6 bg-slate-900 text-white lg:rounded-b-2xl space-y-4">
                <div className="flex items-center justify-between text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <span>Subtotal</span>
                  <span>{formatPrice(cartTotal)}</span>
                </div>
                <div className="flex items-center justify-between font-black text-2xl pt-2 border-t border-white/10">
                  <span>Total</span>
                  <span className="text-indigo-400">{formatPrice(cartTotal)}</span>
                </div>
                <button 
                  onClick={() => {
                    onCheckout(paymentMethod);
                    setIsCartOpen(false);
                  }}
                  disabled={cart.length === 0}
                  className="w-full py-4 bg-indigo-600 text-white rounded-xl font-black text-sm flex items-center justify-center gap-2 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-900/20"
                >
                  <CreditCard className="w-5 h-5" /> COMPLETAR PAGO
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Floating Cart Button for Mobile */}
      {cart.length > 0 && !isCartOpen && (
        <motion.button
          initial={{ scale: 0, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          onClick={() => setIsCartOpen(true)}
          className="lg:hidden fixed bottom-6 right-6 w-16 h-16 bg-indigo-600 text-white rounded-full shadow-2xl flex items-center justify-center z-50"
        >
          <div className="relative">
            <ShoppingCart className="w-6 h-6" />
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-indigo-600">
              {cart.length}
            </span>
          </div>
        </motion.button>
      )}
    </div>
  </div>
);
};
