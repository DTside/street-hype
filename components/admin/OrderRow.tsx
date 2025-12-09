'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { CheckCircle, ShieldCheck, Mail, Phone, User } from 'lucide-react';
import clsx from 'clsx';
import { toast } from 'sonner';

export default function OrderRow({ order }: { order: any }) {
  const [status, setStatus] = useState(order.status);
  const [isLegitChecked, setIsLegitChecked] = useState(order.is_legit_checked);
  const [loading, setLoading] = useState(false);

  // Данные пользователя из присоединенной таблицы profiles
  const user = order.profiles;

  const handleLegitCheck = async () => {
    setLoading(true);
    const { error } = await supabase
      .from('orders')
      .update({ 
        is_legit_checked: true,
        status: 'confirmed' 
      })
      .eq('id', order.id);

    if (!error) {
      setIsLegitChecked(true);
      setStatus('confirmed');
      toast.success('Legit Check Passed');
    } else {
      toast.error('Error', { description: error.message });
    }
    setLoading(false);
  };

  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
      {/* ID и Дата */}
      <td className="py-4 px-4">
        <div className="font-mono text-xs text-gray-500 mb-1">{order.id.slice(0, 8)}...</div>
        <div className="text-xs text-gray-400 font-medium">
             {new Date(order.created_at).toLocaleDateString()}
        </div>
      </td>

      {/* КЛИЕНТ (Новая колонка) */}
      <td className="py-4 px-4">
        <div className="flex flex-col gap-1">
            {/* Email */}
            <a href={`mailto:${user?.email}`} className="flex items-center gap-1.5 text-sm font-bold text-gray-900 hover:text-blue-600 transition-colors">
                <Mail size={14} className="text-gray-400" />
                {user?.email}
            </a>
            
            {/* Телефон */}
            {user?.phone ? (
                <a href={`tel:${user.phone}`} className="flex items-center gap-1.5 text-xs font-mono text-gray-500 hover:text-black transition-colors">
                    <Phone size={12} />
                    {user.phone}
                </a>
            ) : (
                <span className="text-[10px] text-gray-300 flex items-center gap-1">
                    <User size={12} /> No phone
                </span>
            )}
        </div>
      </td>

      {/* Сумма */}
      <td className="py-4 px-4 font-bold text-sm">
        ${order.total_price}
      </td>

      {/* Доставка */}
      <td className="py-4 px-4 text-xs max-w-[200px]">
         <div className="font-bold text-gray-900">{order.shipping_address?.city}</div>
         <div className="text-gray-500 truncate" title={order.shipping_address?.warehouse}>
            {order.shipping_address?.warehouse}
         </div>
      </td>

      {/* Статус */}
      <td className="py-4 px-4">
        <span className={clsx(
            "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wide border",
            status === 'pending_check' && "bg-yellow-50 text-yellow-700 border-yellow-200",
            status === 'confirmed' && "bg-blue-50 text-blue-700 border-blue-200",
            status === 'shipped' && "bg-green-50 text-green-700 border-green-200"
        )}>
            {status.replace('_', ' ')}
        </span>
      </td>

      {/* Действия */}
      <td className="py-4 px-4">
        {isLegitChecked ? (
            <div className="flex items-center gap-1 text-green-600 font-bold text-xs bg-green-50 px-2 py-1 rounded-md w-fit">
                <ShieldCheck size={14} /> PASSED
            </div>
        ) : (
            <button 
                onClick={handleLegitCheck}
                disabled={loading}
                className="bg-black text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-gray-800 transition-colors shadow-lg shadow-black/10 flex items-center gap-2"
            >
                {loading ? '...' : 'Legit Check'}
            </button>
        )}
      </td>
    </tr>
  );
}