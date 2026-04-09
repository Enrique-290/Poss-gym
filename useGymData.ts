import { useState, useEffect } from 'react';
import { Member, Product, MembershipPlan, MemberMembership, SaleItem, Sale, PaymentMethod, Category, MembershipStatus, CashSession, AppSettings, BackupData } from '../types';
import { MOCK_MEMBERS, MOCK_PRODUCTS, MEMBERSHIP_PLANS } from '../constants';

const STORAGE_KEYS = {
  MEMBERS: 'gym_pos_members',
  PRODUCTS: 'gym_pos_products',
  PLANS: 'gym_pos_plans',
  CART: 'gym_pos_cart',
  SALES: 'gym_pos_sales',
  CATEGORIES: 'gym_pos_categories',
  ASSIGNED_MEMBERSHIPS: 'gym_pos_assigned_memberships',
  CASH_SESSIONS: 'gym_pos_cash_sessions',
  SETTINGS: 'gym_pos_settings',
};

const DEFAULT_SETTINGS: AppSettings = {
  business: {
    name: 'Mi Gimnasio',
    phone: '',
    email: '',
    address: '',
    currency: 'MXN',
    slogan: 'Tu mejor versión comienza aquí',
  },
  theme: {
    primaryColor: '#6366f1',
    secondaryColor: '#4f46e5',
    darkMode: false,
  },
  ticket: {
    footerMessage: '¡Gracias por tu preferencia!',
    showLogo: true,
    showAddress: true,
    showPhone: true,
  }
};

const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat_1', name: 'Suplementos' },
  { id: 'cat_2', name: 'Bebidas' },
  { id: 'cat_3', name: 'Accesorios' },
];

export function useGymData() {
  // Initialize state from localStorage or fallback to constants
  const [members, setMembers] = useState<Member[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MEMBERS);
    return saved ? JSON.parse(saved) : MOCK_MEMBERS;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return saved ? JSON.parse(saved) : MOCK_PRODUCTS;
  });

  const [plans, setPlans] = useState<MembershipPlan[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PLANS);
    return saved ? JSON.parse(saved) : MEMBERSHIP_PLANS;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  const [assignedMemberships, setAssignedMemberships] = useState<MemberMembership[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ASSIGNED_MEMBERSHIPS);
    return saved ? JSON.parse(saved) : [];
  });

  const [cart, setCart] = useState<SaleItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CART);
    return saved ? JSON.parse(saved) : [];
  });

  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SALES);
    return saved ? JSON.parse(saved) : [];
  });

  const [cashSessions, setCashSessions] = useState<CashSession[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CASH_SESSIONS);
    return saved ? JSON.parse(saved) : [];
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const activeSession = cashSessions.find(s => s.status === 'open');

  // Sync state to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(plans));
  }, [plans]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ASSIGNED_MEMBERSHIPS, JSON.stringify(assignedMemberships));
  }, [assignedMemberships]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CASH_SESSIONS, JSON.stringify(cashSessions));
  }, [cashSessions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    // Apply theme colors to CSS variables
    document.documentElement.style.setProperty('--primary-color', settings.theme.primaryColor);
    document.documentElement.style.setProperty('--secondary-color', settings.theme.secondaryColor);
    if (settings.theme.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings]);

  // Update membership statuses periodically
  useEffect(() => {
    const updateStatuses = () => {
      const now = new Date();
      setAssignedMemberships(prev => prev.map(m => {
        const endDate = new Date(m.endDate);
        const diffDays = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        let newStatus: MembershipStatus = 'activa';
        if (diffDays < 0) {
          newStatus = 'vencida';
        } else if (diffDays <= 5) {
          newStatus = 'próxima a vencer';
        }
        
        return m.status !== newStatus ? { ...m, status: newStatus } : m;
      }));
    };

    updateStatuses();
    const interval = setInterval(updateStatuses, 1000 * 60 * 60); // Every hour
    return () => clearInterval(interval);
  }, []);

  // Actions
  const addMember = (member: Member) => {
    setMembers(prev => [member, ...prev]);
  };

  const updateMember = (id: string, updates: Partial<Member>) => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
    // Update member name in assigned memberships if changed
    if (updates.name) {
      setAssignedMemberships(prev => prev.map(m => m.memberId === id ? { ...m, memberName: updates.name! } : m));
    }
  };

  const deleteMember = (id: string) => {
    const hasMemberships = assignedMemberships.some(m => m.memberId === id && m.status !== 'vencida');
    const hasSales = sales.some(s => s.memberId === id);
    
    if (hasMemberships || hasSales) {
      let message = 'No se puede eliminar este cliente porque tiene ';
      if (hasMemberships && hasSales) message += 'membresías activas y ventas relacionadas.';
      else if (hasMemberships) message += 'membresías activas.';
      else message += 'ventas relacionadas.';
      
      alert(message + ' Considera marcarlo como inactivo en lugar de eliminarlo.');
      return;
    }
    
    if (!confirm('¿Estás seguro de eliminar este cliente?')) {
      return;
    }
    
    setMembers(prev => prev.filter(m => m.id !== id));
    setAssignedMemberships(prev => prev.filter(m => m.memberId !== id));
  };

  // Product Actions
  const addProduct = (product: Product) => {
    setProducts(prev => [product, ...prev]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    setCart(prev => prev.filter(i => !(i.productId === id && i.type === 'product')));
  };

  // Membership Plan Actions
  const addPlan = (plan: MembershipPlan) => {
    setPlans(prev => [plan, ...prev]);
  };

  const updatePlan = (id: string, updates: Partial<MembershipPlan>) => {
    setPlans(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    // Update plan name in assigned memberships if changed
    if (updates.name) {
      setAssignedMemberships(prev => prev.map(m => m.planId === id ? { ...m, planName: updates.name! } : m));
    }
  };

  const deletePlan = (id: string) => {
    const hasAssigned = assignedMemberships.some(m => m.planId === id && m.status !== 'vencida');
    if (hasAssigned) {
      alert('No se puede eliminar un plan que tiene membresías activas asignadas');
      return;
    }
    setPlans(prev => prev.filter(p => p.id !== id));
  };

  // Assign Membership
  const assignMembership = (memberId: string, planId: string) => {
    const member = members.find(m => m.id === memberId);
    const plan = plans.find(p => p.id === planId);
    
    if (!member || !plan) return { success: false, message: 'Miembro o Plan no encontrado' };

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + plan.durationInDays);

    const newAssignment: MemberMembership = {
      id: `MS-${Date.now()}`,
      memberId,
      planId,
      memberName: member.name,
      planName: plan.name,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      price: plan.price,
      status: 'activa'
    };

    setAssignedMemberships(prev => [newAssignment, ...prev]);
    return { success: true, message: 'Membresía asignada con éxito', assignment: newAssignment };
  };

  // Category Actions
  const addCategory = (name: string) => {
    if (categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      alert('Esta categoría ya existe');
      return;
    }
    const newCat = { id: `cat_${Date.now()}`, name };
    setCategories(prev => [...prev, newCat]);
  };

  const updateCategory = (id: string, name: string) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, name } : c));
  };

  const deleteCategory = (id: string) => {
    const categoryName = categories.find(c => c.id === id)?.name;
    const hasProducts = products.some(p => p.category === categoryName);
    if (hasProducts) {
      alert('No se puede eliminar una categoría que tiene productos asociados');
      return;
    }
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  const addToCart = (item: Product | MembershipPlan, type: 'product' | 'plan') => {
    setCart(prev => {
      const existing = prev.find(i => i.productId === item.id && i.type === type);
      
      // Stock check for products
      if (type === 'product') {
        const product = products.find(p => p.id === item.id);
        const currentQtyInCart = existing?.quantity || 0;
        if (product && product.stock <= currentQtyInCart) {
          alert(`Stock insuficiente para ${product.name}`);
          return prev;
        }
      }

      if (existing) {
        return prev.map(i => 
          (i.productId === item.id && i.type === type) 
            ? { ...i, quantity: i.quantity + 1 } 
            : i
        );
      }
      return [...prev, { productId: item.id, name: item.name, quantity: 1, price: item.price, type }];
    });
  };

  const removeFromCart = (productId: string, type: 'product' | 'plan') => {
    setCart(prev => prev.filter(i => !(i.productId === productId && i.type === type)));
  };

  const clearCart = () => setCart([]);

  const openCashSession = (initialAmount: number) => {
    if (activeSession) return { success: false, message: 'Ya hay una caja abierta' };
    
    const newSession: CashSession = {
      id: `CS-${Date.now()}`,
      openingDate: new Date().toISOString(),
      initialAmount,
      totalSales: 0,
      salesByMethod: { efectivo: 0, tarjeta: 0, transferencia: 0, otro: 0 },
      status: 'open',
      salesCount: 0
    };

    setCashSessions(prev => [newSession, ...prev]);
    return { success: true, message: 'Caja abierta con éxito', session: newSession };
  };

  const closeCashSession = () => {
    if (!activeSession) return { success: false, message: 'No hay una caja abierta' };

    setCashSessions(prev => prev.map(s => 
      s.id === activeSession.id 
        ? { ...s, status: 'closed', closingDate: new Date().toISOString() } 
        : s
    ));
    return { success: true, message: 'Caja cerrada con éxito' };
  };

  const resetSettings = () => {
    if (confirm('¿Estás seguro de restaurar la configuración por defecto? Se perderán los datos del negocio, logo y personalización.')) {
      setSettings(DEFAULT_SETTINGS);
      return true;
    }
    return false;
  };

  const processSale = (memberId: string | null, paymentMethod: PaymentMethod) => {
    if (!activeSession) return { success: false, message: 'Debes abrir caja antes de realizar una venta' };
    if (cart.length === 0) return { success: false, message: 'El carrito está vacío' };

    // Final stock check
    for (const item of cart) {
      if (item.type === 'product') {
        const product = products.find(p => p.id === item.productId);
        if (!product || product.stock < item.quantity) {
          return { success: false, message: `Stock insuficiente para ${item.name}` };
        }
      }
    }

    const total = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);

    // Deduct stock
    setProducts(prev => prev.map(p => {
      const cartItem = cart.find(i => i.productId === p.id && i.type === 'product');
      if (cartItem) {
        return { ...p, stock: p.stock - cartItem.quantity };
      }
      return p;
    }));

    // Auto-assign memberships if any in cart and memberId is provided
    if (memberId) {
      cart.forEach(item => {
        if (item.type === 'plan') {
          for (let i = 0; i < item.quantity; i++) {
            assignMembership(memberId, item.productId);
          }
        }
      });
    }

    // Create sale record
    const member = memberId ? members.find(m => m.id === memberId) : null;
    const newSale: Sale = {
      id: `V-${Date.now()}`,
      date: new Date().toISOString(),
      memberId,
      memberName: member ? member.name : 'Público General',
      items: [...cart],
      total,
      paymentMethod,
      sessionId: activeSession.id
    };

    // Update session stats
    setCashSessions(prev => prev.map(s => 
      s.id === activeSession.id 
        ? { 
            ...s, 
            totalSales: s.totalSales + total,
            salesCount: s.salesCount + 1,
            salesByMethod: {
              ...s.salesByMethod,
              [paymentMethod]: s.salesByMethod[paymentMethod] + total
            }
          } 
        : s
    ));

    setSales(prev => [newSale, ...prev]);
    clearCart();
    return { success: true, message: 'Venta procesada con éxito', sale: newSale };
  };

  const restoreBackup = (data: BackupData) => {
    setMembers(data.members);
    setProducts(data.products);
    setPlans(data.plans);
    setCategories(data.categories);
    setAssignedMemberships(data.memberships);
    setSales(data.sales);
    setCashSessions(data.cashSessions);
    setSettings(data.settings);
    setCart([]); // Clear cart on restore for safety
  };

  return {
    members,
    products,
    plans,
    categories,
    assignedMemberships,
    cart,
    sales,
    cashSessions,
    activeSession,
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
    clearCart,
    processSale,
    openCashSession,
    closeCashSession,
    resetSettings,
    setMembers,
    setProducts,
    setPlans,
    setCategories,
    setAssignedMemberships,
    setCart,
    setSales,
    setCashSessions,
    setSettings,
    restoreBackup
  };
}
