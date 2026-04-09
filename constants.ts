import { Member, Product, MembershipPlan } from './types';

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: 'plan_visit',
    name: 'Visita Diaria',
    price: 5.00,
    durationInDays: 1,
    description: 'Acceso por un solo día',
    color: 'bg-slate-500'
  },
  {
    id: 'plan_week',
    name: 'Semana Gym',
    price: 15.00,
    durationInDays: 7,
    description: 'Acceso por 7 días consecutivos',
    color: 'bg-blue-500'
  },
  {
    id: 'plan_monthly',
    name: 'Mensualidad Estándar',
    price: 45.00,
    durationInDays: 30,
    description: 'Acceso completo por 30 días',
    color: 'bg-indigo-500'
  },
  {
    id: 'plan_quarterly',
    name: 'Trimestre Pro',
    price: 120.00,
    durationInDays: 90,
    description: 'Ahorra pagando 3 meses',
    color: 'bg-purple-600'
  }
];

export const MOCK_MEMBERS: Member[] = [
  {
    id: '1',
    name: 'Juan Pérez',
    email: 'juan.perez@email.com',
    phone: '555-0101',
    status: 'active',
    lastCheckIn: '2026-04-08 09:15',
    joinDate: '2025-01-10',
    avatar: 'https://picsum.photos/seed/juan/100/100'
  },
  {
    id: '2',
    name: 'María García',
    email: 'maria.g@email.com',
    phone: '555-0102',
    status: 'active',
    lastCheckIn: '2026-04-07 18:30',
    joinDate: '2025-11-22',
    avatar: 'https://picsum.photos/seed/maria/100/100'
  },
  {
    id: '3',
    name: 'Carlos Ruiz',
    email: 'cruiz@email.com',
    phone: '555-0103',
    status: 'inactive',
    lastCheckIn: '2026-03-15 10:00',
    joinDate: '2025-06-05',
    avatar: 'https://picsum.photos/seed/carlos/100/100'
  },
  {
    id: '4',
    name: 'Ana López',
    email: 'ana.lopez@email.com',
    phone: '555-0104',
    status: 'active',
    lastCheckIn: '2026-04-08 08:00',
    joinDate: '2024-12-01',
    avatar: 'https://picsum.photos/seed/ana/100/100'
  }
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Proteína Whey 1kg',
    price: 45.99,
    category: 'Suplementos',
    stock: 15,
    minStock: 5,
    image: 'https://picsum.photos/seed/whey/200/200'
  },
  {
    id: 'p2',
    name: 'Creatina Monohidratada',
    price: 29.50,
    category: 'Suplementos',
    stock: 8,
    minStock: 3,
    image: 'https://picsum.photos/seed/creatine/200/200'
  },
  {
    id: 'p3',
    name: 'Agua Mineral 500ml',
    price: 1.50,
    category: 'Bebidas',
    stock: 50,
    minStock: 10,
    image: 'https://picsum.photos/seed/water/200/200'
  },
  {
    id: 'p4',
    name: 'Bebida Isotónica',
    price: 2.50,
    category: 'Bebidas',
    stock: 24,
    minStock: 5,
    image: 'https://picsum.photos/seed/iso/200/200'
  },
  {
    id: 'p5',
    name: 'Toalla Microfibra',
    price: 12.00,
    category: 'Accesorios',
    stock: 10,
    minStock: 2,
    image: 'https://picsum.photos/seed/towel/200/200'
  }
];

export const SALES_DATA = [
  { name: 'Lun', sales: 400 },
  { name: 'Mar', sales: 300 },
  { name: 'Mie', sales: 600 },
  { name: 'Jue', sales: 800 },
  { name: 'Vie', sales: 500 },
  { name: 'Sab', sales: 900 },
  { name: 'Dom', sales: 200 },
];
