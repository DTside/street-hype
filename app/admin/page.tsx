import { supabase } from '@/lib/supabase';
import OrderRow from '@/components/admin/OrderRow';
import ProductsTable from '@/components/admin/ProductsTable';
import { DollarSign, Package, Users } from 'lucide-react';

export const revalidate = 0;

export default async function AdminPage() {
  // 1. Получаем заказы вместе с данными профиля (email, phone)
  const { data: orders } = await supabase
    .from('orders')
    .select('*, profiles(email, phone)')
    .order('created_at', { ascending: false });

  // 2. Получаем товары для инвентаря
  const { data: products } = await supabase
    .from('products')
    .select('*, variants(*)')
    .order('created_at', { ascending: false });
  
  const totalRevenue = orders?.reduce((acc, order) => acc + Number(order.total_price), 0) || 0;
  const totalOrders = orders?.length || 0;
  const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-black italic tracking-tighter mb-8">ADMIN <span className="text-blue-600">DASHBOARD</span></h1>

        {/* СТАТИСТИКА */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-4">
                    <div className="bg-green-100 p-2 rounded-lg text-green-600"><DollarSign size={24} /></div>
                    <span className="text-xs font-bold text-gray-400 uppercase">Revenue</span>
                </div>
                <div className="text-3xl font-black">${totalRevenue}</div>
            </div>
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-4">
                    <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><Package size={24} /></div>
                    <span className="text-xs font-bold text-gray-400 uppercase">Total Orders</span>
                </div>
                <div className="text-3xl font-black">{totalOrders}</div>
            </div>
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-start mb-4">
                    <div className="bg-purple-100 p-2 rounded-lg text-purple-600"><Users size={24} /></div>
                    <span className="text-xs font-bold text-gray-400 uppercase">Users</span>
                </div>
                <div className="text-3xl font-black">{userCount || 0}</div>
            </div>
        </div>

        {/* УПРАВЛЕНИЕ ТОВАРАМИ */}
        <ProductsTable products={products || []} />

        {/* ТАБЛИЦА ЗАКАЗОВ */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
             <div className="p-6 border-b border-gray-100">
                <h3 className="font-bold text-lg">Recent Orders</h3>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500">
                        <tr>
                            <th className="py-4 px-4">Order ID</th>
                            {/* ВОТ ЗДЕСЬ МЫ ДОБАВИЛИ CUSTOMER */}
                            <th className="py-4 px-4">Customer</th> 
                            <th className="py-4 px-4">Amount</th>
                            <th className="py-4 px-4">Destination</th>
                            <th className="py-4 px-4">Status</th>
                            <th className="py-4 px-4">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders?.map((order) => (
                            <OrderRow key={order.id} order={order} />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

      </div>
    </div>
  );
}