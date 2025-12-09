'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Barcode from 'react-barcode';
import { Loader2, LogOut, Package, Calendar, Settings } from 'lucide-react'; // Добавил Settings
import clsx from 'clsx';
import ProfileSettings from '@/components/features/ProfileSettings'; // Импортируем модалку

export default function ProfilePage() {
  const router = useRouter();
  
  // Состояния данных
  const [profile, setProfile] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  
  // Состояния UI
  const [loading, setLoading] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false); // Для открытия модалки

  useEffect(() => {
    const fetchData = async () => {
      // 1. Получаем пользователя
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push('/login');
        return;
      }
      
      setUser(user); // Сохраняем объект пользователя (нужен для смены email)

      // 2. Грузим профиль
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileData) setProfile(profileData);

      // 3. Грузим заказы
      const { data: ordersData } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (ordersData) setOrders(ordersData);

      setLoading(false);
    };

    fetchData();
  }, [router]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-md mx-auto space-y-8">
        
        {/* Хедер Профиля */}
        <div className="flex justify-between items-center animate-in slide-in-from-top duration-500">
            <h1 className="text-2xl font-black italic">MY <span className="text-blue-600">ID</span></h1>
            
            <div className="flex gap-2">
                {/* Кнопка Настроек */}
                <button 
                    onClick={() => setIsSettingsOpen(true)}
                    className="text-xs font-bold text-black flex items-center gap-1 hover:bg-gray-200 px-3 py-2 rounded-lg transition-colors"
                >
                    <Settings size={14} /> Settings
                </button>

                {/* Кнопка Выхода */}
                <button onClick={handleSignOut} className="text-xs font-bold text-red-500 flex items-center gap-1 hover:bg-red-50 px-3 py-2 rounded-lg transition-colors">
                    <LogOut size={14} /> Sign Out
                </button>
            </div>
        </div>

        {/* HYPE PASS CARD */}
        <div className="bg-black text-white rounded-2xl p-6 shadow-2xl relative overflow-hidden group hover:scale-[1.02] transition-transform duration-500 cursor-default">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600 blur-[80px] opacity-50 animate-pulse"></div>
            
            <div className="relative z-10">
                <div className="flex justify-between items-start mb-8">
                    <div>
                        <div className="text-xs text-gray-400 font-bold tracking-widest uppercase mb-1">Member Since</div>
                        <div className="font-mono text-sm">2025</div>
                    </div>
                    <div className="text-right">
                        <div className="text-xs text-gray-400 font-bold tracking-widest uppercase mb-1">Balance</div>
                        <div className="text-3xl font-black tracking-tighter text-blue-400">{profile?.bonus_balance || 0} BP</div>
                    </div>
                </div>

                <div className="bg-white p-4 rounded-lg flex justify-center items-center">
                    {profile?.hype_pass_code ? (
                        <Barcode value={profile.hype_pass_code} format="CODE128" height={40} displayValue={true} font="monospace" background="#ffffff" lineColor="#000000" />
                    ) : (
                        <div className="text-black font-bold text-sm">Generating ID...</div>
                    )}
                </div>
                
                <div className="mt-4 text-center">
                    <span className="text-[10px] uppercase tracking-[0.3em] text-gray-500">Official Club Member</span>
                </div>
            </div>
        </div>

        {/* ИСТОРИЯ ЗАКАЗОВ */}
        <div>
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Package size={20} /> Order History
            </h3>
            
            <div className="space-y-3">
                {orders.length === 0 ? (
                     <div className="text-center py-8 text-gray-400 text-sm bg-white rounded-xl border border-dashed border-gray-200">
                        No orders yet. Go cop some drops!
                    </div>
                ) : (
                    orders.map((order, index) => (
                        <div 
                            key={order.id}
                            className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex justify-between items-center"
                            style={{ animation: `fadeIn 0.5s ease-out ${index * 0.1}s forwards`, opacity: 0 }}
                        >
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className={clsx(
                                        "w-2 h-2 rounded-full",
                                        order.status === 'confirmed' ? "bg-green-500" : "bg-yellow-500"
                                    )}></span>
                                    <span className="text-xs font-bold uppercase text-gray-500">{order.status.replace('_', ' ')}</span>
                                </div>
                                <div className="font-bold text-lg leading-tight mb-1">Order #{order.id.slice(0, 5)}</div>
                                <div className="flex items-center gap-1 text-xs text-gray-400">
                                    <Calendar size={12} />
                                    {new Date(order.created_at).toLocaleDateString()}
                                </div>
                            </div>
                            
                            <div className="text-right">
                                <div className="font-mono font-bold text-lg">${order.total_price}</div>
                                <div className="text-xs text-gray-400">{order.shipping_address?.city}</div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>

      </div>

      {/* МОДАЛЬНОЕ ОКНО НАСТРОЕК (Рендерится, если isSettingsOpen = true) */}
      {isSettingsOpen && user && profile && (
        <ProfileSettings 
            user={user} 
            profile={profile} 
            onClose={() => setIsSettingsOpen(false)} 
        />
      )}

      {/* Глобальные стили для анимации списка */}
      <style jsx global>{`
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}