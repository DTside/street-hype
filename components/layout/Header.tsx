'use client'; // <--- ОБЯЗАТЕЛЬНО ДОБАВЬ ЭТО

import { useEffect, useState } from 'react';
import { useCart } from "@/context/CartContext";
import { ShoppingBag, User } from "lucide-react"; 
import Link from "next/link"; 
import { useRouter } from "next/navigation";
import { supabase } from '@/lib/supabase';

export default function Header() {
  const { cartCount, openCart } = useCart();
  const router = useRouter();
  const [balance, setBalance] = useState<number | null>(null);

  useEffect(() => {
    let channel: any;

    const fetchBalance = async () => {
      // 1. Получаем текущего юзера
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 2. Грузим начальный баланс
      const { data } = await supabase
        .from('profiles')
        .select('bonus_balance')
        .eq('id', user.id)
        .single();
      
      if (data) setBalance(data.bonus_balance);

      // 3. ПОДПИСЫВАЕМСЯ НА ИЗМЕНЕНИЯ (REALTIME)
      // Как только в таблице profiles изменится строка этого юзера — мы обновим стейт
      channel = supabase
        .channel('realtime-balance')
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${user.id}` },
          (payload) => {
            setBalance(payload.new.bonus_balance);
          }
        )
        .subscribe();
    };

    fetchBalance();

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, []);

  return (
    <header className="sticky top-0 bg-white/80 backdrop-blur-xl border-b border-gray-200 z-50 transition-all">
        <div className="container mx-auto px-6 h-16 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 bg-black flex items-center justify-center rounded-lg rotate-3">
                <span className="text-white font-bold text-xs">SH</span>
            </div>
            <h1 className="text-xl font-black tracking-tighter italic">
              STREET <span className="text-blue-600">HYPE</span>
            </h1>
          </Link>
          
          <div className="flex items-center gap-4">
             {/* БАЛАНС (Теперь динамический) */}
             {balance !== null && (
               <div className="hidden md:flex flex-col items-end mr-2 animate-in fade-in">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Balance</span>
                  <span className="text-sm font-bold font-mono text-blue-600">{balance} BP</span>
               </div>
             )}
             
             <button 
                onClick={() => router.push('/profile')}
                className="w-10 h-10 bg-white border border-gray-200 rounded-full flex items-center justify-center hover:bg-gray-50 transition-colors text-gray-700"
             >
                <User size={20} />
             </button>

             <button 
               onClick={openCart} 
               className="relative w-10 h-10 bg-black text-white rounded-full flex items-center justify-center hover:scale-105 transition-transform shadow-lg shadow-black/20"
             >
                <ShoppingBag size={20} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                    {cartCount}
                  </span>
                )}
             </button>
          </div>
        </div>
      </header>
  );
}